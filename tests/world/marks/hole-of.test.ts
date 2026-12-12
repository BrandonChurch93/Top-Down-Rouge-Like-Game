// THE HOLE OF AN ITEM AS THE PAINTER READS IT (hole.ts, holeOf; the keeper's rows O2686 and O2699, the mutation
// sweep of src/world/marks/, a head a group: hole.ts, group 2).
// The file's own words: "The hole of an item, or null where it has none that cuts: no word, a hole with no
// length or no width (the contract: "it holds no body and cuts nothing"), or numbers that are no numbers (the
// mark is then painted whole: more than hurts, never less, and a picture is never thrown away for it)."
// The contract's (src/contracts/world.ts, WorldItem.hole): "the rectangle is the middle between the two ends,
// `size2` along `angle` either way, `size` across."
// The sweep left ten changed copies of holeOf that no test of the list failed on: the tests of a holed mark
// ask the painter, and a mark cut by a hole of no size, or painted whole, is the same picture either way.
// Here the reader is asked itself. Of the ten, nine fail here; the tenth (`||` as `&&` between the two
// numbers of the hole's way) is THE SAME for every number: the two are the cosine and the sine of one angle
// and are numbers, or no numbers, together.
// The numbers below are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { holeOf } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';
import { item } from './raster';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Box = NonNullable<WorldItem['hole']>;
/** A hole that cuts: its two ends, its width across, half its length, and its way (a quarter turn: along y). */
const GOOD: Box = { x: 1, y: 2, x2: 1, y2: 4, size: 0.5, size2: 1.5, angle: Math.PI / 2 };
const read = (hole: Box | undefined): ReturnType<typeof holeOf> => holeOf(item('hazard', { hole }));
/** How near two numbers of the way must lie: the cosine of a quarter turn is not 0 to the last digit. */
const DIGITS = 12;

describe('hole.ts, holeOf: the hole of an item, or null where none cuts', () => {
  it('a hole that cuts: the middle between its two ends, its way, half its length along and its width across', () => {
    const h = read(GOOD);
    expect(h).not.toBeNull();
    expect(h!.x).toBe((GOOD.x + GOOD.x2) / 2);
    expect(h!.y).toBe((GOOD.y + GOOD.y2) / 2);
    expect(h!.ux).toBeCloseTo(0, DIGITS);
    expect(h!.uy).toBeCloseTo(1, DIGITS);
    expect(h!.half).toBe(GOOD.size2);
    expect(h!.wide).toBe(GOOD.size);
  });
  it('no word: null', () => {
    expect(read(undefined)).toBeNull();
  });
  it('no width, no length, or less than none: null', () => {
    expect(read({ ...GOOD, size: 0 }), 'no width').toBeNull();
    expect(read({ ...GOOD, size2: 0 }), 'no length').toBeNull();
    expect(read({ ...GOOD, size: -GOOD.size }), 'a width below nought').toBeNull();
    expect(read({ ...GOOD, size2: -GOOD.size2 }), 'a length below nought').toBeNull();
    expect(read({ ...GOOD, size: 0, size2: 0, angle: 0 }), 'the contract\'s hole with no length').toBeNull();
  });
  it('one number that is no number, each alone: null', () => {
    for (const none of [Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(read({ ...GOOD, x: none }), `x ${none}`).toBeNull();
      expect(read({ ...GOOD, x2: none }), `x2 ${none}`).toBeNull();
      expect(read({ ...GOOD, y: none }), `y ${none}`).toBeNull();
      expect(read({ ...GOOD, y2: none }), `y2 ${none}`).toBeNull();
      expect(read({ ...GOOD, size: none }), `size ${none}`).toBeNull();
      expect(read({ ...GOOD, size2: none }), `size2 ${none}`).toBeNull();
      expect(read({ ...GOOD, angle: none }), `angle ${none}`).toBeNull();
    }
  });
});
