// WHAT COUNTS AS A SLICE WITH STRAIGHT SIDES IS JUDGED BY THE PIECE'S OWN SIZE (hole.ts, laid and evenSided; the
// keeper's rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts, group 10).
// evenSided lays four corners as a box and two triangles with a right corner where two of the sides run the
// same way and the middle of the one stands over the middle of the other, "the same" within a share of the
// piece's size: the longest of those two sides and the side from the first corner to the last. The sweep left
// three changed copies of that size and two of the line after it, and no test of the list failed on them:
// - the size read as the SHORTEST of the three: a slice with a long side whose other side is off by less
//   than the share of the long one is no slice any more, and comes out as eight triangles;
// - the third length read from the SUM of two corners' places: far from 0, 0 the size is the distance from
//   there, and a piece that is plainly no slice is laid as one, a box and triangles that do not cover it;
// - a piece of no area (its four corners on one line) laid as a box of no height.
// The pieces are handed over by a cutter of the test's own (the Cutter is the file's own seam: box-fade.ts and
// wall-cut.ts make cutters of their own), whole as written, so that no number of them comes from a cut.
import { describe, expect, it, vi } from 'vitest';
import { cut, type Cutter } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Piece { shape: string; x: number; y: number; sx: number; sy: number; rot: number }

/** What is laid for `piece` where a cutter leaves it of a box about x, y. */
function laidOf(piece: number[], x: number, y: number): Piece[] {
  const got: Piece[] = [];
  const lay: Lay = (s, px, py, psx, psy, prot) => { got.push({ shape: s, x: px, y: py, sx: psx, sy: psy, rot: prot }); };
  const cutter: Cutter = { meets: () => true, parts: () => [piece] };
  expect(cut(lay, cutter, 0.01, 'box', x, y, 8, 8, 0)).toBe(true);
  return got;
}

/** The ground the pieces cover: a box its two sizes, a unit triangle half of them. */
const ground = (got: Piece[]): number => got.reduce((sum, g) => sum + Math.abs(g.sx * g.sy) * (g.shape === 'box' ? 1 : 0.5), 0);

describe('hole.ts: four corners, two sides the same way and the one\'s middle over the other\'s', () => {
  it('a slice 4 long below and 2 above, its upper side off by 3e-9 at one end (under a billionth of the 4): one box and four triangles', () => {
    const got = laidOf([-2, 0, 2, 0, 1, 1 + 3e-9, -1, 1], 0, 0.5);
    expect(got.map((g) => g.shape)).toEqual(['box', 'tri', 'tri', 'tri', 'tri']);
    const box = got[0]!;
    expect(box.x).toBeCloseTo(0, 8);
    expect(box.y).toBeCloseTo(0.5, 8);
    expect(box.sx).toBeCloseTo(2, 8);
    expect(box.sy).toBeCloseTo(1, 8);
    expect(box.rot).toBeCloseTo(0, 8);
    expect(ground(got)).toBeCloseTo(3, 8);
  });

  it('the same four corners at 1000, 1000 with the upper side off by 5e-8 (more than a billionth of the 4): no slice, eight triangles that cover it', () => {
    const got = laidOf([998, 1000, 1002, 1000, 1001, 1001 + 5e-8, 999, 1001], 1000, 1000.5);
    expect(got.map((g) => g.shape)).toEqual(['tri', 'tri', 'tri', 'tri', 'tri', 'tri', 'tri', 'tri']);
    expect(ground(got)).toBeCloseTo(3, 6);
  });

  it('the same again with the piece far along one way only (1000, 0 and 0, 1000): no slice either', () => {
    for (const [x, y] of [[1000, 0], [0, 1000]] as const) {
      const got = laidOf([x - 2, y, x + 2, y, x + 1, y + 1 + 5e-8, x - 1, y + 1], x, y + 0.5);
      expect(got.map((g) => g.shape)).toEqual(['tri', 'tri', 'tri', 'tri', 'tri', 'tri', 'tri', 'tri']);
      expect(ground(got)).toBeCloseTo(3, 6);
    }
  });

  it('four corners on one line, the two sides about one middle: no area, and nothing is laid', () => {
    expect(laidOf([-2, 0, 2, 0, 1, 0, -1, 0], 0, 0.5)).toEqual([]);
  });
});
