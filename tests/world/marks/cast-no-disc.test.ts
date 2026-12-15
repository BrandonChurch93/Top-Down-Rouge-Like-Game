// A CAST WITH A DISC THAT IS NO DISC (the keeper's row O2686, the sweep judged by groups: paint.ts, the
// group of l.764, `castOf`).
//
// patch.test.ts holds that a cast "that is no cast (no numbers, or the patch's own disc not in it) throws
// nothing and the patch is painted alone", asked with one disc whose x is no number, with a disc that is
// nothing, and with a word. NOT HELD before this file: each other way a disc is no disc. The slow pass (ride
// B part 2, Dec 12, 2026, on 68ec0f5d) left three changed copies of the guard standing that let such a disc
// through (n 1144: a radius of nothing, a radius under nothing, a radius without end; n 1145: a y that is no
// number; n 1156: a radius of nothing).
//
// THE LAW ASKED (paint.ts, castOf: "Null where there is none of two discs or more, where a disc of it is no
// disc, or where the patch's own is not among them: the patch is then painted alone, as before"): with ONE
// field of ONE other disc of the cast no number, without end, or (the radius) not more than nothing, the
// patch is painted as with no cast, part for part, and nothing is thrown; so too where the patch's own disc
// is the faulty one.
// JUDGED THE SAME AS THE FILE, each by its reason: n 1148 and n 1149 (an `or` between two of the three
// asks "is it a number" read as `and`: a thing that is no number is never finite, so the three asks after
// them answer for it); the fields that are words are asked here all the same.
// No picture is read. The places are the test's own, as patch.test.ts has them.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { hazard } from '../../../src/world/marks/paint';
import { PATCH } from '../../../src/world/marks/numbers';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, the discs (the four rings of card M3 in a row), the two ticks, the share of the live time. */
const POINT_L = 1 / 80;
const R = 0.7;
const AT = { x: 3.1, y: -1.7 } as const;
const LIVE_AT = 100;
const END_AT = 280;
const SPENT = 0.25;
type Disc = { x: unknown; y: unknown; r: unknown };
const CAST: readonly Disc[] = [0, 1, 2, 3].map((k) => ({ x: AT.x + k * R * 2, y: AT.y, r: R }));
/** The patch asked: the second of the row. */
const OWN = 1;

/** What the painter lays of the patch with a cast handed to it (none: undefined). */
function paint(cast: unknown): Part[] {
  const got = recorder(POINT_L, LIVE_AT + (END_AT - LIVE_AT) * SPENT);
  const it = { ...item('hazard', { look: 'circle.Graze', form: 'live', id: OWN + 1, x: CAST[OWN]!.x as number, y: CAST[OWN]!.y as number, size: R, t: 1, liveAt: LIVE_AT, endAt: END_AT, mark: PATCH.word }), ...(cast === undefined ? {} : { cast }) } as WorldItem;
  hazard(it, got.sink);
  return got.parts;
}

/** What makes a disc no disc: the field and what it says. */
const FAULTS: readonly (readonly [string, keyof Disc, unknown])[] = [
  ['an x that is no number', 'x', Number.NaN],
  ['an x without end', 'x', Number.POSITIVE_INFINITY],
  ['an x that is a word', 'x', '3.1'],
  ['an x that is not there', 'x', undefined],
  ['a y that is no number', 'y', Number.NaN],
  ['a y without end', 'y', Number.NEGATIVE_INFINITY],
  ['a y that is a word', 'y', '-1.7'],
  ['a y that is not there', 'y', undefined],
  ['a radius that is no number', 'r', Number.NaN],
  ['a radius without end', 'r', Number.POSITIVE_INFINITY],
  ['a radius of nothing', 'r', 0],
  ['a radius under nothing', 'r', -0.7],
  ['a radius that is a word', 'r', '0.7'],
  ['a radius that is not there', 'r', undefined],
];
/** The cast with one field of one disc turned. */
const turned = (k: number, field: keyof Disc, value: unknown): Disc[] => CAST.map((d, i) => (i === k ? { ...d, [field]: value } : { ...d }));

describe('a cast with a disc that is no disc (paint.ts, castOf)', () => {
  it('the test\'s own ground: the whole cast is laid otherwise than the patch alone, and a patch alone is laid', () => {
    const alone = paint(undefined);
    expect(alone.length).toBeGreaterThan(0);
    expect(paint(CAST)).not.toEqual(alone);
    expect(paint([])).toEqual(alone);
  });

  describe.each([0, 2, 3, OWN])('the disc %i of the row', (k) => {
    it.each(FAULTS)('%s: the patch is painted alone, part for part, and nothing is thrown', (_what, field, value) => {
      const alone = paint(undefined);
      let got: Part[] = [];
      expect(() => { got = paint(turned(k, field, value)); }).not.toThrow();
      expect(got).toEqual(alone);
    });
  });
});
