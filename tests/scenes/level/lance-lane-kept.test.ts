// THE LANCE'S LANE IS KEPT AS LONG AS THE THRUST WAS LIVE, AND STAYS IN THE WORLD (the effects' painter's ask
// of Dec 6, 2026, 10:38 AM MT, row 2: "[LANCE_LOOK, 'capsule'] kept for the thrust's own live time (8 ticks
// by the rules' data today, read by its name, not typed), as the mutation line's circle already has its own
// kept time ... a kept lane stays IN THE WORLD where it lay on its last live tick and does not turn or travel
// with him"; the lead's yes of 10:37 AM MT: "YOUR PICK YES: the kept length is the shape's own told life ...,
// no row of the data typed; the kept lane stays in the world where it lay on its last live step, held by a
// test, and does not turn with him").
// THE LENGTH: the ticks the rules told the lane live for, both ends counted (its `until` less its `from`, and
// the tick of `from` itself: the jab's 8 of the ask), read off the shape, so the jab and the couched thrust
// are each kept their own time.
// RED before the row: the lane was kept the scene's short time (kinds.ts, SHAPE_KEPT_S), as every shape.
// The state is the scene's demo state with shapes laid by hand as the Lance lays them (src/sim/weapons/
// knight_lance.ts: the lane from the knight on the direction last ridden, laid anew on every live tick); the
// lives are the rules' own times of the two thrusts, read from the data. The rule reads no view: the bed is
// laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { greatsword } from '../../../src/sim/weapons/greatsword';
import { knightLance, lanceTimes } from '../../../src/sim/weapons/knight_lance';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { LANCE_LOOK, SHAPES_KEPT_THEIR_LIFE, SHAPE_KEPT_S, isShapeKeptItsLife, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
const R = riderRadius();
/** The lane's length and half width, in the knight's radii: the test's own. */
const LANE = { long: 6, half: 0.5 } as const;
/** A made-up run that reads no file: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const KEPT_TEST_MS = 60_000;
/** The scene's short time, in ticks: what every other shape is kept. */
const SHORT = ticksOf(SHAPE_KEPT_S);
/** The ids of the shapes laid here, by what each is. */
const ID = { lane: 1, otherLane: 2, disc: 3 } as const;
/** Two lengths are one where they part by less than this share of a L: the sums' own rounding, no length of the game. */
const SAME = 1e-9;

interface Seen { tick: number; alpha: number; item: DrawItem }

/** The ticks the rules tell the thrust's lane live for (knight_lance.ts: from the hit window's first tick to its last). */
function liveTicks(couched: boolean): number {
  const times = lanceTimes(couched);
  return ticksOf(times.to) - ticksOf(times.from);
}

/**
 * A thrust ridden: the lane laid from the knight on his way on every live tick while he rides right, then
 * gone from the rules' list while he turns down the screen and rides on. What was listed of each shape at
 * every tick and place between two ticks, the lane as the rules laid it on its last live tick, and that tick.
 */
function ride(couched: boolean): { seen: Record<number, Seen[]>; last: AnyShape & { kind: 'capsule' }; until: number; live: number; end: number; rode: number } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state: State = dev.state;
  state.shapes = [];
  const model = new SceneModel();
  model.tick(state, dev.events);
  const live = liveTicks(couched);
  const from = state.clock.tick + 1;
  const until = from + live - 1;
  const stride = settingNumber('knight_ride_speed_L_s') / settingNumber('sim_step_hz');
  const seen: Record<number, Seen[]> = { [ID.lane]: [], [ID.otherLane]: [], [ID.disc]: [] };
  let last: (AnyShape & { kind: 'capsule' }) | undefined;
  const start = { ...state.rider.pos };
  // Bound: the live ticks, the longer of the two kept times, and two ticks more.
  const end = until + Math.max(live, SHORT) + 2;
  while (state.clock.tick < end) {
    state.clock.tick++;
    state.run.gateTick++;
    const tick = state.clock.tick;
    const way = tick <= until ? { x: 1, y: 0 } : { x: 0, y: 1 };
    state.rider.prev = { ...state.rider.pos };
    state.rider.pos = { x: state.rider.pos.x + way.x * stride, y: state.rider.pos.y + way.y * stride };
    state.rider.dir = way;
    if (way.x !== 0) state.rider.facing = 1;
    state.shapes = [];
    if (tick <= until) {
      const { x, y } = state.rider.pos;
      const lane: AnyShape & { kind: 'capsule' } = { kind: 'capsule', x0: x, y0: y, x1: x + way.x * R * LANE.long, y1: y + way.y * R * LANE.long, r: R * LANE.half };
      const shape = (id: number, weapon: string, s: AnyShape): WeaponShape => ({ id, slot: 0, weapon, form: 'base', from, until, phase: 'live', shape: s });
      state.shapes.push(shape(ID.lane, knightLance.id, lane));
      // RED CONTROLS: the same lane of another weapon; a shape of the Lance's look that is no lane.
      state.shapes.push(shape(ID.otherLane, greatsword.id, { ...lane }));
      state.shapes.push(shape(ID.disc, knightLance.id, { kind: 'circle', x, y, r: R }));
      last = lane;
    }
    model.tick(state, []);
    for (const alpha of ALPHAS) {
      // Each lane's first listing: the Lance's is listed once more as its reach (lance-band-ground.test.ts).
      for (const it of firsts(copy(model.list(state, alpha)))) if (it.kind === 'shape' && seen[it.id] !== undefined) seen[it.id]!.push({ tick, alpha, item: it });
    }
  }
  return { seen, last: last!, until, live, end, rode: Math.hypot(state.rider.pos.x - start.x, state.rider.pos.y - start.y) };
}

/** The ticks after `until` on which the shape was listed, at every place between two ticks alike. */
function keptTicks(seen: readonly Seen[], until: number): number[] {
  const ticks = [...new Set(seen.filter((s) => s.tick > until).map((s) => s.tick))].sort((a, b) => a - b);
  for (const t of ticks) expect(seen.filter((s) => s.tick === t).length, `tick ${t}: listed at every place between two ticks`).toBe(ALPHAS.length);
  return ticks;
}

describe('the Lance\'s lane is kept as long as the thrust was live, where it lay', () => {
  it('names the one row, the Lance\'s look by the rules\' own id with the kind of a lane, and the bed bites: a thrust is live for another count of ticks than the scene\'s short time', () => {
    expect(LANCE_LOOK).toBe(knightLance.id);
    expect(SHAPES_KEPT_THEIR_LIFE.map(([look, shape]) => `${look} ${shape}`)).toEqual([`${knightLance.id} capsule`]);
    expect(isShapeKeptItsLife(knightLance.id, 'capsule')).toBe(true);
    expect(isShapeKeptItsLife(knightLance.id, 'circle')).toBe(false);
    expect(isShapeKeptItsLife(greatsword.id, 'capsule')).toBe(false);
    for (const couched of [false, true]) {
      expect(liveTicks(couched), `couched ${couched}`).toBeGreaterThan(0);
      expect(liveTicks(couched), `couched ${couched}`).not.toBe(SHORT);
    }
  }, KEPT_TEST_MS);

  it('the jab and the couched thrust: the lane is listed on for the ticks it was live, both ends counted, with `endAt` its last live tick and `keptUntil` that many after; another weapon\'s lane and the Lance\'s own circle are kept the scene\'s short time (RED CONTROL)', () => {
    for (const couched of [false, true]) {
      const r = ride(couched);
      const where = `couched ${couched}`;
      const kept = keptTicks(r.seen[ID.lane]!, r.until);
      // Every tick from the one after its last live tick, `live` of them, one after another; none after.
      expect(kept, where).toEqual(Array.from({ length: r.live }, (_, k) => r.until + 1 + k));
      expect(r.end, `${where}: the ride goes on past the kept time`).toBeGreaterThan(r.until + r.live);
      for (const s of r.seen[ID.lane]!.filter((o) => o.tick > r.until)) {
        expect(s.item.endAt, `${where}, tick ${s.tick}`).toBe(r.until);
        expect(s.item.keptUntil, `${where}, tick ${s.tick}`).toBe(r.until + r.live);
      }
      // While it is live no kept word stands on it.
      for (const s of r.seen[ID.lane]!.filter((o) => o.tick <= r.until)) expect(s.item.keptUntil, `${where}, tick ${s.tick}`).toBeUndefined();
      for (const id of [ID.otherLane, ID.disc]) {
        expect(keptTicks(r.seen[id]!, r.until), `${where}, shape ${id}`).toEqual(Array.from({ length: SHORT }, (_, k) => r.until + 1 + k));
        for (const s of r.seen[id]!.filter((o) => o.tick > r.until)) expect(s.item.keptUntil, `${where}, shape ${id}, tick ${s.tick}`).toBe(r.until + SHORT);
      }
    }
  }, KEPT_TEST_MS);

  it('the kept lane stays in the world where it lay on its last live tick: it neither travels nor turns with him while he rides on and turns', () => {
    for (const couched of [false, true]) {
      const r = ride(couched);
      const where = `couched ${couched}`;
      const kept = r.seen[ID.lane]!.filter((o) => o.tick > r.until);
      expect(kept.length, where).toBe(r.live * ALPHAS.length);
      // The bed bites: he rode on, more than the lane is wide, and turned.
      expect(r.rode, where).toBeGreaterThan(R * LANE.half);
      for (const s of kept) {
        const at = `${where}, tick ${s.tick}, alpha ${s.alpha}`;
        expect(Math.abs(s.item.x - r.last.x0), at).toBeLessThan(SAME);
        expect(Math.abs(s.item.y - r.last.y0), at).toBeLessThan(SAME);
        expect(Math.abs(s.item.x2 - r.last.x1), at).toBeLessThan(SAME);
        expect(Math.abs(s.item.y2 - r.last.y1), at).toBeLessThan(SAME);
        expect(s.item.size, at).toBe(r.last.r);
        expect(s.item.shape, at).toBe('capsule');
      }
    }
  }, KEPT_TEST_MS);
});
