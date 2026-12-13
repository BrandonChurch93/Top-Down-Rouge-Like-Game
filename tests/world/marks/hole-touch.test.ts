// A SHAPE THAT ONLY TOUCHES A CUT ALONG A LINE (hole.ts, meets and minus; the keeper's rows O2686 and O2699,
// the mutation sweep of src/world/marks/, a head a group: hole.ts, group 7).
// The file's own words, of meets: "Whether a shape with no dent meets the shape with no dent inside these
// lines in more than a line."; of minus: "shapes with no dent that touch and do not lie over one another".
// The sweep left two changed copies that no test of the list failed on: in each the area's `> least` read as
// `>= least`. They differ from the file where a least of 0 is asked and what is left has three corners and no
// area: three corners in one line. A side of four corners that lies on the cut's line leaves two there, which
// is no shape for either; a side with a corner in its middle leaves three. No test asked that. Here it is.
// The shape and the lines are the test's own; every number of them is exact in the machine's arithmetic.
import { describe, expect, it, vi } from 'vitest';
import { area, lessOf, minus } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// A square from 0, 0 to 1, 1 with a fifth corner in the middle of its right side (x = 1).
const SQUARE = [0, 0, 1, 0, 1, 0.5, 1, 1, 0, 1];
// The ground at x of 1 and more; the ground at x of 1 and less; the ground at x of 0.5 and more.
const RIGHT_OF_IT: [number, number, number][] = [[-1, 0, -1]];
const ALL_OF_IT: [number, number, number][] = [[1, 0, 1]];
const ITS_RIGHT_HALF: [number, number, number][] = [[-1, 0, -0.5]];

describe('hole.ts, meets: a shape whose side lies on the cut\'s line', () => {
  it('does not meet it at a least of 0: a line is no ground', () => {
    expect(lessOf(RIGHT_OF_IT).meets(SQUARE, 0)).toBe(false);
  });

  it('meets it where the cut takes half of it, at a least of 0 and at one under that half, not at that half', () => {
    expect(lessOf(ITS_RIGHT_HALF).meets(SQUARE, 0)).toBe(true);
    expect(lessOf(ITS_RIGHT_HALF).meets(SQUARE, 0.25)).toBe(true);
    expect(lessOf(ITS_RIGHT_HALF).meets(SQUARE, 0.5)).toBe(false);
  });
});

describe('hole.ts, minus: a shape that lies inside the cut up to its line', () => {
  it('leaves nothing at a least of 0: the three corners on the line are no piece', () => {
    expect(minus(SQUARE, ALL_OF_IT, 0)).toEqual([]);
    expect(lessOf(ALL_OF_IT).parts(SQUARE, 0)).toEqual([]);
  });

  it('leaves its left half where the cut takes its right half, and not at a least of that half', () => {
    const left = minus(SQUARE, ITS_RIGHT_HALF, 0);
    expect(left).toHaveLength(1);
    expect(area(left[0]!)).toBe(0.5);
    for (let i = 0; i < left[0]!.length; i += 2) expect(left[0]![i]!).toBeLessThanOrEqual(0.5);
    expect(minus(SQUARE, ITS_RIGHT_HALF, 0.25)).toHaveLength(1);
    expect(minus(SQUARE, ITS_RIGHT_HALF, 0.5)).toEqual([]);
  });
});
