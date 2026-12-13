// A PIECE WITHIN A BILLIONTH OF A RECTANGLE IS ONE BOX, WITH NO SLIVERS BESIDE IT (hole.ts, laid; the keeper's
// rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts, group 11).
// laid knows a rectangle by its two diagonals: as long as one another and crossing in their middles, "the
// same" within a billionth of the longer. The sweep left 36 changed copies of those five lines (l.303 to 308:
// a middle or a diagonal read from another corner, a sum for a difference, the test never true), and no test
// of the list failed on them. The cause, READ: a true rectangle that fails the test there is caught by
// evenSided a line later and comes out as the same box, so the tests of true rectangles cannot tell. What
// tells is a piece that is a rectangle only within the share: by the file it is one box; where the test
// fails, evenSided lays the box and four triangles a billionth wide beside it.
// The piece is handed over by a cutter of the test's own (the Cutter is the file's own seam: box-fade.ts and
// wall-cut.ts make cutters of their own), whole as written. It lies at no round place and its sides are not
// as long as one another, so that a corner read for another gives another number.
import { describe, expect, it, vi } from 'vitest';
import { cut, type Cutter } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Piece { shape: string; x: number; y: number; sx: number; sy: number; rot: number }

/** What is laid for `piece` where a cutter leaves it of a box of 8 by 8 about 4, 2. */
function laidOf(piece: number[]): Piece[] {
  const got: Piece[] = [];
  const lay: Lay = (s, px, py, psx, psy, prot) => { got.push({ shape: s, x: px, y: py, sx: psx, sy: psy, rot: prot }); };
  const cutter: Cutter = { meets: () => true, parts: () => [piece] };
  expect(cut(lay, cutter, 0.01, 'box', 4, 2, 8, 8, 0)).toBe(true);
  return got;
}

// From 3.1, 1.3: 2.3 long and 0.7 high, its upper side shorter by OFF at each end. Its diagonals are 2.4 long,
// so "the same" is within 2.4e-9: the middles of the two lie OFF apart.
const OFF = 1e-9;
const NEAR = [3.1, 1.3, 5.4, 1.3, 5.4 - OFF, 2, 3.1 + OFF, 2];

describe('hole.ts: four corners that are a rectangle within a billionth of its diagonal', () => {
  it('the test\'s own ground: the piece is no true rectangle (its upper side is the shorter by 2e-9)', () => {
    expect((NEAR[2]! - NEAR[0]!) - (NEAR[4]! - NEAR[6]!)).toBeGreaterThan(1.9e-9);
    expect((NEAR[2]! - NEAR[0]!) - (NEAR[4]! - NEAR[6]!)).toBeLessThan(2.1e-9);
  });

  it('is laid as one box, 2.3 by 0.7 about 4.25, 1.65', () => {
    const got = laidOf(NEAR);
    expect(got.map((g) => g.shape)).toEqual(['box']);
    const box = got[0]!;
    expect(box.x).toBeCloseTo(4.25, 8);
    expect(box.y).toBeCloseTo(1.65, 8);
    expect(box.sx).toBeCloseTo(2.3, 8);
    expect(box.sy).toBeCloseTo(0.7, 8);
    expect(box.rot).toBeCloseTo(0, 8);
  });

  it('read from its second corner on: one box again, 0.7 by 2.3, turned a quarter', () => {
    const got = laidOf([...NEAR.slice(2), NEAR[0]!, NEAR[1]!]);
    expect(got.map((g) => g.shape)).toEqual(['box']);
    const box = got[0]!;
    expect(box.x).toBeCloseTo(4.25, 8);
    expect(box.y).toBeCloseTo(1.65, 8);
    expect(box.sx).toBeCloseTo(0.7, 8);
    expect(box.sy).toBeCloseTo(2.3, 8);
    expect(box.rot).toBeCloseTo(Math.PI / 2, 8);
  });
});
