// THE WORDS OF A RAISED BARRIER'S ITEM THAT THE FLOORS' PAINTER LAYS THE PIKE ROW BY (the lead's mail of Dec 5,
// 2026, 9:03 AM MT, (4): the floors' builder "is told to agree the items words with you BEFORE he types one";
// his picks of 9:05 AM MT and the scene's yes of 9:14 AM MT).
// (1) THE RIDER'S SEGMENT (game-plan/ENEMIES-lords.md l.87; the rules' Barrier.passing holding RIDER_PASSING;
//     the lead: "the clumps whose foot lies inside the riders footprint are not laid while that segment is
//     non-solid to him, and rise by the rises keys once he has left it"): while the rules say the knight
//     passes, the item says `state: 'passing'` and `hole`, a square about his drawn place in the hole's own
//     habit (x = x2, y = y2 his place, size = size2 = rider_body_radius_L, angle 0), new each picture; from
//     the first tick he passes no longer, `state` undefined, `stateSince` that tick and `hole` kept as it
//     last stood, until the barrier ends. A barrier he never stood in says none of the three.
// (2) THE BAND UNDER THE PIKES (the lead: "a flat layer under every body"; kit/REQUESTS.md R116's habit, one
//     way and no second): the barrier listed ONCE MORE, the same item with the form `foot`, after the ground
//     and before the danger marks, where a painter of its own answers for (solid, barrier, foot), and laid
//     by that painter alone. With no such painter the list holds no such item: nothing of today's picture moves.
// No number of the game is typed: every length is read from the data or is the test's own (named).
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { RIDER_PASSING, addHazard } from '../../../src/sim/contract/index';
import type { Barrier, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { BARRIER } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { standsWhole } from '../../../src/scenes/level/stood-cut';
import { layItem } from '../../../src/scenes/level/table';
import { BARRIER_FOOT_FORM, BARRIER_PASSING, isBarrierFoot } from '../../../src/scenes/level/wall-foot';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** The test's row: this many of its radius long. No number of the game. */
const LONG = 24;
/** Ticks far enough off that a test's mark or barrier neither lands nor ends in it. No number of the game. */
const FAR_TICKS = 100_000;
/** How far from the row the test's solid of the level stands, in the row's radius: inside every window. No number of the game. */
const NEAR = 6;
/** How far the knight is moved in a tick of the test, as a share of his radius. No number of the game. */
const STEP = 1 / 2;
const WHITE = 0xffffff;
const R = settingNumber('rider_body_radius_L');

const named: [string, string][] = [];
function paint(look: string, form: string, painter: WorldPainter): void {
  register('solid', look, form, painter);
  named.push([look, form]);
}
afterEach(() => {
  for (const [look, form] of named.splice(0)) unregister('solid', look, form);
});

interface Bed { state: State; model: SceneModel; barrier: Barrier }

/** The demo state of a window with no body, mark nor solid, the scene ticked once, then one long barrier raised under the knight's place and shown at the next tick. */
function bed(window: string): Bed {
  const state = demoScene(aspectOf(window)).state;
  state.enemies = [];
  state.hazards = [];
  state.field.solids = [];
  state.field.barriers = [];
  const model = new SceneModel();
  model.tick(state, []);
  const r = settingNumber('prop_small_radius_L');
  const at = state.rider.pos;
  // As the field lays one (src/sim/field/barriers.ts, raiseBarrier: ids falling from -1).
  const barrier: Barrier = { id: -1, class: 'barrier', owner: 'boss', until: state.clock.tick + FAR_TICKS, shape: { kind: 'capsule', x: at.x, y: at.y, hx: (LONG * r) / 2 - r, hy: 0, r } };
  state.field.barriers = [barrier];
  const b = { state, model, barrier };
  tick(b);
  return b;
}
function tick(b: Bed): void {
  b.state.clock.tick++;
  b.model.tick(b.state, []);
}
/** The knight moved by `dx` in this tick: where he was is his place of the tick before. */
function ride(b: Bed, dx: number): void {
  const rider = b.state.rider;
  rider.prev = { ...rider.pos };
  rider.pos = { x: rider.pos.x + dx, y: rider.pos.y };
}
const rows = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid' && it.look === BARRIER);
const square = (x: number, y: number): DrawItem['hole'] => ({ x, y, x2: x, y2: y, size: R, size2: R, angle: 0 });

describe('the rider\'s segment of a raised barrier (ENEMIES-lords.md l.87; the floors\' builder\'s words of Dec 5, 2026, 9:05 AM MT)', () => {
  it('while the rules say the knight passes: state passing and a square hole about his drawn place, new each picture; then stateSince and the hole kept as it last stood', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      // Not yet said to pass: none of the three.
      const before = rows(copy(b.model.list(b.state, 1)));
      expect(before.length, window).toBeGreaterThan(0);
      for (const it of before) expect([it.state, it.stateSince, it.hole], window).toEqual([undefined, undefined, undefined]);
      b.barrier.passing = [RIDER_PASSING];
      ride(b, R * STEP);
      tick(b);
      const rider = b.state.rider;
      // Each picture between two ticks: his place as it is drawn.
      for (const a of [0, 1 / 2, 1]) {
        const x = rider.prev.x + (rider.pos.x - rider.prev.x) * a;
        const all = rows(copy(b.model.list(b.state, a)));
        expect(all.length).toBeGreaterThan(0);
        for (const it of all) {
          expect(it.state, window).toBe(BARRIER_PASSING);
          expect(it.stateSince).toBeUndefined();
          expect(it.hole).toEqual(square(x, rider.pos.y));
        }
      }
      // An enemy passes with him: the same.
      const other = placeBody(b.state, PHASE_1_BODIES[0]!, b.barrier.shape.x - R * LONG / 4, b.barrier.shape.y);
      b.barrier.passing = [other.id, RIDER_PASSING];
      ride(b, R * STEP);
      tick(b);
      const last = { x: rider.pos.x, y: rider.pos.y };
      expect(rows(copy(b.model.list(b.state, 1)))[0]!.hole).toEqual(square(last.x, last.y));
      // He has left it; the enemy passes on.
      b.barrier.passing = [other.id];
      ride(b, R * STEP);
      tick(b);
      const left = b.state.clock.tick;
      for (let i = 0; i < 3; i++) {
        const after = rows(copy(b.model.list(b.state, 1)));
        expect(after.length, window).toBeGreaterThan(0);
        for (const it of after) {
          expect(it.state, window).toBeUndefined();
          expect(it.stateSince).toBe(left);
          expect(it.hole).toEqual(square(last.x, last.y));
        }
        ride(b, R * STEP);
        tick(b);
      }
    }
  }, TEST_MS);

  it('the red control: a barrier only an enemy passes, and one nobody passes, say none of the three; a solid of the level says none', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const other = placeBody(b.state, PHASE_1_BODIES[0]!, b.barrier.shape.x - R * LONG / 4, b.barrier.shape.y);
    b.barrier.passing = [other.id];
    const s = b.barrier.shape;
    b.state.field.solids = [{ id: 1, class: 'small', shape: { kind: 'circle', x: s.x, y: s.y + s.r * NEAR, r: s.r } }];
    for (let i = 0; i < 3; i++) {
      tick(b);
      const solids = copy(b.model.list(b.state, 1)).filter((it) => it.kind === 'solid');
      expect(solids.length).toBeGreaterThan(1);
      for (const it of solids) expect([it.state, it.stateSince, it.hole]).toEqual([undefined, undefined, undefined]);
    }
    b.barrier.passing = [];
    tick(b);
    const none = rows(copy(b.model.list(b.state, 1)));
    expect(none.length).toBeGreaterThan(0);
    for (const it of none) expect([it.state, it.stateSince, it.hole]).toEqual([undefined, undefined, undefined]);
  }, TEST_MS);

  it('a state shown by hand (a scene that never saw him enter) says the passing as it stands, and nothing after it', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    b.barrier.passing = [RIDER_PASSING];
    const fresh = new SceneModel();
    const rider = b.state.rider;
    const shown = rows(copy(fresh.list(b.state, 1)));
    expect(shown.length).toBeGreaterThan(0);
    for (const it of shown) {
      expect(it.state).toBe(BARRIER_PASSING);
      expect(it.hole).toEqual(square(rider.pos.x, rider.pos.y));
    }
    b.barrier.passing = [];
    const bare = rows(copy(fresh.list(b.state, 1)));
    expect(bare.length).toBeGreaterThan(0);
    for (const it of bare) expect([it.state, it.stateSince, it.hole]).toEqual([undefined, undefined, undefined]);
  }, TEST_MS);
});

describe('the foot of a raised barrier: listed once more under every mark and body where a painter of its own answers (R116\'s habit)', () => {
  const lays: WorldPainter = (it, sink) => sink.add('disc', it.x, it.y, it.size, it.size, 0, WHITE, 1);

  it('with no painter named for the foot the list holds no foot: a barrier is one item, as before (a painter of every form is no painter of the foot)', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    expect(rows(copy(b.model.list(b.state, 1))).map((it) => it.form)).toEqual(['']);
    paint(ANY, ANY, lays);
    expect(rows(copy(b.model.list(b.state, 1))).filter(isBarrierFoot).length).toBe(0);
  }, TEST_MS);

  it('with one: the same item with the form foot, after the ground and before every mark and every body, carrying the barrier\'s ticks and the rider\'s segment', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      paint(BARRIER, BARRIER_FOOT_FORM, lays);
      const s = b.barrier.shape;
      const t = b.state.clock.tick;
      // A mark and a body on it, the knight in it.
      addHazard(b.state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: s.x, y: s.y, r: s.r }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
      placeBody(b.state, PHASE_1_BODIES[0]!, s.x - R * LONG / 4, s.y - s.r);
      b.barrier.passing = [RIDER_PASSING];
      tick(b);
      const list = copy(b.model.list(b.state, 1));
      const feet = list.filter(isBarrierFoot);
      const stands = rows(list).filter((it) => !isBarrierFoot(it));
      expect(feet.length, window).toBe(1);
      expect(stands.length).toBeGreaterThan(0);
      const foot = feet[0]!;
      const at = list.indexOf(foot);
      expect(at).toBeGreaterThan(list.findIndex((it) => it.kind === 'ground'));
      for (const kind of ['hazard', 'warning', 'enemy', 'rider'] as const) {
        const first = list.findIndex((it) => it.kind === kind);
        if (kind !== 'warning') expect(first, `${window}: the bed holds a ${kind}`).toBeGreaterThan(-1);
        if (first > -1) expect(at, `${window}: under the first ${kind}`).toBeLessThan(first);
      }
      for (const it of stands) expect(list.indexOf(it)).toBeGreaterThan(at);
      // The same item but for the form (and what a standing one says of its giving way).
      const same = (it: DrawItem): unknown[] => [it.kind, it.id, it.look, it.x, it.y, it.x2, it.y2, it.size, it.since, it.until, it.state, it.stateSince, it.hole];
      expect(same(foot)).toEqual(same(stands[0]!));
      expect(foot.form).toBe(BARRIER_FOOT_FORM);
      expect(foot.state).toBe(BARRIER_PASSING);
      expect([foot.gives, foot.givePart]).toEqual([undefined, undefined]);
      // It lies flat: it is no standing thing for the cut of a mark's line, and the one above it is.
      expect(standsWhole(foot)).toBe(false);
      expect(standsWhole(stands[0]!)).toBe(true);
      // Gone with the barrier.
      b.state.field.barriers = [];
      tick(b);
      expect(copy(b.model.list(b.state, 1)).filter(isBarrierFoot).length).toBe(0);
    }
  }, TEST_MS);

  it('the foot is laid by the painter named for it and by nothing else: no stand-in, and not by a painter of every form', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    paint(BARRIER, BARRIER_FOOT_FORM, lays);
    const foot = copy(b.model.list(b.state, 1)).find(isBarrierFoot)!;
    expect(foot).toBeDefined();
    const own = recorder();
    layItem(foot, own.sink);
    expect(own.parts.length).toBe(1);
    for (const [look, form] of named.splice(0)) unregister('solid', look, form);
    const bare = recorder();
    layItem(foot, bare.sink);
    expect(bare.parts.length + bare.pictures.length).toBe(0);
    paint(ANY, ANY, lays);
    const every = recorder();
    layItem(foot, every.sink);
    expect(every.parts.length + every.pictures.length).toBe(0);
  }, TEST_MS);
});
