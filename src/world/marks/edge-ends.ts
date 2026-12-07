// WHERE A MARK'S EDGE LINES END AT A BOX, ALONG THE LINE (the lead's ruling of Dec 7, 2026, 5:20 AM MT: "THE
// CURE IS THE FADING BOX ... one part an end in place of the three steps"; tests/world/marks/edge-ends.test.ts).
//
// The steps of box-fade.ts measure a place's strength straight out from a box's sides and lay every step as
// a cut of its own of the lines: three cuts of every line a body stands on. The scene's shape `fade` is a
// box that fades along its length, so it lies ALONG a line. Here, with no paint and no shape of the scene,
// the geometry of that: the pieces of a line as the stroke lays them (a part of a ring, a straight bar),
// the stretch of a piece that a box covers, and, along the line and across the joints of its pieces, the
// strength of every place: its way to the nearest covered place over the fade's length.
//
// What it gives of each piece: what is TAKEN from its whole laying (the covered stretches and the fades,
// in the piece's own ways from its first end), and the RAMPS: the runs of the fades, each with a strength
// at its two ends and even between. A ramp that ends in nothing is one `fade`; one that ends in a strength
// (a fade that runs on round a joint, or two boxes nearer than two lengths) is the painter's to lay.
//
// Every number here is geometry's own: no size of the game is typed.
import type { LaidBox, WorldShape } from '../../contracts/world';

/**
 * A piece of a line. `arc`: the part of a ring about x, y between the radii `inner` and `outer`, from the
 * way `from` to the way `to` (radians, `to` the greater, no more than a whole turn apart). `bar`: a box about
 * x, y, `len` long the way `rot` and `wide` across.
 */
export type EdgePiece =
  | { readonly kind: 'arc'; readonly x: number; readonly y: number; readonly outer: number; readonly inner: number; readonly from: number; readonly to: number }
  | { readonly kind: 'bar'; readonly x: number; readonly y: number; readonly len: number; readonly wide: number; readonly rot: number };

/** A stretch of a piece, from a way along its middle to a greater one. */
export type Span = [number, number];
/** A run of a fade along a piece: the strength `at` at the way `from`, `end` at the way `to`, even between. */
export interface Ramp { readonly from: number; readonly to: number; readonly at: number; readonly end: number }
/** Of one piece: what is taken from its whole laying, in order and apart, and the ramps that lie in it. */
export interface PieceEnds { readonly cut: Span[]; readonly ramps: Ramp[] }

const TURN = Math.PI * 2;
// How near two numbers of a way are one (a share of the piece's length), and how near a whole turn is one.
const SAME = 1e-9;

/**
 * The piece of a line that a unit shape is, as the stroke lays it (shapes.ts, stroke): an `annulus`, a
 * `sector` with one radius, or a `box` (its length is its longer side). Null: no piece of a line (a `tri`
 * of a closed wedge's kite, any other shape, a shape with no size).
 */
export function pieceOf(shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, p0 = 0, p1 = 0): EdgePiece | null {
  if (![x, y, sx, sy, rot, p0, p1].every(Number.isFinite)) return null;
  if (shape === 'annulus' || shape === 'sector') {
    const share = shape === 'annulus' ? p0 : p1;
    if (!(sx > 0) || sx !== sy || !(share >= 0) || !(share < 1)) return null;
    if (shape === 'annulus') return { kind: 'arc', x, y, outer: sx, inner: sx * share, from: 0, to: TURN };
    if (!(p0 > 0)) return null;
    const half = Math.min(p0, Math.PI);
    return { kind: 'arc', x, y, outer: sx, inner: sx * share, from: rot - half, to: rot + half };
  }
  if (shape === 'box') {
    if (!(sx > 0) || !(sy > 0)) return null;
    return sy > sx ? { kind: 'bar', x, y, len: sy, wide: sx, rot: rot + Math.PI / 2 } : { kind: 'bar', x, y, len: sx, wide: sy, rot };
  }
  return null;
}

/** The radius of a ring's part along its middle. */
const midOf = (p: Extract<EdgePiece, { kind: 'arc' }>): number => (p.outer + p.inner) / 2;

/** The length of a piece along its middle. */
export function lengthOf(p: EdgePiece): number {
  return p.kind === 'arc' ? (p.to - p.from) * midOf(p) : p.len;
}

/** How broad a piece is across. */
const breadthOf = (p: EdgePiece): number => (p.kind === 'arc' ? p.outer - p.inner : p.wide);

/** Whether a ring's part is a whole ring: it has no end. */
const closedOf = (p: EdgePiece): boolean => p.kind === 'arc' && p.to - p.from >= TURN - SAME;

/** The place of a piece's middle at its first end (`end` 0) or its last (1). */
function endOf(p: EdgePiece, end: 0 | 1): { x: number; y: number } {
  if (p.kind === 'arc') {
    const a = end === 0 ? p.from : p.to;
    return { x: p.x + Math.cos(a) * midOf(p), y: p.y + Math.sin(a) * midOf(p) };
  }
  const h = (end === 0 ? -1 : 1) * (p.len / 2);
  return { x: p.x + Math.cos(p.rot) * h, y: p.y + Math.sin(p.rot) * h };
}

/** Whether the straight way from ax, ay to bx, by passes through the inside of a box (its sides are not its inside). */
function through(b: LaidBox, ax: number, ay: number, bx: number, by: number): boolean {
  let t0 = 0;
  let t1 = 1;
  const axes: readonly [number, number, number, number][] = [[ax, bx - ax, b.x0, b.x1], [ay, by - ay, b.y0, b.y1]];
  for (const [from, d, lo, hi] of axes) {
    if (d === 0) {
      if (from <= lo || from >= hi) return false;
      continue;
    }
    const u = (lo - from) / d;
    const v = (hi - from) / d;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
  }
  return t1 > t0;
}

/** A box with a breadth and a height, its numbers numbers. */
const real = (b: LaidBox): boolean => Number.isFinite(b.x0) && Number.isFinite(b.y0) && Number.isFinite(b.x1) && Number.isFinite(b.y1) && b.x1 > b.x0 && b.y1 > b.y0;

/**
 * The stretches of a piece that boxes COVER: the ways along its middle where the line's breadth across it,
 * `pad` more on either side, meets the inside of a box. In order, apart, within the piece.
 * Worked box by box: of each box that reaches the piece at all, the ways where its covering can change (a
 * side of the breadth crosses a side of the box; the breadth passes a corner of it), one asking of that box
 * between each two of them, and the stretches of all the boxes made one. So the work grows with the crowd
 * and not with its square (tests/world/marks/edge-fade-worst.test.ts, the largest cap over the band).
 */
export function covered(p: EdgePiece, boxes: readonly LaidBox[], pad: number): Span[] {
  const len = lengthOf(p);
  const g = pad > 0 && Number.isFinite(pad) ? pad : 0;
  const near = boxes.filter(real);
  if (!(len > 0) || near.length === 0) return [];
  let across: (s: number) => [number, number, number, number];
  // Of one box: the ways along the piece where its covering can change.
  let marksOf: (b: LaidBox) => number[];
  // Whether a box reaches the piece's breadth at all: one that does not changes nothing.
  let reaches: (b: LaidBox) => boolean;
  if (p.kind === 'arc') {
    const mid = midOf(p);
    const lo = Math.max(0, p.inner - g);
    const hi = p.outer + g;
    reaches = (b) => {
      // The ring's middle to the nearest place of the box and to its farthest corner.
      const nx = Math.max(b.x0 - p.x, 0, p.x - b.x1);
      const ny = Math.max(b.y0 - p.y, 0, p.y - b.y1);
      const fx = Math.max(Math.abs(b.x0 - p.x), Math.abs(b.x1 - p.x));
      const fy = Math.max(Math.abs(b.y0 - p.y), Math.abs(b.y1 - p.y));
      return Math.hypot(nx, ny) < hi && Math.hypot(fx, fy) > lo;
    };
    marksOf = (b) => {
      const marks: number[] = [0, len];
      // A way round as a way along this part: every turn of it that falls between the part's two ends.
      const mark = (a: number): void => {
        for (let t = a + TURN * Math.ceil((p.from - a) / TURN); t <= p.to; t += TURN) marks.push((t - p.from) * mid);
      };
      for (const r of [lo, hi]) {
        if (!(r > 0)) continue;
        for (const x of [b.x0, b.x1]) {
          const c = (x - p.x) / r;
          if (c >= -1 && c <= 1) { mark(Math.acos(c)); mark(-Math.acos(c)); }
        }
        for (const y of [b.y0, b.y1]) {
          const s = (y - p.y) / r;
          if (s >= -1 && s <= 1) { mark(Math.asin(s)); mark(Math.PI - Math.asin(s)); }
        }
      }
      for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) mark(Math.atan2(y - p.y, x - p.x));
      return marks;
    };
    across = (s) => {
      const a = p.from + s / mid;
      const c = Math.cos(a);
      const n = Math.sin(a);
      return [p.x + c * lo, p.y + n * lo, p.x + c * hi, p.y + n * hi];
    };
  } else {
    const ux = Math.cos(p.rot);
    const uy = Math.sin(p.rot);
    const ax = p.x - ux * (p.len / 2);
    const ay = p.y - uy * (p.len / 2);
    const h = p.wide / 2 + g;
    // Half the breadth and the height of the upright box about the bar and its breadth.
    const ex = Math.abs(ux) * (p.len / 2) + Math.abs(uy) * h;
    const ey = Math.abs(uy) * (p.len / 2) + Math.abs(ux) * h;
    reaches = (b) => b.x0 < p.x + ex && b.x1 > p.x - ex && b.y0 < p.y + ey && b.y1 > p.y - ey;
    marksOf = (b) => {
      const marks: number[] = [0, len];
      for (const t of [-h, h]) {
        // The place at the way s and t across: ax + ux * s - uy * t, ay + uy * s + ux * t.
        if (ux !== 0) for (const x of [b.x0, b.x1]) marks.push((x - ax + uy * t) / ux);
        if (uy !== 0) for (const y of [b.y0, b.y1]) marks.push((y - ay - ux * t) / uy);
      }
      for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) marks.push((x - ax) * ux + (y - ay) * uy);
      return marks;
    };
    across = (s) => [ax + ux * s + uy * h, ay + uy * s - ux * h, ax + ux * s - uy * h, ay + uy * s + ux * h];
  }
  const spans: Span[] = [];
  for (const box of near) {
    if (!reaches(box)) continue;
    const ways = marksOf(box).filter((s) => s >= 0 && s <= len).sort((a, b) => a - b);
    for (let i = 0; i + 1 < ways.length; i++) {
      const a = ways[i]!;
      const b = ways[i + 1]!;
      if (!(b - a > len * SAME)) continue;
      const [x0, y0, x1, y1] = across((a + b) / 2);
      if (through(box, x0, y0, x1, y1)) spans.push([a, b]);
    }
  }
  return merged(spans, len * SAME);
}

/**
 * Two ends of two pieces that lie apart and are one place of the line all the same: a shape that is no piece
 * of a line joins them (the kite where the two sides of a closing wedge meet: shapes.ts, stroke). The ends
 * by number (the piece's number twice; its first end even, its last odd). `taken`: a box takes the join
 * itself, so the line is covered at that place though no box covers either piece there. `gap`: how far the
 * join's own shapes lie from the nearest box (L); none said: no box stands near it.
 */
export interface Joint { readonly a: number; readonly b: number; readonly taken: boolean; readonly gap?: number }

/** One piece in a line: which, and whether the line runs it from its last end to its first. */
interface Link { readonly piece: number; readonly back: boolean; readonly at: number; readonly len: number }
/** A line: its pieces end to end, how long it is, whether its last piece ends on its first, and the ways of its taken joints. */
interface Line { readonly links: Link[]; readonly len: number; readonly closed: boolean; readonly taken: number[] }

/**
 * The pieces as lines: two ends of two pieces that lie on one another (nearer than a quarter of the
 * narrower one's breadth) are a joint, and a line runs through its joints from an end that joins nothing,
 * or round. A whole ring is a line by itself. `joints`: the joints said by name, made before any other.
 */
function linesOf(pieces: readonly EdgePiece[], joints: readonly Joint[]): Line[] {
  const n = pieces.length;
  // The end joined to each end: the piece's number twice, the first end even, the last odd; -1 none.
  const joined: number[] = Array.from({ length: n * 2 }, () => -1);
  const ends = pieces.map((p) => (closedOf(p) ? null : ([endOf(p, 0), endOf(p, 1)] as const)));
  // The ends of a taken joint.
  const takenAt: boolean[] = Array.from({ length: n * 2 }, () => false);
  for (const j of joints) {
    if (!Number.isInteger(j.a) || !Number.isInteger(j.b) || j.a < 0 || j.b < 0 || j.a >= n * 2 || j.b >= n * 2) continue;
    if ((j.a >> 1) === (j.b >> 1) || !ends[j.a >> 1] || !ends[j.b >> 1] || joined[j.a]! >= 0 || joined[j.b]! >= 0) continue;
    joined[j.a] = j.b;
    joined[j.b] = j.a;
    takenAt[j.a] = takenAt[j.b] = j.taken;
  }
  for (let a = 0; a < n * 2; a++) {
    const pa = ends[a >> 1];
    if (!pa || joined[a] >= 0) continue;
    let best = -1;
    let least = Infinity;
    for (let b = 0; b < n * 2; b++) {
      const pb = ends[b >> 1];
      if (!pb || (b >> 1) === (a >> 1) || joined[b] >= 0) continue;
      const d = Math.hypot(pa[a & 1]!.x - pb[b & 1]!.x, pa[a & 1]!.y - pb[b & 1]!.y);
      if (d < Math.min(breadthOf(pieces[a >> 1]!), breadthOf(pieces[b >> 1]!)) / 4 && d < least) { best = b; least = d; }
    }
    if (best >= 0) { joined[a] = best; joined[best] = a; }
  }
  const lines: Line[] = [];
  const done = pieces.map(() => false);
  for (let i = 0; i < n; i++) {
    if (done[i]) continue;
    if (!ends[i]) {
      done[i] = true;
      const len = lengthOf(pieces[i]!);
      lines.push({ links: [{ piece: i, back: false, at: 0, len }], len, closed: true, taken: [] });
      continue;
    }
    // Back from this piece's first end to an end that joins nothing, or round to this piece again.
    let enter = i * 2;
    for (let steps = 0; steps < n; steps++) {
      const before = joined[enter]!;
      if (before < 0 || (before >> 1) === i) break;
      enter = before ^ 1;
    }
    const links: Link[] = [];
    const taken: number[] = [];
    let at = 0;
    let closed = false;
    for (let e = enter; ; ) {
      const piece = e >> 1;
      if (done[piece]) { closed = links.length > 0 && links[0]!.piece === piece; break; }
      done[piece] = true;
      const len = lengthOf(pieces[piece]!);
      links.push({ piece, back: (e & 1) === 1, at, len });
      at += len;
      const next = joined[e ^ 1]!;
      if (next < 0) break;
      if (takenAt[next]) taken.push(at);
      e = next;
    }
    lines.push({ links, len: at, closed, taken });
  }
  return lines;
}

/** Spans in order, those that touch or lie over one another made one. */
function merged(spans: Span[], same: number): Span[] {
  const out: Span[] = [];
  for (const [a, b] of [...spans].sort((p, q) => p[0] - q[0])) {
    const last = out[out.length - 1];
    if (last && a - last[1] <= same) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

/** A way along a piece `len` long, held within it; one nearer an end than `same` is that end itself. */
const own = (s: number, len: number, same: number): number => (s <= same ? 0 : s >= len - same ? len : s);

/** A ramp's strength at a way within it: between its two ends' strengths, never beyond them. */
function strengthAt(r: Ramp, s: number): number {
  const lo = Math.min(r.at, r.end);
  const hi = Math.max(r.at, r.end);
  return Math.min(hi, Math.max(lo, r.at + ((r.end - r.at) * (s - r.from)) / (r.to - r.from)));
}

/**
 * Of every piece of a line's stroke: what `boxes` take from its whole laying and the ramps of the fades,
 * for a fade `length` long (law of the file's head). `pad`: how much broader than the piece the line is
 * taken to be on either side when a box is asked (what is laid in a fade's place may lie that far off the
 * piece). Pieces that join end to end are one line: a fade runs on round a joint. No box near a line:
 * nothing taken of its pieces, no ramp. No length: the covered stretches alone, square. `joints`: ends that
 * lie apart and are joined all the same (Joint); a taken one is a covered place of the line with no length,
 * and the fades run from it both ways.
 */
export function edgeEnds(pieces: readonly EdgePiece[], boxes: readonly LaidBox[], length: number, pad: number, joints: readonly Joint[] = []): PieceEnds[] {
  const out: PieceEnds[] = pieces.map(() => ({ cut: [], ramps: [] }));
  const local = pieces.map((p) => covered(p, boxes, pad));
  if (local.every((c) => c.length === 0) && !joints.some((j) => j.taken)) return out;
  const fade = length > 0 && Number.isFinite(length) ? length : 0;
  for (const line of linesOf(pieces, joints)) {
    const same = line.len * SAME;
    // The covered stretches in the line's own ways, and its taken joints, each a stretch with no length.
    const taken = merged([...line.links.flatMap((k) => local[k.piece]!.map(([a, b]): Span => (k.back ? [k.at + k.len - b, k.at + k.len - a] : [k.at + a, k.at + b]))), ...line.taken.map((t): Span => [t, t])], same);
    if (taken.length === 0) continue;
    // The ramps in the line's own ways: in each stretch between two covered ones (round the line's seam on
    // a closed line), up from the one and down to the other, each no longer than the fade and no further
    // than the middle; at an end of the line that joins nothing no ramp begins.
    const ramps: Ramp[] = [];
    const gap = (a: number, b: number, boxBefore: boolean, boxAfter: boolean): void => {
      const g = b - a;
      if (!(g > same) || !(fade > 0)) return;
      if (boxBefore) {
        const l = Math.min(fade, boxAfter ? g / 2 : g);
        ramps.push({ from: a, to: a + l, at: 0, end: l / fade });
      }
      if (boxAfter) {
        const l = Math.min(fade, boxBefore ? g / 2 : g);
        ramps.push({ from: b - l, to: b, at: l / fade, end: 0 });
      }
    };
    for (let i = 0; i + 1 < taken.length; i++) gap(taken[i]![1], taken[i + 1]![0], true, true);
    const first = taken[0]!;
    const last = taken[taken.length - 1]!;
    if (line.closed) gap(last[1], first[0] + line.len, true, true);
    else {
      gap(0, first[0], false, true);
      gap(last[1], line.len, true, false);
    }
    // Each ramp to the pieces it runs on, in each piece's own ways; a run past a closed line's seam goes round.
    const runs: Ramp[] = [];
    for (const r of ramps) {
      if (r.to <= line.len + same) runs.push(r);
      else if (r.from >= line.len - same) runs.push({ ...r, from: r.from - line.len, to: r.to - line.len });
      else {
        const mid = strengthAt(r, line.len);
        runs.push({ from: r.from, to: line.len, at: r.at, end: mid }, { from: 0, to: r.to - line.len, at: mid, end: r.end });
      }
    }
    for (const r of runs) {
      for (const k of line.links) {
        const a = Math.max(r.from, k.at);
        const b = Math.min(r.to, k.at + k.len);
        if (!(b - a > same)) continue;
        const sa = strengthAt(r, a);
        const sb = strengthAt(r, b);
        // In the piece's own ways; a way a hair from an end of the piece is that end itself.
        const la = own(k.back ? k.at + k.len - b : a - k.at, k.len, same);
        const lb = own(k.back ? k.at + k.len - a : b - k.at, k.len, same);
        out[k.piece]!.ramps.push(k.back ? { from: la, to: lb, at: sb, end: sa } : { from: la, to: lb, at: sa, end: sb });
      }
    }
    for (const k of line.links) {
      const mine = out[k.piece]!;
      mine.ramps.sort((p, q) => p.from - q.from);
      const all = merged([...local[k.piece]!.map(([a, b]): Span => [a, b]), ...mine.ramps.map((r): Span => [r.from, r.to])], same);
      for (const s of all) mine.cut.push([own(s[0], k.len, same), own(s[1], k.len, same)]);
    }
  }
  return out;
}
