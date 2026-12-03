// The dev page of the painted bodies (index.html): the scene of the build (createLevelScene of
// src/scenes/level/index.ts) on the one render path of the build (src/core/renderer.ts), shown a run of the
// real rules (createSim of src/sim/index.ts with the modules of the registry) which this page rides by inputs
// alone. Nothing here is the scene's: the scene asks `lookFor`, the painter lays frames, the scene's own sink
// draws them. The page reads no clock. On `window.bodiesDev`:
//   startRun, rideTo, show, png   the run and its picture;
//   load()        the game's own way in: `installBodies()` names the painters and the sheets' `enter` loads the
//                 packs that the sheets' packer made of assets-src/ (here from out/work/bodies/pack/);
//   paint(mode)   the painted bodies' lines in the register: 'off', 'on' (what the rules say today: a body
//                 moves, and flashes when hit) or 'hook' (the page itself says when each body plays its
//                 card's attack, on the card's times, until R7 of kit/REQUESTS.md brings the state from the rules);
//   strip(...)    one body alone on a flat ground, drawn by the same painter through a sink of the page's own:
//                 one figure a moment asked;
//   bodies        each painted body: its id, its part, its attack's card and times, its clips' lengths.
// Nothing here is in the built site, and nothing here is a number of the game: the page's own choices are named.
import { Application, Container, Sprite } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { settingNumber } from '../../../data/index';
import { CAP_ROW_NAMES, STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../sim/index';
import { createLevelScene } from '../../../scenes/level/index';
import type { LevelView } from '../../../scenes/level/view';
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { enemyAttackNumber } from '../../../data/index';
import { ticksOf } from '../../../sim/contract/ticks';
import { enter, entered, frame, frameInfo, register, unregister } from '../../index';
import { attackAt, clipsOf } from '../clip';
import type { Moment } from '../clip';
import { PAINTED, installBodies } from '../index';
import { bodyOfPlan } from '../plan';
import { regularBody, regularPainter } from '../regular';

/** Where still.mjs tells the packer to write; the packs the body reads: its keys and the shadow all bodies share. */
const PACK_BASE = '/out/work/bodies/pack/';
const PACKS = [...new Set([...PAINTED.map((b) => b.pack), 'common'])];
const BOAR = PAINTED[0]!;

/** The game's own way in: the painters named by `installBodies`, the packs entered by the sheets' `enter`. */
async function load(): Promise<{ named: number; entered: string[]; pxPerL: number }> {
  const named = installBodies();
  for (const name of PACKS) await enter(name, PACK_BASE);
  const json = (await (await fetch(`${PACK_BASE}${BOAR.pack}/pack.json`)).json()) as { pxPerL: number };
  return { named, entered: PACKS.filter((n) => entered(n)), pxPerL: json.pxPerL };
}

/** The page's own: how far apart two bodies of neighbouring ids begin their attack, as a share of the cycle. */
const APART = 0.381966;

/** One painted body as the page holds it: the game's painter, the first attack of its card, and the page's cycle. */
function pageBody(b: (typeof PAINTED)[number]) {
  const body = regularBody(b.id, b.part);
  const real = regularPainter(body, frameInfo);
  const hook = clipsOf(bodyOfPlan(b.id)).attacks.values().next().value!;
  /** The attack from its tell to the end of its cooldown, in ticks: the card's own times (src/data). */
  const cycle = hook.times.tell + hook.times.strike + hook.times.recovery + ticksOf(enemyAttackNumber(hook.times.card, 'cooldown_s'));
  /** The moment the page says a body is in, where the rules do not say yet: an attack every cycle, each body apart by its id. */
  const hookMoment = (id: number, now: number): Partial<Moment> => {
    const t = (((now + id * APART * cycle) % cycle) + cycle) % cycle;
    const a = attackAt(hook, t);
    return a.state === 'move' ? {} : { state: a.state, until: now + a.left, card: hook.card };
  };
  const hooking: WorldPainter = (it, s) => real({ ...it, ...hookMoment(it.id, s.now ?? 0) } as WorldItem, s);
  return { ...b, body, real, hook, cycle, hooking };
}
const BODIES = PAINTED.map(pageBody);
const bodyOf = (id: string) => { const b = BODIES.find((x) => x.id === id); if (!b) throw new Error(`"${id}" is no painted body: ${BODIES.map((x) => x.id).join(', ')}`); return b; };
const asked = new Map<string, number>();
const counted = (id: string, p: WorldPainter): WorldPainter => (it, s) => { asked.set(id, (asked.get(id) ?? 0) + 1); p(it, s); };

/** 'off' takes the bodies' lines out of the register (the scene's stand-in shows); 'on' is the game's own line; 'hook' the page's. */
function paint(mode: 'off' | 'on' | 'hook'): void {
  for (const b of BODIES) {
    for (const form of b.forms) {
      if (mode === 'off') unregister('enemy', b.id, form);
      else register('enemy', b.id, form, counted(b.id, mode === 'hook' ? b.hooking : b.real));
    }
  }
}

// ---- the run: the real rules, ridden by inputs alone ----
const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let run: Sim | null = null;
/** The page's rider: seconds for one turn of his round. His way of riding, no number of the game. */
const ROUND_S = 9;

/** The inputs of one step: a slow round on the field; every overlay answered with its first choice. */
function inputs(state: State, hz: number): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay !== null) {
    if (state.run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
    if (overlay.kind === 'chest') {
      if (overlay.stage === 'reveal') return [{ type: 'skip' }];
      if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
      return [{ type: 'prompt', prompt: 'chestCollect' }];
    }
    if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
    if (overlay.cards.length === 0) return [{ type: 'skip' }];
    return [{ type: 'pick', position: 0 }];
  }
  const turn = (state.clock.tick / (ROUND_S * hz)) * 2 * Math.PI;
  // `+ 0` so that no minus zero goes into an input.
  return [{ type: 'steer', x: Math.round(Math.cos(turn) * STEER_GRID) + 0, y: Math.round(Math.sin(turn) * STEER_GRID) + 0 }];
}

function need(): Sim {
  if (!run) throw new Error('No run is started: call bodiesDev.startRun first');
  return run;
}

/** Start a run of the real rules in this window's view. */
function startRun(row: string, seed: number): { w: number; h: number } {
  if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
  run = createSim({ ...firstRideStart(), view: viewOf(width / height) }, seed, row as CapRowName, buildModules());
  scene.reset();
  return { w: run.state.view.w, h: run.state.view.h };
}

/** Ride the run to `seconds` of the rules' clock; the scene is ticked with every step's events, as the app ticks it. */
function rideTo(seconds: number): { end: string; clockS: number; tick: number; enemies: number; boars: number; boarsInView: number; painted: Record<string, { all: number; inView: number }>; pxPerL: number } {
  const sim = need();
  const hz = settingNumber('sim_step_hz');
  let end = 'stepCap';
  // The most steps: twice the seconds asked, overlays included.
  for (let steps = 0; steps < 2 * seconds * hz; steps++) {
    if (sim.state.clock.tick >= seconds * hz) { end = 'reached'; break; }
    if (sim.state.run.end !== null) { end = 'runOver'; break; }
    const report = sim.step(inputs(sim.state, hz));
    scene.tick(sim.state, report.events);
  }
  const st = sim.state, v = st.view;
  const painted: Record<string, { all: number; inView: number }> = {};
  for (const b of BODIES) {
    const all = st.enemies.filter((e) => e.body === b.id);
    painted[b.id] = { all: all.length, inView: all.filter((e) => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2).length };
  }
  const first = painted[BOAR.id]!;
  return { end, clockS: st.clock.tick / hz, tick: st.clock.tick, enemies: st.enemies.length, boars: first.all, boarsInView: first.inView, painted, pxPerL: Math.max(width / v.w, height / v.h) };
}

/** One picture on the canvas; what the scene's view counted for it. */
function show(alpha: number): { parts: number; pool: number; dynamicShapes: number; pictures: number; standIns: number } {
  scene.setDiagnostic('none');
  scene.draw(need().state, alpha);
  stage.renderer.render(top);
  finish(stage);
  return { ...(scene as LevelView).counts(), standIns: scene.standIns().length };
}

/** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
function png(alpha: number): string {
  show(alpha);
  return canvas.toDataURL('image/png');
}

// ---- the strip: the body alone, through the same painter and a sink of the page's own ----
let app: Application | null = null;
const row = new Container();

/** One moment of the strip: a tick of the Hook from its tell's start, or a named moment of another clip. */
type StripMoment = { hook: number } | { walk: number } | { idle: number } | { arrival: number } | { hit: number } | { death: number };

function momentOf(b: (typeof BODIES)[number], m: StripMoment): { at: Partial<Moment>; now: number; flash: boolean } {
  const { hook, body } = b;
  const base = 1000 * b.cycle;
  if ('hook' in m) { const a = attackAt(hook, m.hook); return { at: a.state === 'move' ? {} : { state: a.state, until: base + m.hook + a.left, card: hook.card }, now: base + m.hook, flash: false }; }
  if ('walk' in m) return { at: {}, now: m.walk, flash: false };
  if ('idle' in m) return { at: { speed: 0 }, now: m.idle, flash: false };
  if ('arrival' in m) return { at: { since: base }, now: base + m.arrival, flash: false };
  if ('hit' in m) return { at: { hitAt: base }, now: base + m.hit, flash: m.hit < body.clips.motion.flashTicks };
  return { at: { deadAt: base }, now: base + m.death, flash: false };
}

/**
 * Draw the moments in a row at `px` pixels a L, enlarged `zoom` times (nearest pixel, so the game's own pixels
 * show), on a ground of one colour. Gives the PNG's data address and its size.
 */
async function strip(moments: StripMoment[], px: number, zoom: number, ground: number, facing: 1 | -1 = 1, id: string = BOAR.id): Promise<{ url: string; width: number; height: number; frames: string[] }> {
  const b = bodyOf(id);
  /** The page's own: the room a figure gets, in L (the keys' canvas is about one L wide). */
  const CELL_W = 1.1, CELL_H = 1.0, FOOT = 0.82;
  const w = Math.ceil(moments.length * CELL_W * px), h = Math.ceil(CELL_H * px);
  const alone = document.getElementById('strip') as HTMLCanvasElement;
  if (!app) { app = new Application(); await app.init({ canvas: alone, width: w, height: h, background: ground, antialias: false, preference: 'webgl', preserveDrawingBuffer: true }); app.stage.addChild(row); }
  app.renderer.resize(w, h);
  app.renderer.background.color = ground;
  row.removeChildren().forEach((c) => c.destroy());
  const frames: string[] = [];
  moments.forEach((m, i) => {
    const { at, now, flash } = momentOf(b, m);
    const sink: WorldSink = {
      now,
      add: () => { /* a painted body lays no shape */ },
      picture: (name, x, y, sx, sy, rot, tint, alpha, ax = 0.5, ay = 0.5) => {
        const t = frame(name);
        if (!t) return;
        const s = new Sprite(t);
        s.anchor.set(ax, ay);
        s.position.set(x * px, y * px);
        s.scale.set((sx * px) / t.width, (sy * px) / t.height);
        s.rotation = rot;
        s.tint = tint;
        s.alpha = alpha;
        row.addChild(s);
        if (!name.includes('/edge-') && !name.includes('/flash-') && !name.includes('shadow')) frames.push(name);
      },
    };
    const item = { kind: 'enemy', id: 0, x: (i + 0.5) * CELL_W, y: FOOT * CELL_H, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: b.id, form: 'regular', t: 0, value: 1, flags: flash ? 1 : 0, ...at } as WorldItem;
    b.real(item, sink);
  });
  app.renderer.render(app.stage);
  if (zoom === 1) return { url: alone.toDataURL('image/png'), width: w, height: h, frames };
  const big = document.createElement('canvas');
  big.width = w * zoom; big.height = h * zoom;
  const c = big.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.drawImage(alone, 0, 0, w * zoom, h * zoom);
  return { url: big.toDataURL('image/png'), width: w * zoom, height: h * zoom, frames };
}

const bodiesDev = {
  load, paint, strip, startRun, rideTo, show, png,
  bodies: BODIES.map(({ id, part, hook, cycle, body }) => ({
    id, part,
    hook: { card: hook.card, tell: hook.times.tell, strike: hook.times.strike, recovery: hook.times.recovery, cycle, keys: { windup: [...hook.windup.starts], strike: [...hook.strike.starts], recovery: [...hook.recovery.starts] } },
    clips: { move: body.clips.move.ticks, idle: body.clips.idle.ticks, arrival: body.clips.arrival.ticks, hit: body.clips.hit.ticks, death: body.clips.death.ticks },
  })),
  /** How many times each body's painter was asked since the last call of this. */
  asked(): Record<string, number> { const n = Object.fromEntries(BODIES.map((b) => [b.id, asked.get(b.id) ?? 0])); asked.clear(); return n; },
};

declare global {
  interface Window { bodiesDev: typeof bodiesDev }
}
window.bodiesDev = bodiesDev;
