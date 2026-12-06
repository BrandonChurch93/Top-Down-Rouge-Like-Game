// Whether a danger mark, as painted, reaches under a box of a standing solid's picture (model.ts,
// decideGives: the solid's whole box first, then what stands in each column over its foot). The box is
// covered by rounds along its longer side and the mark is asked for each (in-mark.ts, inPaintedMark).
// Pure: no clock, nothing of the machine.
//
// THE COUNT OF ROUNDS IS BOUNDED BY CONSTRUCTION (the lead's order of Dec 5, 2026, 7:17 PM MT: "the count of
// rounds bounded by construction for every box (name the bound in the file ...)"). Before it the count was
// the longer side over the shorter, whatever they were: where a solid's foot ended one rounding step past a
// column's edge the caller handed a box 8.88e-16 L wide and 2 L high and the loop ran 2,251,799,813,685,249
// rounds: the tick never returned (found by the rider field builder, 7:15 PM MT).
import { hypot } from '../../core/math';
import type { DrawItem } from './kinds';
import type { GiveWay } from './give-way';
import { groundX, groundY } from './give-way';
import { inPaintedMark } from './in-mark';

/**
 * THE BOUND: the most rounds a box is covered by, whatever its sides (markRoundsOf gives no more, by its last
 * line). A box longer than this many of its shorter side is covered by this many WIDER rounds, each over its
 * own stretch of the longer side, so no mark under the box is missed.
 * PICK (no line of game-plan/ speaks of how the scene asks a mark; the scene's own drawing fineness, no
 * number of the game): 64. No column of a solid of the eight lands' level files asks for more than that
 * (tests/scenes/level/mark-under-rounds.test.ts holds it), so the bound moves no paint there. To undo: any
 * count; a greater one costs time, a lesser one counts a mark near a thin box as under it.
 */
export const MARK_ROUNDS_MOST = 64;

/**
 * A SLIVER: a box narrower or lower than this, in L, holds nothing a mark could be hidden by (the lead's
 * order of 7:17 PM MT, the rider field builder's pick: "a sliver narrower than a named width holds nothing to
 * hide"): the strip a rounding step leaves between a column's edge and the foot's side, and the strip by
 * which a painter's box stands past its solid's foot.
 * PICK (no line of game-plan/ names it; the scene's own drawing fineness, no number of the game): 1/1024 L,
 * under a tenth of a picture's dot at every window of the plan. To undo: 0, and the bound alone holds.
 */
export const MARK_SLIVER_L = 1 / 1024;

/**
 * How many rounds a box `w` wide and `h` high is covered by: 0 for a box with no width or height, or a sliver
 * (nothing to hide); else the longer side over the shorter, rounded up, AND NEVER MORE THAN MARK_ROUNDS_MOST,
 * whatever is handed (a side that is no number, or without end, gives the bound too).
 */
export function markRoundsOf(w: number, h: number): number {
  if (!(w >= MARK_SLIVER_L) || !(h >= MARK_SLIVER_L)) return 0;
  const n = Math.ceil(Math.max(w, h) / Math.min(w, h));
  return n <= MARK_ROUNDS_MOST ? n : MARK_ROUNDS_MOST;
}

/**
 * Whether the danger mark `it` (an item of the kind `hazard`), AS PAINTED (in-mark.ts, inPaintedMark: its
 * card's shape grown by `outset`), reaches into a box of the frame of `g` (the ground itself where the
 * solid's picture is not turned). The box is covered by rounds
 * along its longer side, each as wide as the square that fills its shorter side from corner to corner, and
 * the mark is asked for each: never a mark missed that lies under the box, and one that passes a corner
 * nearer than that round's rim is counted too (a solid seen through with no need hides nothing).
 * Where the box is longer than MARK_ROUNDS_MOST of its shorter side the rounds are that many and each is as
 * wide as its own stretch of the longer side from corner to corner. A sliver holds nothing (markRoundsOf).
 */
export function markUnder(it: DrawItem, g: GiveWay, x0: number, y0: number, x1: number, y1: number, outset: number): boolean {
  const w = x1 - x0;
  const h = y1 - y0;
  const n = markRoundsOf(w, h);
  if (n === 0) return false;
  const half = Math.min(w, h) / 2;
  const long = Math.max(w, h);
  // Half the stretch of the longer side one round answers for: the shorter side's half where the rounds are
  // as many as the box asks, the box's own share where they are held to the bound.
  const whole = n * 2 * half >= long;
  const reach = whole ? half : long / (2 * n);
  const r = whole ? half * Math.SQRT2 : hypot(reach, half);
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0.5;
    const x = w >= h ? lerp(x0 + reach, x1 - reach, t) : (x0 + x1) / 2;
    const y = w >= h ? (y0 + y1) / 2 : lerp(y0 + reach, y1 - reach, t);
    if (inPaintedMark(it, groundX(g, x, y), groundY(g, x, y), outset + r)) return true;
  }
  return false;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
