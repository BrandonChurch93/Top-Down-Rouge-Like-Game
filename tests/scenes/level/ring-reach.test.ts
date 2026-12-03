// The dev page's measure of a solid prop against a ring's wall (src/scenes/level/dev/ring-reach.ts), which
// the still of the faint ring near a prop is read with: the three sides, a round prop and a long one, and
// the measure against the rules' own ruling of where a ring locks (src/sim/boss/index.ts, ringSpot;
// kit/addenda/007-a-ring-and-the-solids.md, rule 2). Every length is the data's or made of the data's.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { Solid, SolidShape } from '../../../src/sim/contract/index';
import { ringSpot } from '../../../src/sim/boss/index';
import { atRing, reachOf } from '../../../src/scenes/level/dev/ring-reach';

const R = settingNumber('boss_arena_radius_L');
const CLEAR = settingNumber('way_out_clear_L');
const KEEP = settingNumber('boss_arena_slide_keep_inside_L');
const SMALL = settingNumber('prop_small_radius_L');
const MEDIUM = settingNumber('prop_medium_radius_L');
const LONG = proseNumber('prop_long_length_L');
const DEEP = proseNumber('prop_long_depth_L');
// The long prop's spine half and its radius, as solidCapsule makes them.
const HALF = (LONG - DEEP) / 2;
const THICK = DEEP / 2;
const QUARTER = Math.PI / 2;
// A slack of the arithmetic for a prop that stands at the very limit: no number of the game. The rules'
// own (EDGE of src/sim/boss/index.ts) is not exported; this one is wider than it and far under any size
// of the game.
const SLACK = Math.sqrt(Number.EPSILON);

const solid = (shape: SolidShape, id: number): Solid => ({ id, class: shape.kind === 'capsule' ? 'long' : 'medium', shape });

describe('a solid prop against a ring', () => {
  it('reads a round prop by its radius and a long one by its spine', () => {
    const round = reachOf(solidCircle(R, 0, MEDIUM), 0, 0);
    expect(round.near).toBeCloseTo(R - MEDIUM);
    expect(round.far).toBeCloseTo(R + MEDIUM);
    // A long prop that points at the middle: its two round ends are its nearest and its farthest.
    const along = reachOf(solidCapsule(R, 0, LONG, DEEP, 0), 0, 0);
    expect(along.near).toBeCloseTo(R - LONG / 2);
    expect(along.far).toBeCloseTo(R + LONG / 2);
    // The same prop turned across: its side is nearest, its two ends are equally far.
    const across = reachOf(solidCapsule(R, 0, LONG, DEEP, QUARTER), 0, 0);
    expect(across.near).toBeCloseTo(R - THICK);
    expect(across.far).toBeCloseTo(Math.hypot(R, HALF) + THICK);
    // The middle on the spine: nothing is nearer than the prop itself.
    expect(reachOf(solidCapsule(0, 0, LONG, DEEP, 0), HALF / 2, 0).near).toBeCloseTo(-THICK);
  });

  it('tells the three sides, the gap, the depth and the pocket of rule 2', () => {
    // Whole outside, a gap of the clear width: no pocket, however near.
    const out = atRing(solidCircle(R + SMALL + CLEAR, 0, SMALL), 0, 0, R, CLEAR);
    expect(out.side).toBe('outside');
    expect(out.gapL).toBeCloseTo(CLEAR);
    expect(out.depthL).toBe(0);
    expect(out.pocket).toBe(false);
    // On the wall: crossed, as deep as its radius, a pocket.
    const on = atRing(solidCircle(0, R, MEDIUM), 0, 0, R, CLEAR);
    expect(on.side).toBe('crossed');
    expect(on.gapL).toBe(0);
    expect(on.depthL).toBeCloseTo(MEDIUM);
    expect(on.pocket).toBe(true);
    // Crossed by a little: the depth is the lesser reach past the wall.
    const edge = atRing(solidCircle(R + MEDIUM - CLEAR, 0, MEDIUM), 0, 0, R, CLEAR);
    expect(edge.side).toBe('crossed');
    expect(edge.depthL).toBeCloseTo(Math.min(CLEAR, 2 * MEDIUM - CLEAR));
    // Inside, half the clear width from the wall: a pocket. Inside, twice it: none.
    const near = atRing(solidCircle(R - MEDIUM - CLEAR / 2, 0, MEDIUM), 0, 0, R, CLEAR);
    expect(near.side).toBe('inside');
    expect(near.gapL).toBeCloseTo(CLEAR / 2);
    expect(near.pocket).toBe(true);
    const deep = atRing(solidCircle(R - MEDIUM - 2 * CLEAR, 0, MEDIUM), 0, 0, R, CLEAR);
    expect(deep.side).toBe('inside');
    expect(deep.gapL).toBeCloseTo(2 * CLEAR);
    expect(deep.pocket).toBe(false);
    // A ring round another spot: the same prop, the ring moved with it.
    const moved = atRing(solidCircle(CLEAR + R - MEDIUM - CLEAR / 2, KEEP, MEDIUM), CLEAR, KEEP, R, CLEAR);
    expect(moved.side).toBe('inside');
    expect(moved.gapL).toBeCloseTo(CLEAR / 2);
  });

  it('counts a pocket round the knight where the rules slide the ring, and none where they leave it', () => {
    const knight = { x: 0, y: 0 };
    const cases: { shape: SolidShape; slides: boolean }[] = [
      { shape: solidCircle(R + SMALL + CLEAR, 0, SMALL), slides: false },
      { shape: solidCircle(R - MEDIUM - 2 * CLEAR, 0, MEDIUM), slides: false },
      { shape: solidCircle(0, R, MEDIUM), slides: true },
      { shape: solidCircle(R - MEDIUM - CLEAR / 2, 0, MEDIUM), slides: true },
      { shape: solidCapsule(R, 0, LONG, DEEP, QUARTER), slides: true },
      { shape: solidCapsule(R - THICK - CLEAR / 2, 0, LONG, DEEP, QUARTER), slides: true },
      { shape: solidCapsule(R + LONG, 0, LONG, DEEP, 0), slides: false },
    ];
    for (const [i, c] of cases.entries()) {
      const props = [solid(c.shape, i)];
      expect(atRing(c.shape, knight.x, knight.y, R, CLEAR).pocket, `case ${i}`).toBe(c.slides);
      const spot = ringSpot(props, knight, R, CLEAR, KEEP);
      const slid = Math.hypot(spot.x - knight.x, spot.y - knight.y) > 0;
      expect(slid, `case ${i}: the rules' ring`).toBe(c.slides);
      // Where the rules put the ring, this measure finds the wall no deeper in the prop than the slack of
      // the arithmetic, and a prop inside no nearer the wall than the clear width but by that slack.
      const there = atRing(c.shape, spot.x, spot.y, R, CLEAR);
      expect(there.depthL, `case ${i}: the wall in the prop`).toBeLessThanOrEqual(SLACK);
      if (there.side === 'inside') expect(there.gapL, `case ${i}: the gap inside`).toBeGreaterThanOrEqual(CLEAR - SLACK);
    }
  });
});
