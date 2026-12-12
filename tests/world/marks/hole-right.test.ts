// A TRIANGLE WITH A RIGHT CORNER, LAID OR LEFT (hole.ts, right; the keeper's rows O2686 and O2699, the mutation
// sweep of src/world/marks/, a head a group: hole.ts, group 4).
// The file's own words: "A triangle with its right corner at f: two with two equal sides, their points at the
// middle of the side from a to b."; and its first line leaves a triangle whose area is no more than `least`.
// The sweep left ten changed copies of that first line that no test of the list failed on: the test read as
// never so, `<=` as `<`, the half as a third and as a doubling, and six of the area's own arithmetic. No test
// asked `right` itself with a least AT the triangle's area and a little under it. Here it is asked.
// The corners and the leasts are the test's own; the corners are chosen so that no two of their differences
// are alike (a changed sign or a `*` read as `/` then gives another area).
import { describe, expect, it, vi } from 'vitest';
import { right } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Laid { shape: string; x: number; y: number; sx: number; sy: number; rot: number }
const collect = (): { lay: Lay; got: Laid[] } => {
  const got: Laid[] = [];
  const lay: Lay = (shape, x, y, sx, sy, rot) => { got.push({ shape, x, y, sx, sy, rot }); };
  return { lay, got };
};

// The right corner at f; a lies 5 from it along (3, 4), b 2.5 from it along (-4, 3): the area is 5 * 2.5 / 2.
const F = { x: 1, y: 1 };
const A = { x: 4, y: 5 };
const B = { x: -1, y: 2.5 };
const AREA = 6.25;
const run = (least: number, a = A, b = B): Laid[] => {
  const { lay, got } = collect();
  right(lay, F.x, F.y, a.x, a.y, b.x, b.y, least);
  return got;
};

describe('hole.ts, right: the least of a triangle with a right corner', () => {
  it('a least of the triangle\'s own area: nothing is laid, whichever way round its corners are said', () => {
    expect(run(AREA)).toEqual([]);
    expect(run(AREA, B, A)).toEqual([]);
    expect(run(AREA * 2)).toEqual([]);
  });

  it('a least a little under its area: two pieces, pointed at the middle of the long side, and of its area together', () => {
    const UNDER = 6;
    for (const got of [run(UNDER), run(UNDER, B, A), run(0)]) {
      expect(got.map((p) => p.shape)).toEqual(['tri', 'tri']);
      const middle = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
      for (const p of got) {
        // A piece's point: half its height from its middle, the way it is turned.
        expect(p.x + (Math.cos(p.rot) * p.sx) / 2).toBeCloseTo(middle.x, 9);
        expect(p.y + (Math.sin(p.rot) * p.sx) / 2).toBeCloseTo(middle.y, 9);
      }
      expect(got.reduce((sum, p) => sum + (p.sx * p.sy) / 2, 0)).toBeCloseTo(AREA, 9);
    }
  });

  it('three corners in one line have no area: nothing is laid at a least of 0', () => {
    expect(run(0, { x: 4, y: 5 }, { x: 7, y: 9 })).toEqual([]);
  });
});
