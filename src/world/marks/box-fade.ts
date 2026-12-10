// THE FADE AT A CUT END OF A MARK'S EDGE LINES (the lead's order of Dec 7, 2026, 3:12 AM MT: "where a line of
// a mark is cut at a box (the knight, the maker) it ends square today, a stump. The cut ends in a fade over
// a short length"; numbers.ts, EDGE_FADE; tests/world/marks/edge-fade.test.ts).
//
// The lines of the edges' listing (paint.ts, edgesOf) are left out of boxes: the knight's, the maker's. Here
// the boxes become the LAYINGS of those lines: first the whole lines, less every box grown by the fade's
// length; then one laying a step, the part of the lines that lies within a step's share of the length of
// some box and in no nearer step of any, at that step's strength. So a place wears the strength of the
// nearest box, each place is laid once, and nothing is laid in a box.
// How far a place lies from a box is measured straight out from its sides: a box grown is a box, its
// corners square. A seam's shapes are flat (one colour, one strength), so a fade is steps.
//
// It takes a list of boxes of any length (the lead's second row of that order: "your cut then reads a list
// of boxes where it reads two today"). A piece is asked of a box only where the two's own bounds meet, so a
// box far from a piece costs a compare of four numbers.
import type { LaidBox } from '../../contracts/world';
import { area, boxHole, lessOf, side, sidesOf, type Cutter, type Poly } from './hole';

/** One laying of the lines: what cuts it besides the mark's own cuts, and the strength it is laid at. */
export interface FadeStep { readonly cutters: readonly Cutter[]; readonly strength: number }

const WHOLE: readonly FadeStep[] = [{ cutters: [], strength: 1 }];

const grown = (b: LaidBox, g: number): LaidBox => ({ x0: b.x0 - g, y0: b.y0 - g, x1: b.x1 + g, y1: b.y1 + g });

/** Whether the bounds of a shape meet a box in more than a line. */
function near(p: Poly, b: LaidBox): boolean {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) {
    const x = p[i]!;
    const y = p[i + 1]!;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return x0 < b.x1 && x1 > b.x0 && y0 < b.y1 && y1 > b.y0;
}

/** Whether a shape lies whole in a box. */
function inside(p: Poly, b: LaidBox): boolean {
  for (let i = 0; i < p.length; i += 2) {
    const x = p[i]!;
    const y = p[i + 1]!;
    if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) return false;
  }
  return true;
}

/** The part of a shape with no dent that lies in a box: a shape with no dent, or fewer than three corners. */
function within(p: Poly, b: LaidBox): Poly {
  let cur = side(p, 0, 1, b.y1, 1);
  if (cur.length >= 6) cur = side(cur, 0, -1, -b.y0, 1);
  if (cur.length >= 6) cur = side(cur, 1, 0, b.x1, 1);
  if (cur.length >= 6) cur = side(cur, -1, 0, -b.x0, 1);
  return cur;
}

/** What takes all that lies in a box that holds ground: the cut of a holed mark (hole.ts), asked only where the bounds meet. */
function lessBox(b: LaidBox): Cutter {
  const cut = lessOf(sidesOf(boxHole(b.x0, b.y0, b.x1, b.y1)!));
  return { meets: (p, least) => near(p, b) && cut.meets(p, least), parts: (p, least) => cut.parts(p, least) };
}

/**
 * What takes all that lies in NONE of these boxes. A shape whole in one box is not met (laid as it came);
 * of any other, the part in each box less the boxes before it: shapes with no dent that touch and do not
 * lie over one another, as a translucent laying needs (twice is darker).
 */
function onlyIn(boxes: readonly LaidBox[]): Cutter {
  const less = boxes.map(lessBox);
  return {
    meets: (p) => {
      for (const b of boxes) if (inside(p, b)) return false;
      return true;
    },
    parts: (p, least) => {
      const out: Poly[] = [];
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i]!;
        if (!near(p, b)) continue;
        const cur = within(p, b);
        if (cur.length < 6 || !(area(cur) > least)) continue;
        let list: Poly[] = [cur];
        for (let j = 0; j < i && list.length > 0; j++) {
          const c = less[j]!;
          const next: Poly[] = [];
          for (const q of list) {
            if (c.meets(q, least)) for (const piece of c.parts(q, least)) next.push(piece);
            else next.push(q);
          }
          list = next;
        }
        for (const q of list) out.push(q);
      }
      return out;
    },
  };
}

/**
 * The layings of lines that are left out of `boxes` (each with a width and a height above 0, its numbers
 * numbers) and fade toward them over `length` in `steps` strengths: the whole lines first, then the steps
 * from the farthest to the nearest. No box: the one whole laying, cut by nothing. No length or no step: the
 * whole lines less the boxes themselves, square at their sides.
 */
export function boxFade(boxes: readonly LaidBox[], length: number, steps: number): readonly FadeStep[] {
  if (boxes.length === 0) return WHOLE;
  const n = length > 0 && steps >= 1 ? Math.floor(steps) : 0;
  const reach = n > 0 ? length : 0;
  const out: FadeStep[] = [{ cutters: boxes.map((b) => lessBox(grown(b, reach))), strength: 1 }];
  for (let k = n; k >= 1; k--) {
    const outer = boxes.map((b) => grown(b, (reach * k) / n));
    const inner = boxes.map((b) => grown(b, (reach * (k - 1)) / n));
    out.push({ cutters: [onlyIn(outer), ...inner.map(lessBox)], strength: k / (n + 1) });
  }
  return out;
}
