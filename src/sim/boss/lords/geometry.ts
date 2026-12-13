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
 * The capsule that lies in a lane's rectangle: as wide as the lane and drawn in at both ends so that it
 * reaches past neither end of the card, its four corners short; a stretch shorter than the lane is wide is a
 * capsule across it, as round as the stretch is long; a lane of no length is its start alone.
 * Until Dec 10, 2026 it stood in for every lane of a lord, as what is told and what hurts (the lead's rule of
 * Dec 3, 2026, 5:27 PM MT: "until every reader of a box reads it rightly"). A lane is the box now (`laneBox`,
 * `head`; the keeper's row O823), and this is kept, under its name, for the two things that are no box:
 *  - a beam that turns across a fan (F1; the contract's rule of the word 'sweep.beam', marks.ts, frontStrays:
 *    "the rules' lane from the fan's point, a capsule drawn in at both ends by half the mark's `wide`"; the
 *    lead's ruling of Dec 6, 2026, 11:54 AM MT, WAY A);
 *  - a solid of the field, which is a circle or a capsule (types.ts, SolidShape): V3's upright pikes.
 * No lane that hurts is laid as this.
 */
export function lane(from: Vec, aim: number, length: number, wide: number): Shape & { kind: 'capsule' } {
  const long = Math.max(0, length);
  if (long >= wide) {
    const r = wide / 2;
    const a = along(from, aim, r);
    const b = along(from, aim, long - r);
    return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r };
  }
  const r = long / 2;
  const mid = along(from, aim, long - r);
  const half = long > 0 ? wide / 2 - r : 0;
  const a = along(mid, aim + TURN / 4, -half);
  const b = along(mid, aim + TURN / 4, half);
  return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r };
}

/**
 * A lane of a full width from a point along an aim for a length: the card's rectangle, square at its two
 * ends, as the contract's box (ENEMIES-lords.md l.28 "a band or lane by full width"; BUILD-36, "nothing of a
 * lane hurts beyond its card's rectangle"). It is what is told, what hurts, what the way out asks and what
 * the hazard carries in its mark for the paint (frame.ts, layLane and printLane): one rectangle.
 * The lead's ruling on the keeper's row O823 (Dec 3, 2026, 6:17 PM MT): "the lords' corners are left until a
 * box may hurt ...; it ends with the box". Every reader of a hazard's shape reads a box now
 * (tests/sim/integration/box-readers.test.ts), so the box is laid.
 * PICK (the same l.28; types.ts, BoxShape, names no box of no length; every reader reads one as its middle
 * alone): a lane of no length is its start alone, a place with no width.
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
 * The moving head of a lane: the part that hurts, `depth` front to back and the lane's width across, its
 * front edge `front` along the lane from the lane's start: a rectangle, square at its four corners, as the
 * contract's box (the lead's ruling on the keeper's row O823: "it ends with the box"; see `laneBox`). Its front
 * edge is at `front`, it reaches no farther than the lane's end and no farther back than its start, so every
 * place of it lies in the lane's own rectangle. A head of no depth (a front that has not left the lane's
 * start; a lane of no length) is that one place, with no width, as a lane of no length is.
 */
export function head(from: Vec, aim: number, length: number, wide: number, depth: number, front: number): BoxShape {
  const f = Math.min(length, Math.max(0, front));
  // The head comes out of the lane's start: no part of it lies behind that point.
  const deep = Math.min(depth, f);
  return boxAlong(from, aim, f - deep, f, wide / 2);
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
 * any shape of the contract, the box among them (CONTRACT 3, H1): a lord's lane is one (laneBox, head). The case is
 * the contract's own words of it (types.ts, BoxShape: its middle, its HALF length along as a vector, its HALF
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
      // 2026, 4:12 PM MT, BUILD-32B 3 (c)). Grown, it is the grow round the middle.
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
