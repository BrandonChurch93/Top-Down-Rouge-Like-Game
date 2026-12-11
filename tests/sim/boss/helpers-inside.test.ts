// ROW O3143 (the lead's bb74 (5), Dec 11, 2026, 9:12 AM MT, from the core math builder's finding): the
// helper named `inside` of tests/sim/boss/helpers.ts answers "does this place lie in this shape" for the
// boss's tests, and `held`, `groundOf` and `untold` stand on it. The rules' own readers read a box of no
// length (hx and hy both nothing; shapeBox of two equal ends makes one) as its MIDDLE POINT ALONE: its half
// width has no side to lie along (inShape of src/sim/boss/lords/geometry.ts; src/sim/rider/geometry.ts,
// boxTouchesRider's pick; the lead's order of Dec 3, 2026, 4:12 PM MT, BUILD-32B 3 (c)). The helper read such
// a box as a round of its half width, so a clause that asked it about one could pass or fail wrongly.
//
// The rule this file holds: the helper answers every place of every kind of shape as inShape answers it with
// no grow. inShape is the measure here, not the thing measured.
//
// THE EDGE TO THE LAST BIT (measured Dec 11, 2026, while this file was written): on the very end edge of a
// box aslant the helper and the rule may differ by the last bit of a root (the helper's Math.hypot of the two
// halves against the rule's own root of src/core/math: one bit apart for a half of three and three). An edge
// to the last bit is no reading of a shape, so the lattice below is laid with no place on such an edge: the
// box aslant has an end half a grain off the lattice, and the sectors' straight edges run through no place.
//
// No number of the game is typed here: the shapes are the test's own, in lengths of the test.
import { describe, expect, it, vi } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape, HazardShape, HoledShape, Vec } from '../../../src/sim/contract/index';
import { inShape } from '../../../src/sim/boss/lords/geometry';
import { groundOf, held, inside, untold } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests ask shapes alone: no
 * fixture, no loop. No number of the game.
 */
const SHAPE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: SHAPE_TEST_MS });

/** The lengths of the test's own shapes: not numbers of the game. */
const HALF_WIDTH = 2;
const INNER = 2;
const OUTER = 4;
/** The grain of the sampled ground and of the lattice: a limit of the test. */
const GRAIN = 1 / 4;
/** How far the lattice reaches from the world's zero, each way: a limit of the test. */
const REACH = 6;
/** The middle of the box of no length: a place of the grid, off the world's zero. */
const MIDDLE: Vec = { x: 1, y: -1 };

/** A box of no length: two equal ends, a half width that is not nothing. */
const point = shapeBox(MIDDLE.x, MIDDLE.y, MIDDLE.x, MIDDLE.y, HALF_WIDTH);
/** A place well within the half width of that box's middle, and not the middle. */
const beside: Vec = { x: MIDDLE.x + HALF_WIDTH / 2, y: MIDDLE.y };

/** A sector's facing and half angle in radians: no straight edge of it runs through a place of the lattice. */
const FACING = 2;
const HALF_ANGLE = 1 / 2;

const ring: AnyShape = { kind: 'ring', x: 0, y: 0, rInner: INNER, rOuter: OUTER };
const holedBy = (hole: BoxShape): HoledShape => ({ kind: 'holed', of: ring, hole });

/** Every kind of shape a hazard may carry, each by its name for the list of the differences. */
const shapes: [string, HazardShape][] = [
  ['a box along x', shapeBox(-OUTER, 1, OUTER, 1, HALF_WIDTH / 2)],
  ['a box aslant', shapeBox(-INNER, -OUTER, OUTER, INNER + GRAIN / 2, HALF_WIDTH / 2)],
  ['a box of no length', point],
  ['a box of no length and no width', shapeBox(MIDDLE.x, MIDDLE.y, MIDDLE.x, MIDDLE.y, 0)],
  ['a circle', { kind: 'circle', x: MIDDLE.x, y: MIDDLE.y, r: OUTER }],
  ['a ring', ring],
  ['a sector from its point', { kind: 'sector', x: MIDDLE.x, y: MIDDLE.y, rInner: 0, rOuter: OUTER, dir: FACING, halfAngle: HALF_ANGLE }],
  ['a sector with an inner edge', { kind: 'sector', x: 0, y: 0, rInner: INNER, rOuter: OUTER, dir: 0 - FACING, halfAngle: HALF_ANGLE }],
  ['a capsule', { kind: 'capsule', x0: -INNER, y0: -INNER, x1: OUTER, y1: 1, r: HALF_WIDTH / 2 }],
  ['a capsule of no length', { kind: 'capsule', x0: MIDDLE.x, y0: MIDDLE.y, x1: MIDDLE.x, y1: MIDDLE.y, r: HALF_WIDTH }],
  ['a ring with a strip cut out', holedBy(shapeBox(0, 0, OUTER * 2, 0, HALF_WIDTH / 4))],
  ['a ring with a box of no length cut out', holedBy(shapeBox(INNER + 1, 0, INNER + 1, 0, HALF_WIDTH / 4))],
];

/** The places of the lattice: a square grid of the grain about the world's zero. */
function lattice(): Vec[] {
  const out: Vec[] = [];
  const steps = REACH / GRAIN;
  for (let i = 0 - steps; i <= steps; i++) for (let j = 0 - steps; j <= steps; j++) out.push({ x: i * GRAIN, y: j * GRAIN });
  return out;
}

describe('the helper `inside` reads a shape as the rules\' own reader does (row O3143)', () => {
  it('a box of no length is its middle point alone: its middle is in, a place within its half width is not', () => {
    expect(inShape(point, MIDDLE)).toBe(true);
    expect(inShape(point, beside)).toBe(false);
    expect(inside(point, MIDDLE)).toBe(true);
    expect(inside(point, beside)).toBe(false);
  });

  it('held, groundOf and untold stand on that reading: the box of no length holds and tells its middle alone', () => {
    expect(held([{ shape: point }], MIDDLE)).toBe(true);
    expect(held([{ shape: point }], beside)).toBe(false);
    expect(groundOf(point, GRAIN)).toEqual([MIDDLE]);
    // A round of the half width about the same middle hurts ground the box of no length never told.
    const round: AnyShape = { kind: 'circle', x: MIDDLE.x, y: MIDDLE.y, r: HALF_WIDTH };
    const notTold = untold([point], round, GRAIN);
    expect(notTold.length).toBe(groundOf(round, GRAIN).length - 1);
    expect(notTold).toContainEqual(beside);
  });

  it('over a lattice, every kind of shape: no place is answered otherwise than inShape answers it with no grow', () => {
    const places = lattice();
    const differences: string[] = [];
    let asked = 0;
    let within = 0;
    for (const [name, shape] of shapes) {
      for (const p of places) {
        asked += 1;
        const rule = inShape(shape, p);
        if (rule) within += 1;
        if (inside(shape, p) !== rule) differences.push(`${name} at (${p.x}, ${p.y}): the rule says ${rule}`);
      }
    }
    // The lattice is no empty measure: it asks places in and places out of the shapes.
    expect(within).toBeGreaterThan(0);
    expect(within).toBeLessThan(asked);
    expect(differences).toEqual([]);
  });
});
