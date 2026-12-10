// A BOX ON WHOLE PIXELS (the second screens' helper's and the scaffold builder's ask of Dec 9, 2026, 7:20 and
// 7:34 PM MT; held by tests/ui/paint-whole-px.test.ts). A picture laid by its slices (a frame, a plate) has a
// rim about one pixel thick as drawn. Where its box begins between two rows of the canvas the rim is shared
// out over both and reads as neither: on the computer the lined well of Settings kept its sides, which stood
// on whole pixels, and lost its top, which stood on a half. So the painter lays such a picture on the box of
// whole pixels (src/ui/paint.ts `boxDrawn`). Pure: no canvas, no clock.
//
// PICK (no line of the plan names a pixel; game-plan/GAME-PLAN-art.md speaks of the kit's pictures, not of
// where the canvas samples them): EACH OF THE FOUR EDGES is rounded by itself. So every edge stands within half
// a pixel of its place, and two boxes that touch still touch: no seam opens between two plates laid side by
// side, and none lies over the other. What it costs: a box that moves by parts of a pixel is one pixel wider
// on some steps than on others. The other reading (the corner rounded and the size rounded) keeps one size on
// the way and opens a seam of one pixel between plates that touch, on a screen that stands still; the still
// screen is what a player looks at longest. Easiest to undo: `boxDrawn` gives the box back as it came.
import type { Rect } from './window-rule';

/** The least a side of a box of whole pixels is: one pixel, so no picture is laid on nothing. */
const LEAST_PX = 1;
/** A number rounded to the nearest whole one, a half upward; never the minus nought of a rounding from below. */
const whole = (v: number): number => Math.round(v) + 0;

/**
 * The box of whole pixels a box is laid on: each of its four edges rounded by itself, never less than one pixel
 * wide or high. A box that stands on whole pixels is given back itself, and so is one with no place or size
 * (a number that is none).
 */
export function wholeBox(rect: Rect): Rect {
  if (![rect.x, rect.y, rect.width, rect.height].every((v) => Number.isFinite(v))) return rect;
  const [x, y] = [whole(rect.x), whole(rect.y)];
  const to: Rect = { x, y, width: Math.max(LEAST_PX, whole(rect.x + rect.width) - x), height: Math.max(LEAST_PX, whole(rect.y + rect.height) - y) };
  return to.x === rect.x && to.y === rect.y && to.width === rect.width && to.height === rect.height ? rect : to;
}
