// The plain reading of the solids' helper, kept for one purpose: tests/sim/contract/solids-same.test.ts
// holds src/sim/contract/solids.ts to it bit for bit. These are the functions as main 470a8a74 had them
// (the landing of T32), word for word: one object for every answer of outFrom, a list for the box's two
// axes. The helper of src was written anew to make no object where the answer is "far" (the weapons'
// agent's measure of Dec 3, 2026, 12:18 PM MT: the enemies' step spends a fifth of a ride here); it must do
// the same sums in the same order, and this file is how that is seen. A change of the rule is made in
// both, in one rev, and said in the contract's README.
import { hypot } from '../../../src/core/math';
import type { Solid, SolidShape, Vec } from '../../../src/sim/contract/index';

/**
 * A centre nearer to a spine than this, in L, is on it: what is left of its distance is the rounding's and
 * points nowhere. A bound of the arithmetic, far under any size of the game; no setting.
 */
const ON_SPINE = 1e-9;

/** The unit vector from the spine out to (x, y), and how far (x, y) is from the spine. */
function outFrom(shape: SolidShape, x: number, y: number): { nx: number; ny: number; d: number } {
  let dx = x - shape.x;
  let dy = y - shape.y;
  if (shape.kind === 'capsule') {
    const hh = shape.hx * shape.hx + shape.hy * shape.hy;
    if (hh > 0) {
      // The nearest point of the spine: the centre plus t times (hx, hy), t held between -1 and 1.
      const along = (dx * shape.hx + dy * shape.hy) / hh;
      const t = along < -1 ? -1 : along > 1 ? 1 : along;
      dx -= shape.hx * t;
      dy -= shape.hy * t;
    }
  }
  const d = hypot(dx, dy);
  if (d > ON_SPINE) return { nx: dx / d, ny: dy / d, d };
  // A point on the spine itself has no way out of its own: it goes square to the spine, to the side
  // (-hy, hx); from a circle's centre along +y. A tie-break, the same on every machine.
  const half = shape.kind === 'capsule' ? hypot(shape.hx, shape.hy) : 0;
  if (shape.kind === 'capsule' && half > 0) return { nx: (0 - shape.hy) / half, ny: shape.hx / half, d: 0 };
  return { nx: 0, ny: 1, d: 0 };
}

/**
 * The distance from a circle to a solid: from the edge of a circle of radius `r` at (x, y) to the solid's
 * edge, in L. Zero when they touch, under zero by the depth when they overlap. With `r` 0: a point.
 */
export function solidGap(shape: SolidShape, x: number, y: number, r = 0): number {
  return outFrom(shape, x, y).d - shape.r - r;
}

/** The unit vector that points from the solid out to (x, y): the way a body there is pushed out. */
export function solidNormal(shape: SolidShape, x: number, y: number): Vec {
  const o = outFrom(shape, x, y);
  return { x: o.nx, y: o.ny };
}

/**
 * The push-out: where a circle of radius `r` at (x, y) stands once it is clear of the solid by `clear` L (0:
 * it touches). The place itself when it is clear already. It moves straight out from the solid, by the
 * shortest way.
 */
export function pushOut(shape: SolidShape, x: number, y: number, r: number, clear = 0): Vec {
  const o = outFrom(shape, x, y);
  const short = clear - (o.d - shape.r - r);
  if (!(short > 0)) return { x, y };
  return { x: x + o.nx * short, y: y + o.ny * short };
}

/**
 * The push-out and the way out in one (B's frame of Dec 2, 2026, 10:06 PM MT): for a circle of radius `r` at
 * (x, y) that touches the solid or lies in it, the place it is put back to and the unit vector out of the
 * solid there; null when it is clear of it. The knight takes the part of his velocity along the edge from
 * the vector (l.330), in the hit grace too.
 */
export function solidTouch(shape: SolidShape, x: number, y: number, r: number): { x: number; y: number; nx: number; ny: number } | null {
  const o = outFrom(shape, x, y);
  const short = 0 - (o.d - shape.r - r);
  if (!(short >= 0)) return null;
  return { x: x + o.nx * short, y: y + o.ny * short, nx: o.nx, ny: o.ny };
}

/**
 * The tangent slide past one solid (l.330): the step a circle of radius `r` at (x, y) really takes when it
 * wants the step (dx, dy). When the step's end is clear it is the step. When the end lies in the solid the
 * part of the step that goes into the solid is taken off and the whole part along the solid's edge is kept:
 * the end is pushed straight out, so the body glides round and loses none of its speed along the edge.
 * For a step no longer than the solid is thick; a longer move (a push, a charge) asks firstHit first.
 */
export function slideStep(shape: SolidShape, x: number, y: number, r: number, dx: number, dy: number): Vec {
  const o = outFrom(shape, x + dx, y + dy);
  const short = 0 - (o.d - shape.r - r);
  // A clear end gives the step back bit for bit, so a body that meets nothing moves as it did without solids.
  if (!(short > 0)) return { x: dx, y: dy };
  return { x: dx + o.nx * short, y: dy + o.ny * short };
}

/**
 * The whole step of a ground body among the solids: where a circle of radius `r` at (x, y) stands after the
 * step (dx, dy), slid past every solid it would enter, in the list's order (id order). One pass: by
 * prop_min_gap_L no body of the game reaches two solids at once.
 */
export function moveRound(solids: readonly Solid[], x: number, y: number, r: number, dx: number, dy: number): Vec {
  let at: Vec = { x: x + dx, y: y + dy };
  for (const solid of solids) at = pushOut(solid.shape, at.x, at.y, r);
  return at;
}

/** Is this place free for a circle of radius `r`: clear of every solid by `clear` L or more (0: it may touch). */
export function placeFree(solids: readonly Solid[], x: number, y: number, r: number, clear = 0): boolean {
  for (const solid of solids) if (solidGap(solid.shape, x, y, r) < clear) return false;
  return true;
}

/** The solid nearest to a circle of radius `r` at (x, y) and its gap; null when the list is empty. On a tie the first in the list. */
export function nearestSolid(solids: readonly Solid[], x: number, y: number, r = 0): { solid: Solid; gap: number } | null {
  let best: { solid: Solid; gap: number } | null = null;
  for (const solid of solids) {
    const gap = solidGap(solid.shape, x, y, r);
    if (best === null || gap < best.gap) best = { solid, gap };
  }
  return best;
}

/** Where a path first meets a solid. */
interface SolidHit {
  solid: Solid;
  /** The share of the path gone when it meets the solid, 0 to 1 (0: it starts inside). */
  t: number;
  /** Where the circle's centre is then. */
  x: number;
  y: number;
  /** The unit vector out of the solid there. */
  nx: number;
  ny: number;
}

/** The share of the path p + t d (t from 0 to 1) at which it enters the circle of radius R about (cx, cy); -1 when it does not. */
function enterCircle(px: number, py: number, dx: number, dy: number, cx: number, cy: number, R: number): number {
  const ox = px - cx;
  const oy = py - cy;
  const a = dx * dx + dy * dy;
  const b = ox * dx + oy * dy;
  const c = ox * ox + oy * oy - R * R;
  // Going away or along the edge, or no path at all: no entry.
  if (!(a > 0) || !(b < 0)) return -1;
  const disc = b * b - a * c;
  if (!(disc > 0)) return -1;
  const t = (-b - Math.sqrt(disc)) / a;
  return t >= 0 && t <= 1 ? t : -1;
}

/** The same for the box of half-sides (hx, hy) about the origin; -1 when it does not enter. */
function enterBox(px: number, py: number, dx: number, dy: number, hx: number, hy: number): number {
  let enter = 0;
  let leave = 1;
  const axes: [number, number, number][] = [[px, dx, hx], [py, dy, hy]];
  for (const [p, d, h] of axes) {
    if (d === 0) {
      if (p <= -h || p >= h) return -1;
      continue;
    }
    const t0 = (-h - p) / d;
    const t1 = (h - p) / d;
    const lo = t0 < t1 ? t0 : t1;
    const hi = t0 < t1 ? t1 : t0;
    if (lo > enter) enter = lo;
    if (hi < leave) leave = hi;
  }
  return enter < leave ? enter : -1;
}

/** The share of the path at which a circle of radius `r` first meets one solid; -1 when it does not. */
function enterShape(shape: SolidShape, x0: number, y0: number, x1: number, y1: number, r: number): number {
  const R = shape.r + r;
  if (outFrom(shape, x0, y0).d < R) return 0;
  const half = shape.kind === 'capsule' ? hypot(shape.hx, shape.hy) : 0;
  if (shape.kind !== 'capsule' || !(half > 0)) return enterCircle(x0, y0, x1 - x0, y1 - y0, shape.x, shape.y, R);
  const s = { x: shape.x, y: shape.y, ux: shape.hx / half, uy: shape.hy / half, half };
  // In the solid's own frame: the spine lies along the first axis, from -half to +half.
  const px = (x0 - s.x) * s.ux + (y0 - s.y) * s.uy;
  const py = (y0 - s.y) * s.ux - (x0 - s.x) * s.uy;
  const dx = (x1 - x0) * s.ux + (y1 - y0) * s.uy;
  const dy = (y1 - y0) * s.ux - (x1 - x0) * s.uy;
  // The thickened spine is two round ends and the box between them; the first entry into any is the first
  // entry into the whole.
  let first = enterCircle(px, py, dx, dy, s.half, 0, R);
  for (const t of [enterCircle(px, py, dx, dy, 0 - s.half, 0, R), enterBox(px, py, dx, dy, s.half, R)]) {
    if (t >= 0 && (first < 0 || t < first)) first = t;
  }
  return first;
}

/**
 * The first hit of a segment: where a circle of radius `r` (0: a point, a feeler ray of l.331) that goes
 * straight from (x0, y0) to (x1, y1) first meets a solid; null when the way is clear. A path that starts
 * inside a solid meets it at once (t 0); one that passes clear of an edge, or starts clear and goes away,
 * does not meet it. A path that runs exactly along an edge is at the mercy of the rounding: who needs a
 * margin asks with it in `r`. On a tie the first in the list.
 */
export function firstHit(solids: readonly Solid[], x0: number, y0: number, x1: number, y1: number, r = 0): SolidHit | null {
  let best: Solid | null = null;
  let bestT = -1;
  for (const solid of solids) {
    const t = enterShape(solid.shape, x0, y0, x1, y1, r);
    if (t >= 0 && (best === null || t < bestT)) {
      best = solid;
      bestT = t;
    }
  }
  if (best === null) return null;
  const x = x0 + (x1 - x0) * bestT;
  const y = y0 + (y1 - y0) * bestT;
  const n = solidNormal(best.shape, x, y);
  return { solid: best, t: bestT, x, y, nx: n.x, ny: n.y };
}
