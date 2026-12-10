// THE CHEVRONS' REDUCED-MOTION STEP (game-plan/GAME-PLAN-settings.md l.103, "Danger mark interior motion ...
// Fixed footprint with moving Way A chevrons ...": with Reduce Motion "Keeps the same directional progress
// and endpoint. Holds edge contrast steady with zero strobing; a steady positional step at 0%, 50% and 90%
// of the authored tell can replace smooth travel, with the endpoint reached at the same release event"; the
// third sheet's words of what would be built; the lead's ruling of Dec 5, 2026, 4:02 PM MT: "the
// reduced-motion step red first (l.103, as you wrote it: the lead point stands at tell 0, 50 and 90 of 100,
// no slide, no strength change)").
//
// THE LAW ASKED (src/world/marks/numbers.ts, chevronStep; paint.ts, wayAOf; chevrons.ts):
//   A lane whose tell wears way A's chevrons and whose row carries the bit `reduceMotion` (src/contracts/
//   world.ts, WorldFlags: 4096; the scene sets it while the player's option is on) lays its chevrons where
//   the same lane WITHOUT the bit lays them at the last of the data's three steps the tell has reached
//   (`reduce_motion_mark_step1_pct`, `2`, `3`: 0, 50 and 90 in 100): the same parts, part for part, so no
//   chevron slides between two steps and none changes its strength. One law for a lane's two and for a
//   train, in the open look and in the filled, and in threes: a train's count steps with its lead point.
//   What every lane wears (the wash, the two edges) is laid as without the bit, at the tell's own share.
//   The strike is laid as without the bit, at the same event. A lane that wears no chevrons (way B's band)
//   paints the same with the bit and without (reduce-motion.test.ts holds that for the game's lanes).
//
// Written BEFORE the painter (red first). The items carry the words and the bit by hand. No picture is read.
// THE RED (Dec 5, 2026, 4:05 PM MT, on the painter of 30937e3d): 28 failed, 11 passed of 39. The 11 green:
// the data's steps and the bit, the strike and way B's band on the four lanes, and the guard against a green
// for nothing. No edit of this file after the red but this note. reduce-motion.test.ts's last test ("no file
// of the marks reads the bit") went red with the painter, as it should, and is restated there.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { proseNumber } from '../../../src/data/index';
import { FLAG } from '../../../src/scenes/level/kinds';
import { CHEVRON } from '../../../src/world/marks/numbers';
import type { Part } from './raster';
import { LANES, laid, rowOf, same, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The data's three steps, as shares of the tell. */
const STEPS = [proseNumber('reduce_motion_mark_step1_pct'), proseNumber('reduce_motion_mark_step2_pct'), proseNumber('reduce_motion_mark_step3_pct')].map((v) => v / 100);
/** The shares asked: each step, a little before and after it, and between (the test's own). */
const SHARES = [0, 0.01, 0.2, 0.49, 0.5, 0.51, 0.7, 0.89, 0.9, 0.91, 0.99];
/** The last step a share has reached. */
const stepOf = (t: number): number => STEPS.reduce((got, s) => (t >= s ? s : got), STEPS[0]!);

/** The words of way A: the plain two, and every look by its name. */
const WORDS: string[] = [
  CHEVRON.word, CHEVRON.train,
  `${CHEVRON.word}.${CHEVRON.asOpen}`, `${CHEVRON.word}.${CHEVRON.asFilled}`,
  `${CHEVRON.train}.${CHEVRON.asOpen}`, `${CHEVRON.train}.${CHEVRON.asFilled}`,
  `${CHEVRON.train}.${CHEVRON.asFilled}.${CHEVRON.asThrees}`,
];
/** A word that wears no chevrons: way B's band (the test's own pick of the footprint's plain word). */
const BAND = 'lane';

const row = (r: Rect, t: number, word: string, bit: boolean, more: Partial<WorldItem> = {}): WorldItem =>
  rowOf(r, { t, mark: word, flags: bit ? FLAG.reduceMotion : 0, ...more } as Partial<WorldItem>);

/** A lane's tell parted in three against way B's band of the same row: the wash, the front, the two edges. */
function parted(r: Rect, t: number, word: string, bit: boolean): { head: Part[]; front: Part[]; tail: Part[] } {
  const mine = laid(row(r, t, word, bit));
  const other = laid(row(r, t, BAND, false));
  let head = 0;
  while (head < mine.length && head < other.length && same(mine[head]!, other[head]!)) head++;
  let tail = 0;
  while (tail < mine.length - head && tail < other.length - head && same(mine[mine.length - 1 - tail]!, other[other.length - 1 - tail]!)) tail++;
  return { head: mine.slice(0, head), front: mine.slice(head, mine.length - tail), tail: mine.slice(mine.length - tail) };
}
const equal = (a: readonly Part[], b: readonly Part[]): boolean => a.length === b.length && a.every((p, i) => same(p, b[i]!));

describe('the chevrons\' reduced-motion step: the data\'s three steps', () => {
  it('three steps, rising, the first the tell\'s first frame, the last before release', () => {
    expect(STEPS.length).toBe(3);
    expect(STEPS[0]).toBe(0);
    expect(STEPS[1]!).toBeGreaterThan(STEPS[0]!);
    expect(STEPS[2]!).toBeGreaterThan(STEPS[1]!);
    expect(STEPS[2]!).toBeLessThan(1);
  });

  it('the bit is the contract\'s', () => {
    expect(FLAG.reduceMotion).toBe(4096);
  });
});

describe.each(Object.entries(LANES))('the chevrons\' reduced-motion step on a lane (%s)', (_name, r) => {
  it.each(WORDS)('%s: with the bit the chevrons stand where they stand without it at the last step reached, part for part', (word) => {
    let moved = 0;
    let fronts = 0;
    for (const t of SHARES) {
      const stepped = parted(r, t, word, true);
      const at = parted(r, stepOf(t), word, false);
      const smooth = parted(r, t, word, false);
      if (at.front.length === 0) continue;
      fronts++;
      // Without the bit the chevrons travel: between two steps they stand elsewhere than at the step.
      if (stepOf(t) !== t && !equal(smooth.front, at.front)) moved++;
      if (!equal(stepped.front, at.front)) throw new Error(`at the tell ${t}: with the bit the front is not the front at ${stepOf(t)} without it (${stepped.front.length} parts against ${at.front.length})`);
      // What every lane wears is laid at the tell's own share, as without the bit.
      expect(equal(stepped.head, smooth.head), `the wash at ${t}`).toBe(true);
      expect(equal(stepped.tail, smooth.tail), `the edges at ${t}`).toBe(true);
    }
    // A lane that can hold the chevrons is asked at every share, and without the bit they do move.
    if (fronts > 0) {
      expect(fronts).toBe(SHARES.length);
      expect(moved, 'the shares between two steps at which the chevrons stand elsewhere without the bit').toBe(SHARES.filter((t) => stepOf(t) !== t).length);
    }
  });

  it('the strike is laid as without the bit', () => {
    for (const word of WORDS) {
      const mine = laid(row(r, 1, word, true, { form: 'live' }));
      const plain = laid(row(r, 1, word, false, { form: 'live' }));
      expect(equal(mine, plain), word).toBe(true);
    }
  });

  it('way B\'s band paints the same with the bit and without', () => {
    for (const t of SHARES) expect(equal(laid(row(r, t, BAND, true)), laid(row(r, t, BAND, false))), `at ${t}`).toBe(true);
  });
});

describe('the chevrons\' reduced-motion step: not green for nothing', () => {
  it('on the Cut-in and on the crossing every word of way A lays chevrons', () => {
    for (const name of ['cutIn', 'crossing']) for (const word of WORDS) expect(parted(LANES[name]!, 0.5, word, false).front.length, `${name}, ${word}`).toBeGreaterThan(0);
  });
});
