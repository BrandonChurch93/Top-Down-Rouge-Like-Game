// WHERE A MARK'S EDGE LINES END AT A BOX, ALONG THE LINE (the lead's ruling of Dec 7, 2026, 5:20 AM MT: "THE
// CURE IS THE FADING BOX ... one part an end in place of the three steps"; tests/world/marks/edge-ends.test.ts).
//
// The steps of box-fade.ts measure a place's strength straight out from a box's sides and lay every step as
// a cut of its own of the lines: three cuts of every line a body stands on. The scene's shape `fade` is a
// box that fades along its length, so it lies ALONG a line. Here, with no paint and no shape of the scene,
// the geometry of that: the pieces of a line as the stroke lays them (a part of a ring, a straight bar),
// the stretch of a piece that a box covers, and the strength of every place of the line.
//
// THE STRENGTH OF A PLACE, BY THE NEAREST BOX (the lead's ruling of Dec 7, 2026, 11:01 AM MT: "The strength
// of a place by the nearest BOX (the gap from the box to the line, then the way along the line, over the
// fades length), the going and the coming alike, on every mark"): the WAY of a place is how far the line's
// breadth across it lies from the nearest box, nothing where a box covers it; at a joint of two pieces, and
// at a join said by name, the least of the ways of the ends on it (and of the join's own gap) is the way of
// that one place, and it runs on along the line both ways, a way longer by as much as a place lies off it.
// The strength is the way over the fade's length, whole from that length on. So a box that goes off a line
// a step moves the strength of no place by more than that step over the length: no place comes back whole
// at once (the pop of before, when the way was counted along the line from the nearest COVERED place alone).
//
// What it gives of each piece: what is TAKEN from its whole laying (the covered stretches and the fades,
// in the piece's own ways from its first end), and the RAMPS: the runs of the fades, each with a strength
// at its two ends and even between. The way of a place beside a box's corner is no straight run: the ramps
// are the fewest straight runs that lie no farther from the law than `NEAR_LAW` at the places asked. A ramp
// that ends in nothing is one `fade`; one that ends in a strength is the painter's to lay.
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
// How many times a stretch is halved to find a place in it (where the way comes to the fade's length, where
// another box becomes the nearest): a stretch between two asked places is no longer than the fade, and the
// place is found to less than a billionth of that length.
const HALVINGS = 32;
// How many times over the places where another box becomes the nearest are sought between two asked places.
const KINK_ROUNDS = 3;
// How many places a fade's length is asked at between the places where the way may bend.
const FINE = 8;
// How far a ramp may lie from the law at an asked place, as a share of the whole strength.
const NEAR_LAW = 1 / 32;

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
  // Across the picture, then down it: the share of the way within the box's two sides of each (no list is
  // made: this is asked at every place of every line).
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  if (dx === 0) {
    if (ax <= b.x0 || ax >= b.x1) return false;
  } else {
    const u = (b.x0 - ax) / dx;
    const v = (b.x1 - ax) / dx;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
  }
  const dy = by - ay;
  if (dy === 0) {
    if (ay <= b.y0 || ay >= b.y1) return false;
  } else {
    const u = (b.y0 - ay) / dy;
    const v = (b.y1 - ay) / dy;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
  }
  return t1 > t0;
}

/** A box with a breadth and a height, its numbers numbers. */
const real = (b: LaidBox): boolean => Number.isFinite(b.x0) && Number.isFinite(b.y0) && Number.isFinite(b.x1) && Number.isFinite(b.y1) && b.x1 > b.x0 && b.y1 > b.y0;

/** A piece as the boxes are asked of it, the line `g` broader a side. */
interface Frame {
  /** The line's breadth across the piece at the way `s`: its two ends. */
  readonly across: (s: number) => [number, number, number, number];
  /** Of one box: the ways along the piece where its covering, or the place of it nearest the breadth, can change. */
  readonly marksOf: (b: LaidBox) => number[];
  /** Whether a box reaches the piece's breadth at all: one that does not covers nothing. */
  readonly reaches: (b: LaidBox) => boolean;
}

function frameOf(p: EdgePiece, g: number): Frame {
  const len = lengthOf(p);
  if (p.kind === 'arc') {
    const mid = midOf(p);
    const lo = Math.max(0, p.inner - g);
    const hi = p.outer + g;
    return {
      reaches: (b) => {
        // The ring's middle to the nearest place of the box and to its farthest corner.
        const nx = Math.max(b.x0 - p.x, 0, p.x - b.x1);
        const ny = Math.max(b.y0 - p.y, 0, p.y - b.y1);
        const fx = Math.max(Math.abs(b.x0 - p.x), Math.abs(b.x1 - p.x));
        const fy = Math.max(Math.abs(b.y0 - p.y), Math.abs(b.y1 - p.y));
        return Math.hypot(nx, ny) < hi && Math.hypot(fx, fy) > lo;
      },
      marksOf: (b) => {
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
      },
      across: (s) => {
        const a = p.from + s / mid;
        const c = Math.cos(a);
        const n = Math.sin(a);
        return [p.x + c * lo, p.y + n * lo, p.x + c * hi, p.y + n * hi];
      },
    };
  }
  const ux = Math.cos(p.rot);
  const uy = Math.sin(p.rot);
  const ax = p.x - ux * (p.len / 2);
  const ay = p.y - uy * (p.len / 2);
  const h = p.wide / 2 + g;
  // Half the breadth and the height of the upright box about the bar and its breadth.
  const ex = Math.abs(ux) * (p.len / 2) + Math.abs(uy) * h;
  const ey = Math.abs(uy) * (p.len / 2) + Math.abs(ux) * h;
  return {
    reaches: (b) => b.x0 < p.x + ex && b.x1 > p.x - ex && b.y0 < p.y + ey && b.y1 > p.y - ey,
    marksOf: (b) => {
      const marks: number[] = [0, len];
      for (const t of [-h, h]) {
        // The place at the way s and t across: ax + ux * s - uy * t, ay + uy * s + ux * t.
        if (ux !== 0) for (const x of [b.x0, b.x1]) marks.push((x - ax + uy * t) / ux);
        if (uy !== 0) for (const y of [b.y0, b.y1]) marks.push((y - ay - ux * t) / uy);
      }
      for (const x of [b.x0, b.x1]) for (const y of [b.y0, b.y1]) marks.push((x - ax) * ux + (y - ay) * uy);
      return marks;
    },
    across: (s) => [ax + ux * s + uy * h, ay + uy * s - ux * h, ax + ux * s - uy * h, ay + uy * s + ux * h],
  };
}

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
  const { across, marksOf, reaches } = frameOf(p, g);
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
/** A joint of a line: its way along the line, the two ends on it, and the gap said of it by name (nothing: taken; none said: no number). */
interface Join { readonly at: number; readonly a: number; readonly b: number; readonly said: number }
/** A line: its pieces end to end, how long it is, whether its last piece ends on its first, and its joints. */
interface Line { readonly links: Link[]; readonly len: number; readonly closed: boolean; readonly joins: Join[] }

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
  // What a joint said by name says of its gap, at its two ends: nothing where a box takes it.
  const saidAt: number[] = Array.from({ length: n * 2 }, () => Infinity);
  for (const j of joints) {
    if (!Number.isInteger(j.a) || !Number.isInteger(j.b) || j.a < 0 || j.b < 0 || j.a >= n * 2 || j.b >= n * 2) continue;
    if ((j.a >> 1) === (j.b >> 1) || !ends[j.a >> 1] || !ends[j.b >> 1] || joined[j.a]! >= 0 || joined[j.b]! >= 0) continue;
    joined[j.a] = j.b;
    joined[j.b] = j.a;
    saidAt[j.a] = saidAt[j.b] = j.taken ? 0 : typeof j.gap === 'number' && j.gap >= 0 ? j.gap : Infinity;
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
      lines.push({ links: [{ piece: i, back: false, at: 0, len }], len, closed: true, joins: [] });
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
    const joins: Join[] = [];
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
      joins.push({ at, a: e ^ 1, b: next, said: saidAt[next]! });
      e = next;
    }
    lines.push({ links, len: at, closed, joins });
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

/** How far the straight way from ax, ay to bx, by lies from a box: nothing where it passes through it or touches it. */
function apart(b: LaidBox, ax: number, ay: number, bx: number, by: number): number {
  if (through(b, ax, ay, bx, by)) return 0;
  // The squares are compared and one root is drawn at the end (the work of this file's hottest place).
  const ex = ax < b.x0 ? b.x0 - ax : ax > b.x1 ? ax - b.x1 : 0;
  const ey = ay < b.y0 ? b.y0 - ay : ay > b.y1 ? ay - b.y1 : 0;
  const fx = bx < b.x0 ? b.x0 - bx : bx > b.x1 ? bx - b.x1 : 0;
  const fy = by < b.y0 ? b.y0 - by : by > b.y1 ? by - b.y1 : 0;
  let least = Math.min(ex * ex + ey * ey, fx * fx + fy * fy);
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  for (let c = 0; c < 4; c++) {
    const cx = (c & 1) === 1 ? b.x1 : b.x0;
    const cy = (c & 2) === 2 ? b.y1 : b.y0;
    const u = l2 > 0 ? Math.min(1, Math.max(0, ((cx - ax) * dx + (cy - ay) * dy) / l2)) : 0;
    const px = cx - ax - dx * u;
    const py = cy - ay - dy * u;
    least = Math.min(least, px * px + py * py);
  }
  return Math.sqrt(least);
}

/**
 * The stretches of a piece within which a box may stand nearer its breadth (the pad with it) than `reach`:
 * beyond them it does not. None: the box stands near no place of the piece.
 */
function stretchesOf(p: EdgePiece, b: LaidBox, g: number, reach: number): Span[] {
  const len = lengthOf(p);
  if (p.kind === 'bar') {
    const ux = Math.cos(p.rot);
    const uy = Math.sin(p.rot);
    const ax = p.x - ux * (p.len / 2);
    const ay = p.y - uy * (p.len / 2);
    let s0 = Infinity;
    let s1 = -Infinity;
    let t0 = Infinity;
    let t1 = -Infinity;
    for (let c = 0; c < 4; c++) {
      const dx = ((c & 1) === 1 ? b.x1 : b.x0) - ax;
      const dy = ((c & 2) === 2 ? b.y1 : b.y0) - ay;
      const s = dx * ux + dy * uy;
      const t = dy * ux - dx * uy;
      s0 = Math.min(s0, s);
      s1 = Math.max(s1, s);
      t0 = Math.min(t0, t);
      t1 = Math.max(t1, t);
    }
    const h = p.wide / 2 + g + reach;
    if (t0 >= h || t1 <= -h) return [];
    const lo = Math.max(0, s0 - reach);
    const hi = Math.min(len, s1 + reach);
    return hi >= lo ? [[lo, hi]] : [];
  }
  const mid = midOf(p);
  // The ring's middle to the nearest place of the box and to its farthest corner.
  const near = Math.hypot(Math.max(b.x0 - p.x, 0, p.x - b.x1), Math.max(b.y0 - p.y, 0, p.y - b.y1));
  const far = Math.hypot(Math.max(Math.abs(b.x0 - p.x), Math.abs(b.x1 - p.x)), Math.max(Math.abs(b.y0 - p.y), Math.abs(b.y1 - p.y)));
  if (!(near < p.outer + g + reach) || !(far > Math.max(0, p.inner - g) - reach)) return [];
  if (!(near > reach)) return [[0, len]];
  // The ways round within which the box lies, seen from the ring's middle, and as much more a side as a
  // place `reach` off it may lie.
  const to = Math.atan2((b.y0 + b.y1) / 2 - p.y, (b.x0 + b.x1) / 2 - p.x);
  let lo = 0;
  let hi = 0;
  for (let c = 0; c < 4; c++) {
    let off = Math.atan2(((c & 2) === 2 ? b.y1 : b.y0) - p.y, ((c & 1) === 1 ? b.x1 : b.x0) - p.x) - to;
    off -= TURN * Math.round(off / TURN);
    lo = Math.min(lo, off);
    hi = Math.max(hi, off);
  }
  const more = Math.asin(Math.min(1, reach / near));
  const from = to + lo - more;
  const round = hi - lo + 2 * more;
  if (!(round < TURN)) return [[0, len]];
  const out: Span[] = [];
  for (let t = from + TURN * Math.ceil((p.from - from - round) / TURN); t <= p.to; t += TURN) {
    const a = Math.max(p.from, t);
    const z = Math.min(p.to, t + round);
    if (z >= a) out.push([(a - p.from) * mid, (z - p.from) * mid]);
  }
  return out;
}

/** A box that stands near a piece, with the stretches of the piece it may be near on. */
interface NearBox { readonly box: LaidBox; readonly spans: Span[] }
/**
 * A piece as the ways are asked of it: its length, its frame, what is covered of it, the boxes near it; and
 * the piece in `rooms` of the length `room` each, the first at its first end: of each room the near boxes
 * (their numbers, in order) with a stretch that reaches into it. A place is asked of the boxes of its room
 * alone, so the work grows with the crowd and not with its square.
 */
interface Asked { readonly len: number; readonly frame: Frame; readonly taken: Span[]; readonly near: NearBox[]; readonly room: number; readonly rooms: number[][] }

/** The rooms of a piece `len` long, each `room` long, with the near boxes that reach into each. */
function roomsOf(len: number, room: number, near: readonly NearBox[]): number[][] {
  const count = Math.max(1, Math.ceil(len / room));
  const rooms: number[][] = Array.from({ length: count }, () => []);
  near.forEach((n, i) => {
    for (const [a, b] of n.spans) {
      const last = Math.min(count - 1, Math.floor(b / room));
      for (let k = Math.max(0, Math.floor(a / room)); k <= last; k++) {
        const in_ = rooms[k]!;
        if (in_[in_.length - 1] !== i) in_.push(i);
      }
    }
  });
  return rooms;
}
/** A joint's reach along a piece: the way `level` at the piece's way `at`, longer by as much as a place lies off it. */
interface Feed { readonly at: number; readonly level: number }
/** A place asked: its way along the piece, its way (the file's head), and what gave it. */
interface At { readonly s: number; way: number; readonly by: number }

/** Whether a way lies in one of a few spans (a box's stretches: one, two round a ring's end). */
function within(spans: readonly Span[], s: number): boolean {
  for (let i = 0; i < spans.length; i++) if (s >= spans[i]![0] && s <= spans[i]![1]) return true;
  return false;
}
/** Whether a way lies in one of the spans of a list in order and apart (the covered stretches): by halving. */
function taken(spans: readonly Span[], s: number): boolean {
  let lo = 0;
  let hi = spans.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (spans[m]![1] < s) lo = m + 1;
    else hi = m;
  }
  return lo < spans.length && spans[lo]![0] <= s;
}

/**
 * THE WAY of a place of a piece (the file's head): how far the line's breadth across it lies from the
 * nearest box, or what a joint's way and the way along from it give where that is less; and which gave it
 * (a box's number among the near ones; a joint's reach as a number under -1; -1: covered, or nothing near).
 */
function wayAt(q: Asked, feeds: readonly Feed[], s: number): { way: number; by: number } {
  if (taken(q.taken, s)) return { way: 0, by: -1 };
  let way = Infinity;
  let by = -1;
  let section: [number, number, number, number] | null = null;
  for (const i of q.rooms[Math.min(q.rooms.length - 1, Math.max(0, Math.floor(s / q.room)))]!) {
    const n = q.near[i]!;
    if (!within(n.spans, s)) continue;
    section ??= q.frame.across(s);
    const d = apart(n.box, section[0], section[1], section[2], section[3]);
    if (d < way) { way = d; by = i; }
  }
  for (let j = 0; j < feeds.length; j++) {
    const d = feeds[j]!.level + Math.abs(s - feeds[j]!.at);
    if (d < way) { way = d; by = -2 - j; }
  }
  return { way, by };
}

/**
 * The ramps of one piece (the file's head). The way is asked at the places where it may bend (`marks`: an
 * end of a covered stretch, the places where a box's nearest side or corner changes, an end of a joint's
 * reach) and at even steps between; between two asked places the place where another box becomes the
 * nearest and the place where the way comes to the fade's length are found by halving. Of the strengths so
 * found, the fewest straight runs from asked place to asked place that lie no farther than `NEAR_LAW` from
 * every asked strength they pass; a run rises, falls or does neither from end to end (so the most between
 * two boxes and a stretch along a box's side are ends of runs).
 */
function rampsOf(q: Asked, marks: readonly number[], feeds: readonly Feed[], fade: number): Ramp[] {
  const same = q.len * SAME;
  // A way so near the fade's length is the length: the place is whole.
  const whole = fade * (1 - SAME);
  const at = (s: number): At => ({ s, ...wayAt(q, feeds, s) });
  let pts: At[] = [];
  // In order (as numbers: a typed list sorts so), each place once.
  const order = Float64Array.from(marks).sort();
  pts.push(at(0));
  for (const s of order) if (s > same && s < q.len - same && s - pts[pts.length - 1]!.s > same) pts.push(at(s));
  if (q.len - pts[pts.length - 1]!.s > same) pts.push(at(q.len));
  /**
   * Halve the stretch from `a` to `b` to the place where `first` stops holding (it holds at `a`). `past`: the
   * nearest place found where it holds no more, in place of the middle of the last halving (`b` itself where
   * it holds all along).
   */
  const found = (a: number, b: number, first: (s: number) => boolean, past = false): number => {
    let lo = a;
    let hi = b;
    for (let k = 0; k < HALVINGS; k++) {
      const m = (lo + hi) / 2;
      if (!(m > lo) || !(m < hi)) break;
      if (first(m)) lo = m;
      else hi = m;
    }
    return past ? hi : (lo + hi) / 2;
  };
  // What gives the way on a stretch beside a covered place: a covered place names no box, so the place a
  // hair off it, on the stretch's side, is asked in its stead (nothing where the stretch is covered too).
  const beside = (p: At, toward: number): number => (p.by === -1 && p.way === 0 ? wayAt(q, feeds, p.s + toward * same * 0.5).by : p.by);
  // Where another box (or a joint's reach) becomes the nearest between two asked places: asked too. More
  // than once over: a third may stand between. The place asked is the first found past the change, so that
  // what gives its way is the newcomer and the next round seeks on from it.
  for (let round = 0; round < KINK_ROUNDS; round++) {
    const more: At[] = [];
    let any = false;
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      more.push(a);
      const from = beside(a, 1);
      const to = beside(b, -1);
      if (from === to || from === -1 || to === -1 || (a.way >= whole && b.way >= whole)) continue;
      const s = found(a.s, b.s, (m) => wayAt(q, feeds, m).by === from, true);
      if (s - a.s > same && b.s - s > same) { more.push(at(s)); any = true; }
    }
    more.push(pts[pts.length - 1]!);
    pts = more;
    if (!any) break;
  }
  // Where the way comes to the fade's length between two asked places: asked too, and whole.
  {
    const more: At[] = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      more.push(a);
      if ((a.way < whole) === (b.way < whole)) continue;
      // On a straight rise the place is where the two ways say; else found by halving.
      const guess = a.s + ((b.s - a.s) * (fade - a.way)) / (b.way - a.way);
      const s = guess > a.s && guess < b.s && Math.abs(wayAt(q, feeds, guess).way - fade) <= fade * SAME ? guess : found(a.s, b.s, (m) => (wayAt(q, feeds, m).way < whole) === (a.way < whole));
      if (s - a.s > same && b.s - s > same) more.push({ s, way: fade, by: a.way < whole ? a.by : b.by });
      else if (s - a.s > same) b.way = fade;
      else a.way = fade;
    }
    more.push(pts[pts.length - 1]!);
    pts = more;
  }
  const f = pts.map((p) => (p.way >= whole ? 1 : p.way / fade));
  // A stretch between two asked places is a fade's where it is not covered and not whole.
  const fades = pts.map((p, i) => i + 1 < pts.length && !(f[i]! >= 1 && f[i + 1]! >= 1) && !taken(q.taken, (p.s + pts[i + 1]!.s) / 2));
  // Whether a stretch rises, falls or does neither: a run does one of the three.
  const turn = (i: number): number => (Math.abs(f[i + 1]! - f[i]!) <= SAME ? 0 : Math.sign(f[i + 1]! - f[i]!));
  const ramps: Ramp[] = [];
  for (let i = 0; i + 1 < pts.length; ) {
    if (!fades[i]) { i++; continue; }
    // The longest straight run from here that lies near every asked strength it passes.
    let j = i + 1;
    while (fades[j] && turn(j) === turn(i)) {
      let near = true;
      for (let k = i + 1; k <= j && near; k++) near = Math.abs(f[i]! + ((f[j + 1]! - f[i]!) * (pts[k]!.s - pts[i]!.s)) / (pts[j + 1]!.s - pts[i]!.s) - f[k]!) <= NEAR_LAW;
      if (!near) break;
      j++;
    }
    // A run that is whole at both its ends is no fade: the line is whole there (a dip nearer than the law asks).
    if (!(f[i]! >= 1 && f[j]! >= 1)) ramps.push({ from: own(pts[i]!.s, q.len, same), to: own(pts[j]!.s, q.len, same), at: f[i]!, end: f[j]! });
    i = j;
  }
  return ramps;
}

/**
 * Of every piece of a line's stroke: what `boxes` take from its whole laying and the ramps of the fades,
 * for a fade `length` long (law of the file's head). `pad`: how much broader than the piece the line is
 * taken to be on either side when a box is asked (what is laid in a fade's place may lie that far off the
 * piece). No box nearer a line than the length: nothing taken of its pieces, no ramp. No length: the covered
 * stretches alone, square. `joints`: ends that lie apart and are joined all the same (Joint): a taken one is
 * a covered place of the line with no length, one that says a gap a place that far from a box, and the
 * fades run from it both ways along the line, on round the joints of its pieces.
 */
export function edgeEnds(pieces: readonly EdgePiece[], boxes: readonly LaidBox[], length: number, pad: number, joints: readonly Joint[] = []): PieceEnds[] {
  const out: PieceEnds[] = pieces.map(() => ({ cut: [], ramps: [] }));
  const fade = length > 0 && Number.isFinite(length) ? length : 0;
  const g = pad > 0 && Number.isFinite(pad) ? pad : 0;
  const stand = boxes.filter(real);
  const local = pieces.map((p) => covered(p, stand, pad));
  if (!(fade > 0)) {
    pieces.forEach((p, i) => {
      const len = lengthOf(p);
      for (const [a, b] of local[i]!) out[i]!.cut.push([own(a, len, len * SAME), own(b, len, len * SAME)]);
    });
    return out;
  }
  const asked: Asked[] = pieces.map((p, i) => {
    const near: NearBox[] = [];
    for (const box of stand) {
      const spans = stretchesOf(p, box, g, fade);
      if (spans.length > 0) near.push({ box, spans });
    }
    const len = lengthOf(p);
    return { len, frame: frameOf(p, g), taken: local[i]!, near, room: fade, rooms: roomsOf(len, fade, near) };
  });
  if (asked.every((q) => q.near.length === 0) && !joints.some((j) => j.taken || (typeof j.gap === 'number' && j.gap >= 0 && j.gap < fade))) return out;
  // The joints' reach along the pieces of their lines: the way of a joint is the least of its ends' ways
  // and of the gap said of it, and it runs on along the line both ways as far as the fade is long.
  const feeds: Feed[][] = pieces.map(() => []);
  for (const line of linesOf(pieces, joints)) {
    for (const j of line.joins) {
      let level = j.said;
      for (const e of [j.a, j.b]) {
        const q = asked[e >> 1]!;
        level = Math.min(level, wayAt(q, [], (e & 1) === 1 ? q.len : 0).way);
      }
      if (!(level < fade)) continue;
      const reach = fade - level;
      for (const k of line.links) {
        // The joint's way along the line, and round a closed line the other way about too.
        for (const t of line.closed ? [j.at - line.len, j.at, j.at + line.len] : [j.at]) {
          if (t + reach <= k.at || t - reach >= k.at + k.len) continue;
          feeds[k.piece]!.push({ at: k.back ? k.at + k.len - t : t - k.at, level });
        }
      }
    }
  }
  pieces.forEach((_, i) => {
    const q = asked[i]!;
    const mine = out[i]!;
    const same = q.len * SAME;
    if (q.near.length > 0 || feeds[i]!.length > 0) {
      const marks: number[] = q.taken.flat();
      const step = fade / FINE;
      const reached: Span[] = [];
      for (const n of q.near) {
        for (const s of q.frame.marksOf(n.box)) if (within(n.spans, s)) marks.push(s);
        for (const [a, b] of n.spans) {
          marks.push(a, b);
          reached.push([a, b]);
        }
      }
      // Even steps along the stretches the boxes reach, counted from the piece's first end: the same places
      // whatever the box, and each once however many boxes reach it.
      for (const [a, b] of merged(reached, 0)) for (let k = Math.ceil(a / step); k * step < b; k++) marks.push(k * step);
      for (const f of feeds[i]!) marks.push(f.at - (fade - f.level), f.at, f.at + (fade - f.level));
      for (const r of rampsOf(q, marks, feeds[i]!, fade)) if (r.to - r.from > same) mine.ramps.push(r);
    }
    for (const s of merged([...q.taken.map(([a, b]): Span => [a, b]), ...mine.ramps.map((r): Span => [r.from, r.to])], same)) mine.cut.push([own(s[0], q.len, same), own(s[1], q.len, same)]);
  });
  return out;
}
