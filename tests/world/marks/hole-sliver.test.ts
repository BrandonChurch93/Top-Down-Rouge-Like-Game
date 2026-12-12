// WHAT IS LEFT WITH TWO CORNERS IS NO SHAPE, WHATEVER THE LINES AFTER IT MAKE OF IT (hole.ts, meets, minus and
// keepOf; the keeper's rows O2686 and O2699, the mutation sweep of src/world/marks/, a head a group: hole.ts,
// group 8).
// In each of the three the file stops where what is left inside a line has fewer than three corners
// (`cur.length < 6`): meets says no, minus lays no more, keepOf keeps nothing. The sweep left the three changed
// copies that never stop there, and no test of the list failed on them. I had read them as the same as the
// file ("two corners cut again have no area"). MEASURED, they are not: two corners cut by a slanted line come
// back as three, the crossing found twice, once from each end, and the two findings differ in their last
// digit; the three have an area of about 1e-16, which is more than a least of 0. So a changed copy says a box
// that only touches the cut meets it, lays a sliver of no size, or keeps one.
// The box and the lines are the test's own, found by a search of plain numbers; the first test holds that
// they still make the sliver, so that the others cannot go green by the numbers going blunt.
import { describe, expect, it, vi } from 'vitest';
import { area, keepOf, lessOf, minus, side } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// A box from 0, -0.1 to 1, 2. Its right side lies on the first line (the ground at x of 1 and more); the
// second (0.2 x + y at most 1.2) crosses that side at y of 1.
const BOX = [0, -0.1, 1, -0.1, 1, 2, 0, 2];
const LINES: [number, number, number][] = [[-1, 0, -1], [0.2, 1, 1.2]];

describe('hole.ts: a box whose side lies on a cut\'s first line, a second line across that side', () => {
  it('the test\'s own ground: two corners are left inside the first line, and the second makes of them three with an area over 0, on either side of it', () => {
    const two = side(BOX, -1, 0, -1, 1);
    expect(two).toEqual([1, -0.1, 1, 2]);
    for (const keep of [1, -1] as const) {
      const three = side(two, 0.2, 1, 1.2, keep);
      expect(three).toHaveLength(6);
      expect(area(three)).toBeGreaterThan(0);
      expect(area(three)).toBeLessThan(1e-12);
    }
  });

  it('meets: the box does not meet the cut at a least of 0', () => {
    expect(lessOf(LINES).meets(BOX, 0)).toBe(false);
  });

  it('minus: the box is left whole, one piece and no sliver beside it', () => {
    expect(minus(BOX, LINES, 0)).toEqual([BOX]);
    expect(lessOf(LINES).parts(BOX, 0)).toEqual([BOX]);
  });

  it('keepOf: nothing of the box is kept inside the two lines, and all of it is taken', () => {
    const keeping = keepOf(LINES);
    expect(keeping.parts(BOX, 0)).toEqual([]);
    expect(keeping.meets(BOX, 0)).toBe(true);
  });
});
