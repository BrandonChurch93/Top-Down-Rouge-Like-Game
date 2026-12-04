// The geometry the lords' cards share: angles, the ring, lanes and fans as the contract's shapes.
// No number of the game is here.
import { atan2, cos, hypot, sin } from '../../../core/math';
import { planPoint } from '../../contract/index';
import type { AnyShape, Shape, Vec } from '../../contract/index';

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
 */
export function lane(from: Vec, aim: number, length: number, wide: number): Shape & { kind: 'capsule' } {
  const r = wide / 2;
  const reach = Math.max(length, wide);
  const a = along(from, aim, r);
  const b = along(from, aim, reach - r);
  return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r };
}

/**
 * The moving head of a lane: the part that hurts, `depth` front to back and the lane's width across, its
 * front edge `front` along the lane from the lane's start.
 * PICK (the same lack of a rectangle): a head at least as deep as it is wide is a capsule along the lane,
 * inside its own depth; a head wider than it is deep is a capsule across the lane, its round ends inside the
 * lane's width. Either way its front edge is at `front`, it reaches no farther than the lane's end and no
 * farther back than its start; only its corners are rounded off.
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
  const half = wide / 2 - r;
  const a = along(mid, aim + TURN / 4, -half);
  const b = along(mid, aim + TURN / 4, half);
  return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r };
}

/**
 * A mark a lord laid himself, as the Shape it was laid as (frame.ts, `lay` takes a Shape): for the one reader
 * that hands it on as a Shape (a prop of the picture's seam, seam.ts LordProp). A hazard's shape is any shape
 * of the contract (CONTRACT 3, H1: the box among them); a box here is no mark of a lord's and is refused aloud.
 */
export function ownShape(s: AnyShape): Shape {
  if (s.kind === 'box') throw new Error('a lord lays no box: this mark is not his');
  return s;
}

/**
 * True when a point lies in a shape (the lords' own reading of their marks: the way out, a helper's entry):
 * any shape of the contract, the box among them (CONTRACT 3, H1). No lord lays a box; the case is the
 * contract's own words of it (types.ts, BoxShape: its middle, its HALF length along as a vector, its HALF
 * width across, square ends), grown round as the others are.
 */
export function inShape(s: AnyShape, p: Vec, grow = 0): boolean {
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
