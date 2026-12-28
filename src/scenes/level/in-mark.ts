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
//  - Not an item of the kind `warning` (an entry mark, a hazard with an effect, a notice): it "never hurts
//    ... and it is no danger mark" (src/sim/contract/types.ts l.761 to l.764). BUT ONE (row O2126; the lead's
//    ruling of Dec 8, 2026, 2:32 PM MT: "AN EVENTS WARNING THINS THE LISTED LOOKS AS A DANGER MARK DOES. The
//    plan calls the lane a danger mark: game-plan/BALANCE-feel.md l.127 ... and game-plan/BALANCE.md l.325
//    ... so game-plan/BALANCE-weapons.md l.1210 holds inside it, by the mark as painted (R87), and nothing
//    else changes: the mark itself is never dimmed"; "an events warning that marks ground where the knight
//    will be hurt counts; one that hurts nobody does not"; his ruling of 2:55 PM MT: "ALL THREE COUNT, the
//    lane, the ring and the landing ring"): a warning of an event of the level, painted in the danger family,
//    whose event is of EVENT_WARNINGS_THINNING (isThinningMark). It counts for the dim and for `sink.inMark`
//    alone; `sink.markOver` and its list are as they were (markOver; the lead's yes of 2:55 PM MT).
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
import type { EventKind } from '../../sim/director/index';
import { WARNING_DANGER_LOOKS, hazardLookParts, shotLiftL } from './kinds';
import type { DrawItem, HazardShape } from './kinds';
import { inCut } from './wall-clip';
import { paintNumbers } from '../../world/marks/numbers';
import { squareEnded } from '../../world/marks/paint';
import { SHATTER_CARD, shardHeight } from '../../world/marks/shatter-shards';

/** Round a drawn enemy missile the listed weapons give way, in L. */
export function shotClearL(): number {
  return settingNumber('shot_clear_radius_L');
}

/** How far a danger mark is painted beyond its card's shape, in L (game-plan/BALANCE-feel.md l.189). */
export function markOutsetL(): number {
  return settingNumber('mark_paint_outset_L');
}

/**
 * The events of a level whose warning thins the listed looks as a danger mark does (row O2126, the header):
 * the director's own words of them (src/sim/director/index.ts, EVENT_KINDS, written on each warning it lays
 * as `own.event`: markEvent), which the model says on the warning's item (kinds.ts, DrawItem.event).
 * ALL THREE (the lead's ruling of Dec 8, 2026, 2:55 PM MT: "ALL THREE COUNT, the lane, the ring and the
 * landing ring; your named list holds the three from the start ... THE BOUNDS: by the mark as painted ... so
 * the band of the ring and not the ground inside it, and the landing ring as it is drawn; the gold runners
 * sign at the edge is no danger mark ... and does not count; nothing of the marks themselves is dimmed"):
 *  - 'stampede': the Stampede's lane (game-plan/BALANCE.md l.325; game-plan/BALANCE-feel.md l.127);
 *  - 'ring': the Ring, whole or in its arcs between the walls (BALANCE.md l.326: its open gap must be read);
 *  - 'ambush': a Landing ring (BALANCE.md l.327 and l.340: "always show their 1.0 s landing ring first").
 * The gold runner's event lays no warning on the ground and has no word here (director, GOLD_EVENT).
 * To undo a kind: its word out of this list. To undo the row: empty it.
 */
export const EVENT_WARNINGS_THINNING: readonly EventKind[] = ['stampede', 'ring', 'ambush'];

/**
 * True for an item of the kind `warning` that thins the listed looks as a danger mark does (row O2126): an
 * event's warning, by what the rules say of it and by nothing of its size or its place. Its look is a shape
 * of the danger family (kinds.ts, WARNING_DANGER_LOOKS: model.ts lists under one a hazard that deals nothing
 * and has NO effect, and never an entry mark, a solid's tell or a hazard with an effect), and the event it
 * warns of is of EVENT_WARNINGS_THINNING. A warning is never listed a second time (kinds.ts, DrawItem.line:
 * the marks' painter lays nothing for one that says the word), and one that said it would be none.
 */
export function isEventMark(it: DrawItem): boolean {
  return it.kind === 'warning' && it.line !== true && it.edges !== true && it.event !== undefined
    && (EVENT_WARNINGS_THINNING as readonly string[]).includes(it.event) && WARNING_DANGER_LOOKS.includes(it.look);
}

/**
 * True for an item of a list inside whose paint the listed looks are held down (inMark; view.ts, the dim's
 * bit): a danger mark, said once (its second item, kinds.ts, DrawItem.line, is the mark the first already
 * said), or an event's warning that counts as one (isEventMark). Not a missile: its round is its own.
 */
export function isThinningMark(it: DrawItem): boolean {
  return (it.kind === 'hazard' && it.line !== true) || isEventMark(it);
}

/**
 * The shape of a mark's card: the first half of a hazard's look, and a warning's look itself, which is its
 * shape where it is of the danger family (kinds.ts, warningLook).
 */
function cardShape(it: DrawItem): HazardShape {
  return it.kind === 'warning' ? (it.look as HazardShape) : hazardLookParts(it.look).shape;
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
 *  - An event's ring with an open gap: the sector that is all of the band but the gap.
 */
function toCard(it: DrawItem, x: number, y: number): number {
  const shape = cardShape(it);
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
  // An event's ring with its open gap (model.ts, hazard: `angle` the gap's bearing, `arc` half its arc): the
  // card is the marks' painter's, a wedge of the band that faces away from the gap (src/world/marks/paint.ts,
  // CARD_OF.ring), so the gap is smaller by the outset on each side as every safe wedge is (R87).
  const gapped = shape === 'ring' && it.kind === 'warning' && it.arc > 0;
  if ((shape !== 'sector' && !gapped) || d === 0) return radial;
  const way = gapped ? it.angle + Math.PI : it.angle;
  const half = gapped ? Math.PI - it.arc : it.arc;
  if (half >= Math.PI) return radial;
  const off = turnBetween(atan2(dy, dx), way);
  if (off <= half) return radial;
  // Outside the angle: the nearer straight side, from the hole's rim to the outer rim, `off - half` away by turn.
  const turn = off - half;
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
  return inPaintLeft(it, x, y, outset);
}

/**
 * How far (x, y) lies from the paint of the hazard item `it`, in L: its distance to the card's shape less the
 * outset, 0 inside the paint (kit/addenda/041, rule 4: "the nearest paint of the mark"). A cut at the walls
 * and a hole are NOT read here: the answer is the gap to the paint of the whole card, which is never more
 * than the gap to what is left of it (hidden-mark.ts asks the places left where the item says a cut or a hole).
 */
export function paintGapL(it: DrawItem, x: number, y: number, outset: number = markOutsetL()): number {
  return Math.max(0, toCard(it, x, y) - outset);
}

/** inPaintedMark's second half, for a place already known to lie within `outset` of the card: the cut and the hole. */
function inPaintLeft(it: DrawItem, x: number, y: number, outset: number): boolean {
  const shape = cardShape(it);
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

/** LR474 (8): clear around the drawn missile, including a shard's rise from the floor. */
export function shotCentreY(it: DrawItem): number {
  if (it.card !== SHATTER_CARD) return it.y - shotLiftL();
  return it.y - shardHeight(it.flown ?? Math.hypot(it.x - it.x2, it.y - it.y2));
}

/**
 * Whether (x, y) lies inside a danger mark of the list as it is painted (inPaintedMark), an event's warning
 * that counts as one with them (isThinningMark; row O2126), or within `clearL` of a drawn enemy missile of it.
 * PICK (game-plan/BALANCE-feel.md l.206, "within `shot_clear_radius_L = 0.45 L` of the drawn missile": from
 * its middle or from its rim is not said): from the place the missile is drawn at, the item's own place,
 * its size not added.
 */
export function inMark(list: readonly DrawItem[], x: number, y: number, clearL: number = shotClearL()): boolean {
  const outset = markOutsetL();
  for (const it of list) {
    if (isThinningMark(it)) {
      if (inPaintedMark(it, x, y, outset)) return true;
    } else if (it.kind === 'shot') {
      if (hypot(x - it.x, y - shotCentreY(it)) <= clearL) return true;
    }
  }
  return false;
}

/**
 * How many times a box is halved each way in the search for a painted place of it (boxInPaintedMark): the
 * finest places asked are the middles of a lattice of 2^3 by 2^3 over the box.
 * PICK (the lead's ask of Dec 4, 2026, 3:33 PM MT, says "touches an enemy danger mark ... AS PAINTED" and no
 * fineness of the answer; no line of the plan gives one): three halvings, the same in every window, so that
 * every picture and a replay get one answer. The fineness is how far beside the paint a box may still be
 * answered yes (a finest cell's reach: the box's half diagonal over 2^3); it is never how much paint a no
 * may hide, which is none (paintInBox). The scene's own fineness, no number of the game. To undo: this
 * count.
 */
export const MARK_OVER_HALVINGS = 3;

/** A rounding's width of a turn, in radians: a cut's piece is taken this much wider before a box is called clear of it. */
const SPAN_HAIR = 1e-6;

/**
 * Whether no place of the box about (cx, cy) can be painted by `it` for its hole or its cut, whatever its
 * distance to the card (so the search need not halve it):
 *  - the hole (inPaintLeft): the whole box lies deeper in the hole's rectangle than the outset;
 *  - the cut (inCutGrown): seen from the mark's middle the box lies in the turn of no piece that reaches as
 *    far as the box's nearest place. A piece reaches its own length, and one that reaches the card's rim
 *    reaches the painted rim.
 * It errs toward no: a box it cannot judge (the mark's middle inside its reach) is not called clear.
 */
function clearOfPaint(it: DrawItem, cx: number, cy: number, hx: number, hy: number, outset: number): boolean {
  const hole = it.hole;
  if (hole && hole.size > outset && hole.size2 > outset) {
    const dx = cx - (hole.x + hole.x2) / 2;
    const dy = cy - (hole.y + hole.y2) / 2;
    const ux = Math.abs(cos(hole.angle));
    const uy = Math.abs(sin(hole.angle));
    const along = Math.abs(dx * cos(hole.angle) + dy * sin(hole.angle)) + hx * ux + hy * uy;
    const across = Math.abs(dy * cos(hole.angle) - dx * sin(hole.angle)) + hx * uy + hy * ux;
    if (along < hole.size2 - outset && across < hole.size - outset) return true;
  }
  const cut = it.cut;
  if (!cut) return false;
  const shape = hazardLookParts(it.look).shape;
  if (shape !== 'circle' && shape !== 'ring' && shape !== 'sector') return false;
  const dx = cx - it.x;
  const dy = cy - it.y;
  const d = hypot(dx, dy);
  const reach = hypot(hx, hy);
  if (d <= reach) return false;
  const near = d - reach;
  const way = atan2(dy, dx);
  const span = Math.asin(reach / d) + SPAN_HAIR;
  for (let i = 0; i < cut.length; i++) {
    const p = cut[i]!;
    const half = (p.to - p.from) / 2;
    if (half < Math.PI && turnBetween(way, (p.from + p.to) / 2) > half + span) continue;
    const far = p.r >= it.size ? Math.max(p.r, it.size + outset) : p.r;
    if (near <= far) return false;
  }
  return true;
}

/**
 * Whether the box about (cx, cy), `hx` and `hy` its half sides, holds a painted place of `it`, by halving:
 *  - its middle is painted: yes;
 *  - its middle lies farther from the card's shape than the outset and the box's own reach together: no
 *    place of it is painted (toCard is a distance, so it changes no faster than the place moves): no;
 *  - the whole of it lies in the mark's hole or in what a wall cut away (clearOfPaint): no;
 *  - else its four quarters are asked, `left` times at the most; a cell of the finest lattice that is neither
 *    far nor clear says yes.
 * So it is never no where a place of the box is painted (src/contracts/world.ts, WorldSink.markOver: "the
 * answer is never false where paint of a mark lies in the box"): a painted place lies in a finest cell whose
 * middle is no farther from the card than the outset and the cell's reach. And it is yes only where a middle
 * of the finest lattice lies within the outset and a finest cell's reach of the card: beside the paint by
 * less than that reach, or in what a hole or a wall cut away and clearOfPaint could not judge (the
 * contract's PICK allows the second: "may be true where the grown shape is cut away").
 */
function paintInBox(it: DrawItem, cx: number, cy: number, hx: number, hy: number, outset: number, left: number): boolean {
  const d = toCard(it, cx, cy);
  if (d <= outset && inPaintLeft(it, cx, cy, outset)) return true;
  if (d - hypot(hx, hy) > outset) return false;
  if (hx <= 0 && hy <= 0) return false;
  if (clearOfPaint(it, cx, cy, hx, hy, outset)) return false;
  if (left <= 0) return true;
  const qx = hx / 2;
  const qy = hy / 2;
  const next = left - 1;
  return paintInBox(it, cx - qx, cy - qy, qx, qy, outset, next)
    || paintInBox(it, cx + qx, cy - qy, qx, qy, outset, next)
    || paintInBox(it, cx - qx, cy + qy, qx, qy, outset, next)
    || paintInBox(it, cx + qx, cy + qy, qx, qy, outset, next);
}

/**
 * paintInBox of a whole box, and its four corners asked too where its middle is neither painted nor far: a
 * box says yes wherever the point's word (inPaintedMark) says yes at its middle or at a corner of it.
 */
function boxTouches(it: DrawItem, cx: number, cy: number, hx: number, hy: number, outset: number): boolean {
  const d = toCard(it, cx, cy);
  if (d <= outset && inPaintLeft(it, cx, cy, outset)) return true;
  if (d - hypot(hx, hy) > outset) return false;
  if (hx <= 0 && hy <= 0) return false;
  if (clearOfPaint(it, cx, cy, hx, hy, outset)) return false;
  if (inPaintedMark(it, cx - hx, cy - hy, outset) || inPaintedMark(it, cx + hx, cy - hy, outset) || inPaintedMark(it, cx - hx, cy + hy, outset) || inPaintedMark(it, cx + hx, cy + hy, outset)) return true;
  const qx = hx / 2;
  const qy = hy / 2;
  const next = MARK_OVER_HALVINGS - 1;
  return paintInBox(it, cx - qx, cy - qy, qx, qy, outset, next)
    || paintInBox(it, cx + qx, cy - qy, qx, qy, outset, next)
    || paintInBox(it, cx - qx, cy + qy, qx, qy, outset, next)
    || paintInBox(it, cx + qx, cy + qy, qx, qy, outset, next);
}

/**
 * Whether the box of the ground from (x0, y0) to (x1, y1), in L, touches the hazard item `it` AS PAINTED
 * (inPaintedMark's own mark: the card's shape grown by the outset, its cut and its hole), to the fineness of
 * MARK_OVER_HALVINGS. The two corners may be said either way round.
 */
export function boxInPaintedMark(it: DrawItem, x0: number, y0: number, x1: number, y1: number, outset: number = markOutsetL()): boolean {
  return boxTouches(it, (x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, outset);
}

/**
 * Whether a box of the ground touches an enemy danger mark of the list AS PAINTED (the lead's ask of Dec 4,
 * 2026, 3:33 PM MT, for the ice of a held body; `sink.markOver`): every item of the kind `hazard`, from its
 * tell until it is gone, as inMark counts them. NOT a drawn missile (the kind `shot`) and NOT a warning: the
 * ask names neither. A list of the picture's hazards alone (hazardsOf) costs the count of its marks.
 * PICK (row O2126; the ruling names the listed looks of game-plan/BALANCE-weapons.md l.1210 and says
 * "nothing else changes"): an event's warning that thins the listed looks (isEventMark) is NOT counted here
 * either, so the ice of a held body and the War Banner answer of the Stampede's lane what they answered.
 * To undo: `isThinningMark(it)` in place of the two words of the kind and the line, here and in hazardsOf.
 */
export function markOver(list: readonly DrawItem[], x0: number, y0: number, x1: number, y1: number, outset: number = markOutsetL()): boolean {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const hx = Math.abs(x1 - x0) / 2;
  const hy = Math.abs(y1 - y0) / 2;
  for (const it of list) {
    if (it.kind === 'hazard' && it.line !== true && boxTouches(it, cx, cy, hx, hy, outset)) return true;
  }
  return false;
}

/**
 * The danger marks of a picture's list, into `out` (emptied first): what markOver asks. Each mark once: its
 * second item (kinds.ts, DrawItem.line; R123) is the same mark and is left out.
 */
export function hazardsOf(list: readonly DrawItem[], out: DrawItem[]): DrawItem[] {
  out.length = 0;
  for (const it of list) if (it.kind === 'hazard' && it.line !== true) out.push(it);
  return out;
}
