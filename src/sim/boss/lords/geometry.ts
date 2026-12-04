// The geometry the lords' cards share: angles, the ring, lanes and fans as the contract's shapes.
// No number of the game is here.
import { atan2, cos, hypot, sin } from '../../../core/math';
import { planPoint } from '../../contract/index';
import { isHoled, touchesHoled } from '../../contract/index';
import type { AnyShape, BoxShape, HazardShape, Shape, Vec } from '../../contract/index';

/** One turn in radians and in degrees: units of angle, no numbers of the game. */
export const TURN = Math.PI * 2;
const DEG_PER_TURN = 360;

/** Degrees of the plan in radians. */
export function rad(deg: number): number {
  return (deg * TURN) / DEG_PER_TURN;
}

/** An angle wrapped into (-half a turn, half a turn]. */
export function wrap(a: number): number {
  let x = a;
  while (x > TURN / 2) x -= TURN;
  while (x <= -TURN / 2) x += TURN;
  return x;
}

export function dist(a: Vec, b: Vec): number {
  return hypot(a.x - b.x, a.y - b.y);
}

export function unitOf(angle: number): Vec {
  return { x: cos(angle), y: sin(angle) };
}

export function bearing(from: Vec, to: Vec): number {
  return atan2(to.y - from.y, to.x - from.x);
}

export function along(from: Vec, angle: number, away: number): Vec {
  const u = unitOf(angle);
  return { x: from.x + u.x * away, y: from.y + u.y * away };
}

/**
 * The direction from a ring's centre to its gate. The gate is at the top of the screen (ENEMIES-lords.md
 * l.27, LR277: "the gate line ... runs straight up and down the screen, with the gate at the top"); the plan's
 * y grows up the screen and the state's down (src/sim/contract/README.md, "The ground"), so the plan's point
 * one step north goes through planPoint.
 */
export function gateAngle(): number {
  const north = planPoint(0, 1);
  return atan2(north.y, north.x);
}

/** How far a point may go along an aim before it meets a circle it stands in (the ring's wall). */
export function toWall(ring: { x: number; y: number; r: number }, from: Vec, aim: number): number {
  const u = unitOf(aim);
  const ox = from.x - ring.x;
  const oy = from.y - ring.y;
  const b = ox * u.x + oy * u.y;
  const c = ox * ox + oy * oy - ring.r * ring.r;
  const disc = b * b - c;
  if (disc <= 0) return 0;
  return Math.max(0, Math.sqrt(disc) - b);
}

/** A fan (a sector from its point): the contract's sector. */
export function fan(at: Vec, dir: number, halfAngle: number, reach: number): Shape & { kind: 'sector' } {
  return { kind: 'sector', x: at.x, y: at.y, rInner: 0, rOuter: reach, dir, halfAngle };
}

/**
 * A lane of a full width from a point along an aim for a length, as the contract's capsule.
 * PICK (ENEMIES-lords.md l.28 "a band or lane by full width"; the contract has no rectangle, asked for
 * CONTRACT 3 as `box`): the capsule's round ends lie inside the stated length, so the mark reaches no farther
 * than the card says; its two far corners are rounded off by half the width.
 * BUILD-36 ("nothing of a lane hurts beyond its card's rectangle") and the STAND-IN of the lead's rule of
 * Dec 3, 2026, 5:27 PM MT ("a capsule as wide as the lane, drawn in at both ends so it reaches past neither
 * end of the card (the four corners short)"): that holds at every length. It is the lane's front at its
 * whole depth (`head`): from one width up a capsule along the lane, as before; a stretch shorter than the
 * lane is wide (a lane the wall cuts short) is a capsule across it, as round as the stretch is long, so that
 * it reaches past neither end and is told as wide as its front hurts.
 * PICK (the same l.28; types.ts, BoxShape: "a box of no length is its middle alone"): a lane of no length is
 * its start alone, a place with no width. To undo all of it: the contract's box, once every reader of a
 * hazard's shape takes it; the card's rectangle rides in the hazard's mark until then (frame.ts, layLane).
 */
export function lane(from: Vec, aim: number, length: number, wide: number): Shape & { kind: 'capsule' } {
  const long = Math.max(0, length);
  return head(from, aim, long, wide, long, long);
}

/**
 * The rectangle a lane's card states, as the contract's box: from a point along an aim for a length, a full
 * width across, square at its two ends. It is what the lane's hazard carries in its mark for the paint
 * (frame.ts, layLane and printLane; the lead's rule of Dec 3, 2026, 5:27 PM MT), while what is told, what
 * hurts and what the way out asks is the capsule that lies inside it (lane, head). A lane of no length is a
 * box of no length: its middle point (types.ts, BoxShape; inShape).
 */
export function laneBox(from: Vec, aim: number, length: number, wide: number): BoxShape {
  return boxAlong(from, aim, 0, Math.max(0, length), wide / 2);
}

/**
 * The contract's box along an aim through a point, from `lo` to `hi` along it, a half width across. Its half
 * vector is worked from the aim itself and not from its two ends (state.ts, shapeBox, takes two ends): a lord
 * against the wall locks a run of float dust (W1's fork, MEASURED 2.4e-15 L in a ride of land 2), and the
 * difference of two places that near has lost the aim in its rounding, so the box would lie askew.
 */
function boxAlong(from: Vec, aim: number, lo: number, hi: number, halfWide: number): BoxShape {
  const u = unitOf(aim);
  const mid = (lo + hi) / 2;
  const half = (hi - lo) / 2;
  return { kind: 'box', x: from.x + u.x * mid, y: from.y + u.y * mid, hx: u.x * half, hy: u.y * half, w: halfWide };
}

/**
 * The least box along an aim, its middle line through `from`, the lane's full width `wide` across at the
 * least, that holds every one of the capsules given: the paint of a mark laid in pieces (a curved wake's
 * straight piece and the front that runs through it, an arm of a crossbar), where the piece is no lane from a
 * point for a length. Each capsule lies wholly inside it, round ends and all.
 */
export function boxRound(from: Vec, aim: number, wide: number, parts: readonly (Shape & { kind: 'capsule' })[]): BoxShape {
  const u = unitOf(aim);
  let lo = Infinity;
  let hi = -Infinity;
  let w = wide / 2;
  for (const p of parts) {
    for (const [x, y] of [[p.x0, p.y0], [p.x1, p.y1]] as const) {
      const on = (x - from.x) * u.x + (y - from.y) * u.y;
      const off = Math.abs((y - from.y) * u.x - (x - from.x) * u.y);
      lo = Math.min(lo, on - p.r);
      hi = Math.max(hi, on + p.r);
      w = Math.max(w, off + p.r);
    }
  }
  if (parts.length === 0) lo = hi = 0;
  return boxAlong(from, aim, lo, hi, w);
}

/**
 * The moving head of a lane: the part that hurts, `depth` front to back and the lane's width across, its
 * front edge `front` along the lane from the lane's start.
 * PICK (the same lack of a rectangle): a head at least as deep as it is wide is a capsule along the lane,
 * inside its own depth; a head wider than it is deep is a capsule across the lane, its round ends inside the
 * lane's width. Either way its front edge is at `front`, it reaches no farther than the lane's end and no
 * farther back than its start; only its corners are rounded off. A head of no depth (a front that has not
 * left the lane's start; a lane of no length) is that one place, with no width, as a lane of no length is.
 */
export function head(from: Vec, aim: number, length: number, wide: number, depth: number, front: number): Shape & { kind: 'capsule' } {
  const f = Math.min(length, Math.max(0, front));
  // The head comes out of the lane's start: no part of it lies behind that point.
  const deep = Math.min(depth, f);
  if (deep >= wide) {
    const r = wide / 2;
    const a = along(from, aim, f - deep + r);
    const b = along(from, aim, f - r);
    return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r };
  }
  const r = deep / 2;
  const mid = along(from, aim, f - r);
  const half = deep > 0 ? wide / 2 - r : 0;
  const a = along(mid, aim + TURN / 4, -half);
  const b = along(mid, aim + TURN / 4, half);
  return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r };
}

/**
 * A mark a lord laid himself, handed on as the shape it was laid as: for the one reader that hands a hazard's
 * shape on (a prop of the picture's seam, seam.ts LordProp). A hazard's shape is any shape of the contract
 * (CONTRACT 3, H1: the box among them), and so is a prop's: a box is handed on as the box it is, the same
 * object (the table of the readers of a box, work/INTEGRATION.md of Dec 3, 2026, named this reader as one
 * that threw on a box). What a solid box prop is laid as with the field is frame.ts, `standProp`.
 */
export function ownShape(s: AnyShape): AnyShape {
  return s;
}

/**
 * True when a point lies in a shape (the lords' own reading of their marks: the way out, a helper's entry):
 * any shape of the contract, the box among them (CONTRACT 3, H1). No lord lays a box; the case is the
 * contract's own words of it (types.ts, BoxShape: its middle, its HALF length along as a vector, its HALF
 * width across, square ends), grown round as the others are.
 */
export function inShape(s: HazardShape, p: Vec, grow = 0): boolean {
  // A shape with a hole (CONTRACT 3C, shapes.ts): THE RULE of it, laid over this reading of the whole shape. A
  // place counts as in the shape unless its whole round (the grow) lies inside the hole. No lord lays one.
  if (isHoled(s)) return touchesHoled(s, p.x, p.y, grow, (whole) => inShape(whole, p, grow));
  switch (s.kind) {
    case 'box': {
      const half = hypot(s.hx, s.hy);
      // A box of no length (types.ts, BoxShape, names none; shapeBox of two equal ends makes one) is its
      // middle point alone, with no width: its width has no side to lie along. Read as every other reader
      // of a box reads it (src/sim/rider/geometry.ts, boxTouchesRider's pick; the lead's order of Dec 3,
      // 2026, 4:12 PM MT, BUILD-32B 3 (c)). Grown, it is the grow round the middle. No lord lays a box.
      if (half === 0) return hypot(p.x - s.x, p.y - s.y) <= grow;
      const along = Math.abs((p.x - s.x) * s.hx + (p.y - s.y) * s.hy) / half;
      const across = Math.abs((p.y - s.y) * s.hx - (p.x - s.x) * s.hy) / half;
      return hypot(Math.max(0, along - half), Math.max(0, across - s.w)) <= grow;
    }
    case 'circle':
      return hypot(p.x - s.x, p.y - s.y) <= s.r + grow;
    case 'ring': {
      const d = hypot(p.x - s.x, p.y - s.y);
      return d >= s.rInner - grow && d <= s.rOuter + grow;
    }
    case 'sector': {
      const d = hypot(p.x - s.x, p.y - s.y);
      if (d > s.rOuter + grow || d < s.rInner - grow) return false;
      if (d <= grow) return true;
      const off = Math.abs(wrap(atan2(p.y - s.y, p.x - s.x) - s.dir));
      if (off <= s.halfAngle) return true;
      // Grown sideways: the distance to the nearer straight edge.
      if (grow <= 0) return false;
      const edge = off - s.halfAngle;
      return edge < TURN / 4 && d * sin(edge) <= grow;
    }
    case 'capsule': {
      const ax = s.x1 - s.x0;
      const ay = s.y1 - s.y0;
      const len2 = ax * ax + ay * ay;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - s.x0) * ax + (p.y - s.y0) * ay) / len2));
      return hypot(p.x - (s.x0 + ax * t), p.y - (s.y0 + ay * t)) <= s.r + grow;
    }
  }
}
