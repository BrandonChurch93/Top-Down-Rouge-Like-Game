// A TRIANGLE UNDER THE LEAST IS NOT LAID, AND TWO SIDES ARE "EQUAL" BY THE LONGEST (hole.ts, triangle; the
// keeper's rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts, group 12).
// triangle's first line drops a triangle whose ground is no more than `least` (a millionth of a millionth of
// the whole shape's), and its next lines know a triangle with two equal sides, "equal" within a billionth of
// its longest side: such a one is one unit triangle. The sweep left two changed copies there, and no test of
// the list failed on them:
// - the ground reckoned with a division for a product (l.227): a sliver far under the least is laid;
// - "equal" within a billionth of the SHORTEST side (l.231): a thin triangle whose two long sides differ by
//   half a billionth is no more one piece and comes out as four.
// The pieces are handed over by a cutter of the test's own (the Cutter is the file's own seam: box-fade.ts and
// wall-cut.ts make cutters of their own), whole as written.
import { describe, expect, it, vi } from 'vitest';
import { cut, type Cutter } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Piece { shape: string; x: number; y: number; sx: number; sy: number; rot: number }

/** What is laid for `piece` where a cutter leaves it of a box of 8 by 8 about 0, 0: the least is 64e-12. */
function laidOf(piece: number[]): Piece[] {
  const got: Piece[] = [];
  const lay: Lay = (s, px, py, psx, psy, prot) => { got.push({ shape: s, x: px, y: py, sx: psx, sy: psy, rot: prot }); };
  const cutter: Cutter = { meets: () => true, parts: () => [piece] };
  expect(cut(lay, cutter, 0.01, 'box', 0, 0, 8, 8, 0)).toBe(true);
  return got;
}

describe('hole.ts: three corners handed over by a cutter', () => {
  it('a sliver from 0, 0 to 1, 0.5, its third corner about 2e-13 off the middle of that side (a ground of about 1e-13): nothing is laid', () => {
    expect(laidOf([0, 0, 1, 0.5, 0.5 - 1e-13, 0.25 + 2e-13])).toEqual([]);
  });

  it('the same two corners with the third at 0.4, 0.45 (a ground of 0.125): it is laid, and covers that ground', () => {
    const got = laidOf([0, 0, 1, 0.5, 0.4, 0.45]);
    expect(got.length).toBeGreaterThan(0);
    expect(got.reduce((sum, g) => sum + Math.abs(g.sx * g.sy) / 2, 0)).toBeCloseTo(0.125, 9);
  });

  it('a point at 0, 0 and a base of 0.01 at x of 1, one long side the longer by half a billionth: one unit triangle', () => {
    const got = laidOf([0, 0, 1, 0.005, 1 + 5e-10, -0.005]);
    expect(got.map((g) => g.shape)).toEqual(['tri']);
    const t = got[0]!;
    expect(t.x).toBeCloseTo(0.5, 8);
    expect(t.y).toBeCloseTo(0, 8);
    expect(t.sx).toBeCloseTo(1, 8);
    expect(t.sy).toBeCloseTo(0.01, 8);
    expect(Math.abs(t.rot)).toBeCloseTo(Math.PI, 8);
  });
});
