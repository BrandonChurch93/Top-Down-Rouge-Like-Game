// WHETHER A SINK CUTS NEAR A PLACE (hole.ts, cutting; the keeper's rows O2686 and O2699, the mutation sweep of
// src/world/marks/, a head a group: hole.ts, group 3).
// The file's own words: "Whether what is laid through this sink within `reach` of x, y is cut (`cutSink`, and
// its cutter meets the square about that place). ... A reach that is no length above 0: every sink that cuts
// says yes."; and of its least: "An area smaller than this share of the square of a piece's size is nothing:
// the rounding of a cut."
// tests/world/marks/hole-many.test.ts holds where a cutter meets the square and where it does not. The sweep
// left seven changed copies of `cutting` that no test of the list failed on:
//   - four of the line that says yes at once (a reach of 0 read as a length; the three `||` as `&&`): no test
//     asked a sink that cuts with a reach, or a place, that is no number, FAR from what the cutter takes;
//   - three of the least (`reach * reach * 4 * NOTHING`): no test asked with a sliver so thin.
// Here each is asked. The share NOTHING is not said outside the file: it is written again below by its
// number, so a change of it there is a change here. The places and sizes are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { cutSink, cutting, lessOf } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';
import { recorder } from './raster';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const TOL = 0.01;
/** A sink that cuts all the ground left of the line x = `upTo`. */
const leftOf = (upTo: number): ReturnType<typeof recorder>['sink'] => cutSink(recorder().sink, lessOf([[1, 0, upTo]]), TOL);
/** A place far to the right of what the cutter takes (all left of x = 0): the square about it is not met. */
const FAR = 100;
const NO_NUMBERS = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];

describe('hole.ts, cutting: a reach or a place that is no number, far from the cut', () => {
  const cut = leftOf(0);
  it('the guard: with a reach that is a length the far place is not cut', () => {
    expect(cutting(cut, FAR, 0, 1)).toBe(false);
  });
  it('a reach that is no length above 0: a sink that cuts says yes', () => {
    expect(cutting(cut, FAR, 0, 0), 'a reach of 0').toBe(true);
    expect(cutting(cut, FAR, 0, -1), 'a reach below 0').toBe(true);
    for (const none of NO_NUMBERS) expect(cutting(cut, FAR, 0, none), `a reach of ${none}`).toBe(true);
  });
  it('a place that is no number, x alone and y alone: a sink that cuts says yes', () => {
    for (const none of NO_NUMBERS) {
      expect(cutting(cut, none, 0, 1), `x ${none}`).toBe(true);
      expect(cutting(cut, FAR, none, 1), `y ${none}`).toBe(true);
    }
  });
  it('a sink that cuts nothing says no to each of them', () => {
    const plain = recorder().sink;
    for (const none of [0, -1, ...NO_NUMBERS]) {
      expect(cutting(plain, FAR, 0, none), `a reach of ${none}`).toBe(false);
      expect(cutting(plain, none, 0, 1), `x ${none}`).toBe(false);
      expect(cutting(plain, FAR, none, 1), `y ${none}`).toBe(false);
    }
  });
});

describe('hole.ts, cutting: a sliver of the square about the place is nothing up to a share of the square', () => {
  /** The file's NOTHING, by its number: the share of the square of a piece's size under which an area is nothing. */
  const SHARE = 1e-12;
  /**
   * Whether a sink says it cuts near the middle where its cutter takes a strip at the left side of the square
   * about it: the square has the side 2 * reach, the strip `shares` times SHARE of the square's area.
   */
  const sliver = (reach: number, shares: number): boolean => {
    const side = reach * 2;
    const wide = (shares * SHARE * side * side) / side;
    return cutting(leftOf(-reach + wide), 0, 0, reach);
  };
  /** Counts of the share, the test's own: well under one, a little over one, and many. */
  const UNDER = 0.5;
  const OVER = 1.125;
  const MANY = 1000;
  it('at a reach of 1: half the share is nothing, a little over the share is a cut', () => {
    expect(sliver(1, UNDER)).toBe(false);
    expect(sliver(1, OVER)).toBe(true);
    expect(sliver(1, MANY)).toBe(true);
  });
  it('the share is of the square: the same at a reach of 2 and of a half', () => {
    for (const reach of [2, 0.5]) {
      expect(sliver(reach, UNDER), `reach ${reach}, under`).toBe(false);
      expect(sliver(reach, OVER), `reach ${reach}, over`).toBe(true);
    }
  });
});
