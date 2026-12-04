// The hole of a holed mark (R81; the lead's ruling of Dec 4, 2026, 3:17 AM MT; src/contracts/world.ts,
// WorldItem.hole: the rules' box cut out of a mark that hurts). The plan lays one, the strip behind the
// Boggart's standing stone (game-plan/boss-cards/LA7-gloaming-glade.md l.49: "clipped by the planted stone so
// the strip behind it stays unfilled"; l.53).
//
// The seam has no mask: a mark is unit shapes (WorldSink.add), so the hole is cut out of the shapes
// themselves. `holedSink` is a sink that lays every piece less the hole's rectangle:
//   - a piece the rectangle does not meet is laid as it is, number for number;
//   - a straight piece (a box, a triangle) is cut by the rectangle's four sides into pieces with straight
//     sides, laid as boxes and as the unit triangle;
//   - a round piece (a disc, half a disc, a ring, a sector) is parted by angle about its own middle into
//     slices. The slices the rectangle does not meet are laid together as true sectors; a slice it meets is
//     laid with a straight outer side (and a straight inner one), then cut as a straight piece is.
// So the cut along the hole's sides is true, with no stair, and what is not true is the round rim of a met
// slice alone, which lies off its circle by no more than `tol`: the caller names a length that the mark's own
// lines over that rim hide. Pieces laid for one piece touch and never lie over one another.
import type { WorldItem, WorldShape, WorldSink } from '../../contracts/world';
import { laneFrame, type Card, type Lay } from './shapes';

/** The hole's rectangle: its middle, the way of its length, half its length and half its width. */
export interface Hole { readonly x: number; readonly y: number; readonly ux: number; readonly uy: number; readonly half: number; readonly wide: number }

/**
 * The hole of an item, or null where it has none that cuts: no word, a hole with no length or no width (the
 * contract: "it holds no body and cuts nothing"), or numbers that are no numbers (the mark is then painted
 * whole: more than hurts, never less, and a picture is never thrown away for it).
 */
export function holeOf(it: WorldItem): Hole | null {
  const b = it.hole;
  if (!b) return null;
  if (!(b.size > 0) || !(b.size2 > 0)) return null;
  const x = (b.x + b.x2) / 2;
  const y = (b.y + b.y2) / 2;
  const ux = Math.cos(b.angle);
  const uy = Math.sin(b.angle);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(ux) || !Number.isFinite(uy) || !Number.isFinite(b.size) || !Number.isFinite(b.size2)) return null;
  return { x, y, ux, uy, half: b.size2, wide: b.size };
}

// A flat list of corners, x then y, in order round a shape with no dent.
type Poly = number[];

// An area smaller than this share of the square of a piece's size is nothing: the rounding of a cut.
const NOTHING = 1e-12;

function area(p: Poly): number {
  let a = 0;
  for (let i = 0, n = p.length; i < n; i += 2) {
    const j = (i + 2) % n;
    a += p[i]! * p[j + 1]! - p[j]! * p[i + 1]!;
  }
  return Math.abs(a) / 2;
}

/** The part of a shape with no dent on one side of a line: where `nx * x + ny * y` is at most `c` (`keep` 1) or at least `c` (`keep` -1). */
function side(p: Poly, nx: number, ny: number, c: number, keep: 1 | -1): Poly {
  const out: Poly = [];
  const n = p.length;
  for (let i = 0; i < n; i += 2) {
    const ax = p[i]!;
    const ay = p[i + 1]!;
    const bx = p[(i + 2) % n]!;
    const by = p[(i + 3) % n]!;
    const da = (nx * ax + ny * ay - c) * keep;
    const db = (nx * bx + ny * by - c) * keep;
    if (da <= 0) out.push(ax, ay);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db);
      out.push(ax + (bx - ax) * t, ay + (by - ay) * t);
    }
  }
  return out;
}

/** The four sides of the hole as lines, the two long ones first: so what lies beside the hole stays in one piece. */
function sidesOf(h: Hole): readonly [number, number, number][] {
  const along = h.ux * h.x + h.uy * h.y;
  const across = -h.uy * h.x + h.ux * h.y;
  return [
    [-h.uy, h.ux, across + h.wide],
    [h.uy, -h.ux, -across + h.wide],
    [h.ux, h.uy, along + h.half],
    [-h.ux, -h.uy, -along + h.half],
  ];
}

/** Whether a shape with no dent meets the hole in more than a line. */
function meets(p: Poly, sides: readonly [number, number, number][], least: number): boolean {
  let cur = p;
  for (const [nx, ny, c] of sides) {
    cur = side(cur, nx, ny, c, 1);
    if (cur.length < 6) return false;
  }
  return area(cur) > least;
}

/** A shape with no dent less the hole: shapes with no dent that touch and do not lie over one another. */
function minus(p: Poly, sides: readonly [number, number, number][], least: number): Poly[] {
  const out: Poly[] = [];
  let cur = p;
  for (const [nx, ny, c] of sides) {
    const beyond = side(cur, nx, ny, c, -1);
    if (beyond.length >= 6 && area(beyond) > least) out.push(beyond);
    cur = side(cur, nx, ny, c, 1);
    if (cur.length < 6) break;
  }
  return out;
}

// Two lengths are one where they part by no more than this share of them.
const SAME = 1e-9;

// A corner of a triangle sharper than this is cut off as a piece of its own (`triangle`).
const SHARP = Math.PI / 6;
// A triangle is cut so no more often than this before it is parted by its height.
const SHARP_MOST = 6;

/**
 * A triangle as the unit triangle (the scene's `tri`: its point on its own middle line, so two equal sides).
 * One with two equal sides is one piece.
 * Where the pieces are laid over their neighbours (`lap` above 0), one with a sharp corner (its sharpest,
 * under `SHARP`): that corner is one piece, its point at the corner and
 * its two equal sides as long as the shorter side there; what is left beyond it is a triangle again. So a
 * thin triangle's long sides are the sides of a piece that runs their whole length from the sharp corner,
 * and no piece lies flat along them with a sharp corner at each end (`lapped` could lay such a one over
 * its neighbour by next to nothing).
 * Every other is parted by the height on its longest side into two with a right corner, and each of those
 * from the middle of its longest side into two with two equal sides (that middle lies as far from all
 * three corners).
 */
function triangle(lay: Lay, ax: number, ay: number, bx: number, by: number, cx: number, cy: number, least: number, lap: number, deep = 0): void {
  if (Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2 <= least) return;
  const ab = Math.hypot(bx - ax, by - ay);
  const bc = Math.hypot(cx - bx, cy - by);
  const ca = Math.hypot(ax - cx, ay - cy);
  const tol = Math.max(ab, bc, ca) * SAME;
  if (Math.abs(ab - ca) <= tol) return equalSided(lay, ax, ay, bx, by, cx, cy);
  if (Math.abs(ab - bc) <= tol) return equalSided(lay, bx, by, cx, cy, ax, ay);
  if (Math.abs(bc - ca) <= tol) return equalSided(lay, cx, cy, ax, ay, bx, by);
  if (lap > 0 && deep < SHARP_MOST) {
    // The sharpest corner lies across the shortest side.
    if (bc <= ab && bc <= ca) { if (sharp(lay, ax, ay, bx, by, cx, cy, least, lap, deep)) return; }
    else if (ca <= ab) { if (sharp(lay, bx, by, cx, cy, ax, ay, least, lap, deep)) return; }
    else if (sharp(lay, cx, cy, ax, ay, bx, by, least, lap, deep)) return;
  }
  // The corner across the longest side first.
  if (ab >= bc && ab >= ca) return parted(lay, cx, cy, ax, ay, bx, by, least);
  if (bc >= ca) return parted(lay, ax, ay, bx, by, cx, cy, least);
  return parted(lay, bx, by, cx, cy, ax, ay, least);
}

/** A triangle whose sharpest corner is v, where that is sharp: the corner as one piece, the rest as a triangle. Gives false where it is not sharp. */
function sharp(lay: Lay, vx: number, vy: number, qx: number, qy: number, rx: number, ry: number, least: number, lap: number, deep: number): boolean {
  const q = Math.hypot(qx - vx, qy - vy);
  const r = Math.hypot(rx - vx, ry - vy);
  const angle = Math.atan2(Math.abs((qx - vx) * (ry - vy) - (rx - vx) * (qy - vy)), (qx - vx) * (rx - vx) + (qy - vy) * (ry - vy));
  if (!(angle < SHARP) || !(q > 0) || !(r > 0)) return false;
  // The two ends of the piece's base: on the longer side, as far from the corner as the shorter side is long.
  const far = Math.min(q, r);
  const ex = vx + ((qx - vx) * far) / q;
  const ey = vy + ((qy - vy) * far) / q;
  const fx = vx + ((rx - vx) * far) / r;
  const fy = vy + ((ry - vy) * far) / r;
  equalSided(lay, vx, vy, ex, ey, fx, fy);
  // What is left beyond the base: nothing where it stands no higher over the base than half the lap, for
  // the piece is laid out over its base by the whole lap (its corners there are not sharp: `lapped`).
  const [ox, oy] = q <= r ? [rx, ry] : [qx, qy];
  const high = Math.abs((fx - ex) * (oy - ey) - (fy - ey) * (ox - ex)) / Math.hypot(fx - ex, fy - ey);
  if (high > lap / 2) triangle(lay, ex, ey, fx, fy, ox, oy, least, lap, deep + 1);
  return true;
}

/** A triangle whose longest side is from q to r, by the foot of its height from p. */
function parted(lay: Lay, px: number, py: number, qx: number, qy: number, rx: number, ry: number, least: number): void {
  const vx = rx - qx;
  const vy = ry - qy;
  const t = ((px - qx) * vx + (py - qy) * vy) / (vx * vx + vy * vy);
  const fx = qx + vx * t;
  const fy = qy + vy * t;
  right(lay, fx, fy, px, py, qx, qy, least);
  right(lay, fx, fy, px, py, rx, ry, least);
}

/** A triangle with its right corner at f: two with two equal sides, their points at the middle of the side from a to b. */
function right(lay: Lay, fx: number, fy: number, ax: number, ay: number, bx: number, by: number, least: number): void {
  if (Math.abs((ax - fx) * (by - fy) - (bx - fx) * (ay - fy)) / 2 <= least) return;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  equalSided(lay, mx, my, fx, fy, ax, ay);
  equalSided(lay, mx, my, fx, fy, bx, by);
}

/** A triangle with two equal sides, its point at p. */
function equalSided(lay: Lay, px: number, py: number, qx: number, qy: number, rx: number, ry: number): void {
  const mx = (qx + rx) / 2;
  const my = (qy + ry) / 2;
  const high = Math.hypot(px - mx, py - my);
  const base = Math.hypot(rx - qx, ry - qy);
  if (!(high > 0) || !(base > 0)) return;
  lay('tri', (px + mx) / 2, (py + my) / 2, high, base, Math.atan2(py - my, px - mx));
}

/** A shape with no dent, laid: a rectangle as one box, every other as triangles from its first corner. */
function laid(lay: Lay, p: Poly, least: number, lap: number): void {
  const n = p.length;
  if (n === 8) {
    // A rectangle: its two diagonals are as long as one another and cross in their middles.
    const mx = (p[0]! + p[4]!) / 2;
    const my = (p[1]! + p[5]!) / 2;
    const d1 = Math.hypot(p[4]! - p[0]!, p[5]! - p[1]!);
    const d2 = Math.hypot(p[6]! - p[2]!, p[7]! - p[3]!);
    const tol = Math.max(d1, d2) * SAME;
    if (Math.abs(d1 - d2) <= tol && Math.hypot((p[2]! + p[6]!) / 2 - mx, (p[3]! + p[7]!) / 2 - my) <= tol) {
      const ex = p[2]! - p[0]!;
      const ey = p[3]! - p[1]!;
      lay('box', mx, my, Math.hypot(ex, ey), Math.hypot(p[4]! - p[2]!, p[5]! - p[3]!), Math.atan2(ey, ex));
      return;
    }
  }
  for (let i = 2; i + 2 < n; i += 2) triangle(lay, p[0]!, p[1]!, p[i]!, p[i + 1]!, p[i + 2]!, p[i + 3]!, least, lap);
}

// A slice of a round piece is no wider than this, whatever the length it may lie off its circle by.
const SLICE_MOST = Math.PI / 8;
const TURN = Math.PI * 2;

/**
 * A round piece less the hole: the part of a circle's ring (inner share `inner` of the radius) within `half`
 * to each side of the way `rot`, about x, y, scaled by sx and sy.
 * Gives false where the hole does not meet it: the caller lays the piece as it came.
 */
function round(lay: Lay, x: number, y: number, sx: number, sy: number, rot: number, half: number, inner: number, sides: readonly [number, number, number][], tol: number, lap: number): boolean {
  const r = Math.max(Math.abs(sx), Math.abs(sy));
  if (!(r > 0) || !(half > 0)) return false;
  const least = r * r * NOTHING;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  // A slice's outer side lies off the circle by no more than `tol` in its middle.
  const off = tol > 0 ? Math.min(tol / r, 1) : 0;
  const widest = off > 0 ? 2 * Math.acos(1 - off) : SLICE_MOST;
  // The slices' width is one of a ladder of halves, so a piece that grows from tick to tick (a front's fill)
  // is parted the same way for many ticks and the true sectors laid for it are few made shapes.
  let slice = SLICE_MOST;
  while (slice > widest) slice /= 2;
  const whole = half >= Math.PI;
  const span = whole ? TURN : half * 2;
  const count = Math.max(1, Math.ceil(span / slice - SAME));
  const each = span / count;
  const far = 1 / Math.cos(each / 2);
  const at = (share: number, a: number, out: Poly): void => {
    const u = Math.cos(a) * share * sx;
    const v = Math.sin(a) * share * sy;
    out.push(x + u * cos - v * sin, y + u * sin + v * cos);
  };
  // The slice `i`: from the angle `from(i)` to `from(i + 1)`, about the piece's own way.
  const from = (i: number): number => -span / 2 + each * i;
  const met: boolean[] = [];
  let any = false;
  for (let i = 0; i < count; i++) {
    // What holds the whole slice: its outer side moved out to touch the circle, its inner one straight.
    const hold: Poly = [];
    if (inner > 0) {
      at(inner, from(i), hold);
      at(far, from(i), hold);
      at(far, from(i + 1), hold);
      at(inner, from(i + 1), hold);
    } else {
      hold.push(x, y);
      at(far, from(i), hold);
      at(far, from(i + 1), hold);
    }
    met[i] = meets(hold, sides, least);
    any ||= met[i]!;
  }
  if (!any) return false;
  // A piece that is no true circle has no sector of its own: every slice is laid straight.
  const true_ = sx === sy;
  // Round a whole circle the slices before the first and after the last are neighbours: begin at a met slice.
  let first = 0;
  if (whole) while (!met[first]) first++;
  for (let k = 0; k < count; ) {
    const i = (first + k) % count;
    if (!met[i] && true_) {
      // A run of slices the hole does not meet: one true sector.
      let run = 1;
      while (k + run < count && !met[(first + k + run) % count]) run++;
      const a = from(i);
      const wide = each * run;
      lay('sector', x, y, sx, sy, rot + a + wide / 2, wide / 2, inner);
      k += run;
      continue;
    }
    const cut: Poly = [];
    if (inner > 0) {
      at(inner, from(i), cut);
      at(1, from(i), cut);
      at(1, from(i + 1), cut);
      at(inner, from(i + 1), cut);
    } else {
      cut.push(x, y);
      at(1, from(i), cut);
      at(1, from(i + 1), cut);
    }
    if (met[i]) for (const piece of minus(cut, sides, least)) laid(lay, piece, least, lap);
    else laid(lay, cut, least, lap);
    k++;
  }
  return true;
}

/** A straight piece less the hole. Gives false where the hole does not meet it. */
function straight(lay: Lay, p: Poly, sides: readonly [number, number, number][], lap: number): boolean {
  const least = area(p) * NOTHING;
  if (!meets(p, sides, least)) return false;
  for (const piece of minus(p, sides, least)) laid(lay, piece, least, lap);
  return true;
}

/**
 * A straight piece laid over its neighbours: every side of a `tri` or a `box` moved out by `lap`, so the
 * piece as it was lies wholly inside the piece as it is laid. No corner moves further than `most`: a corner
 * of a triangle so sharp that it would is moved out by `most` along the line that halves it, and the sides
 * that meet there lie out by less than `lap` at that end (by `lap` at their other end, where that corner is
 * not sharp too). Gives the place and the two scales to lay it with; the turn stays.
 */
export function lapped(shape: 'tri' | 'box', x: number, y: number, sx: number, sy: number, rot: number, lap: number, most: number): [number, number, number, number] {
  if (!(lap > 0)) return [x, y, sx, sy];
  if (shape === 'box') return [x, y, sx + Math.sign(sx) * 2 * lap, sy + Math.sign(sy) * 2 * lap];
  const high = Math.abs(sx);
  const base = Math.abs(sy);
  if (!(high > 0) || !(base > 0)) return [x, y, sx, sy];
  // Half the angle at the point, and half the angle at an end of the base.
  const atPoint = Math.atan2(base / 2, high);
  const atBase = (Math.PI / 2 - atPoint) / 2;
  // Along the middle line from the piece's place: the point, out.
  const point = high / 2 + Math.min(lap / Math.sin(atPoint), most);
  // An end of the base, out along the line that halves its corner.
  const out = Math.min(lap / Math.sin(atBase), most);
  const foot = -high / 2 - out * Math.sin(atBase);
  const half = base / 2 + out * Math.cos(atBase);
  const along = (Math.sign(sx) * (point + foot)) / 2;
  return [x + Math.cos(rot) * along, y + Math.sin(rot) * along, Math.sign(sx) * (point - foot), Math.sign(sy) * 2 * half];
}

/**
 * One unit shape less the hole, laid through `lay`. A shape this file has no cut for (the marks lay none) is
 * laid whole: more than hurts, never less.
 */
export function cut(whole: Lay, sides: readonly [number, number, number][], tol: number, shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, p0 = 0, p1 = 0, lap = 0, most = 0): void {
  let done = false;
  // The pieces of the cut: its straight ones laid over their neighbours by `lap` (0: side by side).
  const lay: Lay = lap > 0
    ? (s, px, py, psx, psy, prot, q0, q1) => {
      if (s !== 'tri' && s !== 'box') return whole(s, px, py, psx, psy, prot, q0, q1);
      const [gx, gy, gsx, gsy] = lapped(s, px, py, psx, psy, prot, lap, most);
      whole(s, gx, gy, gsx, gsy, prot, q0, q1);
    }
    : whole;
  if (shape === 'box' || shape === 'tri') {
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const p: Poly = [];
    const at = (u: number, v: number): void => {
      p.push(x + u * sx * cos - v * sy * sin, y + u * sx * sin + v * sy * cos);
    };
    if (shape === 'box') {
      at(-0.5, -0.5);
      at(0.5, -0.5);
      at(0.5, 0.5);
      at(-0.5, 0.5);
    } else {
      at(0.5, 0);
      at(-0.5, 0.5);
      at(-0.5, -0.5);
    }
    done = straight(lay, p, sides, lap);
  } else if (shape === 'annulus') done = round(lay, x, y, sx, sy, rot, Math.PI, clamp(p0), sides, tol, lap);
  else if (shape === 'sector') done = round(lay, x, y, sx, sy, rot, Math.min(Math.max(p0, 0), Math.PI), clamp(p1), sides, tol, lap);
  else if (shape === 'half') done = round(lay, x, y, sx, sy, rot, Math.PI / 2, 0, sides, tol, lap);
  else if (shape === 'disc' || shape === 'discBig') done = round(lay, x, y, sx, sy, rot, Math.PI, 0, sides, tol, lap);
  if (!done) whole(shape, x, y, sx, sy, rot, p0, p1);
}

const clamp = (v: number): number => (v > 0 ? (v < 1 ? v : 1) : 0);

/**
 * A sink that lays every shape and every wash less the hole. All else of the sink (its moment, its lengths,
 * its settings) is the sink's own, read through. A picture is laid as it comes: a mark lays none.
 * `tol`: how far the round rim of a cut piece may lie off its circle, in L.
 * `lap`, `most`: how far a straight piece of the cut is laid out over its neighbours, and the most a corner
 * of it moves, in L (`lapped`): a piece at full strength, where twice is as once, and a piece of the wash,
 * which the one who shows the scene lays once where the parts of one mark's wash lie over each other
 * (src/contracts/world.ts, `wash`). A translucent piece through `add` lies beside its neighbours: twice is darker.
 */
export function holedSink(sink: WorldSink, hole: Hole, tol: number, lap = 0, most = 0): WorldSink {
  const sides = sidesOf(hole);
  const out = Object.create(sink) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  out.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => {
    cut((s, px, py, psx, psy, prot, q0, q1) => sink.add(s, px, py, psx, psy, prot, colour, alpha, q0, q1), sides, tol, shape, x, y, sx, sy, rot, p0, p1, alpha >= 1 ? lap : 0, most);
  };
  out.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => sink.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add);
  if (sink.wash) {
    out.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => {
      cut((s, px, py, psx, psy, prot, q0, q1) => sink.wash!(s, px, py, psx, psy, prot, colour, alpha, q0, q1), sides, tol, shape, x, y, sx, sy, rot, p0, p1, lap, most);
    };
  }
  return out;
}

/** How far a place lies outside a card's own shape, 0 inside it: the paint grown by a length is every place no farther than it. */
export function away(card: Card, x: number, y: number): number {
  if (card.kind === 'lane') {
    if (card.square) {
      const { len, turn, reach } = laneFrame(card);
      const dx = x - (card.x + card.x2) / 2;
      const dy = y - (card.y + card.y2) / 2;
      const along = Math.abs(dx * Math.cos(turn) + dy * Math.sin(turn)) - (len / 2 + reach);
      const across = Math.abs(-dx * Math.sin(turn) + dy * Math.cos(turn)) - card.r;
      return Math.hypot(Math.max(along, 0), Math.max(across, 0));
    }
    return Math.max(0, toLine(x, y, card.x, card.y, card.x2, card.y2) - card.r);
  }
  const d = Math.hypot(x - card.x, y - card.y);
  const hole = Math.max(card.hole, 0);
  if (card.kind === 'round' || card.half >= Math.PI) return Math.max(0, d - card.r, hole - d);
  let phi = Math.atan2(y - card.y, x - card.x) - card.dir;
  phi -= Math.round(phi / TURN) * TURN;
  if (Math.abs(phi) <= card.half) return Math.max(0, d - card.r, hole - d);
  let best = Infinity;
  for (const s of [-1, 1]) {
    const e = card.dir + s * card.half;
    best = Math.min(best, toLine(x, y, card.x + Math.cos(e) * hole, card.y + Math.sin(e) * hole, card.x + Math.cos(e) * card.r, card.y + Math.sin(e) * card.r));
  }
  return best;
}

function toLine(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * vx + (py - ay) * vy) / len2)) : 0;
  return Math.hypot(px - ax - vx * t, py - ay - vy * t);
}

// How many places along a side of the hole are asked whether the mark's paint lies beside them, and how
// many times a change between two of them is halved to find where the paint ends.
const SIDE_PLACES = 256;
const HALVINGS = 20;

/**
 * The line of the hole's two long sides (LA7 l.53: "The strip's edges are drawn with a thin ivory line, never
 * the danger colour"): along each, inside the hole and flush with the side, `wide` across, wherever the side
 * lies in the mark's paint (the card grown by `grown`). Laid through `lay` at full strength.
 */
export function sideLines(lay: Lay, hole: Hole, card: Card, grown: number, wide: number): void {
  if (!(wide > 0)) return;
  const across = Math.min(wide, hole.wide);
  const rot = Math.atan2(hole.uy, hole.ux);
  for (const s of [-1, 1]) {
    // The side itself, and the middle of the line beside it.
    const sx = hole.x - hole.uy * hole.wide * s;
    const sy = hole.y + hole.ux * hole.wide * s;
    const lx = hole.x - hole.uy * (hole.wide - across / 2) * s;
    const ly = hole.y + hole.ux * (hole.wide - across / 2) * s;
    const inside = (t: number): boolean => away(card, sx + hole.ux * t, sy + hole.uy * t) <= grown;
    const edge = (a: number, b: number): number => {
      // `a` lies in the paint and `b` outside it, or the other way: where the paint ends between them.
      const first = inside(a);
      for (let i = 0; i < HALVINGS; i++) {
        const m = (a + b) / 2;
        if (inside(m) === first) a = m;
        else b = m;
      }
      return (a + b) / 2;
    };
    const step = (hole.half * 2) / SIDE_PLACES;
    let start: number | null = inside(-hole.half) ? -hole.half : null;
    for (let i = 1; i <= SIDE_PLACES; i++) {
      const t = -hole.half + step * i;
      const now = inside(t);
      if (now && start === null) start = edge(t - step, t);
      else if (!now && start !== null) {
        const end = edge(t - step, t);
        if (end > start) lay('box', lx + hole.ux * ((start + end) / 2), ly + hole.uy * ((start + end) / 2), end - start, across, rot);
        start = null;
      }
    }
    if (start !== null && hole.half > start) lay('box', lx + hole.ux * ((start + hole.half) / 2), ly + hole.uy * ((start + hole.half) / 2), hole.half - start, across, rot);
  }
}
