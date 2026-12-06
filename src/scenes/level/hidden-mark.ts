// A MARKER FOR A DANGER MARK THAT IS HIDDEN (kit/addenda/041-a-marker-for-a-hidden-danger-mark.md): the scene's
// half of it, which is the DECISION. The marker itself is laid over the HUD by the interface, "drawn as the
// plan's entry chevron is drawn" (rule 5), from what the scene names here step by step (view.ts,
// hiddenDangers). Pure: a mark's item as the scene lists it, the knight's place, the rectangle shown and the
// rectangles a piece of the interface is drawn over; nothing of the state, no clock.
//
// THE RULES AS READ HERE:
//  - Rule 2, which marks: "A danger mark painted on the ground by a strike that hurts, which has no entry
//    chevron of its own". A danger mark on the ground is an item of the kind `hazard` (in-mark.ts: a `warning`
//    "never hurts ... and it is no danger mark"; a `shot` is no ground mark), once a mark (its second item,
//    kinds.ts DrawItem.line, is the mark the first said). The lanes that keep their chevrons: hasEntryChevron.
//  - Rule 3, hidden as drawn: "the paint outside the window, and the paint under a drawn piece of the
//    interface ... the empty depth between them hides nothing". The paint is the mark AS PAINTED (in-mark.ts,
//    inPaintedMark: the card's shape grown by `mark_paint_outset_L`, its cut at the walls and its hole read).
//  - Rule 4, when: "On every step on which the mark's hidden share is `hidden_hazard_marker_share` or more
//    AND the nearest paint of the mark lies within `hidden_hazard_marker_reach_L` of the knight's place. Both
//    are read on the paint as it lies on that step."
//  - Rule 6, what keeps it from flickering at a bound (the scene builder's): NOTHING IS HELD OVER, so the
//    marker stands on the step rule 4 names and on no other (rule 8). What is kept steady is what the two
//    halves are read on:
//     (a) once a step, at the rules' tick (model.ts, tick), never once a picture: a picture between two steps,
//         the shake of a hit and the share of a step change nothing of it;
//     (b) the rectangle shown is the rules' own at that tick (state.view), which no jolt moves;
//     (c) the share is counted on places FIXED TO THE MARK (the middles of a lattice laid in the mark's own
//         frame, frameOf), so a window that slides over a mark that stands hides one place after another and
//         never one place twice: on a steady ride the count goes one way and the share crosses the bound once;
//     (d) the gap is the true distance from the knight's place to the paint where the mark is whole (paintGapL),
//         so a steady ride away crosses the reach once.
//    A hold of some steps after a half fails would want a named setting of its own, and rule 8 says "on no
//    other" step: none is laid.
import { atan2, cos, hypot, sin } from '../../core/math';
import { settingNumber } from '../../data/index';
import type { Hazard } from '../../sim/contract/index';
import { inPaintedMark, markOutsetL, paintGapL } from './in-mark';
import { hazardLookParts } from './kinds';
import type { DrawItem } from './kinds';

/** The least share of a mark's paint that must be hidden for the marker to show (addendum 041, the settings). */
export function hiddenShareLeast(): number {
  return settingNumber('hidden_hazard_marker_share');
}

/** The farthest the nearest paint of the mark may lie from the knight's place for the marker to show, in L. */
export function hiddenReachL(): number {
  return settingNumber('hidden_hazard_marker_reach_L');
}

/** A rectangle on the ground, in L: its upper left corner and its sides, y down the screen (as the contract's HudRect). */
export interface GroundRect { x: number; y: number; w: number; h: number }

/**
 * One danger mark whose marker shows on a step: the hazard's id; the body that laid it, -1 where none did
 * (Hazard.ownerId); the middle of its HIDDEN paint on the ground, in L (rule 5: "on the side where the hidden
 * paint lies"); the share of its paint that is hidden, 0 to 1; and how far its nearest paint lies from the
 * knight's place, in L.
 */
export interface HiddenDanger { id: number; maker: number; x: number; y: number; share: number; gapL: number }

/**
 * How many places a mark's paint is asked at across its frame, each way: the middles of a lattice of this
 * many by this many.
 * PICK (addendum 041 names the share and no fineness of its count; no line of the plan gives one): the same
 * in every window and for every shape, so that every picture rate and a replay get one answer. The scene's own
 * fineness, no number of the game: a share is told to within one place of the lattice's in the paint. To undo:
 * this count.
 */
export const HIDDEN_GRID = 24;

/** The words of an event's mark that lays chevrons of its own (src/ui/edge-marker.ts, entryChevrons: the director's stampede and ring). */
const EVENTS_WITH_CHEVRONS: readonly unknown[] = ['stampede', 'ring'];
/** The contract's word of a cross-screen lane (src/sim/contract/types.ts, DANGER_MARK_KINDS). */
const STAMPEDE_MARK = 'stampede';
const isLane = (kind: string): boolean => kind === 'capsule' || kind === 'box';

/**
 * True for a mark of the families that keep an entry chevron of their own (rule 2: "The lanes of the plan's
 * list keep their chevrons and get no second marker"; game-plan/BALANCE-feel.md l.127): an event's stampede
 * or ring, a boss's or a lord's lane, a lane marked as a stampede's. The families are the interface's own
 * (src/ui/edge-marker.ts, eventMarks and entryChevrons), said again here because the scene reads nothing of
 * the interface; tests/scenes/level/hidden-mark.test.ts holds the two together.
 * PICK (rule 2 names the lanes and not the steps: the interface lays a lane's chevron through its tell, and
 * only where the lane comes in from off the screen): a mark of these families gets no marker on ANY step,
 * its strike and a lane begun on the screen among them, so that no lane ever carries two kinds of marker. To
 * undo: ask the phase and the lane's first end here.
 */
export function hasEntryChevron(h: Hazard): boolean {
  if (EVENTS_WITH_CHEVRONS.includes(h.own['event'])) return true;
  if (h.owner === 'boss' && isLane(h.shape.kind)) return true;
  const mark = h.mark;
  return mark !== undefined && mark.kind === STAMPEDE_MARK && isLane(mark.shape.kind);
}

/** A mark's own frame: its middle, the way of its length, and half its painted reach along and across. */
interface Frame { mx: number; my: number; ux: number; uy: number; along: number; across: number }
const FRAME: Frame = { mx: 0, my: 0, ux: 1, uy: 0, along: 0, across: 0 };
const HALF = 2;

/**
 * The frame the paint of a mark lies in, fixed to the mark: a lane's along its own length (in-mark.ts, toCard:
 * its rectangle where the row says one, else the reach of the capsule that holds it), a round mark's, a
 * ring's and a sector's the square about its middle, each grown by the outset.
 */
function frameOf(it: DrawItem, outset: number, f: Frame): Frame {
  if (hazardLookParts(it.look).shape === 'capsule') {
    const len = hypot(it.x2 - it.x, it.y2 - it.y);
    const said = it.size2 > 0;
    const way = said ? it.angle : len > 0 ? atan2(it.y2 - it.y, it.x2 - it.x) : 0;
    f.mx = (it.x + it.x2) / HALF;
    f.my = (it.y + it.y2) / HALF;
    f.ux = cos(way);
    f.uy = sin(way);
    f.along = (said ? Math.max(it.size2, len / HALF) : len / HALF + it.size) + outset;
    f.across = it.size + outset;
    return f;
  }
  f.mx = it.x;
  f.my = it.y;
  f.ux = 1;
  f.uy = 0;
  f.along = it.size + outset;
  f.across = it.size + outset;
  return f;
}

/** Whether (x, y) is not shown: outside the rectangle shown, or under a drawn piece of the interface. */
function notShown(x: number, y: number, win: GroundRect, cover: readonly GroundRect[]): boolean {
  if (x < win.x || x > win.x + win.w || y < win.y || y > win.y + win.h) return true;
  for (const c of cover) if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return true;
  return false;
}

/**
 * Whether the marker of the danger mark `it` shows on this step (rule 4), with the knight at (rx, ry), the
 * rectangle shown `win` and the rectangles `cover` that a piece of the interface is drawn over, all on the
 * ground in L. Where it does, `out` says the hidden paint's middle, the share and the gap; its `id` and
 * `maker` are the caller's. Where it does not, `out` is left as it was.
 */
export function hiddenMarker(it: DrawItem, rx: number, ry: number, win: GroundRect, cover: readonly GroundRect[], out: HiddenDanger, least: number = hiddenShareLeast(), reach: number = hiddenReachL(), outset: number = markOutsetL()): boolean {
  // The reach first, on the whole card: never more than the gap to what a cut or a hole leaves of it.
  const whole = paintGapL(it, rx, ry, outset);
  if (whole > reach) return false;
  const f = frameOf(it, outset, FRAME);
  // A mark whose frame lies whole in the rectangle shown and under no piece is hidden nowhere.
  const ax = Math.abs(f.ux) * f.along + Math.abs(f.uy) * f.across;
  const ay = Math.abs(f.uy) * f.along + Math.abs(f.ux) * f.across;
  let clear = f.mx - ax >= win.x && f.mx + ax <= win.x + win.w && f.my - ay >= win.y && f.my + ay <= win.y + win.h;
  if (clear) for (const c of cover) if (f.mx - ax <= c.x + c.w && f.mx + ax >= c.x && f.my - ay <= c.y + c.h && f.my + ay >= c.y) { clear = false; break; }
  if (clear) return false;
  // What a cut or a hole leaves: the gap is then the nearest place of the lattice that is paint.
  const parted = it.cut !== undefined || it.hole !== undefined;
  let all = 0;
  let hid = 0;
  let sx = 0;
  let sy = 0;
  let near = Number.POSITIVE_INFINITY;
  for (let i = 0; i < HIDDEN_GRID; i++) {
    const u = ((HALF * i + 1) / HIDDEN_GRID - 1) * f.along;
    for (let j = 0; j < HIDDEN_GRID; j++) {
      const v = ((HALF * j + 1) / HIDDEN_GRID - 1) * f.across;
      const x = f.mx + u * f.ux - v * f.uy;
      const y = f.my + u * f.uy + v * f.ux;
      if (!inPaintedMark(it, x, y, outset)) continue;
      all++;
      if (parted) near = Math.min(near, hypot(x - rx, y - ry));
      if (!notShown(x, y, win, cover)) continue;
      hid++;
      sx += x;
      sy += y;
    }
  }
  if (all === 0 || hid === 0) return false;
  const share = hid / all;
  const gap = parted ? near : whole;
  if (share < least || gap > reach) return false;
  out.x = sx / hid;
  out.y = sy / hid;
  out.share = share;
  out.gapL = gap;
  return true;
}
