// What the tests of a level's scene share: the windows of Phase 1 read from the showcase config, a recording
// sink for the parts of the draw table, and a small made-up run (a state moved by hand from tick to tick, with
// events), the same every time it is made. No module of the rules runs here.
import config from 'virtual:showcase-config';
import type { Container } from 'pixi.js';
import { hashUnit } from '../../../src/core/rng';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DevScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_TURN } from '../../../src/scenes/level/dim';
import { CAP_SHOWN, CAP_TURN, SMOKE_SHOWN, SMOKE_TURN } from '../../../src/scenes/level/ground-step';
import { SHAPE_LIVE, SHAPE_REACH, WEAPON_SHAPE_PHASES, isGroundShape } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { rowOf } from '../../../src/scenes/level/table';
import type { PictureSink, ShapeName } from '../../../src/scenes/level/table';

/** The three windows of Phase 1 (work/PHASE-1-MAP.md), by their names in config/showcase.json. */
export const PHASE_1_WINDOWS = ['wide', 'ipad', 'phoneUpright'] as const;

export function windowPx(name: string): { width: number; height: number } {
  const w = config.windows[name];
  if (!w) throw new Error(`config/showcase.json has no window "${name}"`);
  return { width: w.width, height: w.height };
}

export function aspectOf(name: string): number {
  const w = windowPx(name);
  return w.width / w.height;
}

/**
 * The picture that shows the ground looks' one texture (src/scenes/level/ground-cap.ts) for the layer `layer`
 * of the picture's box `box`: the box's children stand [the cap's turn, the layer, the cap's turn, the cap's
 * picture]. Throws by name where they stand otherwise.
 */
export function capShownOf(box: Container, layer: Container): Container {
  const kids = box.children as Container[];
  const at = kids.indexOf(layer);
  const labels = at < 0 ? [] : [kids[at - 1]?.label, kids[at + 1]?.label, kids[at + 2]?.label];
  if (labels[0] !== CAP_TURN || labels[1] !== CAP_TURN || labels[2] !== CAP_SHOWN) throw new Error(`About the ground looks' layer the picture's box holds [${labels.join(', ')}], not [${CAP_TURN}, ${CAP_TURN}, ${CAP_SHOWN}]`);
  return kids[at + 2]!;
}

/**
 * The picture that shows the smoke's own texture (src/scenes/level/view.ts, SMOKE_LAYER; kit/addenda/049) for
 * the smoke's layer `layer` of the picture's box `box`: about it the box's children stand [the smoke's turn,
 * the picture of the ground looks' texture, the layer, the smoke's turn, the smoke's picture]. Throws by name
 * where they stand otherwise.
 */
export function smokeShownOf(box: Container, layer: Container): Container {
  const kids = box.children as Container[];
  const at = kids.indexOf(layer);
  const labels = at < 0 ? [] : [kids[at - 2]?.label, kids[at - 1]?.label, kids[at + 1]?.label, kids[at + 2]?.label];
  if (labels[0] !== SMOKE_TURN || labels[1] !== CAP_SHOWN || labels[2] !== SMOKE_TURN || labels[3] !== SMOKE_SHOWN) throw new Error(`About the smoke's layer the picture's box holds [${labels.join(', ')}], not [${SMOKE_TURN}, ${CAP_SHOWN}, ${SMOKE_TURN}, ${SMOKE_SHOWN}]`);
  return kids[at + 2]!;
}

/** True for a child of a picture's box that is of the ground looks' cap (its two turns, its picture) and no part of the list. */
export function ofTheCap(c: Container): boolean {
  return c.label === CAP_TURN || c.label === CAP_SHOWN;
}

/**
 * The children of a box that are the list's parts as they were asked: the dim's turns left out (dim.ts) and,
 * with them, what the dim lays about its bit in a picture that holds a mark or a missile: the marks laid for
 * the bit (between the turns `write` and `written`) and a run's second laying at the share (between `in` and
 * `off`). A hidden turn is of an older picture and turns nothing. What the dim lays is held by
 * dim-view.test.ts; since row O2162 the stand-in of a ground look is laid so too.
 */
export function asAsked(kids: readonly Container[]): Container[] {
  const out: Container[] = [];
  let dims = false;
  for (const c of kids) {
    if (typeof c.label === 'string' && c.label.startsWith(DIM_TURN)) {
      if (!c.visible) continue;
      const mode = c.label.slice(DIM_TURN.length + 1);
      if (mode === 'write' || mode === 'in') dims = true;
      else if (mode === 'written' || mode === 'off') dims = false;
      continue;
    }
    if (!dims) out.push(c);
  }
  return out;
}

export interface Part {
  shape: ShapeName;
  x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number; p1: number;
}

/** A picture part as a painter laid it. */
export interface Pic {
  frame: string;
  x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean;
}

/** A sink that keeps what was laid: the shapes, the pictures, and both in the order they were laid. */
export function recorder(): { sink: PictureSink; parts: Part[]; pictures: Pic[]; order: ('shape' | 'picture')[] } {
  const parts: Part[] = [];
  const pictures: Pic[] = [];
  const order: ('shape' | 'picture')[] = [];
  return {
    parts, pictures, order,
    sink: {
      add: (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); order.push('shape'); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add = false) => { pictures.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add }); order.push('picture'); },
    },
  };
}

/** The stand-in of a thing as the scene lays it: its row's parts. A stand-in of a solid is its foot alone and never gives way. */
export function layRow(it: DrawItem, sink: PictureSink): void {
  rowOf(it.kind).parts(it, sink);
}

/**
 * The knight turned to a side as the rider's step turns him when he rides level: the side his picture shows
 * (`rider.facing`) AND State's word of the direction last ridden (`rider.dir`), which is what his forward
 * weapons and the scene's aim go by (kit/addenda/036, rules 1, 2 and 4; src/scenes/level/aim.ts).
 */
export function rideLevel(state: State, side: 1 | -1): void {
  state.rider.facing = side;
  state.rider.dir = { x: side, y: 0 };
}

/** A copy of a list of the model: the model uses its items again at the next call. */
export function copy(list: readonly DrawItem[]): DrawItem[] {
  return list.map((it) => ({ ...it }));
}

/**
 * A list without a weapon's shape listed ONCE MORE as its reach on the ground (kinds.ts,
 * SHAPES_REACH_UNDER_THE_MARKS: the Greatsword's sector, the starter's): what is left is every thing's first
 * listing, for a test that is about that one. sword-reach-ground.test.ts holds the second listing itself.
 */
export function firsts<T extends { kind: DrawItem['kind']; state?: DrawItem['state'] }>(list: readonly T[]): T[] {
  return list.filter((it) => !(it.kind === 'shape' && it.state === SHAPE_REACH));
}

export interface MadeRun {
  dev: DevScene;
  /** Move the state one tick on and give the events of that tick. */
  step(): SimEvent[];
}

/** A run made by hand: the same moves and the same events every time, from whole numbers alone. */
export function madeRun(window: string = PHASE_1_WINDOWS[0]): MadeRun {
  const dev = demoScene(aspectOf(window));
  const state: State = dev.state;
  const stride = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
  const weapon = state.meta.start.loadout.starter;
  let n = 0;
  return {
    dev,
    step() {
      n++;
      state.clock.tick++;
      const tick = state.clock.tick;
      const events: SimEvent[] = [];
      const rider = state.rider;
      rider.prev = { ...rider.pos };
      rider.pos = { x: rider.pos.x + stride, y: rider.pos.y + stride * (hashUnit(n, 1) - 0.5) };
      state.view.x = rider.pos.x;
      state.view.y = rider.pos.y;
      for (const e of state.enemies) {
        e.prev = { ...e.pos };
        e.pos = { x: e.pos.x + stride * (hashUnit(e.id, n, 2) - 0.3), y: e.pos.y + stride * (hashUnit(e.id, n, 3) - 0.5) };
        if (hashUnit(e.id, n, 4) < 0.2) events.push({ type: 'enemyHit', tick, id: e.id, weapon, amount: e.maxHp * hashUnit(e.id, n, 5), crit: hashUnit(e.id, n, 6) < 0.5, pos: { ...e.pos } });
      }
      if (n % 3 === 0) events.push({ type: 'riderHit', tick, class: 'Hit', raw: 1, taken: 1, attack: 'made run', from: -1 });
      if (n % 4 === 0) events.push({ type: 'pickupCollected', tick, kind: n % 8 === 0 ? 'gem' : 'food', amount: 1, pos: { x: rider.pos.x + stride, y: rider.pos.y } });
      if (n % 5 === 0) events.push({ type: 'levelEarned', tick, level: n });
      if (n % 6 === 0) {
        const last = state.enemies[state.enemies.length - 1]!;
        events.push({ type: 'enemyKilled', tick, id: last.id, body: last.body, form: last.form, weapon, credit: true, pos: { ...last.pos } });
        state.enemies.pop();
      }
      if (n % 7 === 0) addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'made run', class: 'Heavy', phase: 'tell', shape: { kind: 'circle', x: rider.pos.x, y: rider.pos.y, r: stride * 4 }, liveAt: tick + 5, endAt: tick + 8, once: false, own: {} });
      for (const h of state.hazards) if (h.attack === 'made run' && h.phase === 'tell' && tick >= h.liveAt) h.phase = 'live';
      state.hazards = state.hazards.filter((h) => h.attack !== 'made run' || tick < h.endAt);
      return events;
    },
  };
}

/**
 * The phase a shape of that look is laid in where a test asks of the ground: the phase it hits in, and for a
 * look that leaves the ground in it (kinds.ts, isSprungSnare: a snare that has sprung) the last of the rules'
 * phases it lies on the ground in. A look that is no ground look by the look alone: the phase it hits in.
 */
export function groundPhase(look: string): (typeof WEAPON_SHAPE_PHASES)[number] {
  return [...WEAPON_SHAPE_PHASES].reverse().find((p) => isGroundShape(look, undefined, undefined, p)) ?? SHAPE_LIVE;
}
