// THE RING WALL SAYS THE SOLIDS THAT KEEP THEIR PLACE (src/contracts/world.ts, WorldItem.solids, the
// contract's e05eb983; the lead's loan of Dec 6, 2026, 4:16 PM MT and his order of 4:46 PM MT; his ruling of
// 12:49 AM MT, row (c): "a solid that cannot break keeps its place").
// WHAT IS HELD (src/scenes/level/model.ts, wallOf; wall-solids.ts):
//  - on the item of the kind `arenaWall` alone: the solids of the map (state.field.solids) that the ring did
//    not clear and whose body on the ground reaches the band of the wall (from the ring's radius to that and
//    boss_arena_band_L, from the ring's middle), in the field's order;
//  - each the five numbers of that solid's own item in the same picture: its middle, its radius, its half
//    spine (0, 0: round);
//  - never one a lord's ring cleared, never a raised barrier, none that stands clear of the band;
//  - none reaches: the word is absent, the wall as before the word;
//  - while the dead fight's band fades the wall says them still.
// Not a test of the view: the bed is laid at a view of 1 by name (ZOOM_NONE). Every number is read from the
// data or from the made state; the ways round the ring are the test's own, no number of the game.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { Barrier, Solid, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const WALL = 'arenaWall';
const FIVE = ['x', 'y', 'size', 'x2', 'y2'] as const;
/** The first id of the test's solids, over the demo's own; and the turn between two of them round the ring, in radians: the test's own. */
const FIRST_ID = 100;
const TURN = Math.PI / 16;

interface Laid { name: string; solid: Solid; reaches: boolean }
interface Made { state: State; model: SceneModel; laid: Laid[]; barrier: Barrier; band: number }

/**
 * A locked ring with the test's solids about its wall, each on a way of its own from the ring's middle, to
 * the right and to the left of it so that all stand in the window: `at` is how far its middle is from the
 * ring's middle.
 */
function made(only?: (name: string) => boolean): Made {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  const fight = state.boss;
  if (!fight || !fight.ring) throw new Error('the demo state holds no fight with a ring');
  const ring = fight.ring;
  fight.stage = 'fight';
  ring.locked = true;
  const band = proseNumber('boss_arena_band_L');
  const outer = ring.r + band;
  const small = settingNumber('prop_small_radius_L');
  const medium = settingNumber('prop_medium_radius_L');
  const length = proseNumber('prop_long_length_L');
  const depth = proseNumber('prop_long_depth_L');
  const half = (length - depth) / 2;
  // A long one that reaches by its end alone: its spine is longer than its radius.
  expect(half).toBeGreaterThan(depth / 2);
  expect(band).toBeGreaterThan(0);
  const laid: Laid[] = [];
  let n = 0;
  /** The way of the next solid: by turns to the right and to the left of the ring's middle, a turn apart. */
  const way = (): number => { const k = n++; return (k % 2 === 0 ? 0 : Math.PI) + (Math.floor(k / 2) - 2) * TURN; };
  const round = (name: string, cls: Solid['class'], at: number, r: number, reaches: boolean, cleared = false): void => {
    const a = way();
    const solid: Solid = { id: FIRST_ID + laid.length, class: cls, shape: solidCircle(ring.x + at * Math.cos(a), ring.y + at * Math.sin(a), r) };
    if (cleared) solid.clearedAt = state.clock.tick;
    laid.push({ name, solid, reaches });
  };
  /** A long one whose spine runs out from the ring's middle (`across` false) or across that way. */
  const long = (name: string, cls: Solid['class'], at: number, across: boolean, reaches: boolean): void => {
    const a = way();
    laid.push({ name, solid: { id: FIRST_ID + laid.length, class: cls, shape: solidCapsule(ring.x + at * Math.cos(a), ring.y + at * Math.sin(a), length, depth, across ? a + Math.PI / 2 : a) }, reaches });
  };
  round('a pillar on the wall\'s line', 'pillar', ring.r, small, true);
  round('a stone in the middle of the band', 'medium', ring.r + band / 2, medium, true);
  round('a stone inside whose foot reaches over the line', 'small', ring.r - small / 2, small, true);
  round('a stone outside whose foot reaches into the band', 'small', outer + small / 2, small, true);
  round('a stone inside, clear of the line', 'small', ring.r - 2 * small, small, false);
  round('a stone outside, clear of the band', 'small', outer + 2 * small, small, false);
  round('a stone that touches the line from inside and no more', 'small', ring.r - small, small, false);
  long('a long one inside that reaches the line by its end alone', 'long', ring.r - half, false, true);
  long('a long one inside, clear of the line', 'long', ring.r / 2, false, false);
  long('a wall of the map across the band', 'wall', ring.r + band / 2, true, true);
  round('a stone on the line that a lord\'s ring cleared', 'small', ring.r, small, false, true);
  const kept = only ? laid.filter((l) => only(l.name)) : laid;
  state.field.solids = kept.map((l) => l.solid);
  // A raised barrier on the wall's line: never one of the list.
  const a = way();
  const barrier: Barrier = { id: FIRST_ID + laid.length, class: 'barrier', shape: solidCircle(ring.x + ring.r * Math.cos(a), ring.y + ring.r * Math.sin(a), small), until: state.clock.tick + TEST_MS, owner: 'boss' };
  state.field.barriers = [barrier];
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, laid: kept, barrier, band };
}

const wallOf = (list: readonly DrawItem[]): DrawItem | undefined => list.find((o) => (o.kind as string) === WALL);
const fiveOf = (so: Solid): Record<(typeof FIVE)[number], number> => {
  const sh = so.shape;
  return { x: sh.x, y: sh.y, size: sh.r, x2: sh.kind === 'capsule' ? sh.hx : 0, y2: sh.kind === 'capsule' ? sh.hy : 0 };
};

describe('the ring wall says the solids that keep their place (WorldItem.solids on arenaWall)', () => {
  it('RED FIRST: the wall lists every solid of the map that reaches its band, in the field\'s order, each the five numbers of its own item; none that stands clear, none cleared, no barrier', () => {
    const m = made();
    for (const share of [0, 1 / 2, 1]) {
      const list = copy(m.model.list(m.state, share));
      const wall = wallOf(list);
      expect(wall).toBeDefined();
      const want = m.laid.filter((l) => l.reaches);
      expect(want.length).toBeGreaterThan(0);
      expect(want.length).toBeLessThan(m.laid.length);
      expect(wall!.solids, `the picture at ${share}`).toEqual(want.map((l) => fiveOf(l.solid)));
      // Each is the five numbers of that solid's own item in the same picture.
      wall!.solids!.forEach((one, k) => {
        const so = want[k]!.solid;
        const item = list.find((o) => o.kind === 'solid' && o.id === so.id && o.look === so.class);
        expect(item, want[k]!.name).toBeDefined();
        for (const key of FIVE) expect(one[key], `${want[k]!.name}, ${key}`).toBe(item![key]);
        expect(Object.keys(one)).toEqual([...FIVE]);
      });
      // The barrier stands in the picture and not in the list.
      expect(list.some((o) => o.kind === 'solid' && o.id === m.barrier.id)).toBe(true);
      expect(wall!.solids!.some((one) => one.x === m.barrier.shape.x && one.y === m.barrier.shape.y)).toBe(false);
      // On the wall alone: the ring's own item and every other say none.
      for (const o of list) if (o !== wall) expect(o.solids, o.kind).toBeUndefined();
    }
  }, TEST_MS);

  it('none reaches the band: the word is absent, the wall as before the word', () => {
    const m = made((name) => name.includes('clear') || name.includes('no more'));
    expect(m.laid.length).toBeGreaterThan(0);
    expect(m.laid.every((l) => !l.reaches)).toBe(true);
    const wall = wallOf(m.model.list(m.state, 0));
    expect(wall).toBeDefined();
    expect(wall!.solids).toBeUndefined();
    // And a field with no solid at all.
    m.state.field.solids = [];
    m.model.tick(m.state, []);
    expect(wallOf(m.model.list(m.state, 0))!.solids).toBeUndefined();
  }, TEST_MS);

  it('RED FIRST: a solid that comes to the band and one that the ring clears are said on the picture after; the dead fight\'s wall says them still', () => {
    const m = made((name) => name.includes('pillar') || name.includes('middle of the band'));
    const [pillar, stone] = m.laid;
    expect(wallOf(m.model.list(m.state, 0))!.solids).toEqual([fiveOf(pillar!.solid), fiveOf(stone!.solid)]);
    // The ring clears the stone (a lord's ring; Solid.clearedAt): it leaves the list at once.
    stone!.solid.clearedAt = m.state.clock.tick;
    m.model.tick(m.state, []);
    expect(wallOf(m.model.list(m.state, 0))!.solids).toEqual([fiveOf(pillar!.solid)]);
    // The boss dies and the rules let the fight go: the wall is listed while the band fades, and says the pillar still.
    const fight = m.state.boss!;
    m.state.clock.tick++;
    m.state.boss = null;
    m.model.tick(m.state, [{ type: 'bossKilled', tick: m.state.clock.tick, fight: fight.fight, card: fight.card, last: false }]);
    const wall = wallOf(m.model.list(m.state, 0));
    expect(wall).toMatchObject({ form: 'dead' });
    expect(wall!.solids).toEqual([fiveOf(pillar!.solid)]);
  }, TEST_MS);
});
