// WHAT A CUT TAKES OF A ROUND PIECE IS WEIGHED AGAINST THE PIECE'S OWN SIZE (hole.ts, round; the keeper's rows
// O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts, group 13).
// round asks its cutter with a least ground of a millionth of a millionth of the radius squared (`r * r *
// NOTHING`): a cut that takes less of a slice is no cut, and the piece is laid whole as it came. The sweep
// left the changed copy that reads the least as one fixed ground whatever the radius (`r / r`), and no test
// of the list failed on it: every round piece of the tests is about 1 L wide. On that copy a small piece is
// not cut where the file cuts it, and a great one is cut for a sliver the file passes over.
// The cut is one line across the corner of the two slices that meet on the piece's own way (rot 0): there a
// slice's hold stands out over the circle, and the line takes a corner of it and nothing of the circle. How
// much it takes is read by the test itself, through a cutter that weighs every hold it is asked of, so that
// the tests cannot go green by the slices lying otherwise.
import { describe, expect, it, vi } from 'vitest';
import { area, cut, lessOf, side, type Cutter, type Poly } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Piece { shape: string; x: number; y: number; sx: number; sy: number; rot: number }

// The slices' outer corners stand out to r / cos(PI / 256) where the piece may lie off its circle by a
// ten-thousandth of its radius (256 slices to the turn).
const OUT = 1 / Math.cos(Math.PI / 256);

/**
 * A disc of the radius `r` about 0, 0, cut by the line that takes the ground from `back` (a share of r)
 * behind the outer corner on the piece's own way, outward. Gives what cut said, what was laid, and the most
 * ground the line takes of any hold it was asked of, as a share of r squared.
 */
function cutBy(r: number, back: number): { done: boolean; got: Piece[]; most: number } {
  const line: [number, number, number] = [-1, 0, -(r * OUT - r * back)];
  const real = lessOf([line]);
  let most = 0;
  const cutter: Cutter = {
    meets: (p: Poly, least: number) => {
      most = Math.max(most, area(side(p, line[0], line[1], line[2], 1)) / (r * r));
      return real.meets(p, least);
    },
    parts: (p: Poly, least: number) => real.parts(p, least),
  };
  const got: Piece[] = [];
  const lay: Lay = (s, px, py, psx, psy, prot) => { got.push({ shape: s, x: px, y: py, sx: psx, sy: psy, rot: prot }); };
  const done = cut(lay, cutter, r * 1e-4, 'disc', 0, 0, r, r, 0);
  return { done, got, most };
}

const SIZES = [0.01, 1, 100];

describe('hole.ts: a disc and a line across the corner of a slice\'s hold, at a radius of 0.01, 1 and 100 L', () => {
  for (const r of SIZES) {
    it(`radius ${r}: a line that takes a billionth of r squared of a hold is a cut, and the disc is laid in parts`, () => {
      const { done, got, most } = cutBy(r, 5e-6);
      expect(most).toBeGreaterThan(1e-10);
      expect(most).toBeLessThan(1e-8);
      expect(done).toBe(true);
      expect(got.length).toBeGreaterThan(1);
      expect(got.some((g) => g.shape === 'disc')).toBe(false);
    });

    it(`radius ${r}: a line that takes under a millionth of a millionth of r squared is no cut, and the disc is laid whole`, () => {
      const { done, got, most } = cutBy(r, 1e-7);
      expect(most).toBeGreaterThan(1e-14);
      expect(most).toBeLessThan(1e-12);
      expect(done).toBe(false);
      expect(got).toEqual([{ shape: 'disc', x: 0, y: 0, sx: r, sy: r, rot: 0 }]);
    });
  }
});
