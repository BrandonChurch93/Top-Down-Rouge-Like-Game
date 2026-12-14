// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 7 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): one line of the frame's reading of a solid's edge (src/sim/boss/index.ts, grownEdges) that a
// change stood on through the lists, held here by a scene that turns red with that change (MEASURED, see the
// record). Tests alone; no line of src.
//
// A CAPSULE OF NO LENGTH IS ITS ROUND (src/sim/contract/solids.ts, solidCapsule: a capsule is given by its
// whole length and its depth, the round ends inside the length, and one as long as it is deep is a capsule
// still, its spine a point). Its edge grown by a distance is the one circle: it has no sides. The sweep's
// change let such a solid through to the sides (`!(half > 0)` to `!(half >= 0)`), where the way along a
// spine of no length is no way at all, and the two sides came out as lines of no place. Where the ring
// locks (ringSpot) every spot of every edge is weighed, and where no spot in reach is free of a pocket a
// spot of no place was taken: the ring locked nowhere. No prop of the game is such a capsule today (the
// Long prop's length and depth are the plan's two sizes, the walls' are a map's side long); the shape is
// one the contract makes, so the frame reads it.
// The scenes: a solid given once as a circle and once as the capsule of no length of the same radius, in
// each turn of its spine; the ring's spot is a place, and the same place for both. First a solid as wide
// as the ring round the knight himself, so that every spot in the slide's reach has its pocket; then a prop
// of the game's own width where the ring's wall would cross it, so that the ring slides.
//
// No number of the game is typed: every size is read by name, and the turns are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { ringSpot } from '../../../src/sim/boss/index';
import { solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture } from './helpers';

/** The limit of a test of this file, in ms: it reads the data and asks a function of the frame; no number of the game. */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const TURN = Math.PI * 2;
/** The turns of the spine and of the prop's place round the knight: the test's own. */
const TURNS = [0, TURN / 8, TURN / 3, TURN / 2, (TURN * 7) / 10];

const DATA = bossFixture().data;
const R = DATA.number('boss_arena_radius_L');
const CLEAR = DATA.number('way_out_clear_L');
const KEEP = DATA.number('boss_arena_slide_keep_inside_L');

/** The two givings of one round solid: the circle, and the capsule as long as it is deep, its spine turned. */
function both(c: Vec, radius: number, turn: number): { round: Solid; capsule: Solid } {
  const capsule: Solid = { id: 1, class: 'medium', shape: solidCapsule(c.x, c.y, radius * 2, radius * 2, turn) };
  // The scene is what it says: a spine of no length.
  if (capsule.shape.kind !== 'capsule') throw new Error('the capsule is no capsule');
  expect(Math.abs(capsule.shape.hx)).toBe(0);
  expect(Math.abs(capsule.shape.hy)).toBe(0);
  return { round: { id: 1, class: 'medium', shape: solidCircle(c.x, c.y, radius) }, capsule };
}

const isPlace = (p: Vec): boolean => Number.isFinite(p.x) && Number.isFinite(p.y);

describe('the ring\'s spot beside a capsule of no length (index.ts, grownEdges and ringSpot; solids.ts, solidCapsule; the sweep of row O3041)', () => {
  it('a solid as wide as the ring round the knight: every spot in reach has its pocket, and the ring locks at a place, the same for the circle and for the capsule of no length', () => {
    const knight = { x: R / 3, y: -R / 5 };
    for (const turn of TURNS) {
      const { round, capsule } = both(knight, R, turn);
      const spot = ringSpot([round], knight, R, CLEAR, KEEP);
      const got = ringSpot([capsule], knight, R, CLEAR, KEEP);
      expect(isPlace(spot), `turn ${turn}`).toBe(true);
      expect(isPlace(got), `turn ${turn}: (${got.x}, ${got.y})`).toBe(true);
      expect(got, `turn ${turn}`).toEqual(spot);
    }
  });

  it('a prop of the game\'s own width where the ring\'s wall would cross it: the ring slides to a place, the same for the circle and for the capsule of no length', () => {
    const knight = { x: -R / 4, y: R / 6 };
    const radius = DATA.number('prop_medium_radius_L');
    let slid = 0;
    for (const where of TURNS) {
      for (const turn of TURNS) {
        const { round, capsule } = both(at(knight, where, R), radius, turn);
        const spot = ringSpot([round], knight, R, CLEAR, KEEP);
        const got = ringSpot([capsule], knight, R, CLEAR, KEEP);
        expect(isPlace(got), `the prop at turn ${where}, its spine ${turn}: (${got.x}, ${got.y})`).toBe(true);
        expect(got.x, `the prop at turn ${where}, its spine ${turn}`).toBeCloseTo(spot.x);
        expect(got.y, `the prop at turn ${where}, its spine ${turn}`).toBeCloseTo(spot.y);
        if (spot.x !== knight.x || spot.y !== knight.y) slid += 1;
      }
    }
    // The scene is what it says: the ring slid.
    expect(slid).toBeGreaterThan(0);
  });
});
