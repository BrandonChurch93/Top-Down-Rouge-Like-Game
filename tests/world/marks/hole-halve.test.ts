// A BAR OF A LINE IS HALVED NO DEEPER THAN EIGHT TIMES (hole.ts, halved; the keeper's rows O2686 and O2699,
// the mutation sweep of src/world/marks/, a head a group: hole.ts, group 15).
// The file's own words (l.471): "A rectangle is a bar where it is longer than so many of its widths; one is
// halved no deeper than this." A bar the cutter meets along its whole length is halved along its length again
// and again, and each last half is handed to the cutter's `parts` once. The sweep left the changed copies
// that halve on with no end to the depth, one level deeper, or with one of the two halves not counted as
// deeper, and no test of the list failed on them: no bar of the tests is long enough to reach the eighth
// level. Here the bar is 4,000 L long and 1 L wide, and a line takes a strip along one long side, so every
// half is met; a cutter of the test's own counts what `parts` is asked of. Eight levels are 256 halves.
import { describe, expect, it, vi } from 'vitest';
import { cut, lessOf, type Cutter, type Poly } from '../../../src/world/marks/hole';
import type { Lay } from '../../../src/world/marks/shapes';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const LONG_L = 4000;
const WIDE_L = 1;
const LAP = 0.01;

/** The bar cut by a line that takes a strip along one long side; how often `parts` was asked, and the longest shape it was asked of. */
function halves(along: 'x' | 'y'): { done: boolean; asked: number; longest: number; laid: number } {
  // Takes where the bar's cross way is at most -0.4: a strip 0.09 L wide of the bar moved in by the lap.
  const real = lessOf([along === 'x' ? [0, 1, -0.4] : [1, 0, -0.4]]);
  let asked = 0;
  let longest = 0;
  const cutter: Cutter = {
    meets: (p: Poly, least: number) => real.meets(p, least),
    parts: (p: Poly, least: number) => {
      asked++;
      const k = along === 'x' ? 0 : 1;
      const at = [p[k]!, p[k + 2]!, p[k + 4]!, p[k + 6]!];
      longest = Math.max(longest, Math.max(...at) - Math.min(...at));
      return real.parts(p, least);
    },
  };
  let laid = 0;
  const lay: Lay = () => { laid++; };
  const done = along === 'x'
    ? cut(lay, cutter, 0.01, 'box', 0, 0, LONG_L, WIDE_L, 0, 0, 0, LAP, LAP, WIDE_L)
    : cut(lay, cutter, 0.01, 'box', 0, 0, WIDE_L, LONG_L, 0, 0, 0, LAP, LAP, WIDE_L);
  return { done, asked, longest, laid };
}

describe('hole.ts: a bar 4,000 L long and 1 L wide, met by the cutter along its whole length', () => {
  for (const along of ['x', 'y'] as const) {
    it(`long along ${along}: it is halved eight times and no deeper, 256 halves, each asked of the cutter once`, () => {
      const { done, asked, longest, laid } = halves(along);
      expect(done).toBe(true);
      expect(asked).toBe(256);
      // Each half is the bar's length parted by 256.
      expect(longest).toBeCloseTo(LONG_L / 256, 9);
      expect(laid).toBeGreaterThanOrEqual(256);
    });
  }
});
