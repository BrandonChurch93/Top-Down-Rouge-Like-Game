// A TRIANGLE WITH TWO EQUAL SIDES, LAID OR LEFT (hole.ts, equalSided; the keeper's rows O2686 and O2699, the
// mutation sweep of src/world/marks/, a head a group: hole.ts, group 5).
// The file's own words: "A triangle with two equal sides, its point at p."; and its guard leaves one that has
// no height (its point on the middle of its foot) or no foot (its two foot corners in one place).
// The sweep left four changed copies of that guard that no test of the list failed on: the guard read as never
// so, its `||` as `&&`, and each `> 0` as `>= 0`. No test asked `equalSided` itself with a height of 0 or a
// foot of 0. Here it is asked, each alone, so that a guard that wants BOTH is seen too.
// The corners are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { equalSided } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Laid { shape: string; x: number; y: number; sx: number; sy: number; rot: number }
const run = (px: number, py: number, qx: number, qy: number, rx: number, ry: number): Laid[] => {
  const got: Laid[] = [];
  const lay: Lay = (shape, x, y, sx, sy, rot) => { got.push({ shape, x, y, sx, sy, rot }); };
  equalSided(lay, px, py, qx, qy, rx, ry);
  return got;
};

describe('hole.ts, equalSided: a triangle with no height or no foot is left', () => {
  it('its point on the middle of its foot (no height, a foot of 6): nothing is laid', () => {
    expect(run(1, 2, 1, -1, 1, 5)).toEqual([]);
  });

  it('its two foot corners in one place (a height of 5, no foot): nothing is laid', () => {
    expect(run(4, 6, 1, 2, 1, 2)).toEqual([]);
  });

  it('all three corners in one place: nothing is laid', () => {
    expect(run(1, 2, 1, 2, 1, 2)).toEqual([]);
  });

  it('a height of 5 on a foot of 6: one triangle, its height first, turned from its foot to its point', () => {
    // The foot from (1, -1) to (1, 5), its middle (1, 2); the point at (4, 6), 5 from that middle along (3, 4).
    const got = run(4, 6, 1, -1, 1, 5);
    expect(got).toHaveLength(1);
    const p = got[0]!;
    expect(p.shape).toBe('tri');
    expect(p.x).toBeCloseTo(2.5, 12);
    expect(p.y).toBeCloseTo(4, 12);
    expect(p.sx).toBeCloseTo(5, 12);
    expect(p.sy).toBeCloseTo(6, 12);
    expect(p.rot).toBeCloseTo(Math.atan2(4, 3), 12);
  });
});
