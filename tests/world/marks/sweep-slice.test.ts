// THE SWEEP'S SLICE (numbers.ts, SWEEP.sliceRad): the sixth of the seven sums of numbers.ts that no test
// held (the keeper's row O2828; numbers-sums.test.ts holds five; the seventh, the broad entry line's share,
// is not owed while its flag is false). Written Dec 10, 2026 (MARKS 226). NO PAINTER IS CHANGED.
//
// THE WORDS (numbers.ts):
//   "`sliceRad`: the card's angle is filled in slices no wider than this about the apex: the whole ones of
//    two made shapes that never change, the one the edge stands in of the static shapes `tri` and `box`,
//    so a fill that moves makes no shape of its own";
//   RING_MADE: "(`stepRad` is the number of SWEEP.sliceRad, which fills a card's angle in slices: another
//    use, the same fineness.)"
//
// MY JUDGEMENT OF WHAT A SLICE OF ANOTHER SIZE CHANGES IN THE PICTURE (read from sweep.ts, fillTo and slices;
// the figures reckoned, not measured on a picture):
//   - a whole slice is a made round shape, so its size moves no outline;
//   - the slice the edge stands in has a straight far side. It stands off the round by at most
//     r x (1 / cos(slice) - 1): at this number 0.0021 of the reach, half a point of the screen on a fan of
//     2.5 L at 96 points to the L. Where a strip is grown outside the card, `slices` holds the slice under
//     the rim's line by two more bounds, and this number is only the ceiling over them; where nothing is
//     grown, this number alone holds it;
//   - a wider slice lays fewer parts, a narrower one more.
// So the number is a fineness, and the words name its measure: the step of a made round. THE HOLD: the two
// are one number (row 1), and edge-fade-ring-pixels.test.ts holds `stepRad` against the scene's made shapes.
// Rows 2 and 3 hold that the painter keeps the number: they read the same constant the painter reads, and
// a changed sum alone would not turn them red.
import { describe, expect, it, vi } from 'vitest';
import { RING_MADE, SWEEP, paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card, Lay } from '../../../src/world/marks/shapes';
import { sweepAsk, sweepFront } from '../../../src/world/marks/sweep';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const POINT_L = 1 / 96;
const HAIR = 1e-9;
const DEG = Math.PI / 180;
type Wedge = Extract<Card, { kind: 'wedge' }>;
/** The test's own fans: the two of the cards (115 and 145 degrees), a narrow one, one a hair over a whole count of slices, a half turn. */
const FANS: readonly Wedge[] = [
  { kind: 'wedge', x: 1.3, y: -0.7, r: 2.6, hole: 0, dir: 0.4, half: 57.5 * DEG },
  { kind: 'wedge', x: -4.2, y: 3.1, r: 2.5, hole: 0, dir: -2.2, half: 72.5 * DEG },
  { kind: 'wedge', x: 0.5, y: 0.25, r: 1.2, hole: 0, dir: -1.4, half: 20 * DEG },
  { kind: 'wedge', x: 0, y: 0, r: 2, hole: 0, dir: 1, half: SWEEP.sliceRad * 3 + 0.001 },
  { kind: 'wedge', x: 0, y: 0, r: 2, hole: 0, dir: 0, half: Math.PI / 2 },
];
const w = widths(paintNumbers(), POINT_L, true);
const ASK = sweepAsk(`${SWEEP.word}.${SWEEP.asFilled}`, false)!;
const none: Lay = () => {};

interface Slice { mid: number; half: number; r: number; inner: number }
/** The round slices about the apex that the fill lays at a share of the tell, as the painter hands them to its layer. */
function slicesOf(card: Wedge, under: number, p = 1): Slice[] {
  const out: Slice[] = [];
  const core: Lay = (shape, x, y, sx, _sy, rot, p0, p1) => {
    if (shape === 'sector' && x === card.x && y === card.y) out.push({ mid: rot, half: p0 ?? NaN, r: sx, inner: p1 ?? NaN });
  };
  expect(sweepFront(card, p, core, none, none, under, w, ASK)).toBe(true);
  return out;
}

describe('the sweep\'s slice: "another use, the same fineness"', () => {
  it('the slice of a swept fill and the step of a made round are one number', () => {
    expect(ASK.filled).toBe(true);
    expect(SWEEP.sliceRad).toBe(RING_MADE.stepRad);
    expect(SWEEP.sliceRad).toBeGreaterThan(0);
  });

  it('with nothing grown outside the card, the whole fan is laid in slices alike, side by side, no wider than the number and as few as it allows', () => {
    for (const card of FANS) {
      const got = slicesOf(card, 0);
      const whole = 2 * card.half;
      const count = Math.ceil(whole / SWEEP.sliceRad - HAIR);
      expect(got.length, `a fan of ${(whole / DEG).toFixed(1)} degrees`).toBe(count);
      got.forEach((s, i) => {
        expect(s.r).toBe(card.r);
        expect(s.inner).toBe(0);
        expect(s.half * 2).toBeLessThanOrEqual(SWEEP.sliceRad + HAIR);
        expect(s.half * 2).toBeCloseTo(whole / count, 12);
        expect(s.mid).toBeCloseTo(card.dir - card.half + (i + 0.5) * (whole / count), 12);
      });
      // One fewer would be wider than the number.
      if (count > 1) expect(whole / (count - 1)).toBeGreaterThan(SWEEP.sliceRad);
    }
  });

  it('with a strip grown outside the card no slice is wider than the number either, and the grown ring wears as many', () => {
    for (const card of FANS) {
      for (const under of [0.02, 0.08]) {
        const got = slicesOf(card, under);
        const inner = got.filter((s) => s.r === card.r), outer = got.filter((s) => s.r === card.r + under);
        // Beside the slices, the two sides' halves of the round apex lie about the apex, as broad as the strip.
        const apex = got.filter((s) => s.r === under);
        expect(apex.length).toBe(card.half < Math.PI / 2 ? 2 : 0);
        expect(inner.length + outer.length + apex.length).toBe(got.length);
        expect(inner.length).toBeGreaterThanOrEqual(Math.ceil((2 * card.half) / SWEEP.sliceRad - HAIR));
        expect(outer.length).toBe(inner.length);
        for (const s of [...inner, ...outer]) expect(s.half * 2).toBeLessThanOrEqual(SWEEP.sliceRad + HAIR);
        expect(inner.reduce((sum, s) => sum + s.half * 2, 0)).toBeCloseTo(2 * card.half, 9);
      }
    }
  });

  it('at a share of the tell the whole slices end at or before the edge, and there are no more of them than at the end', () => {
    const card = FANS[0]!;
    const end = slicesOf(card, 0).length;
    let last = 0;
    for (const p of [0.1, 0.35, 0.6, 0.85, 1]) {
      const got = slicesOf(card, 0, p);
      expect(got.length).toBeGreaterThanOrEqual(last);
      expect(got.length).toBeLessThanOrEqual(end);
      // The edge has crossed the share `p` of the card's angle: every whole slice lies behind it.
      for (const s of got) expect(s.mid + s.half).toBeLessThanOrEqual(card.dir - card.half + 2 * card.half * p + 1e-6);
      last = got.length;
    }
    expect(last).toBe(end);
  });
});
