// Whether a place of the ground lies inside a drawn enemy danger mark, or near a drawn enemy missile
// (kit/REQUESTS.md R50, the effects' painter's row of update 17; `sink.inMark` of src/contracts/world.ts).
// A weapon's effect holds its brightness down there (game-plan/BALANCE-weapons.md l.1208 to l.1210,
// `effect_in_mark_alpha`). Pure: the picture's own list and the place, nothing of the state, no clock.
//
// What counts, by the plan's own words (the lead's ruling of Dec 3, 2026, 7:22 AM MT):
//  - A danger mark from the first picture it is drawn in, its tell, until it is gone, not from its liveAt
//    only: game-plan/BALANCE-weapons.md l.1208, "Enemy danger marks must stay readable over every weapon
//    effect", and l.1210, "the mark itself is never dimmed". So every item of the kind `hazard` of this
//    picture counts, whatever its phase; the model lists none that is spent.
//  - Not an item of the kind `warning` (an event's mark, an entry mark): it "never hurts ... and it is no
//    danger mark" (src/sim/contract/types.ts l.761 to l.764).
//  - A danger mark is answered AS PAINTED (kit/REQUESTS.md R87; the lead's ruling of Dec 4, 2026, 4:18 AM MT:
//    "by the mark AS PAINTED: the card's shape grown outward by mark_paint_outset_L on every side, a true
//    offset with round corners"; game-plan/BALANCE-feel.md l.189; game-plan/BALANCE-weapons.md l.1210, "inside
//    an enemy danger mark"). A true offset by a length is every place no farther than that length from the
//    shape, so the answer is the place's distance to the card's shape against the outset (inPaintedMark).
//    The card's shape is the marks' painter's: a lane it paints with square ends is the rectangle that holds
//    the capsule (src/world/marks/paint.ts, squareEnded, and src/world/marks/numbers.ts, paintNumbers().
//    squareLanes: both called here, no number of theirs copied). The missile's round stays as it was.
//  - A drawn enemy missile, within `shot_clear_radius_L` (game-plan/BALANCE-feel.md l.206 and l.483): every
//    item of the kind `shot`, which is an enemy's alone (model.ts, isShot: a hazard of the state).
import { atan2, cos, hypot, sin } from '../../core/math';
import { settingNumber } from '../../data/index';
import { hazardLookParts } from './kinds';
import type { DrawItem } from './kinds';
import { inCut } from './wall-clip';
import { paintNumbers } from '../../world/marks/numbers';
import { squareEnded } from '../../world/marks/paint';

/** Round a drawn enemy missile the listed weapons give way, in L. */
export function shotClearL(): number {
  return settingNumber('shot_clear_radius_L');
}

/** How far a danger mark is painted beyond its card's shape, in L (game-plan/BALANCE-feel.md l.189). */
export function markOutsetL(): number {
  return settingNumber('mark_paint_outset_L');
}

/** The least turn between two directions, in radians, from 0 to pi (as src/sim/rider/geometry.ts reads a sector). */
function turnBetween(a: number, b: number): number {
  let d = (a - b) % (2 * Math.PI);
  if (d < 0) d += 2 * Math.PI;
  return d > Math.PI ? 2 * Math.PI - d : d;
}

/** The distance from (px, py) to the stretch from (ax, ay) to (bx, by). */
function toStretch(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return hypot(px - (ax + dx * t), py - (ay + dy * t));
}

/** Whether (x, y) lies in the shape of the hazard item `it` as the scene lists it (model.ts, hazard): its rim counts. */
export function inHazardItem(it: DrawItem, x: number, y: number): boolean {
  const shape = hazardLookParts(it.look).shape;
  // A round mark, a ring or a sector cut at the walls (kinds.ts, DrawItem.cut): nothing of it lies outside its pieces.
  if (it.cut && (shape === 'circle' || shape === 'ring' || shape === 'sector') && !inCut(it.cut, it.x, it.y, x, y)) return false;
  if (shape === 'circle') return hypot(x - it.x, y - it.y) <= it.size;
  if (shape === 'capsule') {
    if (it.size2 > 0) {
      // A lane with square ends (a box's item; footprint.ts, Lane): its rectangle, the middle between its two
      // ends, `size2` its half length along `angle`, `size` its half width. The box readers' table (the
      // lead's mail of Dec 3, 2026, 5:27 PM MT): "a box's item is a capsule, so inHazardItem has round ends".
      const dx = x - (it.x + it.x2) / 2;
      const dy = y - (it.y + it.y2) / 2;
      const ux = cos(it.angle);
      const uy = sin(it.angle);
      return Math.abs(dx * ux + dy * uy) <= it.size2 && Math.abs(dy * ux - dx * uy) <= it.size;
    }
    return toStretch(x, y, it.x, it.y, it.x2, it.y2) <= it.size;
  }
  const dx = x - it.x;
  const dy = y - it.y;
  const d = hypot(dx, dy);
  if (d > it.size || d < it.size2) return false;
  if (shape === 'ring') return true;
  // A sector: on its own point every direction is inside it; a half angle of pi or more is the whole round.
  if (d === 0 || it.arc >= Math.PI) return true;
  return turnBetween(atan2(dy, dx), it.angle) <= it.arc;
}

/** Whether the marks paint a lane of that footprint's word with square ends: asked of the marks once a word. */
const squareOf = new Map<string, boolean>();
function paintedSquare(mark: string | undefined): boolean {
  if (!paintNumbers().squareLanes) return false;
  const key = mark ?? '';
  let square = squareOf.get(key);
  if (square === undefined) {
    square = squareEnded(mark);
    squareOf.set(key, square);
  }
  return square;
}

/** How far (px, py) lies from a rectangle: its middle, the way of its length, half its length and half its width. 0 inside. */
function toRectangle(px: number, py: number, mx: number, my: number, way: number, halfLong: number, halfWide: number): number {
  const dx = px - mx;
  const dy = py - my;
  const ux = cos(way);
  const uy = sin(way);
  const along = Math.abs(dx * ux + dy * uy) - halfLong;
  const across = Math.abs(dy * ux - dx * uy) - halfWide;
  return hypot(along > 0 ? along : 0, across > 0 ? across : 0);
}

/**
 * How far (x, y) lies from the card's shape of the hazard item `it`, in L: 0 inside it and on its rim.
 *  - A round mark and a ring: beyond the outer rim, or inside the hole.
 *  - A lane: with square ends (paintedSquare) its rectangle, which is the row's own where the row says one
 *    (`size2` half its length along `angle`, a box's item) and else the rectangle that holds the capsule (it
 *    reaches `size` beyond each end, along the line of the two ends: src/world/marks/shapes.ts, laneFrame);
 *    with round ends the capsule.
 *  - A sector: inside its angle as a ring's piece; outside it, to the nearer of its two straight sides.
 */
function toCard(it: DrawItem, x: number, y: number): number {
  const shape = hazardLookParts(it.look).shape;
  if (shape === 'capsule') {
    if (!paintedSquare(it.mark)) return Math.max(0, toStretch(x, y, it.x, it.y, it.x2, it.y2) - it.size);
    const len = hypot(it.x2 - it.x, it.y2 - it.y);
    const said = it.size2 > 0;
    const way = said ? it.angle : atan2(it.y2 - it.y, it.x2 - it.x);
    const halfLong = said ? Math.max(it.size2, len / 2) : len / 2 + it.size;
    return toRectangle(x, y, (it.x + it.x2) / 2, (it.y + it.y2) / 2, way, halfLong, it.size);
  }
  const dx = x - it.x;
  const dy = y - it.y;
  const d = hypot(dx, dy);
  const inner = shape === 'circle' ? 0 : it.size2;
  const radial = d > it.size ? d - it.size : d < inner ? inner - d : 0;
  if (shape !== 'sector' || d === 0 || it.arc >= Math.PI) return radial;
  const off = turnBetween(atan2(dy, dx), it.angle);
  if (off <= it.arc) return radial;
  // Outside the angle: the nearer straight side, from the hole's rim to the outer rim, `off - arc` away by turn.
  const turn = off - it.arc;
  return toStretch(d * cos(turn), d * sin(turn), inner, 0, it.size, 0);
}

/**
 * Whether (x, y) lies in the hazard item `it` AS PAINTED: no farther than `outset` from its card's shape
 * (R87; the true offset, so the corners are round and a hole is smaller by the same length).
 *  - Cut at the walls (kinds.ts, DrawItem.cut; l.189, "Clipping at walls is done after growing"): the place
 *    lies in a piece of the cut by its way from the middle, and a piece that reaches the card's own rim
 *    reaches the painted rim.
 *    PICK (the plan says the paint is clipped after it is grown and names no way; the cut is said in wedges
 *    about the mark's middle): the paint beside a cut sector's own two sides, outside every wedge, is not
 *    counted. To undo: drop the check of the cut.
 *  - A hole of the mark (kinds.ts, DrawItem.hole; R81) is smaller by the outset on every side ("Holes and
 *    safe wedges shrink by the same amount"): a place deeper in the hole's rectangle than the outset is not
 *    in the mark.
 */
export function inPaintedMark(it: DrawItem, x: number, y: number, outset: number = markOutsetL()): boolean {
  if (toCard(it, x, y) > outset) return false;
  const shape = hazardLookParts(it.look).shape;
  if (it.cut && (shape === 'circle' || shape === 'ring' || shape === 'sector') && !inCutGrown(it.cut, it.x, it.y, x, y, it.size, outset)) return false;
  const hole = it.hole;
  if (hole && hole.size > outset && hole.size2 > outset) {
    const dx = x - (hole.x + hole.x2) / 2;
    const dy = y - (hole.y + hole.y2) / 2;
    const ux = cos(hole.angle);
    const uy = sin(hole.angle);
    if (Math.abs(dx * ux + dy * uy) < hole.size2 - outset && Math.abs(dy * ux - dx * uy) < hole.size - outset) return false;
  }
  return true;
}

/** inCut with every piece that reaches the card's own rim (`reach`) taken as reaching the painted rim. */
function inCutGrown(cut: NonNullable<DrawItem['cut']>, cx: number, cy: number, x: number, y: number, reach: number, outset: number): boolean {
  if (inCut(cut, cx, cy, x, y)) return true;
  const d = hypot(x - cx, y - cy);
  if (d <= reach || d === 0) return false;
  // The same way from the middle, at the card's rim: in a piece that reaches the rim, the paint beyond it counts.
  const k = reach / d;
  return d <= reach + outset && inCut(cut.filter((p) => p.r >= reach), cx, cy, cx + (x - cx) * k * (1 - RIM_HAIR), cy + (y - cy) * k * (1 - RIM_HAIR));
}
/** A rounding's width, as a share of a radius: the place asked at the card's rim is taken this much inside it. */
const RIM_HAIR = 1e-9;

/**
 * Whether (x, y) lies inside a danger mark of the list as it is painted (inPaintedMark), or within `clearL`
 * of a drawn enemy missile of it.
 * PICK (game-plan/BALANCE-feel.md l.206, "within `shot_clear_radius_L = 0.45 L` of the drawn missile": from
 * its middle or from its rim is not said): from the place the missile is drawn at, the item's own place,
 * its size not added.
 */
export function inMark(list: readonly DrawItem[], x: number, y: number, clearL: number = shotClearL()): boolean {
  const outset = markOutsetL();
  for (const it of list) {
    if (it.kind === 'hazard') {
      if (inPaintedMark(it, x, y, outset)) return true;
    } else if (it.kind === 'shot') {
      if (hypot(x - it.x, y - it.y) <= clearL) return true;
    }
  }
  return false;
}
