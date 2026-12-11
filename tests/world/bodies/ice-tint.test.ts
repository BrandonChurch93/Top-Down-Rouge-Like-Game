// THE TINT OF A HELD BAKED BODY STAYS AS IT IS (row O2504: "a body of a baked part held in ice is darker than an
// unbaked one"; its owner's pick by RULE 24: the tint stays). Why it stays: the lead's ruling of Dec 6, 2026,
// 6:58 AM MT ("the veil laid so that the edge stays dark"), and a held body without an edge over a danger mark is
// the fault the ice's allowance forbids (src/world/bodies/regular.ts, THE VEIL OF A BAKED BODY). What the painter
// lays of a held baked body is held in baked.test.ts; this file holds the colour itself and what it does to a
// picture, so that a paler tint (one mixed towards white, or a wash come back) turns a test red:
//   the tint is the plan's ice, whole (plan.ts, iceBlock: the setting, never typed here);
//   a level of the picture drawn in it is never lighter than the level itself (a dark edge stays dark);
//   and never lighter than the same level under the wash it took the place of, at either of the wash's strengths:
//   THAT is the darker body of the row, by the arithmetic of a colour times a picture, and it is the pick.
import { describe, expect, it } from 'vitest';
import { iceBlock } from '../../../src/world/bodies/plan';
import { GLASS, ICE, iceTint, iceVeil } from '../../../src/world/bodies/ice';
import { BODY_TEST_LIMIT_MS } from './limit';

/** The three levels of a colour, each of 0 to FULL. */
const FULL = 0xff;
const levels = (rgb: number): readonly number[] => [(rgb >> 16) & FULL, (rgb >> 8) & FULL, rgb & FULL];
/** A level of a picture drawn in a colour's level: the colour times the picture (what a tint does). */
const tinted = (level: number, colour: number): number => (level * colour) / FULL;
/** A level of a picture under a wash of a colour's level at an opacity: laid over (what the wash did). */
const washed = (level: number, colour: number, alpha: number): number => level * (1 - alpha) + colour * alpha;

describe('the tint of a held baked body (O2504: it stays)', () => {
  it('is the plan\'s ice, whole: the colour of the ice block and of the veil, nothing mixed into it', () => {
    expect(iceTint()).toBe(iceBlock().rgb);
    expect(iceTint()).toBe(iceVeil().rgb);
    // a colour that can cool a picture: no level of it is over the full level, and it is not white (white is no tint)
    expect(levels(iceTint()).every((c) => c >= 0 && c <= FULL)).toBe(true);
    expect(levels(iceTint()).some((c) => c < FULL)).toBe(true);
  }, BODY_TEST_LIMIT_MS);

  it('never lightens a level of the picture, and is never lighter than the wash it took the place of, at either strength', () => {
    const tint = levels(iceTint());
    const strengths = [ICE.fill * GLASS.wash, ICE.fill * GLASS.washOnMark];
    expect(strengths.every((a) => a > 0 && a <= 1)).toBe(true);
    let darker = 0;
    for (let level = 0; level <= FULL; level++) {
      for (const c of tint) {
        const t = tinted(level, c);
        expect(t).toBeLessThanOrEqual(level);
        for (const a of strengths) {
          expect(t).toBeLessThanOrEqual(washed(level, c, a));
          if (t < washed(level, c, a)) darker++;
        }
      }
    }
    // the row's own sight, held: the tinted body IS darker than the washed one, somewhere on every level but none
    expect(darker).toBeGreaterThan(0);
    // the dark edge: black stays black under the tint, and did not under the wash
    expect(tint.map((c) => tinted(0, c))).toEqual([0, 0, 0]);
    expect(tint.some((c) => washed(0, c, strengths[0]!) > 0)).toBe(true);
  }, BODY_TEST_LIMIT_MS);
});
