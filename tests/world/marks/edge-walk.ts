// THE ORACLE OF A LINE'S WAYS, for the tests of the fade at a cut end of a mark's edge lines (edge-ends.test.ts,
// edge-fade.test.ts): every piece of a line walked in small steps along its middle, the line's breadth asked
// point by point of the boxes, and the way of every walked place to the nearest covered one found over the
// walked places as a net (a place and the next of its piece; an end of a piece and the end of another that
// lies on it). It shares no working with src/world/marks/edge-ends.ts but the pieces themselves.
// A JOIN (the lead's word of Dec 7, 2026, 8:09 AM MT: "the fade on a closing wedge as ONE part"): a line may
// hold shapes that are no pieces of it, the triangles where the two sides of a closing wedge meet. A join is
// ONE place of the line with no length: the ends of pieces that lie on its triangles are joined through it,
// it is covered where a box holds a place of a triangle, and every place of it wears the one way.
import type { LaidBox } from '../../../src/contracts/world';
import { lengthOf, type EdgePiece } from '../../../src/world/marks/edge-ends';

/** How the walk is made: the step along a piece, how many points are asked across its breadth, how near two ends of pieces are one joint (L). */
export interface Walk { readonly step: number; readonly across: number; readonly joint: number }

/** A walked place: of a piece (its number from 0, the way `s` along it), or of a join (the number -1 less the join's, `s` 0). */
export interface Walked { piece: number; s: number; x: number; y: number; covered: boolean; way: number }

/** A corner, a triangle, and a join: its triangles. */
export type Corner = readonly [number, number];
export type Triangle = readonly [Corner, Corner, Corner];
export type Join = readonly Triangle[];

/** How far a place lies from a triangle: 0 in it or on it. */
export function fromTriangle(t: Triangle, x: number, y: number): number {
  const side = (a: Corner, b: Corner): number => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
  const turns = [side(t[0], t[1]), side(t[1], t[2]), side(t[2], t[0])];
  if (turns.every((v) => v >= 0) || turns.every((v) => v <= 0)) return 0;
  let least = Infinity;
  for (let i = 0; i < 3; i++) {
    const a = t[i]!;
    const b = t[(i + 1) % 3]!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    const u = l2 > 0 ? Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)) : 0;
    least = Math.min(least, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u));
  }
  return least;
}

/** A place of a piece's middle line at the way `s` along it, and the unit across it. */
export function placeOf(p: EdgePiece, s: number): { x: number; y: number; nx: number; ny: number; half: number } {
  if (p.kind === 'arc') {
    const mid = (p.outer + p.inner) / 2;
    const a = p.from + s / mid;
    return { x: p.x + Math.cos(a) * mid, y: p.y + Math.sin(a) * mid, nx: Math.cos(a), ny: Math.sin(a), half: (p.outer - p.inner) / 2 };
  }
  const ux = Math.cos(p.rot);
  const uy = Math.sin(p.rot);
  return { x: p.x + ux * (s - p.len / 2), y: p.y + uy * (s - p.len / 2), nx: -uy, ny: ux, half: p.wide / 2 };
}

const inBox = (b: LaidBox, x: number, y: number): boolean => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1;

/**
 * The oracle: every piece walked, the covered places asked point by point, the ways along the line over the
 * net of the walked places. `joins`: the line's joins, each asked over a lattice of places of its triangles
 * (as many a side as are asked across a breadth), all of them one place of the net.
 */
export function walk(pieces: readonly EdgePiece[], boxes: readonly LaidBox[], pad: number, how: Walk, joins: readonly Join[] = []): Walked[] {
  const all: Walked[] = [];
  const firstOf: number[] = [];
  const lastOf: number[] = [];
  pieces.forEach((p, i) => {
    const len = lengthOf(p);
    const n = Math.max(2, Math.ceil(len / how.step));
    firstOf.push(all.length);
    for (let k = 0; k <= n; k++) {
      // The last walked place is the piece's end itself (len * n / n may fall a hair beyond it).
      const s = k === n ? len : (len * k) / n;
      const at = placeOf(p, s);
      let hit = false;
      for (let j = 0; j < how.across && !hit; j++) {
        const t = (at.half + pad) * ((2 * j) / (how.across - 1) - 1);
        hit = boxes.some((b) => inBox(b, at.x + at.nx * t, at.y + at.ny * t));
      }
      all.push({ piece: i, s, x: at.x, y: at.y, covered: hit, way: hit ? 0 : Infinity });
    }
    lastOf.push(all.length - 1);
  });
  // The net: a walked place and the next of its piece; an end of a piece and the end of another that lies on it.
  const links: [number, number, number][] = [];
  pieces.forEach((p, i) => {
    for (let k = firstOf[i]!; k < lastOf[i]!; k++) links.push([k, k + 1, all[k + 1]!.s - all[k]!.s]);
    const closed = p.kind === 'arc' && p.to - p.from >= 2 * Math.PI - 1e-9;
    if (closed) links.push([firstOf[i]!, lastOf[i]!, 0]);
  });
  const ends = pieces.flatMap((_, i) => [firstOf[i]!, lastOf[i]!]);
  for (let a = 0; a < ends.length; a++) {
    for (let b = a + 1; b < ends.length; b++) {
      const p = all[ends[a]!]!;
      const q = all[ends[b]!]!;
      if (p.piece !== q.piece && Math.hypot(p.x - q.x, p.y - q.y) < how.joint) links.push([ends[a]!, ends[b]!, 0]);
    }
  }
  // A join: the places of its triangles, the first of them the join's own; every other and every end of a
  // piece that lies on a triangle is that place.
  joins.forEach((join, j) => {
    const own = all.length;
    for (const t of join) {
      const n = Math.max(2, how.across - 1);
      for (let a = 0; a <= n; a++) {
        for (let b = 0; a + b <= n; b++) {
          const c = n - a - b;
          const x = (t[0][0] * a + t[1][0] * b + t[2][0] * c) / n;
          const y = (t[0][1] * a + t[1][1] * b + t[2][1] * c) / n;
          const hit = boxes.some((box) => inBox(box, x, y));
          if (all.length > own) links.push([own, all.length, 0]);
          all.push({ piece: -1 - j, s: 0, x, y, covered: hit, way: hit ? 0 : Infinity });
        }
      }
    }
    if (all.length === own) return;
    for (const e of ends) {
      const p = all[e]!;
      if (join.some((t) => fromTriangle(t, p.x, p.y) < how.joint)) links.push([own, e, 0]);
    }
  });
  // The ways settle in passes over the links: the net is small.
  for (let moved = true; moved; ) {
    moved = false;
    for (const [a, b, d] of links) {
      const p = all[a]!;
      const q = all[b]!;
      if (p.way + d < q.way - 1e-12) { q.way = p.way + d; moved = true; }
      if (q.way + d < p.way - 1e-12) { p.way = q.way + d; moved = true; }
    }
  }
  return all;
}
