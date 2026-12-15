// ROWS O2686 AND O2699, THE SWEEP OF SMALL CHANGES: statusPictureBox of status.ts, where a picture lies in a mark.
// Eight small changes of that function stood the fast tests on Dec 11, 2026 (the list of the sweep, n 419 to
// n 441): the tests asked it with the frames of the game's own pictures, each many pixels broad and high.
// THE LAWS ASKED HERE ARE THE FILE'S OWN WORDS, no look is judged:
//   "Where a picture `wide` by `high` (its pixels, or any two numbers of its shape) lies in a mark: the
//    largest box of that shape within the painted box of the mark by code, on that box's middle";
//   "A picture of no breadth or no height gets no box: the middle alone."
// No pack is held and no file of the game's art is read: the function takes two numbers.
import { describe, expect, it, vi } from 'vitest';
import { STATUS_MARK_LOOKS, statusMarkBox, statusPictureBox, type StatusBox } from '../../../src/world/marks/status';
import { READ_LIMIT_MS } from './limits';
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** How many digits after the point two lengths in shares of a mark's size are one: the box's own sums, no more. */
const DIGITS = 12;
/** Shapes that are none: no breadth, no height, neither, less than none, no number. */
const NONE: readonly (readonly [number, number])[] = [[0, 40], [40, 0], [0, 0], [-3, 40], [40, -3], [NaN, 40], [40, NaN]];
/** Shapes in small numbers, each with a number of 1 or under: flat, tall, even. */
const SMALL: readonly (readonly [number, number])[] = [[1, 0.5], [0.5, 1], [1, 2], [2, 1], [1, 1], [0.25, 0.25]];
/** The same shape in larger numbers: so many times each of its two. */
const TIMES = 40;
/** Shapes for the laws of the fitted box: far flatter and far taller than any mark's box, and even. */
const SHAPES: readonly (readonly [number, number])[] = [[400, 10], [10, 400], [64, 64], [1, 40], [40, 1]];
/** How many shapes of a mark's own box in other numbers are asked, and of one twice as flat and one twice as tall: 2 to 41 times its two lengths. */
const OWN = 40;
const near = (box: StatusBox): Record<keyof StatusBox, unknown> => ({ x0: expect.closeTo(box.x0, DIGITS), y0: expect.closeTo(box.y0, DIGITS), x1: expect.closeTo(box.x1, DIGITS), y1: expect.closeTo(box.y1, DIGITS) });

describe('where a picture lies in a status mark (statusPictureBox)', () => {
  it.each(NONE)('a picture %d by %d gets no box: the middle of the code\'s box alone', (w, h) => {
    for (const look of STATUS_MARK_LOOKS) {
      const code = statusMarkBox(look);
      const mx = (code.x0 + code.x1) / 2;
      const my = (code.y0 + code.y1) / 2;
      expect(statusPictureBox(look, w, h), look).toEqual({ x0: mx, y0: my, x1: mx, y1: my });
    }
  });

  it.each(SMALL)('any two numbers of its shape: %d by %d lies as the same shape in larger numbers', (w, h) => {
    for (const look of STATUS_MARK_LOOKS) expect(statusPictureBox(look, w, h), look).toEqual(near(statusPictureBox(look, w * TIMES, h * TIMES)));
  });

  it.each(SHAPES)('%d by %d: on the middle of the code\'s box, of the picture\'s shape, within that box, and the largest such', (w, h) => {
    for (const look of STATUS_MARK_LOOKS) {
      const code = statusMarkBox(look);
      const box = statusPictureBox(look, w, h);
      expect((box.x0 + box.x1) / 2, `${look}, the middle across`).toBeCloseTo((code.x0 + code.x1) / 2, DIGITS);
      expect((box.y0 + box.y1) / 2, `${look}, the middle down`).toBeCloseTo((code.y0 + code.y1) / 2, DIGITS);
      expect((box.x1 - box.x0) * h, `${look}, the shape`).toBeCloseTo((box.y1 - box.y0) * w, DIGITS - 3);
      expect(Math.max(code.x0 - box.x0, box.x1 - code.x1, code.y0 - box.y0, box.y1 - code.y1), `${look}, within`).toBeLessThan(10 ** -DIGITS);
      expect(Math.min(code.x1 - code.x0 - (box.x1 - box.x0), code.y1 - code.y0 - (box.y1 - box.y0)), `${look}, the largest`).toBeLessThan(10 ** -DIGITS);
    }
  });

  // The code's own written line (status.ts, in statusPictureBox): "The side that fills the box is the box's own,
  // to the last digit; the other as the shape gives." A cut tool lays these lengths unrounded into a pack
  // (src/world/marks/dev/status-cut.mjs), so the digit is kept. Asked with the sums of the code's own box.
  it('the side that fills the code\'s box is the box\'s own, to the last digit: at the box\'s own shape, a flatter and a taller', () => {
    for (const look of STATUS_MARK_LOOKS) {
      const code = statusMarkBox(look);
      const broad = code.x1 - code.x0;
      const tall = code.y1 - code.y0;
      const mx = (code.x0 + code.x1) / 2;
      const my = (code.y0 + code.y1) / 2;
      for (let t = 2; t < 2 + OWN; t++) for (const [w, h] of [[broad * t, tall * t], [broad * t * 2, tall * t], [broad * t, tall * t * 2]] as const) {
        const box = statusPictureBox(look, w, h);
        if (broad / w <= tall / h) expect([box.x0, box.x1], `${look}, ${w} by ${h}: the breadth fills`).toEqual([mx - broad / 2, mx + broad / 2]);
        else expect([box.y0, box.y1], `${look}, ${w} by ${h}: the height fills`).toEqual([my - tall / 2, my + tall / 2]);
      }
    }
  });
});
