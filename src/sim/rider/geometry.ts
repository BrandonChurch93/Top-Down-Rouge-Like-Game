// The touch tests of step 10: the rider's hurt circle against each shape of a hazard, in L.
// A shot is a capsule from where it was to where it is: the swept segment-against-circle test that
// game-plan/BALANCE-feel.md l.412 makes a build requirement (a fast shot moves farther in one tick than the
// rider's hurt circle is wide, so a test of the shot's end point alone would let it pass through him).
import { atan2, cos, hypot, sin } from '../../core/math';
import type { Shape, Vec } from '../contract/index';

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
 * True when the shape touches the rider's hurt circle.
 * PICK (src/sim/contract/types.ts, Shape: the unit of `dir` and `halfAngle` is not written): radians, with
 * `dir` measured as atan2(y, x) of src/core/math.ts measures it.
 */
export function shapeTouchesRider(shape: Shape, prev: Vec, pos: Vec, riderRadius: number): boolean {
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
  }
}
