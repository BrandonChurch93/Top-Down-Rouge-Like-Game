// The printed footprint of a hazard as the scene lays it (src/sim/contract/types.ts, Hazard.mark, H7): which
// hazards are ground, which are missiles, and the lane of a run with the part behind the body cleared.
// Pure: the state's hazard and the tick, nothing kept, no clock.
import type { AnyShape, Hazard, HazardMark } from '../../sim/contract/index';

/** A lane as an item carries it: two ends on its middle line and its half width (a capsule's three). */
export interface Lane { x0: number; y0: number; x1: number; y1: number; r: number }

/**
 * The kinds of a printed footprint whose hazard is ground AND a missile: the ground from `Hazard.mark.shape`
 * and, over the bodies, the shot from `Hazard.shape` as before the mark.
 * The lead's rulings of Dec 3, 2026 (7:59 AM MT, point 2: "a live `once` capsule with a mark is ground,
 * not a missile"; game-plan/ENEMIES-elites.md l.341 "launches 5 crystal shard disks ... along locked lines"):
 * the swept shot's disk still flies, so for `boltLine` the scene lists both; every other kind with a mark is
 * ground only (a giant's lunge: its body is the giant). So ruled at 8:09 AM MT: "The scene lists both: the
 * ground from Hazard.mark.shape and over it the shot from Hazard.shape; every other kind with a mark is
 * ground only."
 */
export const GROUND_AND_SHOT: readonly HazardMark['kind'][] = ['boltLine'];

/**
 * The kinds of a printed footprint that are a lane of a run, cleared behind the body that runs it while the
 * hazard is live (keptLane). `lane`: the lead's order of Dec 3, 2026, 7:21 AM MT. `stampede`: his ruling of
 * 8:14 AM MT, "a preview is drawn whole; once its key clears it is cut by your same rule, from the back of
 * the hurt shape; where the hurt shape is the whole lane nothing is cut" (it stands until the lords' builder
 * says what the Stampede's live hurt shape is).
 */
export const CUT_BEHIND: readonly HazardMark['kind'][] = ['lane', 'stampede'];

/** The printed footprint a hazard carries, or null: absent, or `none` ("no mark at all", types.ts l.653). */
export function printedOf(h: Hazard): HazardMark | null {
  const m = h.mark;
  return m !== undefined && m.kind !== 'none' ? m : null;
}

/**
 * A missile: a live hazard spent by its first hit whose shape is a capsule, the place it was and the place it
 * is (types.ts, Hazard.once, Hazard.prev). One that carries a printed footprint is ground and no missile (the
 * lead's ruling above), but for the kinds of GROUND_AND_SHOT.
 * One of the kind `none` is no missile either: it is a body's own blow (a regular's Hook, Cut-in, Shield
 * Shove, Shell Snap, Back Kick; game-plan/ENEMIES-behaviours.md l.40, l.81, l.84), which the body's wind-up
 * and strike picture show, and nothing of it is listed at all. A missile in flight carries no mark. So
 * ruled by the lead on Dec 3, 2026, 12:10 PM MT: "a hazard of mark kind none is listed as nothing at all, a
 * missile neither".
 */
export function isShot(h: Hazard): boolean {
  if (h.phase !== 'live' || !h.once || h.shape.kind !== 'capsule') return false;
  if (h.mark !== undefined && h.mark.kind === 'none') return false;
  const m = printedOf(h);
  return m === null || GROUND_AND_SHOT.includes(m.kind);
}

/**
 * Whether a hazard that is not spent is laid on the ground in the picture of the tick `now`.
 *  - With no `mark`: as before it, every hazard that is no missile.
 *  - `mark.kind` 'none': never ("no mark at all": a regular's card; the body's own wind-up tells it).
 *  - Any other kind: from the tick `mark.from` ("the tick it shows from").
 */
export function isGround(h: Hazard, now: number): boolean {
  const m = h.mark;
  if (m === undefined) return !isShot(h);
  if (m.kind === 'none') return false;
  return now >= m.from;
}

/**
 * A capsule or a box as a lane. A box (a lane with square ends, types.ts l.619 to l.638) is given as the
 * capsule that lies in it end to end: its ends drawn in by its half width, so that the rectangle that holds
 * the capsule is the box itself (the marks' painter squares a lane by that rectangle,
 * src/world/marks/shapes.ts l.72 to l.76). Null for every other shape.
 * PICK (the contract gives a box no row of the scene, and a box shorter than it is wide has no such
 * capsule): its two ends are then one place, the box's middle, and the rectangle drawn is a square as wide
 * as the box, longer than it. To undo: a look of its own for a box.
 * A box with no length (hx = hy = 0) is its own middle only, and nothing as wide as the box is given for it
 * (the manager's word in the lead's order of Dec 3, 2026, 4:12 PM MT: "V1's box with no length: yes, if
 * every reader of the box reads it so"; the rider reads it so, src/sim/rider/geometry.ts l.63, "it is its
 * middle point alone, with no width, since its width has no way to lie"): both ends at its middle and no
 * half width, so what is drawn is what hurts.
 * PICK (src/sim/contract/types.ts l.622 to l.624 does not say what a box with no length is, and the order
 * names no mark for a point): the row is laid, with no size, and not left out, so that a painter who has a
 * mark for a point finds it; the marks' painter lays the plan's outset about it (`mark_paint_outset_L`), as
 * about every mark, and the stand-in lays nothing. To undo: skip it in model.ts.
 */
export function laneOf(s: AnyShape): Lane | null {
  if (s.kind === 'capsule') return { x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, r: s.r };
  if (s.kind !== 'box') return null;
  const half = Math.hypot(s.hx, s.hy);
  if (half === 0) return { x0: s.x, y0: s.y, x1: s.x, y1: s.y, r: 0 };
  const inner = Math.max(0, half - s.w);
  const ux = half > 0 ? s.hx / half : 0;
  const uy = half > 0 ? s.hy / half : 0;
  return { x0: s.x - ux * inner, y0: s.y - uy * inner, x1: s.x + ux * inner, y1: s.y + uy * inner, r: s.w };
}

/** The circle of a body in the picture: its drawn middle and its radius. */
export interface BodyCircle { x: number; y: number; r: number }

/**
 * The lane of a run while the body runs it (game-plan/ENEMIES-animation.md l.113: "the lane behind it is
 * cleared"; the lead's order of Dec 3, 2026, 7:21 AM MT: "the part behind the body cleared, the part ahead
 * kept"): the lane from the back of what hurts in this tick to its far end. `hurt` is the hazard's own shape,
 * the leading body.
 * PICK (l.113 names no place where "behind" begins, and the state gives the scene the shape that hurts and
 * no other place of the body on the hazard): behind is behind the hindmost point of the shape that hurts
 * now, along the lane, so the ground being struck and the ground still to be struck stay drawn. A box
 * (the contract's owner, for all, Dec 3, 2026, 9:13 AM MT: "a reader of Hazard.shape takes AnyShape") is
 * read by the same rule: its hindmost point along the lane is its hindmost corner, its middle less the
 * reach of its half vector and of its half width along the lane; a box with no length is its middle only
 * (laneOf, above), so nothing of its half width is taken. A shape that is none of the three (a sector, a
 * ring) clears nothing.
 * To undo: this function gives the lane back whole.
 * Where less of the lane is left than it is wide the two ends are one place, the far end (the same square
 * as laneOf's).
 * `body` (the lead's ruling of Dec 3, 2026, 8:41 AM MT: "the lane's cut lies at the back of the body's
 * circle where that is farther back than the hurt shape's back, so it never crosses the painted body"): the
 * circle of the body that owns the hazard, or null where it has none. The cut is the farther back of the two.
 * PICK (the ruling says nothing of a body that stands off its lane: a lord beside the herd he sends): a
 * body whose circle does not touch the lane's band, or lies past either of its ends, cannot be crossed by a
 * cut of it and is not read. To undo: drop the test of `onLane`.
 */
export function keptLane(lane: Lane, hurt: AnyShape, body: BodyCircle | null = null): Lane {
  const dx = lane.x1 - lane.x0;
  const dy = lane.y1 - lane.y0;
  const len = Math.hypot(dx, dy);
  if (len === 0) return lane;
  const ux = dx / len;
  const uy = dy / len;
  const along = (x: number, y: number): number => (x - lane.x0) * ux + (y - lane.y0) * uy;
  let back: number;
  if (hurt.kind === 'capsule') back = Math.min(along(hurt.x0, hurt.y0), along(hurt.x1, hurt.y1)) - hurt.r;
  else if (hurt.kind === 'circle') back = along(hurt.x, hurt.y) - hurt.r;
  else if (hurt.kind === 'box') {
    const half = Math.hypot(hurt.hx, hurt.hy);
    const reach = Math.abs(hurt.hx * ux + hurt.hy * uy);
    const side = half > 0 ? Math.abs((-hurt.hy * ux + hurt.hx * uy) / half) : 0;
    back = along(hurt.x, hurt.y) - reach - hurt.w * side;
  } else return lane;
  if (body) {
    const at = along(body.x, body.y);
    const off = Math.abs((body.x - lane.x0) * -uy + (body.y - lane.y0) * ux);
    const onLane = off < lane.r + body.r && at + body.r > -lane.r && at - body.r < len + lane.r;
    if (onLane) back = Math.min(back, at - body.r);
  }
  // The lane's own back edge lies its half width behind its first end.
  const start = Math.max(0, Math.min(len, back + lane.r));
  return { x0: lane.x0 + ux * start, y0: lane.y0 + uy * start, x1: lane.x1, y1: lane.y1, r: lane.r };
}
