// A lane as its card draws it: a rectangle with square ends (the manager's ruling BUILD-36 of Dec 3, 2026,
// 4:54 PM MT, by the lead's mail of 5:01 PM MT: "THE CARD BINDS; the round ends are not meant by the plan").
//
//   One:   "nothing of a lane hurts beyond its card's rectangle."
//   Two:   "the way-out check and the dodge check read that rectangle grown by their distance as a true
//           offset: two sides, two flat ends, four round corners."
//   Three: "the paint is the card's rectangle grown by 0.47 L as a true offset with round corners."
//
// The plan's lines: game-plan/ENEMIES-bosses.md l.153 (a lane starts at the front edge of the body), l.154
// (a mark is drawn only up to a wall), l.260 (the Charge lane, as wide as the body and its length long or to
// the ring wall); game-plan/GAME-PLAN-settings.md l.132 (the paint is the card's shape grown as a true offset
// with round corners), l.133 ("The hit does not change ... against the card's shape"); LEAD-RULINGS.md l.456.
//
// What this file holds: the lane's rectangle as a box of the contract (what a hazard's mark carries, for the
// paint), the shape a lane is told and hurts by, and the lane as the way-out check reads it.
// No number of the game is typed here.
import { hypot } from '../../core/math';
import { shapeBox } from '../contract/index';
import type { BoxShape, Hazard, Shape, Vec } from '../contract/index';

/**
 * A lane's rectangle: the two ends of its middle line, from where it starts (x0, y0) to where it ends
 * (x1, y1), and its HALF width `r`. Its ends are square.
 */
export type Lane = { x0: number; y0: number; x1: number; y1: number; r: number };

/** An edge of the ground a mark forbids, as the way-out check reads one: a whole circle, or a whole line through `p` along `e`. */
export type LaneEdge = { x: number; y: number; r: number } | { p: Vec; e: Vec };

/** What the way-out check reads of a mark (index.ts, Kept). */
export interface LaneKept {
  edges: LaneEdge[];
  corners: Vec[];
  counts: (p: Vec) => boolean;
}

/** The lane's rectangle as the contract's box: what its hazard's mark carries, for the paint. */
export function laneBox(lane: Lane): BoxShape {
  return shapeBox(lane.x0, lane.y0, lane.x1, lane.y1, lane.r);
}

/** The lane a hazard's mark carries (laneBox), as its two ends and its half width; null where it carries none. */
export function laneOfMark(hazard: Hazard): Lane | null {
  const m = hazard.mark;
  if (m === undefined || m.kind !== 'lane' || m.shape.kind !== 'box') return null;
  const s = m.shape;
  return { x0: s.x - s.hx, y0: s.y - s.hy, x1: s.x + s.hx, y1: s.y + s.hy, r: s.w };
}

/** How long the lane is, and the unit vector along it (none for a lane of no length). */
function alongOf(lane: Lane): { long: number; ux: number; uy: number } {
  const dx = lane.x1 - lane.x0;
  const dy = lane.y1 - lane.y0;
  const long = hypot(dx, dy);
  return long > 0 ? { long, ux: dx / long, uy: dy / long } : { long: 0, ux: 0, uy: 0 };
}

/**
 * The shape a lane is told by, and so the ground it may hurt on: its card's rectangle, the contract's box,
 * its four corners with it ("nothing of a lane hurts beyond its card's rectangle", and nothing of the
 * rectangle is left out; GAME-PLAN-settings.md l.133, "against the card's shape").
 * THE STAND-IN IS ENDED (the keeper's rows O779 and O842). The ruling BUILD-36, in the lead's words of Dec 3,
 * 2026, 5:01 PM MT, let a capsule drawn in at the two ends stand "where a reader cannot take a box yet ...
 * the box is where it ends". Every reader of a hazard's shape takes the box now (the lead's run of
 * tests/sim/integration/box-readers.test.ts on main, Dec 10, 2026, 4:41 AM MT; his word of 6:19 AM MT), so
 * the capsule is gone, and with it the pick it needed for a lane shorter than it is wide (a capsule laid
 * across the lane): a short lane is its short rectangle.
 * A lane of no length holds no ground: its shape is its one place, with no width.
 */
export function laneTold(lane: Lane): BoxShape | (Shape & { kind: 'capsule' }) {
  if (alongOf(lane).long > 0) return laneBox(lane);
  return { kind: 'capsule', x0: lane.x0, y0: lane.y0, x1: lane.x0, y1: lane.y0, r: 0 };
}

/** How far a place is from the lane's rectangle: nothing inside it. */
export function laneAway(lane: Lane, x: number, y: number): number {
  const { long, ux, uy } = alongOf(lane);
  const vx = x - lane.x0;
  const vy = y - lane.y0;
  // A lane of no length has no direction: it is read as its one place, as wide all round as the lane.
  if (!(long > 0)) return Math.max(0, hypot(vx, vy) - lane.r);
  const on = vx * ux + vy * uy;
  const off = Math.abs(vy * ux - vx * uy);
  return hypot(Math.max(0, -on, on - long), Math.max(0, off - lane.r));
}

/**
 * The lane as the way-out check reads it, for the distance a clear disk's centre keeps from damage: the
 * rectangle grown by that distance as a true offset, "two sides, two flat ends, four round corners" (the
 * ruling's point two). `slack` is the arithmetic's own width (index.ts, EDGE).
 * The four lines and the four circles hold every piece of the grown rectangle's edge; a line meets a round
 * corner without an angle, so the whole has no corner of its own.
 */
export function laneKept(lane: Lane, fromDamage: number, slack: number): LaneKept {
  const { long, ux, uy } = alongOf(lane);
  const counts = (p: Vec): boolean => laneAway(lane, p.x, p.y) >= fromDamage - slack;
  // A lane of no length: its one place grown, a circle (laneAway).
  if (!(long > 0)) return { edges: [{ x: lane.x0, y: lane.y0, r: lane.r + fromDamage }], corners: [], counts };
  // The unit vector across the lane, and the two steps to an edge: to a side, and past an end.
  const nx = -uy;
  const ny = ux;
  const side = lane.r + fromDamage;
  const along: Vec = { x: ux, y: uy };
  const across: Vec = { x: nx, y: ny };
  return {
    edges: [
      // The two sides.
      { p: { x: lane.x0 + nx * side, y: lane.y0 + ny * side }, e: along },
      { p: { x: lane.x0 - nx * side, y: lane.y0 - ny * side }, e: along },
      // The two flat ends.
      { p: { x: lane.x0 - ux * fromDamage, y: lane.y0 - uy * fromDamage }, e: across },
      { p: { x: lane.x1 + ux * fromDamage, y: lane.y1 + uy * fromDamage }, e: across },
      // The four round corners.
      { x: lane.x0 + nx * lane.r, y: lane.y0 + ny * lane.r, r: fromDamage },
      { x: lane.x0 - nx * lane.r, y: lane.y0 - ny * lane.r, r: fromDamage },
      { x: lane.x1 + nx * lane.r, y: lane.y1 + ny * lane.r, r: fromDamage },
      { x: lane.x1 - nx * lane.r, y: lane.y1 - ny * lane.r, r: fromDamage },
    ],
    corners: [],
    counts,
  };
}
