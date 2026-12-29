// THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF (kit/REQUESTS.md R45: "The Hart's pale arrow at the
// inside end ... is drawn by nobody"; the look is this folder's by my line to the scene builder of Dec 11, 2026,
// 1:43 AM MT, his half at 784f7eb9, src/scenes/level/cutoff-arrow.ts).
//
// THE PLAN:
//   game-plan/boss-cards/LA2-blackwood-weald.md l.167 (Bramble Cutoff, Sees): "An eligible R1 uses neutral broken
//   outlines for its five 0.6 L radius circles since they never hurt. ... husks unwrap on the last beat. The inside
//   end shows a pale arrow and a dry snap." l.168 (Happens): "Keep a gap on the inside of the Hart's bend
//   (`EscapeGap` ...)". So the arrow shows the way out: from the wall's inside end toward the gap the rules keep.
//   game-plan/GAME-PLAN-settings.md l.120: "a neutral graphite `#30343C` outer and off-white `#DEDFDD` inner": the
//   two colours of a cue that hurts nobody, by their names of the data (src/world/marks/numbers.ts, NEUTRAL).
//
// WHAT THE SCENE'S ITEM SAYS (his words): "a burst of the look `cutoff_arrow`; id the fight's; x and y the inside
// end's middle; x2 and y2 the gap's middle; size the radius of the wall's disc ..., so that a painter can begin the
// arrow at the disc's rim; t the share of its life spent, from nought on the tick of the snap and below one on the
// wall's last tick." With no gap nothing is listed. Of `flags` the bit of Reduce Motion (rings.ts, REDUCE_MOTION:
// "The scene sets the bit on the item of every ring, spark and burst while the option is on").
//
// A WORKING LOOK, THE CODE'S OWN PAINT, NO TAKE: a shaft and a head, the cue's off-white over the cue's graphite
// line, as the plan's own word "pale" and the wall's own "neutral" outlines have it. NO COLOUR OF A DANGER MARK:
// the wall never hurts (l.168: "No damage, slow or contact pull"). On a tree before the scene lists the look no
// item carries it and the line of index.ts answers nothing.
//
// PICKS, each a gap of the plan inside this file (the plan says "a pale arrow" and no more); what stands in ARROW
// is the LOOK alone, shares of the disc's radius or of the arrow's life, none a number of the game:
// (1) IT BEGINS OUTSIDE THE DISC'S RIM AND POINTS AT THE GAP'S MIDDLE, on the straight line from the inside end's
//     middle; it never reaches past the gap's middle. In a tight gap the whole outlined arrow stands still.
// (2) THE CUE'S DARK LINE ROUND IT is the neutral cue's own width, with its floor in points of the screen
//     (src/world/marks/paint.ts, widths, `danger` false: the switch Highlight enemy attacks does not widen it).
// (3) IT GROWS OUT OF THE RIM over its first `inBy`, stands whole, and fades over its last share from `fadeFrom`
//     (the wall ends on that tick: the arrow goes with it and does not pop).
// (4) IT NUDGES TOWARD THE GAP `beats` times in its life, by `nudge` of the radius: about once a second at the
//     wall's life of the plan (`hart.bramble.life_s`), far under three a second. No part of it changes its light:
//     it moves, it does not flash.
// (5) UNDER REDUCE MOTION it neither grows nor nudges: whole from its first tick, in one place; it fades as it
//     does without the bit (rings.ts: "nothing of these lights grows; all of it fades as it does").
// To undo any: the share named. Nothing here reads a clock or a random number: all of it comes of the item.
import type { WorldSink } from '../../contracts/world';
import { NEUTRAL, paintNumbers } from '../marks/numbers';
import { widths } from '../marks/paint';
import { REDUCE_MOTION } from './rings';

/** The kind and the look the scene lists it under (src/scenes/level/cutoff-arrow.ts at 784f7eb9: CUTOFF_ARROW_KIND, CUTOFF_ARROW_LOOK). */
export const CUTOFF_ARROW_KIND = 'burst';
export const CUTOFF_ARROW_LOOK = 'cutoff_arrow';

export const ARROW = {
  /** A1: the arrow's dark foot stands this far outside the disc's rim, of the radius: clear of the disc's own broken outline. */
  off: 0.15,
  /** A2: the pale arrow's whole length, of the radius, where the gap lies far enough. */
  long: 1.7,
  /** A3: its head's length and breadth, and its shaft's breadth, of the radius. */
  headLong: 0.7, headWide: 0.8, shaft: 0.26,
  /** A4: minimum space for an arrow, including its outline when compact. */
  least: 0.4,
  /** A5: it is born this much of itself and whole by this share of its life. */
  born: 0.35, inBy: 0.03,
  /** A6: whole in strength until this share of its life, then fading to nothing at its end. */
  fadeFrom: 0.9,
  /** A7: the nudges toward the gap in one life, and how far each reaches, of the radius. */
  beats: 6, nudge: 0.14,
} as const;

/** What the painter reads of the scene's item. */
export interface CutoffArrowItem { x: number; y: number; x2: number; y2: number; size: number; t: number; flags?: number }

/** Where the arrow stands at this share of its life, along the way from the end to the gap, in L from the end's middle. */
export interface ArrowAt {
  /** The way to the gap: a unit and its angle. */
  ux: number; uy: number; way: number;
  /** Where the dark foot stands (the nudge in it). */
  from: number;
  /** Outline actually fitted between the briar and the gap centre. */
  dark: number;
  /** The pale arrow's length, its head's length and breadth, its shaft's breadth. */
  long: number; headLong: number; headWide: number; shaft: number;
  /** Its strength. */
  alpha: number;
}

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The arrow of an item, or null where none is laid. `dark`: the breadth of the cue's dark line in L at this
 * picture (0 where the sink says none: the pale arrow alone is then placed as with a line of no breadth).
 */
export function arrowAt(item: CutoffArrowItem, dark = 0): ArrowAt | null {
  const { size, t } = item;
  if (!(size > 0) || !(t >= 0) || !(t < 1)) return null;
  const dx = item.x2 - item.x, dy = item.y2 - item.y;
  const far = Math.hypot(dx, dy);
  const rest = size * (1 + ARROW.off);
  if (!(far > rest)) return null;
  // The real clear disk touches the last briar. Reserving a full nudge
  // and two borders there used to reject even a legal, reachable gap.
  const span = far - rest;
  const minimum = size * ARROW.long * ARROW.least;
  if (!(span >= minimum)) return null;
  const borders = 1 + 1 / Math.sin(Math.atan2(ARROW.headWide / 2, ARROW.headLong));
  const compact = span - size * ARROW.nudge - dark * borders < minimum;
  const still = compact || ((item.flags ?? 0) & REDUCE_MOTION) !== 0;
  // Leave at least three fifths of a compact arrow pale, including at phone scale.
  const edge = compact ? Math.min(dark, .4 * span / borders) : dark;
  const room = span - (compact ? 0 : size * ARROW.nudge) - edge * borders;
  const whole = Math.min(size * ARROW.long, room);
  // PICK 3 and 5: grown over its first share, or whole at once
  const grown = still ? 1 : ARROW.born + (1 - ARROW.born) * clamp01(t / ARROW.inBy);
  const long = whole * grown;
  const k = long / (size * ARROW.long);
  // PICK 4 and 5: at rest on every whole beat, farthest out half a beat on
  const nudge = still ? 0 : size * ARROW.nudge * 0.5 * (1 - Math.cos(Math.PI * 2 * ARROW.beats * t));
  const alpha = t <= ARROW.fadeFrom ? 1 : (1 - t) / (1 - ARROW.fadeFrom);
  return { ux: dx / far, uy: dy / far, way: Math.atan2(dy, dx), from: rest + nudge, dark: edge, long, headLong: size * ARROW.headLong * k, headWide: size * ARROW.headWide * k, shaft: size * ARROW.shaft * k, alpha };
}

/** PICK 2: the breadth of the arrow's dark line on this picture, in L: the neutral cue's own, with its floor in points of the screen. */
export function arrowDark(sink: WorldSink): number {
  return widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, false, sink.pixelL).dark;
}

/** The painter of the look: two boxes and two triangles of the code, the cue's graphite first and its off-white over it. */
export function cutoffArrow(): (item: CutoffArrowItem, sink: WorldSink) => void {
  return (item, sink): void => {
    const at = arrowAt(item, arrowDark(sink));
    if (at === null) return;
    const { ux, uy, way, alpha, dark } = at;
    const lay = (shape: 'box' | 'tri', from: number, to: number, broad: number, colour: number): void => {
      const mid = (from + to) / 2;
      sink.add(shape, item.x + ux * mid, item.y + uy * mid, to - from, broad, way, colour, alpha);
    };
    const foot = at.from + dark;              // the pale foot
    const neck = foot + at.long - at.headLong; // where the pale head begins
    const tip = foot + at.long;
    // the head's dark line: the same triangle grown about the middle of its inner circle, so the line is as broad on all three sides
    const half = at.headWide / 2;
    const inner = (half * at.headLong) / (half + Math.hypot(half, at.headLong));
    const f = (inner + dark) / inner;
    lay('box', at.from, neck, at.shaft + dark * 2, NEUTRAL.outer);
    lay('tri', neck - dark, neck + inner + f * (at.headLong - inner), at.headWide * f, NEUTRAL.outer);
    lay('box', foot, neck, at.shaft, NEUTRAL.inner);
    lay('tri', neck, tip, at.headWide, NEUTRAL.inner);
  };
}
