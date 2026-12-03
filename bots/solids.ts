// The solids of the Open Field as the riders see them (game-plan/BALANCE-feel.md l.316 to l.332; the manager's
// point 3 of Dec 2, 2026; the lead's mail of 9:45 PM MT: "the riders steer round them from the state's list").
// A solid stops the knight's body and nothing of what threatens him, so it is no cost of a place: it changes
// where a heading really takes him (he slides along it) and which way leads to a goal that lies behind it.
//
// The list, the shapes and the geometry are CONTRACT 2's (src/sim/contract/: types.ts, Solid and SolidShape;
// state.ts, solidsOf; solids.ts, solidGap, pushOut, firstHit): the riders reckon with the same sums the rules
// move the knight by. What is here is the riders' own: which solids are near, where a look-ahead's step leaves
// him, and the way round one. A state that holds no list gives an empty one, and with an empty list the
// steering does the sums it did before the solids: no ride of a level without solids moves.
import { firstHit, pushOut, solidGap } from '../src/sim/contract/index';
import type { Solid, SolidShape, Vec } from '../src/sim/contract/index';

const len = (x: number, y: number): number => Math.sqrt(x * x + y * y);

/** True when a circle of radius `r` going straight from `from` to `to` would enter the solid (the contract's firstHit). With `r` 0: the line itself crosses it. */
export function crosses(solid: Solid, from: Vec, to: Vec, r = 0): boolean {
  return firstHit([solid], from.x, from.y, to.x, to.y, r) !== null;
}

/** The solids any part of which lies within `reach` L of a place, in the list's order. */
export function solidsWithin(solids: readonly Solid[], x: number, y: number, reach: number): Solid[] {
  return solids.filter((s) => solidGap(s.shape, x, y) < reach);
}

/**
 * Where a circle of radius `r` at (x, y) stands after it rode the step (dx, dy) among the solids: the step
 * taken in parts no longer than `r`, each part's end put straight out of every solid it lies in, in the
 * list's order. This is the tangent slide of BALANCE-feel.md l.330 as the rider reckons it: the part of the
 * step into a solid is lost and the part along its edge is kept; straight at a round solid's middle he stands.
 */
export function slideTo(solids: readonly Solid[], x: number, y: number, r: number, dx: number, dy: number): Vec {
  if (solids.length === 0) return { x: x + dx, y: y + dy };
  const way = len(dx, dy);
  const parts = r > 0 ? Math.max(1, Math.ceil(way / r)) : 1;
  let at = { x, y };
  for (let i = 0; i < parts; i++) {
    at = { x: at.x + dx / parts, y: at.y + dy / parts };
    for (const s of solids) at = pushOut(s.shape, at.x, at.y, r);
  }
  return at;
}

/**
 * The places beside a solid a way round it leads over, each `off` L clear of its edge. A circle: the two
 * places across the line from `from` to `to`. A capsule: the two past its ends and the two beside its middle.
 */
function placesBeside(shape: SolidShape, from: Vec, to: Vec, off: number): Vec[] {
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
export function wayRound(solids: readonly Solid[], from: Vec, to: Vec, r: number, clear: number): Vec {
  for (const s of solids) {
    if (!crosses(s, from, to)) continue;
    if (solidGap(s.shape, to.x, to.y, r) < 0) continue;
    let best: Vec | null = null;
    let bestLegs = Infinity;
    let bestWay = Infinity;
    for (const place of placesBeside(s.shape, from, to, r + clear)) {
      const legs = (crosses(s, from, place) ? 1 : 0) + (crosses(s, place, to) ? 1 : 0);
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
