// The test scene as numbers: where every thing is at a frame. No drawing, no browser, no clock.
// A frame is a pure function of its index: every random number is drawn once, when the scene is
// laid out from the seed, and after that only the frame index moves anything (kit/05, Determinism).
import { Random, hashUnit } from '../../core/rng';
import { filmTime } from '../../core/time';
import { capRow, visibleArea, type CapRow, type View, type WindowSpec } from '../../core/window';
import { caps, capRule, enemyClasses, ENEMY_CLASS_NAMES, frameRate, knightRideSpeed, referenceShapes, viewRule, type EnemyClass } from './plan';
import { STAND_IN_LOAD } from './standins';

const TAU = Math.PI * 2;

export interface Enemy {
  cls: EnemyClass;
  homeX: number; homeY: number;
  amp: number;
  fx: number; fy: number; px: number; py: number;
  flashPeriod: number; flashOffset: number;
}
interface Cycler { period: number; offset: number }
export interface Shot extends Cycler { id: number }
export interface Pickup { x: number; y: number; bobPhase: number }
export interface Mark extends Cycler { x: number; y: number; radius: number }
export interface Ember { x: number; y: number; rise: number; sway: number; swayHz: number; phase: number; flickerHz: number }
export interface NumberTag extends Cycler { id: number; enemy: number }

export interface Model {
  seed: number;
  window: WindowSpec;
  view: View;
  row: CapRow;
  /** The event cap of the row the window takes: the crowd of the densest scene. */
  cap: number;
  capOrdinary: number;
  frameRate: number;
  /** The knight's sprite, in L. */
  knightLengthL: number;
  knightHeightL: number;
  cameraAngle: number;
  cameraSpeed: number;
  enemies: Enemy[];
  shots: Shot[];
  pickups: Pickup[];
  marks: Mark[];
  embers: Ember[];
  numbers: NumberTag[];
  ringPeriod: number;
  ringMaxRadius: number;
  shotRange: number;
  /** The ground-fixed things wrap on a field a little larger than the view, so none pops in view. */
  wrapW: number; wrapH: number;
}

export interface FrameState {
  frame: number;
  time: number;
  cameraX: number; cameraY: number;
  /** x, y for each enemy, then whether it flashes. */
  enemyX: Float32Array; enemyY: Float32Array; enemyFlash: Uint8Array;
  enemiesAlive: number;
  shotX: Float32Array; shotY: Float32Array; shotAngle: Float32Array; shotAlpha: Float32Array;
  pickupX: Float32Array; pickupY: Float32Array;
  markX: Float32Array; markY: Float32Array; markFill: Float32Array;
  emberX: Float32Array; emberY: Float32Array; emberAlpha: Float32Array;
  numberX: Float32Array; numberY: Float32Array; numberAlpha: Float32Array; numberValue: Uint16Array;
  ringRadius: number; ringAlpha: number;
}

function knightSizeL(win: WindowSpec, view: View): { length: number; height: number } {
  // The plan gives the knight's full sprite in px for each reference shape; in L it is the same on all.
  const ref = (win.name && referenceShapes[win.name]) || referenceShapes[Object.keys(referenceShapes)[0]!]!;
  const length = ref.knightSpritePx[0]! / ref.pxPerL;
  const height = ref.knightSpritePx[1]! / ref.pxPerL;
  void view;
  return { length, height };
}

function pickClass(u: number): EnemyClass {
  let acc = 0;
  for (const name of ENEMY_CLASS_NAMES) {
    acc += STAND_IN_LOAD.classShare[name];
    if (u < acc) return name;
  }
  return ENEMY_CLASS_NAMES[0]!;
}

function wrap(value: number, size: number): number {
  return ((value % size) + size) % size - size / 2;
}

export function buildModel(seed: number, window: WindowSpec): Model {
  const random = new Random(seed);
  const view = visibleArea(window.width, window.height, viewRule);
  const row = capRow(window, capRule);
  const cap = caps[row].event.value;
  const fps = frameRate.value;
  const knight = knightSizeL(window, view);
  const halfW = view.widthL / 2;
  const halfH = view.heightL / 2;

  // --- The crowd: one body in each cell of a grid that covers the view, but for the rider's own room.
  const s = random.fresh('test.enemies');
  const biggest = Math.max(...ENEMY_CLASS_NAMES.map((n) => enemyClasses[n].drawnLengthL));
  const edge = biggest / 2;
  const clear = knight.length;
  let cells: Array<{ x: number; y: number }> = [];
  let cell = Math.sqrt(((view.widthL - 2 * edge) * (view.heightL - 2 * edge)) / cap);
  for (;;) {
    cells = [];
    const cols = Math.floor((view.widthL - 2 * edge) / cell);
    const rows = Math.floor((view.heightL - 2 * edge) / cell);
    const x0 = -((cols - 1) * cell) / 2;
    const y0 = -((rows - 1) * cell) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Every other row is shifted by half a cell, so the crowd does not stand in columns.
        const x = x0 + c * cell + (r % 2 ? cell / 4 : -cell / 4);
        const y = y0 + r * cell;
        if (Math.hypot(x, y) < clear + cell / 2) continue;
        cells.push({ x, y });
      }
    }
    if (cells.length >= cap) break;
    cell *= 0.98;
  }
  // A seeded shuffle picks which cells stand empty.
  for (let i = cells.length - 1; i > 0; i--) {
    const j = s.int(i + 1);
    [cells[i], cells[j]] = [cells[j]!, cells[i]!];
  }
  const enemies: Enemy[] = cells.slice(0, cap).map((c) => ({
    cls: pickClass(s.next()),
    homeX: c.x + s.range(-0.2, 0.2) * cell,
    homeY: c.y + s.range(-0.2, 0.2) * cell,
    amp: s.range(0.15, 0.3) * cell,
    fx: s.range(0.15, 0.45), fy: s.range(0.15, 0.45),
    px: s.next(), py: s.next(),
    flashPeriod: 60 + s.int(120), flashOffset: s.int(180),
  }));
  // Drawn from the top of the view down, so a nearer body covers a farther one.
  enemies.sort((a, b) => a.homeY - b.homeY || a.homeX - b.homeX);

  const count = (share: number) => Math.max(1, Math.round(cap * share));

  const shotStream = random.fresh('test.shots');
  const shots: Shot[] = Array.from({ length: count(STAND_IN_LOAD.shotsPerEnemy) }, (_, id) => ({
    id, period: 40 + shotStream.int(40), offset: shotStream.int(80),
  }));

  const margin = 2.5;
  const wrapW = view.widthL + 2 * margin;
  const wrapH = view.heightL + 2 * margin;
  const pickupStream = random.fresh('test.pickups');
  const pickups: Pickup[] = Array.from({ length: count(STAND_IN_LOAD.pickupsPerEnemy) }, () => ({
    x: pickupStream.next() * wrapW, y: pickupStream.next() * wrapH, bobPhase: pickupStream.next(),
  }));

  const markStream = random.fresh('test.marks');
  const marks: Mark[] = Array.from({ length: count(STAND_IN_LOAD.marksPerEnemy) }, () => ({
    x: markStream.next() * wrapW, y: markStream.next() * wrapH, radius: markStream.range(1.0, 2.0),
    period: 120 + markStream.int(120), offset: markStream.int(240),
  }));

  const emberStream = random.fresh('test.embers');
  const embers: Ember[] = Array.from({ length: count(STAND_IN_LOAD.embersPerEnemy) }, () => ({
    x: emberStream.range(-halfW, halfW), y: emberStream.next() * wrapH,
    rise: emberStream.range(0.3, 0.9), sway: emberStream.range(0.1, 0.4), swayHz: emberStream.range(0.1, 0.4),
    phase: emberStream.next(), flickerHz: emberStream.range(0.5, 2.0),
  }));

  const numberStream = random.fresh('test.numbers');
  const numbers: NumberTag[] = Array.from({ length: count(STAND_IN_LOAD.numbersPerEnemy) }, (_, id) => ({
    id, enemy: numberStream.int(enemies.length), period: STAND_IN_LOAD.numberFrames, offset: numberStream.int(STAND_IN_LOAD.numberFrames),
  }));

  const cameraStream = random.fresh('test.camera');
  return {
    seed, window, view, row, cap, capOrdinary: caps[row].ordinary.value, frameRate: fps,
    knightLengthL: knight.length, knightHeightL: knight.height,
    cameraAngle: cameraStream.next() * TAU,
    cameraSpeed: knightRideSpeed.value,
    enemies, shots, pickups, marks, embers, numbers,
    ringPeriod: fps * 2,
    ringMaxRadius: Math.min(halfW, halfH) * 0.9,
    shotRange: Math.min(halfW, halfH),
    wrapW, wrapH,
  };
}

function cycle(frame: number, c: Cycler): { life: number; turn: number } {
  const n = frame + c.offset;
  return { life: (n % c.period) / c.period, turn: Math.floor(n / c.period) };
}

/** Everything of a frame, from its index alone. Positions are in L from the middle of the view. */
export function stateAt(m: Model, frame: number, out?: FrameState): FrameState {
  const t = filmTime(frame, m.frameRate);
  const st = out ?? {
    frame, time: t, cameraX: 0, cameraY: 0,
    enemyX: new Float32Array(m.enemies.length), enemyY: new Float32Array(m.enemies.length), enemyFlash: new Uint8Array(m.enemies.length),
    enemiesAlive: 0,
    shotX: new Float32Array(m.shots.length), shotY: new Float32Array(m.shots.length), shotAngle: new Float32Array(m.shots.length), shotAlpha: new Float32Array(m.shots.length),
    pickupX: new Float32Array(m.pickups.length), pickupY: new Float32Array(m.pickups.length),
    markX: new Float32Array(m.marks.length), markY: new Float32Array(m.marks.length), markFill: new Float32Array(m.marks.length),
    emberX: new Float32Array(m.embers.length), emberY: new Float32Array(m.embers.length), emberAlpha: new Float32Array(m.embers.length),
    numberX: new Float32Array(m.numbers.length), numberY: new Float32Array(m.numbers.length), numberAlpha: new Float32Array(m.numbers.length), numberValue: new Uint16Array(m.numbers.length),
    ringRadius: 0, ringAlpha: 0,
  };
  st.frame = frame;
  st.time = t;
  st.cameraX = Math.cos(m.cameraAngle) * m.cameraSpeed * t;
  st.cameraY = Math.sin(m.cameraAngle) * m.cameraSpeed * t;

  let alive = 0;
  m.enemies.forEach((e, i) => {
    st.enemyX[i] = e.homeX + e.amp * Math.sin(TAU * (e.fx * t + e.px));
    st.enemyY[i] = e.homeY + e.amp * Math.sin(TAU * (e.fy * t + e.py));
    st.enemyFlash[i] = (frame + e.flashOffset) % e.flashPeriod < STAND_IN_LOAD.flashFrames ? 1 : 0;
    alive++;
  });
  st.enemiesAlive = alive;

  m.shots.forEach((s, i) => {
    const { life, turn } = cycle(frame, s);
    const angle = hashUnit(m.seed, 1, s.id, turn) * TAU;
    const d = m.knightLengthL * 0.4 + life * m.shotRange;
    st.shotX[i] = Math.cos(angle) * d;
    st.shotY[i] = Math.sin(angle) * d;
    st.shotAngle[i] = angle;
    st.shotAlpha[i] = life > 0.85 ? (1 - life) / 0.15 : 1;
  });

  m.pickups.forEach((p, i) => {
    st.pickupX[i] = wrap(p.x - st.cameraX, m.wrapW);
    st.pickupY[i] = wrap(p.y - st.cameraY, m.wrapH) + 0.04 * Math.sin(TAU * (t * 0.8 + p.bobPhase));
  });

  m.marks.forEach((k, i) => {
    st.markX[i] = wrap(k.x - st.cameraX, m.wrapW);
    st.markY[i] = wrap(k.y - st.cameraY, m.wrapH);
    st.markFill[i] = cycle(frame, k).life;
  });

  m.embers.forEach((e, i) => {
    st.emberX[i] = e.x + e.sway * Math.sin(TAU * (e.swayHz * t + e.phase));
    st.emberY[i] = wrap(e.y - e.rise * t, m.wrapH);
    st.emberAlpha[i] = 0.35 + 0.3 * (1 + Math.sin(TAU * (e.flickerHz * t + e.phase))) / 2;
  });

  m.numbers.forEach((n, i) => {
    const { life, turn } = cycle(frame, n);
    st.numberX[i] = st.enemyX[n.enemy]!;
    st.numberY[i] = st.enemyY[n.enemy]! - 0.5 - life * 0.7;
    st.numberAlpha[i] = life < 0.6 ? 1 : (1 - life) / 0.4;
    st.numberValue[i] = 10 + Math.floor(hashUnit(m.seed, 2, n.id, turn) * 990);
  });

  const ringLife = (frame % m.ringPeriod) / m.ringPeriod;
  st.ringRadius = ringLife * m.ringMaxRadius;
  st.ringAlpha = 1 - ringLife;
  return st;
}
