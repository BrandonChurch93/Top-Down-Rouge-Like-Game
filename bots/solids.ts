// The solids of the Open Field as the riders see them (game-plan/BALANCE-feel.md l.316 to l.332; the manager's
// point 3 of Dec 2, 2026; the lead's mail of 9:45 PM MT: "the riders steer round them from the state's list").
// A solid stops the knight's body and nothing of what threatens him, so it is no cost of a place: it changes
// where a heading really takes him (he slides along it) and which way leads to a goal that lies behind it.
//
// STAND-IN until CONTRACT 2 is on main (branch agent/contract-2: src/sim/contract/types.ts, Solid and SolidShape;
// state.ts, solidsOf; solids.ts, solidGap, pushOut, firstHit). The contract is frozen and is not this folder's,
// so the shape is written here as that draft has it and the list is read from the state by its name. A state
// that holds no list (every state of today's main) gives an empty one, and with an empty list the steering
// does the sums it did before: no ride of a main without solids moves. When CONTRACT 2 lands: the types and
// `solidsSeen` give way to the contract's Solid and solidsOf; the geometry here may give way to solids.ts.
import type { State, Vec } from '../src/sim/contract/index';

/** The shape of a solid, in L: a circle, or a spine from the centre less (hx, hy) to the centre plus (hx, hy) thickened by `r`. */
export type SolidShapeLike =
  | { kind: 'circle'; x: number; y: number; r: number }
  | { kind: 'capsule'; x: number; y: number; hx: number; hy: number; r: number };

/** One solid of the state's list: what the riders read of it. */
export interface SolidLike {
  id: number;
  shape: SolidShapeLike;
}

const NONE: readonly SolidLike[] = Object.freeze([]);

/** The solids near the view, as the state holds them (state.field.solids of CONTRACT 2); none where the state holds no list. */
export function solidsSeen(state: State): readonly SolidLike[] {
  return (state.field as { solids?: SolidLike[] }).solids ?? NONE;
}

const len = (x: number, y: number): number => Math.sqrt(x * x + y * y);

/** The two ends of a solid's spine; for a circle both are its centre. */
function spineOf(s: SolidShapeLike): { ax: number; ay: number; bx: number; by: number } {
  if (s.kind === 'circle') return { ax: s.x, ay: s.y, bx: s.x, by: s.y };
  return { ax: s.x - s.hx, ay: s.y - s.hy, bx: s.x + s.hx, by: s.y + s.hy };
}

/** The point of the segment a to b nearest to (x, y). */
function nearestOn(ax: number, ay: number, bx: number, by: number, x: number, y: number): Vec {
  const dx = bx - ax;
  const dy = by - ay;
  const dd = dx * dx + dy * dy;
  if (dd === 0) return { x: ax, y: ay };
  const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / dd));
  return { x: ax + dx * t, y: ay + dy * t };
}

/** From the edge of a circle of radius `r` at (x, y) to the solid's edge, in L: under zero by the depth when they overlap. */
export function gapOf(shape: SolidShapeLike, x: number, y: number, r = 0): number {
  const s = spineOf(shape);
  const n = nearestOn(s.ax, s.ay, s.bx, s.by, x, y);
  return len(x - n.x, y - n.y) - shape.r - r;
}

/**
 * Where a circle of radius `r` at (x, y) stands once it is put straight out of the solid; the place itself when
 * it is clear. A centre that lies on the spine itself has no way out of its own: it is put out across the spine
 * (a circle: along x), always to the same side.
 */
export function putOut(shape: SolidShapeLike, x: number, y: number, r: number): Vec {
  const s = spineOf(shape);
  const n = nearestOn(s.ax, s.ay, s.bx, s.by, x, y);
  const d = len(x - n.x, y - n.y);
  const want = shape.r + r;
  if (d >= want) return { x, y };
  if (d > 0) return { x: n.x + ((x - n.x) / d) * want, y: n.y + ((y - n.y) / d) * want };
  const sx = s.bx - s.ax;
  const sy = s.by - s.ay;
  const sl = len(sx, sy);
  return sl > 0 ? { x: n.x - (sy / sl) * want, y: n.y + (sx / sl) * want } : { x: n.x + want, y: n.y };
}

const cross = (ax: number, ay: number, bx: number, by: number): number => ax * by - ay * bx;

/** The least distance between the segments p to q and a to b. */
function segmentsApart(px: number, py: number, qx: number, qy: number, ax: number, ay: number, bx: number, by: number): number {
  const d1 = cross(qx - px, qy - py, ax - px, ay - py);
  const d2 = cross(qx - px, qy - py, bx - px, by - py);
  const d3 = cross(bx - ax, by - ay, px - ax, py - ay);
  const d4 = cross(bx - ax, by - ay, qx - ax, qy - ay);
  if (d1 * d2 < 0 && d3 * d4 < 0) return 0;
  const at = (ex: number, ey: number, fx: number, fy: number, x: number, y: number): number => {
    const n = nearestOn(ex, ey, fx, fy, x, y);
    return len(x - n.x, y - n.y);
  };
  return Math.min(at(px, py, qx, qy, ax, ay), at(px, py, qx, qy, bx, by), at(ax, ay, bx, by, px, py), at(ax, ay, bx, by, qx, qy));
}

/** True when a circle of radius `r` going straight from `from` to `to` would enter the solid. With `r` 0: the line itself crosses it. */
export function crosses(shape: SolidShapeLike, from: Vec, to: Vec, r = 0): boolean {
  const s = spineOf(shape);
  return segmentsApart(from.x, from.y, to.x, to.y, s.ax, s.ay, s.bx, s.by) < shape.r + r;
}

/** The solids any part of which lies within `reach` L of a place, in the list's order. */
export function solidsWithin(solids: readonly SolidLike[], x: number, y: number, reach: number): SolidLike[] {
  return solids.filter((s) => gapOf(s.shape, x, y) < reach);
}

/**
 * Where a circle of radius `r` at (x, y) stands after it rode the step (dx, dy) among the solids: the step
 * taken in parts no longer than `r`, each part's end put straight out of every solid it lies in, in the
 * list's order. This is the tangent slide of BALANCE-feel.md l.330 as the rider reckons it: the part of the
 * step into a solid is lost and the part along its edge is kept; straight at a round solid's middle he stands.
 */
export function slideTo(solids: readonly SolidLike[], x: number, y: number, r: number, dx: number, dy: number): Vec {
  if (solids.length === 0) return { x: x + dx, y: y + dy };
  const way = len(dx, dy);
  const parts = r > 0 ? Math.max(1, Math.ceil(way / r)) : 1;
  let at = { x, y };
  for (let i = 0; i < parts; i++) {
    at = { x: at.x + dx / parts, y: at.y + dy / parts };
    for (const s of solids) at = putOut(s.shape, at.x, at.y, r);
  }
  return at;
}

/**
 * The places beside a solid a way round it leads over, each `off` L clear of its edge. A circle: the two
 * places across the line from `from` to `to`. A capsule: the two past its ends and the two beside its middle.
 */
function placesBeside(shape: SolidShapeLike, from: Vec, to: Vec, off: number): Vec[] {
  const out = shape.r + off;
  if (shape.kind === 'capsule') {
    const h = len(shape.hx, shape.hy);
    if (h > 0) {
      const ux = shape.hx / h;
      const uy = shape.hy / h;
      return [
        { x: shape.x + ux * (h + out), y: shape.y + uy * (h + out) },
        { x: shape.x - ux * (h + out), y: shape.y - uy * (h + out) },
        { x: shape.x - uy * out, y: shape.y + ux * out },
        { x: shape.x + uy * out, y: shape.y - ux * out },
      ];
    }
  }
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const d = len(dx, dy);
  const ux = d > 0 ? dx / d : 1;
  const uy = d > 0 ? dy / d : 0;
  return [
    { x: shape.x - uy * out, y: shape.y + ux * out },
    { x: shape.x + uy * out, y: shape.y - ux * out },
  ];
}

/**
 * Where to ride for, to come to `to` from `from`: `to` itself (the same object) when the straight line to it
 * crosses no solid, or when `to` lies so near a solid that his body cannot stand on it; else a place beside
 * the first solid in the list's order that the line crosses, a body's radius `r` and `clear` L off its edge.
 * Of those places: the one with the fewest of its two legs (to it, and on from it) crossing that solid,
 * then the shortest way over it, then the first. Chosen anew at every thought, so as he comes round the
 * solid the line to `to` comes clear and he rides straight again.
 */
export function wayRound(solids: readonly SolidLike[], from: Vec, to: Vec, r: number, clear: number): Vec {
  for (const s of solids) {
    if (!crosses(s.shape, from, to)) continue;
    if (gapOf(s.shape, to.x, to.y, r) < 0) continue;
    let best: Vec | null = null;
    let bestLegs = Infinity;
    let bestWay = Infinity;
    for (const place of placesBeside(s.shape, from, to, r + clear)) {
      const legs = (crosses(s.shape, from, place) ? 1 : 0) + (crosses(s.shape, place, to) ? 1 : 0);
      const way = len(place.x - from.x, place.y - from.y) + len(to.x - place.x, to.y - place.y);
      if (legs < bestLegs || (legs === bestLegs && way < bestWay)) {
        best = place;
        bestLegs = legs;
        bestWay = way;
      }
    }
    if (best) return best;
  }
  return to;
}
