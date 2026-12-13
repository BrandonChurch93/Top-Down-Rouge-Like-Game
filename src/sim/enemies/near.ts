// THE SOLIDS A BODY IS FAR FROM ARE NOT ASKED OF THE SOLIDS' HELPER (the keeper's row O706; the lead's ruling of
// Dec 5, 2026, 3:53 and 4:07 AM MT: "no further cut of the helper itself; the three costliest callers are the
// enemies' builder's", "the three callers stay on O706, moved to D"). The callers are the feelers of a walk
// (index.ts, wayRound), a walk's step (pursue) and the putting out of a solid after the crowd's push (move).
// MEASURED by the weapons' helper on the landed main of Dec 4, 2026 (work/reports/weapons_helper.md, ROW O706):
// the helper took 15.0 percent of a step on the Iron Bulwark's rank 1 ride, 10.5 of it under wayRound, 2.8
// under move, 1.4 under pursue; "nearly every answer is far" (the helper's own word, contract/solids.ts).
//
// NO ANSWER MOVES. Nothing here works an answer of its own: a solid is either handed to the contract's helper
// as before, in the list's order, or it is not handed because the helper's answer of it is known: "no hit"
// for a feeler, "clear" for a step's end. tests/sim/enemies/near-solids.test.ts holds both beside the plain
// asking, every number by its eight bytes.
//
// WHY THE ANSWER IS KNOWN, and by how much. A solid lies whole within `boundOf` of its middle (shape.x, shape.y):
// a circle within its radius, a capsule within its radius and its half spine, and the half spine (hx, hy) is no
// longer than |hx| + |hy|. A place is FAR from a solid, for a `reach`, when it lies farther from the solid's
// middle than the bound and TWICE the reach. Whatever lies within one reach of that place is then a whole
// reach clear of the solid's edge, to the rounding of the sums: the margin is a reach (a body's radius at the
// least), so no last bit decides whether a far solid could be met. With a reach that is not over nought
// nothing is called far.
// No number of the game is read or typed here.
import { firstHit, moveRound } from '../contract/index';
import type { Solid, SolidHit, Vec } from '../contract/index';

/** How far from its middle a solid reaches at the most: its radius, and for a capsule its half spine by its two legs. */
function boundOf(solid: Solid): number {
  const shape = solid.shape;
  return shape.kind === 'capsule' ? shape.r + Math.abs(shape.hx) + Math.abs(shape.hy) : shape.r;
}

/** Is (x, y) far from this solid for the reach: farther from its middle than its bound and twice the reach. */
function far(solid: Solid, x: number, y: number, reach: number): boolean {
  const dx = solid.shape.x - x;
  const dy = solid.shape.y - y;
  const limit = boundOf(solid) + reach + reach;
  return dx * dx + dy * dy > limit * limit;
}

/** The list with no solid in it: the feelers of a body that is far from every solid ask the helper of this. */
const NONE_NEAR: readonly Solid[] = [];

/**
 * The solids that are not far from (x, y) for the reach, in the list's order; the list itself where none is
 * far, so that nothing is made for a body that stands among them all.
 */
export function nearSolids(solids: readonly Solid[], x: number, y: number, reach: number): readonly Solid[] {
  if (!(reach > 0)) return solids;
  let near: Solid[] | null = null;
  for (let i = 0; i < solids.length; i++) {
    const solid = solids[i]!;
    if (far(solid, x, y, reach)) {
      // The first far one: the near ones before it are the list's head.
      if (near === null) near = solids.slice(0, i);
    } else if (near !== null) near.push(solid);
  }
  if (near === null) return solids;
  return near.length === 0 ? NONE_NEAR : near;
}

/**
 * The feelers of a walk (BALANCE-feel.md l.331, as index.ts wayRound reads it): `rays` rays that leave the
 * body from its one side to the other, at its radius from its middle at the most, and run `ahead` along the
 * unit way (ux, uy); the first hit of the nearest, on a tie the earlier ray's. Every point of every ray lies
 * within the radius and `ahead` of the body's middle, which is the reach the far solids are told by.
 */
export function feel(solids: readonly Solid[], x: number, y: number, radius: number, ux: number, uy: number, ahead: number, rays: number): SolidHit | null {
  const near = nearSolids(solids, x, y, radius + ahead);
  if (near.length === 0) return null;
  let first: SolidHit | null = null;
  for (let i = 0; i < rays; i++) {
    // The side +1 of the straight way is (-uy, ux); the rays stand from the body's one side to the other.
    const off = rays > 1 ? radius * ((2 * i) / (rays - 1) - 1) : 0;
    const x0 = x - uy * off;
    const y0 = y + ux * off;
    const hit = firstHit(near, x0, y0, x0 + ux * ahead, y0 + uy * ahead);
    if (hit !== null && (first === null || hit.t < first.t)) first = hit;
  }
  return first;
}

/**
 * The whole step of a ground body among the solids (the contract's moveRound): where a circle of radius `r`
 * at (x, y) stands after the step (dx, dy). Where the step's end is far from every solid for the body's
 * radius, the end itself, by the helper's own sum: the helper would find the body clear of each in turn and
 * leave the place as it is. Where one solid is not far, the helper is asked of the whole list, as before:
 * a solid that puts the body out may put it near another, and the list's order is the helper's.
 */
export function stepRound(solids: readonly Solid[], x: number, y: number, r: number, dx: number, dy: number): Vec {
  const ex = x + dx;
  const ey = y + dy;
  if (!(r > 0)) return moveRound(solids, x, y, r, dx, dy);
  for (let i = 0; i < solids.length; i++) {
    if (!far(solids[i]!, ex, ey, r)) return moveRound(solids, x, y, r, dx, dy);
  }
  return { x: ex, y: ey };
}
