// What the tests of a level's scene share: the windows of Phase 1 read from the showcase config, a recording
// sink for the parts of the draw table, and a small made-up run (a state moved by hand from tick to tick, with
// events), the same every time it is made. No module of the rules runs here.
import config from 'virtual:showcase-config';
import { hashUnit } from '../../../src/core/rng';
import { settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DevScene } from '../../../src/scenes/level/dev/demo-state';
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

/**
 * The stand-in of a thing as the scene lays it: its row's parts, and where the thing is a solid that gives
 * way (kinds.ts, DrawItem.seenThrough) each of them at that share of its strength.
 */
export function layRow(it: DrawItem, sink: PictureSink): void {
  const share = it.seenThrough;
  if (share === undefined) { rowOf(it.kind).parts(it, sink); return; }
  rowOf(it.kind).parts(it, { ...sink, add: (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => sink.add(shape, x, y, sx, sy, rot, colour, alpha * share, p0, p1) });
}

/** A copy of a list of the model: the model uses its items again at the next call. */
export function copy(list: readonly DrawItem[]): DrawItem[] {
  return list.map((it) => ({ ...it }));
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
