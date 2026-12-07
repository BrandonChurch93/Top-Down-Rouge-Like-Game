// THE ORACLE OF A LINE'S WAYS, for the tests of the fade at a cut end of a mark's edge lines (edge-ends.test.ts,
// edge-fade.test.ts): every piece of a line walked in small steps along its middle, the line's breadth asked
// point by point of the boxes, and the way of every walked place to the nearest covered one found over the
// walked places as a net (a place and the next of its piece; an end of a piece and the end of another that
// lies on it). It shares no working with src/world/marks/edge-ends.ts but the pieces themselves.
import type { LaidBox } from '../../../src/contracts/world';
import { lengthOf, type EdgePiece } from '../../../src/world/marks/edge-ends';

/** How the walk is made: the step along a piece, how many points are asked across its breadth, how near two ends of pieces are one joint (L). */
export interface Walk { readonly step: number; readonly across: number; readonly joint: number }

export interface Walked { piece: number; s: number; x: number; y: number; covered: boolean; way: number }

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

/** The oracle: every piece walked, the covered places asked point by point, the ways along the line over the net of the walked places. */
export function walk(pieces: readonly EdgePiece[], boxes: readonly LaidBox[], pad: number, how: Walk): Walked[] {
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
