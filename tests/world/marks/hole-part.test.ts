// A SHAPE OF NO GROUND HAS NO PART (hole.ts, partIn; the keeper's rows O2686 and O2699, the mutation sweep
// of src/world/marks/, a head a group: hole.ts, group 18).
// The file's own words: "Else lays its part through `lay`, in pieces side by side ..., nothing where none
// is left, and gives false." What is left of a shape is laid where its ground is MORE than the least, and
// the least is a share of the shape's own ground. The sweep left the changed copy that lays it where its
// ground is AT LEAST the least, and no test of the list failed on it: no shape of the tests has no ground.
// Here a box of no width, a box of no height and a triangle of no height are each crossed by a line: their
// ground is 0, the least is 0, and nothing may be laid of them.
import { describe, expect, it, vi } from 'vitest';
import { partIn } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Line = readonly [number, number, number];
type Piece = { shape: string; sx: number; sy: number };

/** What partIn says and lays of a unit shape at the middle, unturned, inside some lines. */
function part(shape: 'tri' | 'box', sx: number, sy: number, lines: readonly Line[]): { whole: boolean; pieces: Piece[]; ground: number } {
  const pieces: Piece[] = [];
  const lay: Lay = (s, _x, _y, psx, psy) => {
    pieces.push({ shape: s, sx: psx, sy: psy });
  };
  const whole = partIn(lay, shape, 0, 0, sx, sy, 0, lines);
  // A unit box is its two sizes, a unit triangle the half of them.
  const ground = pieces.reduce((sum, p) => sum + Math.abs(p.sx * p.sy) * (p.shape === 'tri' ? 0.5 : 1), 0);
  return { whole, pieces, ground };
}

/** Every place whose x is at most 0.25; every place whose y is at most 0.2. */
const LEFT: Line = [1, 0, 0.25];
const LOW: Line = [0, 1, 0.2];

describe('hole.ts, partIn: a shape of no ground', () => {
  it('the test\'s ground: a box and a triangle with ground, crossed by a line, lay their part and no more', () => {
    const box = part('box', 1, 1, [LEFT]);
    expect(box.whole).toBe(false);
    expect(box.pieces.length).toBeGreaterThan(0);
    expect(box.ground).toBeCloseTo(0.75, 9);
    // The triangle's point is at 0.5, its foot at -0.5: left of 0.25 lies all but a point of a quarter of its height.
    const tri = part('tri', 1, 1, [LEFT]);
    expect(tri.whole).toBe(false);
    expect(tri.pieces.length).toBeGreaterThan(0);
    expect(tri.ground).toBeCloseTo(0.5 - 0.5 * 0.25 * 0.25, 9);
  });

  it('a box of no width that a line crosses lays nothing', () => {
    const got = part('box', 0, 1, [LOW]);
    expect(got.whole).toBe(false);
    expect(got.pieces).toEqual([]);
  });

  it('a box of no height that a line crosses lays nothing', () => {
    const got = part('box', 1, 0, [LEFT]);
    expect(got.whole).toBe(false);
    expect(got.pieces).toEqual([]);
  });

  it('a triangle of no height that a line crosses lays nothing', () => {
    const got = part('tri', 0, 1, [LOW]);
    expect(got.whole).toBe(false);
    expect(got.pieces).toEqual([]);
  });

  it('a shape of no ground that lies inside the lines is said whole and nothing is laid: the caller lays it as it came', () => {
    const got = part('box', 0, 1, [[0, 1, 2]]);
    expect(got.whole).toBe(true);
    expect(got.pieces).toEqual([]);
  });
});
