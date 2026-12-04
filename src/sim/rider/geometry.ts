// The touch tests of step 10: the rider's hurt circle against each shape of a hazard, in L.
// A shot is a capsule from where it was to where it is: the swept segment-against-circle test that
// game-plan/BALANCE-feel.md l.412 makes a build requirement (a fast shot moves farther in one tick than the
// rider's hurt circle is wide, so a test of the shot's end point alone would let it pass through him).
import { atan2, cos, hypot, sin } from '../../core/math';
import { isHoled, touchesHoled, wholeOf } from '../contract/index';
import type { AnyShape, BoxShape, HazardShape, Vec } from '../contract/index';

/** The square of the distance from a point to the segment a-b. */
export function distSqPointSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = 0;
  if (lenSq > 0) {
    t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
  }
  const cx = ax + dx * t - px;
  const cy = ay + dy * t - py;
  return cx * cx + cy * cy;
}

/** True when the segment a-b comes within `reach` of the point. */
export function segmentTouchesCircle(ax: number, ay: number, bx: number, by: number, px: number, py: number, reach: number): boolean {
  return distSqPointSegment(px, py, ax, ay, bx, by) <= reach * reach;
}

/**
 * The swept test of a shot against the rider. The shot went from (x0, y0) to (x1, y1) in the tick while the
 * rider went from `prev` to `pos`. Two readings, and a touch by either is a touch:
 *  - the capsule as it lies against the rider where he stands now (a lane that does not move is exact so);
 *  - the two motions taken together: the shot's path as the rider saw it, from (shot start - rider start) to
 *    (shot end - rider end), against a circle at the origin. This is exact for two straight motions and is
 *    what stops a shot and a rider that cross between two ticks.
 */
export function capsuleTouchesRider(
  x0: number, y0: number, x1: number, y1: number, r: number, prev: Vec, pos: Vec, riderRadius: number,
): boolean {
  const reach = r + riderRadius;
  if (segmentTouchesCircle(x0, y0, x1, y1, pos.x, pos.y, reach)) return true;
  return segmentTouchesCircle(x0 - prev.x, y0 - prev.y, x1 - pos.x, y1 - pos.y, 0, 0, reach);
}

/** The smallest turn between two directions, in radians, from 0 to pi. */
function turnBetween(a: number, b: number): number {
  let d = (a - b) % (2 * Math.PI);
  if (d < -Math.PI) d += 2 * Math.PI;
  else if (d > Math.PI) d -= 2 * Math.PI;
  return Math.abs(d);
}

/**
 * True when a box touches the rider's hurt circle (Contract 3, H1: BoxShape of src/sim/contract/types.ts).
 * The box is an oriented rectangle with square ends: (x, y) its middle, (hx, hy) the half length along its
 * long side as a vector, `w` the half width across. His centre is read in the box's own two axes, along
 * and across; what lies past the half length and past the half width is the way from the box's nearest
 * point to his centre, and he is touched where that way is no longer than his radius. So a corner is
 * square: past a corner he is touched within his radius of the corner's point, not of a round end.
 * This is the test of one place: a rider who stands. His way of the tick is boxSweptByRider's, below.
 * PICK (src/sim/contract/types.ts l.622 to l.624, "plus and minus the unit normal of (hx, hy) times `w`":
 * a box whose half length is zero has no normal, and the contract does not say what it is): it is its
 * middle point alone, with no width, since its width has no way to lie. To undo: the one `if` below.
 */
export function boxTouchesRider(x: number, y: number, hx: number, hy: number, w: number, pos: Vec, riderRadius: number): boolean {
  const dx = pos.x - x;
  const dy = pos.y - y;
  const len = hypot(hx, hy);
  if (len === 0) return dx * dx + dy * dy <= riderRadius * riderRadius;
  const along = (dx * hx + dy * hy) / len;
  const across = (dy * hx - dx * hy) / len;
  const past = Math.max(Math.abs(along) - len, 0);
  const beside = Math.max(Math.abs(across) - w, 0);
  return past * past + beside * beside <= riderRadius * riderRadius;
}

/**
 * The swept test of a box against the rider (the lead's order of Dec 3, 2026, 5:27 PM MT: "a box's hit is
 * read where the rider stands now, not swept as a capsule's is: mend it to swept"). A box stands (types.ts,
 * "what stands is a middle and a half vector"), so the one motion of the tick is his: his hurt circle on
 * the whole of his way from `prev` to `pos` against the box where it lies. It is exact for a straight way:
 * he is touched where his way crosses the box, or where the nearest of the two to each other is no farther
 * than his radius, and that nearest lies at an end of his way (boxTouchesRider of the end) or at a corner
 * of the box (the corner's point against his way), since both are convex. A rider who stands is asked
 * boxTouchesRider and nothing else, so every reader that asks of one place reads what it read.
 * PICK (the order says "swept as a capsule's is" and not which reading of a sweep): his whole way, both
 * ends in it, so a rider who stood in the box at the last tick and rode out of it within this one is
 * touched, as a capsule lane touches him today by its second reading. To undo: drop the line that asks
 * `prev`, and begin the crossing and the corners past his first place.
 */
export function boxSweptByRider(
  x: number, y: number, hx: number, hy: number, w: number, prev: Vec, pos: Vec, riderRadius: number,
): boolean {
  if (boxTouchesRider(x, y, hx, hy, w, pos, riderRadius)) return true;
  if (prev.x === pos.x && prev.y === pos.y) return false;
  if (boxTouchesRider(x, y, hx, hy, w, prev, riderRadius)) return true;
  const len = hypot(hx, hy);
  // A box with no length is its middle point alone (boxTouchesRider's pick): his way against the point.
  if (len === 0) return segmentTouchesCircle(prev.x, prev.y, pos.x, pos.y, x, y, riderRadius);
  // His way in the box's own two axes, along and across, as boxTouchesRider reads a place.
  const a0 = ((prev.x - x) * hx + (prev.y - y) * hy) / len;
  const c0 = ((prev.y - y) * hx - (prev.x - x) * hy) / len;
  const a1 = ((pos.x - x) * hx + (pos.y - y) * hy) / len;
  const c1 = ((pos.y - y) * hx - (pos.x - x) * hy) / len;
  // The part of his way between the box's two ends, and the part between its two long sides: where the two
  // parts share a point of the way, the way crosses the box.
  let from = 0;
  let to = 1;
  for (let axis = 0; axis <= 1; axis++) {
    const at = axis === 0 ? a0 : c0;
    const go = (axis === 0 ? a1 : c1) - at;
    const half = axis === 0 ? len : w;
    if (go === 0) {
      if (Math.abs(at) > half) from = to + 1;
      continue;
    }
    const one = (0 - half - at) / go;
    const other = (half - at) / go;
    from = Math.max(from, Math.min(one, other));
    to = Math.min(to, Math.max(one, other));
  }
  if (from <= to) return true;
  // No crossing and no end of the way near: the box's nearest point to the way is one of its four corners.
  for (const end of [-1, 1] as const) {
    for (const side of [-1, 1] as const) {
      if (segmentTouchesCircle(a0, c0, a1, c1, end * len, side * w, riderRadius)) return true;
    }
  }
  return false;
}

/**
 * True when the shape touches the rider's hurt circle. Contract 3 (H1): every shape of the contract, the
 * box among them (AnyShape); every Shape is one, so a caller with a hazard's shape calls it as before.
 * PICK (src/sim/contract/types.ts, Shape: the unit of `dir` and `halfAngle` is not written): radians, with
 * `dir` measured as atan2(y, x) of src/core/math.ts measures it.
 * The shape with a hole (the contract's HazardShape, src/sim/contract/shapes.ts; game-plan/boss-cards/
 * LA7-gloaming-glade.md l.53, l.54: "the strip behind it stays safe"): TESTED, by the contract's one rule.
 * The whole touches him, by this same test and its sweep, and he does not lie wholly inside the hole where
 * he is on this tick. So his step 10 (index.ts, takeHits), the slow patch over him (words.ts, slowShare)
 * and the way out's own two readings of a place (way-out.ts, stays and rides) all answer the hole here.
 */
export function shapeTouchesRider(shape: HazardShape, prev: Vec, pos: Vec, riderRadius: number): boolean {
  if (isHoled(shape)) return touchesHoled(shape, pos.x, pos.y, riderRadius, (whole) => shapeTouchesRider(whole, prev, pos, riderRadius));
  switch (shape.kind) {
    case 'circle': {
      const dx = pos.x - shape.x;
      const dy = pos.y - shape.y;
      const reach = shape.r + riderRadius;
      return dx * dx + dy * dy <= reach * reach;
    }
    case 'capsule':
      return capsuleTouchesRider(shape.x0, shape.y0, shape.x1, shape.y1, shape.r, prev, pos, riderRadius);
    case 'ring': {
      const d = hypot(pos.x - shape.x, pos.y - shape.y);
      return d <= shape.rOuter + riderRadius && d >= shape.rInner - riderRadius;
    }
    case 'sector': {
      const dx = pos.x - shape.x;
      const dy = pos.y - shape.y;
      const d = hypot(dx, dy);
      if (d > shape.rOuter + riderRadius || d < shape.rInner - riderRadius) return false;
      // The rider's centre on the sector's own point: every direction is inside it.
      if (d === 0) return true;
      if (shape.halfAngle >= Math.PI) return true;
      if (turnBetween(atan2(dy, dx), shape.dir) <= shape.halfAngle) return true;
      // Outside the angle: the hurt circle may still lie over one of the two straight edges.
      for (const side of [-1, 1] as const) {
        const a = shape.dir + side * shape.halfAngle;
        const cx = cos(a);
        const cy = sin(a);
        const ax = shape.x + cx * shape.rInner;
        const ay = shape.y + cy * shape.rInner;
        const bx = shape.x + cx * shape.rOuter;
        const by = shape.y + cy * shape.rOuter;
        if (segmentTouchesCircle(ax, ay, bx, by, pos.x, pos.y, riderRadius)) return true;
      }
      return false;
    }
    case 'box':
      return boxSweptByRider(shape.x, shape.y, shape.hx, shape.hy, shape.w, prev, pos, riderRadius);
  }
}

/** How far a point lies from a shape, and the way from the shape's nearest point out to it. */
export interface Away {
  /** The distance from the point to the shape's edge, in L; 0 on the shape or in it. */
  d: number;
  /** The unit vector from the shape's nearest point to the point; (0, 1) where there is none (in the shape, or on a centre). */
  nx: number;
  ny: number;
}

/**
 * The room of a place in a hole (the box of a shape with a hole, the contract's HoledShape): the radius of
 * the largest round body that, standing at the place, lies wholly inside the box; less than 0 outside it.
 * It is the contract's bodyInBox (src/sim/contract/shapes.ts) read as a length, by that function's own
 * arithmetic: a body of radius r at the place lies wholly inside the box where the room is r or more
 * (tests/sim/rider/holed.test.ts holds the two together). A box of no length is its middle point alone,
 * as there: no room anywhere but on the point, and none there for a body with a radius.
 */
export function holeRoom(hole: BoxShape, px: number, py: number): number {
  const len = hypot(hole.hx, hole.hy);
  const dx = px - hole.x;
  const dy = py - hole.y;
  if (len === 0) return 0 - hypot(dx, dy);
  const along = (dx * hole.hx + dy * hole.hy) / len;
  const across = (dy * hole.hx - dx * hole.hy) / len;
  return Math.min(len - Math.abs(along), hole.w - Math.abs(across));
}

/**
 * The least ride from a place to one whose room in a shape's hole is `keep` or more (holeRoom): 0 where it
 * is so already; Infinity where no place of the hole has that room, and for a shape with no hole. Exact,
 * not a floor alone: the places with that room are a box, `keep` narrower on every side, and its corners
 * are square.
 */
export function holeRide(shape: HazardShape, px: number, py: number, keep: number): number {
  if (!isHoled(shape)) return Infinity;
  const hole = shape.hole;
  const len = hypot(hole.hx, hole.hy);
  const dx = px - hole.x;
  const dy = py - hole.y;
  if (len === 0) return keep > 0 ? Infinity : Math.max(0, hypot(dx, dy) + keep);
  if (keep > len || keep > hole.w) return Infinity;
  const along = Math.abs((dx * hole.hx + dy * hole.hy) / len);
  const across = Math.abs((dy * hole.hx - dx * hole.hy) / len);
  return hypot(Math.max(0, along - (len - keep)), Math.max(0, across - (hole.w - keep)));
}

function awayFrom(px: number, py: number, qx: number, qy: number, less: number): Away {
  const dx = px - qx;
  const dy = py - qy;
  const far = hypot(dx, dy);
  if (!(far > 0)) return { d: 0, nx: 0, ny: 1 };
  return { d: Math.max(0, far - less), nx: dx / far, ny: dy / far };
}

function awayFromSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number, less: number): Away {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = 0;
  if (lenSq > 0) {
    t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
  }
  return awayFrom(px, py, ax + dx * t, ay + dy * t, less);
}

/**
 * The distance from a point to a shape and the way out of it (the way-out probe's measure, way-out.ts:
 * game-plan/ENEMIES-behaviours.md l.39, "measured between card shapes across its tightest point"). It
 * agrees with shapeTouchesRider for a rider who stands (prev = pos): a circle of radius r at the point
 * touches the shape where `d` is r or less (tests/sim/rider/way-out.test.ts holds the two together).
 *  - a circle, a capsule: from the middle or the spine, less the radius;
 *  - a box: from its nearest point, read in its own two axes, so a corner is square;
 *  - a ring: past its outer edge, or in its hollow from the inner edge inward;
 *  - a sector: inside its angle as a ring; outside it, from the nearer of its two straight edges (the
 *    nearest point of an arc to a point outside the angle is the arc's end, which is an edge's end).
 *  - a shape with a hole (the contract's HazardShape): TESTED. The greater of the distance to the whole
 *    shape and the place's room in the hole (holeRoom), which is the contract's rule (touchesHoled) read
 *    as a length: a circle of radius r at the point touches the holed shape where it touches the whole
 *    and does not lie wholly inside the hole, so where `d` is less than r (at `d` = r exactly, where the
 *    room gives it: his rim on the hole's edge counts as inside, as the contract has it). Where the room
 *    gives `d`, the way out of the shape is the way into the hole from its nearest edge.
 *    Like the contract's rule it is not the true cut of two shapes: at an end of the hole that lies
 *    outside the whole shape, or past the whole's own edge, it reads the shape nearer than it lies, never
 *    farther (the pick is the contract's, shapes.ts, touchesHoled; this is its one reading as a length).
 */
export function shapeAway(shape: HazardShape, px: number, py: number): Away {
  if (isHoled(shape)) {
    const whole = shapeAway(shape.of, px, py);
    const hole = shape.hole;
    const room = holeRoom(hole, px, py);
    if (!(room > whole.d)) return whole;
    // In the hole, deeper than the whole shape is far: a box with a length (one with none has no room).
    const len = hypot(hole.hx, hole.hy);
    const ax = hole.hx / len;
    const ay = hole.hy / len;
    const along = ((px - hole.x) * hole.hx + (py - hole.y) * hole.hy) / len;
    const across = ((py - hole.y) * hole.hx - (px - hole.x) * hole.hy) / len;
    // The nearest edge: an end of the box, or one of its two long sides (on the middle line, either).
    if (len - Math.abs(along) < hole.w - Math.abs(across)) return along > 0 ? { d: room, nx: 0 - ax, ny: 0 - ay } : { d: room, nx: ax, ny: ay };
    return across > 0 ? { d: room, nx: ay, ny: 0 - ax } : { d: room, nx: 0 - ay, ny: ax };
  }
  switch (shape.kind) {
    case 'circle':
      return awayFrom(px, py, shape.x, shape.y, shape.r);
    case 'capsule':
      return awayFromSegment(px, py, shape.x0, shape.y0, shape.x1, shape.y1, shape.r);
    case 'box': {
      const half = hypot(shape.hx, shape.hy);
      // A box with no length is its middle point alone (boxTouchesRider's pick, above).
      if (half === 0) return awayFrom(px, py, shape.x, shape.y, 0);
      const ax = shape.hx / half;
      const ay = shape.hy / half;
      const rx = px - shape.x;
      const ry = py - shape.y;
      // In the box: 0 and no way, as in every other shape. Asked by boxTouchesRider's own arithmetic, so
      // `d` is 0 at exactly the places the standing test of no radius holds; the nearest point worked
      // below lies a rounding off the place itself in a box that is turned, and read some 1e-15 L there
      // (the contract's table of Dec 3, 2026, 5:21 PM MT; the lead's order of 5:27 PM MT).
      if (Math.abs((rx * shape.hx + ry * shape.hy) / half) <= half && Math.abs((ry * shape.hx - rx * shape.hy) / half) <= shape.w) {
        return { d: 0, nx: 0, ny: 1 };
      }
      const along = Math.max(0 - half, Math.min(half, rx * ax + ry * ay));
      const across = Math.max(0 - shape.w, Math.min(shape.w, ry * ax - rx * ay));
      return awayFrom(px, py, shape.x + ax * along - ay * across, shape.y + ay * along + ax * across, 0);
    }
    case 'ring':
      return awayFromBand(px, py, shape.x, shape.y, shape.rInner, shape.rOuter);
    case 'sector': {
      const dx = px - shape.x;
      const dy = py - shape.y;
      if ((dx === 0 && dy === 0) || shape.halfAngle >= Math.PI || turnBetween(atan2(dy, dx), shape.dir) <= shape.halfAngle) {
        return awayFromBand(px, py, shape.x, shape.y, shape.rInner, shape.rOuter);
      }
      let best: Away | null = null;
      for (const side of [-1, 1] as const) {
        const a = shape.dir + side * shape.halfAngle;
        const cx = cos(a);
        const cy = sin(a);
        const edge = awayFromSegment(px, py, shape.x + cx * shape.rInner, shape.y + cy * shape.rInner, shape.x + cx * shape.rOuter, shape.y + cy * shape.rOuter, 0);
        if (best === null || edge.d < best.d) best = edge;
      }
      return best!;
    }
  }
}

/**
 * The most shapeDepth reads anywhere in a shape: its depth at its thickest, by the same floor.
 * A shape with a hole is read FILLED (the contract's wholeOf): the number is what the shape is at its
 * thickest, and no place of a holed shape lies deeper in it than the whole's deepest.
 */
export function shapeDeepest(shape: HazardShape): number {
  const whole = wholeOf(shape);
  switch (whole.kind) {
    case 'circle':
    case 'capsule':
      return whole.r;
    case 'box':
      return Math.min(hypot(whole.hx, whole.hy), whole.w);
    case 'ring':
      return Math.max(0, (whole.rOuter - whole.rInner) / (1 + 1));
    case 'sector':
      return 0;
  }
}

/**
 * The distance from a point to a shape alone: the number shapeAway gives as `d`, by the same arithmetic,
 * with nothing made for it (the way-out probe asks it of every shape at every place it rides to).
 * A shape with a hole: TESTED, as shapeAway says (the greater of the whole's distance and the hole's room).
 */
export function shapeGap(shape: HazardShape, px: number, py: number): number {
  if (isHoled(shape)) return Math.max(shapeGap(shape.of, px, py), holeRoom(shape.hole, px, py));
  if (shape.kind === 'circle') {
    const far = hypot(px - shape.x, py - shape.y);
    return far > 0 ? Math.max(0, far - shape.r) : 0;
  }
  if (shape.kind === 'capsule') {
    const dx = shape.x1 - shape.x0;
    const dy = shape.y1 - shape.y0;
    const lenSq = dx * dx + dy * dy;
    let t = 0;
    if (lenSq > 0) {
      t = ((px - shape.x0) * dx + (py - shape.y0) * dy) / lenSq;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
    }
    const far = hypot(px - (shape.x0 + dx * t), py - (shape.y0 + dy * t));
    return far > 0 ? Math.max(0, far - shape.r) : 0;
  }
  return shapeAway(shape, px, py).d;
}

/**
 * How deep a point lies in a shape: no more than its distance to the shape's nearest edge, and 0 outside it.
 * A floor, never more than the truth (the way-out probe's: a rider this deep rides at least this far to be
 * out): a sector reads 0, and a ring reads its band alone.
 */
export function shapeDepth(shape: AnyShape, px: number, py: number): number {
  switch (shape.kind) {
    case 'circle':
      return Math.max(0, shape.r - hypot(px - shape.x, py - shape.y));
    case 'capsule':
      return Math.max(0, shape.r - awayFromSegment(px, py, shape.x0, shape.y0, shape.x1, shape.y1, 0).d);
    case 'box': {
      const half = hypot(shape.hx, shape.hy);
      if (half === 0) return 0;
      const ax = shape.hx / half;
      const ay = shape.hy / half;
      const rx = px - shape.x;
      const ry = py - shape.y;
      return Math.max(0, Math.min(half - Math.abs(rx * ax + ry * ay), shape.w - Math.abs(ry * ax - rx * ay)));
    }
    case 'ring': {
      const far = hypot(px - shape.x, py - shape.y);
      return Math.max(0, Math.min(far - shape.rInner, shape.rOuter - far));
    }
    case 'sector':
      return 0;
  }
}

/** From a band between two circles about one middle: out past the outer one, or in from the inner one. */
function awayFromBand(px: number, py: number, x: number, y: number, rInner: number, rOuter: number): Away {
  const dx = px - x;
  const dy = py - y;
  const far = hypot(dx, dy);
  if (far > rOuter) return { d: far - rOuter, nx: dx / far, ny: dy / far };
  if (far < rInner) return far > 0 ? { d: rInner - far, nx: (0 - dx) / far, ny: (0 - dy) / far } : { d: rInner, nx: 0, ny: 1 };
  return { d: 0, nx: 0, ny: 1 };
}
