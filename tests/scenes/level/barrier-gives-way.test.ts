// A RAISED BARRIER GIVES WAY AS THE STANDING SOLIDS DO, AND ITS ITEM CARRIES ITS TICKS (the lead's ruling of
// Dec 5, 2026, 8:29 AM MT, on the knight's painter's row of Castellan Vane's pike wall, V3): "(1) A RAISED
// BARRIER GIVES WAY as the standing solids do: your pick ... (a barrier gives way to nothing) is changed by
// my ruling: walk barriers in decideGives, the foot whole, the part over it thinned in the columns a body
// lies behind. The painters sheet shows the knight gone behind the row without it. (2) THE ITEM OF A RAISED
// BARRIER carries the tick it was raised and the tick it ends, so that the painter can lay the rise and sink
// the row over its last 9 ticks while it still blocks".
// The giving itself is held by tests/scenes/level/solid-gives-way.test.ts on a solid of the level; this file
// holds that a barrier is walked the same way: to the knight, to a living body, to a danger mark, a long row
// only in the columns the thing lies behind, and to nothing where no painter lays it a picture over its foot.
// PICK held here (src/sim/contract/types.ts, Barrier: the rules hold a barrier's `until` and no tick of its
// raise): `since` is the tick the scene first saw it, read from two ticks that follow each other; on a
// barrier the scene never saw come (a state shown by hand) it is undefined.
// No number of the game is typed: every length is a solid's radius of the data or the test's own (named).
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, State } from '../../../src/sim/contract/index';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { drawnHeightL } from '../../../src/scenes/level/bodies';
import { BARRIER, riderRadius, solidGivesS, solidOverKnightShare, solidSeenThroughShare } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** The test's picture of a round barrier: this many of its radius wide about its middle and this many high over its anchor. No number of the game. */
const WIDE = 6;
const HIGH = 8;
/** The test's row: this many of its radius long, its picture as long. No number of the game. */
const LONG = 24;
/** Ticks far enough off that a test's mark or barrier neither lands nor ends in it. No number of the game. */
const FAR_TICKS = 100_000;
const LAID = 0.75;
const WHITE = 0xffffff;

let painted = false;
afterEach(() => {
  if (painted) unregister('solid', ANY, ANY);
  painted = false;
});

/** The test's painter of a solid: a tall picture with its foot on the anchor; a row's as long as the row. */
const tall: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const wide = item.x2 !== 0 ? 2 * (Math.abs(item.x2) + item.size) : WIDE * item.size;
  sink.picture('a test', item.x, item.y, wide, HIGH * item.size, 0, WHITE, LAID, 0.5, 1);
};

interface Bed { state: State; model: SceneModel; barrier: Barrier }

/** The demo state of a window, emptied of bodies, marks and solids, with the scene ticked once, and then one barrier raised south-east of the knight and shown at the next tick. */
function bed(window: string, long = false, paint = true): Bed {
  if (paint) {
    register('solid', ANY, ANY, tall);
    painted = true;
  }
  const state = demoScene(aspectOf(window)).state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  state.field.solids = [];
  state.field.barriers = [];
  const model = new SceneModel();
  model.tick(state, []);
  const r = settingNumber('prop_small_radius_L');
  // As the field lays one (src/sim/field/barriers.ts, raiseBarrier: ids falling from -1).
  const barrier: Barrier = {
    id: -1, class: 'barrier', owner: 'boss', until: state.clock.tick + FAR_TICKS,
    shape: long ? { kind: 'capsule', x: v.x, y: v.y + v.h / 4, hx: (LONG * r) / 2 - r, hy: 0, r } : { kind: 'circle', x: v.x + v.w / 4, y: v.y + v.h / 8, r },
  };
  state.field.barriers = [barrier];
  const b = { state, model, barrier };
  tick(b);
  return b;
}

function tick(b: Bed): void {
  b.state.clock.tick++;
  b.model.tick(b.state, []);
}
/** As many ticks as a solid takes to give way whole, and one more. */
function settle(b: Bed): void {
  for (let i = 0; i <= ticksOf(solidGivesS()); i++) tick(b);
}
const listOf = (b: Bed): DrawItem[] => copy(b.model.list(b.state, 1));
const rows = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid' && it.look === BARRIER);
const underOf = (list: DrawItem[]): number[] | undefined => { const g = rows(list)[0]!.gives; return g ? [...g.under] : undefined; };
const SHARE = solidSeenThroughShare();

describe('a raised barrier gives way as the standing solids do (the lead\'s ruling of Dec 5, 2026, 8:29 AM MT)', () => {
  it('(c) the knight behind it is not gone behind the row: its foot under him, the part over it once more right after him at the knight\'s share; before it the barrier is one item, whole', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const long of [false, true]) {
        const b = bed(window, long);
        const s = b.barrier.shape;
        const stand = (x: number, y: number): DrawItem[] => {
          b.state.rider.pos = { x, y };
          b.state.rider.prev = { x, y };
          settle(b);
          return listOf(b);
        };
        const riderAt = (list: DrawItem[]): number => list.map((it) => it.kind).lastIndexOf('rider');
        let list = stand(s.x, s.y - s.r - riderRadius());
        const two = rows(list);
        expect(two.map((it) => it.givePart), `${window}, long ${long}`).toEqual(['under', 'over']);
        expect(list.indexOf(two[0]!)).toBeLessThan(riderAt(list));
        expect(list.indexOf(two[1]!)).toBe(riderAt(list) + 1);
        // Where he stands nothing of the part over the foot is left in its own place; after him it stands at the knight's share.
        expect(Math.min(...two[0]!.gives!.under)).toBe(0);
        expect(Math.max(...two[1]!.gives!.over)).toBe(solidOverKnightShare());
        // A row: the columns far from him stand whole (the ruling: "thinned in the columns a body lies behind").
        if (long) expect(Math.max(...two[0]!.gives!.under)).toBe(1);
        list = stand(s.x, s.y + s.r + riderRadius());
        expect(rows(list).length).toBe(1);
        expect(rows(list)[0]!.gives).toBeUndefined();
        expect(list.indexOf(rows(list)[0]!)).toBeLessThan(riderAt(list));
      }
    }
  }, TEST_MS);

  it('(b) and (a): a row gives way to a living body hidden whole behind it, only in the columns it lies behind, and a round block to none; both to a danger mark under the part over the foot', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const long of [false, true]) {
        const b = bed(window, long);
        const s = b.barrier.shape;
        const what = `${window}, long ${long}`;
        // The knight before it, south of its anchor: he asks nothing of it.
        b.state.rider.pos = { x: s.x, y: s.y + s.r + riderRadius() };
        b.state.rider.prev = { ...b.state.rider.pos };
        settle(b);
        expect(rows(listOf(b))[0]!.gives, what).toBeUndefined();
        const spec = PHASE_1_BODIES[0]!;
        const behind = placeBody(b.state, spec, s.x, s.y - s.r * 2);
        // The test's picture holds a body's picture whole with room to spare, or it proves nothing.
        expect(drawnHeightL(behind.radius)).toBeLessThan(WIDE * s.r);
        expect(drawnHeightL(behind.radius)).toBeLessThan((HIGH - 2) * s.r);
        settle(b);
        let under = underOf(listOf(b));
        if (long) {
          expect(under, `${what}: a body behind it`).toBeDefined();
          expect(Math.min(...under!), `${what}: a body behind it`).toBe(SHARE);
          expect(Math.max(...under!), `${what}: the row's far columns`).toBe(1);
        } else {
          // THE FALLEN BLOCK (the lead's ruling of Dec 5, 2026, 9:03 AM MT, (3)): "it does NOT thin over a body
          // behind it (it stands lower than a rider and must be seen whole in a crowd), while the pike row DOES
          // give way". PICK held here (the rules' Barrier says no word of what it is): a raised solid with no
          // spine is the block.
          expect(under, `${what}: a body behind the block`).toBeUndefined();
        }
        b.state.enemies = [];
        settle(b);
        expect(rows(listOf(b))[0]!.gives, `${what}: whole again`).toBeUndefined();
        // A danger mark behind the picture's upper half.
        const t = b.state.clock.tick;
        addHazard(b.state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x: s.x, y: s.y - (HIGH * s.r) / 2, r: s.r }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
        settle(b);
        under = underOf(listOf(b));
        expect(under, `${what}: a mark behind it`).toBeDefined();
        expect(Math.min(...under!), `${what}: a mark behind it`).toBe(SHARE);
        if (long) expect(Math.max(...under!), `${what}: the row's far columns`).toBe(1);
      }
    }
  }, TEST_MS);

  it('(1) with no painter the scene lays a barrier\'s foot alone, which never gives way: the knight behind it leaves it one whole item', () => {
    const b = bed(PHASE_1_WINDOWS[0], true, false);
    const s = b.barrier.shape;
    b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
    b.state.rider.prev = { ...b.state.rider.pos };
    settle(b);
    const list = listOf(b);
    expect(rows(list).length).toBe(1);
    expect(rows(list)[0]!.gives).toBeUndefined();
  }, TEST_MS);
});

describe('the item of a raised barrier carries the tick it was raised and the tick it ends (the same ruling, (2))', () => {
  it('`since` is the tick the scene first saw it and `until` the rules\' own, on every picture while it stands and on both items of one the knight is behind; a barrier the scene never saw come says no `since`', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const raised = b.state.clock.tick;
    const s = b.barrier.shape;
    for (let i = 0; i < 3; i++) {
      const it = rows(listOf(b))[0]!;
      expect(it.since).toBe(raised);
      expect(it.until).toBe(b.barrier.until);
      tick(b);
    }
    // The rules move its end (an owner that holds it longer): the item says the state's.
    b.barrier.until += 1;
    tick(b);
    expect(rows(listOf(b))[0]!.until).toBe(b.barrier.until);
    b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
    b.state.rider.prev = { ...b.state.rider.pos };
    settle(b);
    const two = rows(listOf(b));
    expect(two.length).toBe(2);
    for (const it of two) expect([it.since, it.until]).toEqual([raised, b.barrier.until]);
    // A second one raised later says its own tick.
    const second: Barrier = { id: b.barrier.id - 1, class: 'barrier', owner: 'boss', until: b.state.clock.tick + FAR_TICKS, shape: { kind: 'circle', x: s.x - s.r * WIDE * 2, y: s.y, r: s.r } };
    b.state.field.barriers = [second, b.barrier];
    tick(b);
    const later = rows(listOf(b)).find((it) => it.id === second.id)!;
    expect(later.since).toBe(b.state.clock.tick);
    expect(later.since).toBeGreaterThan(raised);
    // A state shown by hand: a new scene that never saw it come.
    const fresh = new SceneModel();
    fresh.tick(b.state, []);
    for (const it of copy(fresh.list(b.state, 0)).filter((o) => o.kind === 'solid' && o.look === BARRIER)) {
      expect(it.since).toBeUndefined();
      expect(it.until).toBeGreaterThan(b.state.clock.tick);
    }
    // A solid of the level says neither.
    b.state.field.solids = [{ id: 1, class: 'small', shape: { kind: 'circle', x: s.x, y: s.y + s.r * WIDE, r: s.r } }];
    tick(b);
    const level = copy(b.model.list(b.state, 0)).find((o) => o.kind === 'solid' && o.look === 'small')!;
    expect([level.since, level.until]).toEqual([undefined, undefined]);
  }, TEST_MS);
});
