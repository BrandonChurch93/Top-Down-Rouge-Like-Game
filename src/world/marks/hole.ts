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
//
// The same cut serves the walls (WorldItem.paintCut, wall-cut.ts): what cuts is a `Cutter`, `cutSink` is the sink
// that lays every piece less what a cutter takes, and `holedSink` is that sink with the hole's rectangle.
// Met slices that follow one another round are cut as one shape, so a cut costs few pieces.
import type { WorldItem, WorldShape, WorldSink } from '../../contracts/world';
import { laneFrame, type Bands, type Card, type Lay } from './shapes';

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

/**
 * A box on the ground by its lesser corner and its greater, as a hole to cut by (the contract's LaidBox,
 * kit/REQUESTS.md R123: the box about a maker's pictures, which a mark's pale line never enters), or null
 * where it holds no ground: no width or no height.
 */
export function boxHole(x0: number, y0: number, x1: number, y1: number): Hole | null {
  const half = (x1 - x0) / 2;
  const wide = (y1 - y0) / 2;
  if (!(half > 0) || !(wide > 0)) return null;
  return { x: x0 + half, y: y0 + wide, ux: 1, uy: 0, half, wide };
}

/** A flat list of corners, x then y, in order round a shape with no dent. */
export type Poly = number[];

/**
 * A thing that cuts a mark's paint (the hole of a holed mark here; a ring wall, a wall and the walls' shadow
 * in wall-cut.ts). It is asked of shapes with no dent alone.
 */
export interface Cutter {
  /** Whether it takes more of the shape than a line: a shape it does not meet is laid as it came, number for number. */
  meets(p: Poly, least: number): boolean;
  /** The shape less what it takes: shapes with no dent that touch and do not lie over one another. */
  parts(p: Poly, least: number): Poly[];
  /**
   * Where it knows a shorter way than `parts` for a part of a true circle's ring: the part about x, y of the
   * radius `r` and the inner share `inner`, from the way `from` to the way `to` (no more than a whole turn),
   * less what it takes, as shapes with no dent whose round sides are straight and lie off their circles by no
   * more than `tol`. Null where it knows none for this part (`parts` is then asked of it, slice by slice).
   */
  slices?(x: number, y: number, r: number, inner: number, from: number, to: number, tol: number, least: number): Poly[] | null;
}

// An area smaller than this share of the square of a piece's size is nothing: the rounding of a cut.
const NOTHING = 1e-12;

/** The area of a shape with no dent. */
export function area(p: Poly): number {
  let a = 0;
  for (let i = 0, n = p.length; i < n; i += 2) {
    const j = (i + 2) % n;
    a += p[i]! * p[j + 1]! - p[j]! * p[i + 1]!;
  }
  return Math.abs(a) / 2;
}

/** The part of a shape with no dent on one side of a line: where `nx * x + ny * y` is at most `c` (`keep` 1) or at least `c` (`keep` -1). */
export function side(p: Poly, nx: number, ny: number, c: number, keep: 1 | -1): Poly {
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
export function sidesOf(h: Hole): readonly [number, number, number][] {
  const along = h.ux * h.x + h.uy * h.y;
  const across = -h.uy * h.x + h.ux * h.y;
  return [
    [-h.uy, h.ux, across + h.wide],
    [h.uy, -h.ux, -across + h.wide],
    [h.ux, h.uy, along + h.half],
    [-h.ux, -h.uy, -along + h.half],
  ];
}

/** Whether a shape with no dent meets the shape with no dent inside these lines in more than a line. */
function meets(p: Poly, sides: readonly [number, number, number][], least: number): boolean {
  let cur = p;
  for (const [nx, ny, c] of sides) {
    cur = side(cur, nx, ny, c, 1);
    if (cur.length < 6) return false;
  }
  return area(cur) > least;
}

/** A shape with no dent less the one inside these lines: shapes with no dent that touch and do not lie over one another. */
export function minus(p: Poly, sides: readonly [number, number, number][], least: number): Poly[] {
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

/** What takes the shape with no dent that lies inside these lines (each `nx * x + ny * y` at most `c`). */
export function lessOf(sides: readonly [number, number, number][]): Cutter {
  return { meets: (p, least) => meets(p, sides, least), parts: (p, least) => minus(p, sides, least) };
}

/** Several that cut, as one: it meets what any of them meets, and takes what each takes, in their order. */
export function allOf(cutters: readonly Cutter[]): Cutter {
  if (cutters.length === 1) return cutters[0]!;
  const through = (list: Poly[], from: number, least: number): Poly[] => {
    for (let i = from; i < cutters.length && list.length > 0; i++) {
      const c = cutters[i]!;
      const next: Poly[] = [];
      for (const q of list) {
        if (c.meets(q, least)) for (const piece of c.parts(q, least)) next.push(piece);
        else next.push(q);
      }
      list = next;
    }
    return list;
  };
  const first = cutters[0];
  const out: { -readonly [K in keyof Cutter]: Cutter[K] } = {
    meets: (p, least) => {
      for (const c of cutters) if (c.meets(p, least)) return true;
      return false;
    },
    parts: (p, least) => through([p], 0, least),
  };
  // The shorter way of the first of them, where it has one: what it gives is cut by the others.
  if (first?.slices) {
    out.slices = (x, y, r, inner, from, to, tol, least) => {
      const got = first.slices!(x, y, r, inner, from, to, tol, least);
      return got ? through(got, 1, least) : null;
    };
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
export function right(lay: Lay, fx: number, fy: number, ax: number, ay: number, bx: number, by: number, least: number): void {
  if (Math.abs((ax - fx) * (by - fy) - (bx - fx) * (ay - fy)) / 2 <= least) return;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  equalSided(lay, mx, my, fx, fy, ax, ay);
  equalSided(lay, mx, my, fx, fy, bx, by);
}

/** A triangle with two equal sides, its point at p. */
export function equalSided(lay: Lay, px: number, py: number, qx: number, qy: number, rx: number, ry: number): void {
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
    if (evenSided(lay, p, 0, least) || evenSided(lay, p, 2, least)) return;
  }
  for (let i = 2; i + 2 < n; i += 2) triangle(lay, p[0]!, p[1]!, p[i]!, p[i + 1]!, p[i + 2]!, p[i + 3]!, least, lap);
}

/**
 * Four corners whose side from the corner `at` to the next and the side across it run the same way, and whose
 * two other sides are as long as one another and lean toward one another (a slice of a ring with straight
 * sides): one box as wide as the shorter of the two, and beside it two triangles with a right corner, each
 * two unit triangles. Five pieces, where triangles from one corner would be eight. Gives false for any other.
 */
function evenSided(lay: Lay, p: Poly, at: number, least: number): boolean {
  const ax = p[at]!;
  const ay = p[at + 1]!;
  const bx = p[(at + 2) % 8]!;
  const by = p[(at + 3) % 8]!;
  const cx = p[(at + 4) % 8]!;
  const cy = p[(at + 5) % 8]!;
  const dx = p[(at + 6) % 8]!;
  const dy = p[(at + 7) % 8]!;
  // The side from a to b, and the side across it from d to c.
  const one = Math.hypot(bx - ax, by - ay);
  const other = Math.hypot(cx - dx, cy - dy);
  if (!(one > 0) || !(other > 0)) return false;
  const ux = (bx - ax) / one;
  const uy = (by - ay) / one;
  const size = Math.max(one, other, Math.hypot(dx - ax, dy - ay));
  const tol = size * SAME;
  // The same way, and the middle of the one straight over the middle of the other.
  if (Math.abs((cx - dx) * uy - (cy - dy) * ux) > tol) return false;
  const hx = (cx + dx) / 2 - (ax + bx) / 2;
  const hy = (cy + dy) / 2 - (ay + by) / 2;
  if (Math.abs(hx * ux + hy * uy) > tol) return false;
  const high = Math.hypot(hx, hy);
  if (!(high > 0)) return false;
  const rot = Math.atan2(uy, ux);
  // The shorter side is the box's; the corners of the longer one stand out beside it.
  const [sx, sy, wide, lx, ly, mx, my, kx, ky, nx, ny, wx, wy] = one <= other
    ? [(ax + bx) / 2, (ay + by) / 2, one, ax, ay, dx, dy, bx, by, cx, cy, hx, hy]
    : [(cx + dx) / 2, (cy + dy) / 2, other, dx, dy, ax, ay, cx, cy, bx, by, -hx, -hy];
  lay('box', sx + wx / 2, sy + wy / 2, wide, high, rot);
  // Beside each end of the shorter side: the right corner straight across from that end, on the longer side.
  right(lay, lx + wx, ly + wy, lx, ly, mx, my, least);
  right(lay, kx + wx, ky + wy, kx, ky, nx, ny, least);
  return true;
}

// A slice of a round piece is no wider than this, whatever the length it may lie off its circle by.
const SLICE_MOST = Math.PI / 8;
// Slices cut as one shape are together no wider than this.
const GROUP_MOST = Math.PI / 2;
const TURN = Math.PI * 2;

/**
 * A round piece less what the cutter takes: the part of a circle's ring (inner share `inner` of the radius) within `half`
 * to each side of the way `rot`, about x, y, scaled by sx and sy.
 * Gives false where the cutter does not meet it: the caller lays the piece as it came.
 * `rings`: the piece is several that lie round one another (`bands`: a true circle's, their radii rising
 * from the inner share's to the piece's own): a run of slices the cutter does not meet is laid as one true
 * sector for each of them.
 */
function round(lay: Lay, x: number, y: number, sx: number, sy: number, rot: number, half: number, inner: number, cutter: Cutter, tol: number, lap: number, rings: readonly number[] | null = null): boolean {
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
  // How many slices are cut as one shape (below): by the widest shape with no dent, and by the inner circle.
  let group = Math.max(1, Math.floor(GROUP_MOST / each + SAME));
  if (inner > 0) {
    const offIn = tol > 0 ? Math.min(tol / (r * inner), 1) : 0;
    group = Math.max(1, Math.min(group, offIn > 0 ? Math.floor((2 * Math.acos(1 - offIn)) / each + SAME) : 1));
  }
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
    met[i] = cutter.meets(hold, least);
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
      // A run of slices the cutter does not meet: one true sector.
      let run = 1;
      while (k + run < count && !met[(first + k + run) % count]) run++;
      const a = from(i);
      const wide = each * run;
      if (rings) for (let b = 1; b < rings.length; b++) lay('sector', x, y, rings[b]!, rings[b]!, rot + a + wide / 2, wide / 2, rings[b - 1]! / rings[b]!);
      else lay('sector', x, y, sx, sy, rot + a + wide / 2, wide / 2, inner);
      k += run;
      continue;
    }
    // Met slices that follow one another are cut as one shape, no more of them than leave it without a dent
    // and its straight inner side no farther off the inner circle than `tol`: so a cut that runs across
    // many slices of a wide piece (a wash, a front's fill) parts it into few pieces.
    if (met[i] && true_ && sx > 0 && cutter.slices) {
      // The cutter's own shorter way for a true circle's part: all the met slices that follow one another.
      let all = 1;
      while (k + all < count && met[(first + k + all) % count]) all++;
      const got = cutter.slices(x, y, sx, inner, rot + from(i), rot + from(i + all), tol, least);
      if (got) {
        for (const piece of got) laid(lay, piece, least, lap);
        k += all;
        continue;
      }
    }
    let run = 1;
    if (met[i]) while (run < group && k + run < count && met[(first + k + run) % count]) run++;
    const cut: Poly = [];
    if (inner > 0) at(inner, from(i), cut);
    else cut.push(x, y);
    for (let j = 0; j <= run; j++) at(1, from(i + j), cut);
    if (inner > 0) at(inner, from(i + run), cut);
    if (met[i] && cutter.meets(cut, least)) for (const piece of cutter.parts(cut, least)) laid(lay, piece, least, lap);
    else laid(lay, cut, least, lap);
    k += run;
  }
  return true;
}

// A rectangle is a bar where it is longer than so many of its widths; one is halved no deeper than this.
const LONG = 2;
const HALVE_MOST = 8;

/**
 * A BAR OF A LINE: a rectangle (`p`, a box's four corners in their order) no wider than `bar` and longer
 * than `LONG` of its widths, its two long sides moved IN by `lap`. Gives null for any other, and for one
 * too thin to be moved in.
 */
function barIn(p: Poly, lap: number, bar: number): Poly | null {
  if (p.length !== 8) return null;
  const ax = p[2]! - p[0]!;
  const ay = p[3]! - p[1]!;
  const bx = p[6]! - p[0]!;
  const by = p[7]! - p[1]!;
  const a = Math.hypot(ax, ay);
  const b = Math.hypot(bx, by);
  const within = bar * (1 + SAME);
  if (a > b * LONG && b <= within && b > lap * 2) {
    // Long from the first corner to the second: in along the way to the fourth.
    const ux = (bx / b) * lap;
    const uy = (by / b) * lap;
    return [p[0]! + ux, p[1]! + uy, p[2]! + ux, p[3]! + uy, p[4]! - ux, p[5]! - uy, p[6]! - ux, p[7]! - uy];
  }
  if (b > a * LONG && a <= within && a > lap * 2) {
    // Long from the first corner to the fourth: in along the way to the second.
    const ux = (ax / a) * lap;
    const uy = (ay / a) * lap;
    return [p[0]! + ux, p[1]! + uy, p[2]! - ux, p[3]! - uy, p[4]! - ux, p[5]! - uy, p[6]! + ux, p[7]! + uy];
  }
  return null;
}

/**
 * A bar moved in (`barIn`), less what the cutter takes. It is halved along its length, again and again,
 * while the cutter meets the half and the half is still a bar: what the cutter does not reach is laid as
 * rectangles, their long sides the bar's own, and the cut's pieces with sharp corners (which `lapped`
 * lays out by less than the lap along their long sides) stand beside the cut alone, no longer than `LONG`
 * widths. Without the halving a lane's side line cut by a ring wall's round face LOST 3 in 100 of its
 * pixels along its whole length (MEASURED Dec 6, 2026, tests/world/marks/cut-weight.test.ts). The halves
 * lie over one another by two laps.
 */
function halved(lay: Lay, q: Poly, cutter: Cutter, least: number, lap: number, deep: number): void {
  if (!cutter.meets(q, least)) return laid(lay, q, least, lap);
  if (deep < HALVE_MOST) {
    const a = Math.hypot(q[2]! - q[0]!, q[3]! - q[1]!);
    const b = Math.hypot(q[6]! - q[0]!, q[7]! - q[1]!);
    const mid = (i: number, j: number): [number, number] => [(q[i * 2]! + q[j * 2]!) / 2, (q[i * 2 + 1]! + q[j * 2 + 1]!) / 2];
    if (a > b * LONG) {
      const [mx, my] = mid(0, 1);
      const [nx, ny] = mid(3, 2);
      halved(lay, [q[0]!, q[1]!, mx, my, nx, ny, q[6]!, q[7]!], cutter, least, lap, deep + 1);
      halved(lay, [mx, my, q[2]!, q[3]!, q[4]!, q[5]!, nx, ny], cutter, least, lap, deep + 1);
      return;
    }
    if (b > a * LONG) {
      const [mx, my] = mid(1, 2);
      const [nx, ny] = mid(0, 3);
      halved(lay, [q[0]!, q[1]!, q[2]!, q[3]!, mx, my, nx, ny], cutter, least, lap, deep + 1);
      halved(lay, [nx, ny, mx, my, q[4]!, q[5]!, q[6]!, q[7]!], cutter, least, lap, deep + 1);
      return;
    }
  }
  for (const piece of cutter.parts(q, least)) laid(lay, piece, least, lap);
}

/**
 * A straight piece less what the cutter takes. Gives false where it does not meet it.
 * `bar` (above 0, and the pieces laid out over their neighbours: `lap` above 0): a rectangle no wider than
 * it is a BAR OF A LINE, whose two long sides are the line's own outline with no neighbour of its paint
 * beside them. Laid out by the lap there, a line that lies along the pixels is a whole column of pixels
 * wider once anything cuts it, however far away (found by the scene's builder on the page, Dec 6, 2026: a
 * lane's pale side line 2 px whole and 4 px once a wall cut the lane's far end). So a bar's long sides are
 * first moved IN by the lap (`barIn`) and the bar then cut (`halved`): its pieces are laid out again to
 * where the whole bar's sides lie, and no further. Its two ends, where its neighbours stand, and the sides
 * the cut makes lie out by the lap as before.
 */
function straight(lay: Lay, p: Poly, cutter: Cutter, lap: number, bar = 0): boolean {
  const least = area(p) * NOTHING;
  if (!cutter.meets(p, least)) return false;
  const within = lap > 0 && bar > 0 ? barIn(p, lap, bar) : null;
  if (within) halved(lay, within, cutter, least, lap, 0);
  else for (const piece of cutter.parts(p, least)) laid(lay, piece, least, lap);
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

/** The pieces of a cut laid through `whole`: its straight ones laid over their neighbours by `lap` (0: side by side). */
function over(whole: Lay, lap: number, most: number): Lay {
  if (!(lap > 0)) return whole;
  return (s, px, py, psx, psy, prot, q0, q1) => {
    if (s !== 'tri' && s !== 'box') return whole(s, px, py, psx, psy, prot, q0, q1);
    const [gx, gy, gsx, gsy] = lapped(s, px, py, psx, psy, prot, lap, most);
    whole(s, gx, gy, gsx, gsy, prot, q0, q1);
  };
}

/**
 * One unit shape less what `cutter` takes, laid through `whole`. A shape this file has no cut for (the marks lay none) is
 * laid whole: more than hurts, never less.
 */
export function cut(whole: Lay, cutter: Cutter, tol: number, shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, p0 = 0, p1 = 0, lap = 0, most = 0, bar = 0): void {
  let done = false;
  const lay = over(whole, lap, most);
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
    done = straight(lay, p, cutter, lap, shape === 'box' ? bar : 0);
  } else if (shape === 'annulus') done = round(lay, x, y, sx, sy, rot, Math.PI, clamp(p0), cutter, tol, lap);
  else if (shape === 'sector') done = round(lay, x, y, sx, sy, rot, Math.min(Math.max(p0, 0), Math.PI), clamp(p1), cutter, tol, lap);
  else if (shape === 'half') done = round(lay, x, y, sx, sy, rot, Math.PI / 2, 0, cutter, tol, lap);
  else if (shape === 'disc' || shape === 'discBig') done = round(lay, x, y, sx, sy, rot, Math.PI, 0, cutter, tol, lap);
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
 * `bar`: the widest a box at full strength may be to be cut as a bar of a line, in L (`straight`); 0: none is.
 */
export function holedSink(sink: WorldSink, hole: Hole, tol: number, lap = 0, most = 0, bar = 0): WorldSink {
  return cutSink(sink, lessOf(sidesOf(hole)), tol, lap, most, bar);
}

/**
 * What a sink that cuts (`cutSink`) is made of: the sink under every cut (`base`: one that cuts nothing), all
 * that cuts between the two (its own first, then those of the sinks it stands on), and its own lengths.
 */
interface Cut { readonly base: WorldSink; readonly cutters: readonly Cutter[]; readonly tol: number; readonly lap: number; readonly most: number }
const CUTS = new WeakMap<object, Cut>();
/**
 * Whether what is laid through this sink within `reach` of x, y is cut (`cutSink`, and its cutter meets
 * the square about that place). A cone's own pieces are laid through such a one as ONE cut (`bandsOf`): a
 * round piece is cut by angle about its own middle, each on its own, so two pieces that share an arc would
 * be cut to different corners along it. A sink that cuts nothing so near lays the cone as a sink that cuts
 * nothing does, number for number. A reach that is no length above 0: every sink that cuts says yes.
 */
export function cutting(sink: WorldSink, x: number, y: number, reach: number): boolean {
  const by = CUTS.get(sink)?.cutters;
  if (!by) return false;
  if (!(reach > 0) || !Number.isFinite(reach) || !Number.isFinite(x) || !Number.isFinite(y)) return true;
  const square: Poly = [x - reach, y - reach, x + reach, y - reach, x + reach, y + reach, x - reach, y + reach];
  const least = reach * reach * 4 * NOTHING;
  for (const c of by) if (c.meets(square, least)) return true;
  return false;
}

/**
 * THE PIECES OF ONE CONE THAT LIE ROUND ONE ANOTHER, CUT AS ONE (the cut cone's cure; the lead's word of
 * Dec 6, 2026, 8:52 AM MT: "the cut learns the three pieces"; tests/world/marks/fill-join.test.ts). The parts
 * of the circles about x, y between each radius of `radii` and the next (rising; the first may be 0), within
 * `half` to each side of the way `rot`, less what the cutter takes.
 * `round` asked of each piece on its own parts each by its own radius and lays a met run's inner side as
 * one chord: of two pieces that share an arc one would lie straight against the other's true arc, and the
 * lens between a chord and its arc would be bare, or painted twice. Here they are ONE piece to the cut, from
 * the first radius to the last: a slice the cutter meets is laid straight from the innermost circle to the
 * outermost, as the whole cone's was (no chord lies on a circle two pieces share, and a cut costs no more
 * pieces than it did); the slices it does not meet are laid together as true sectors, one for each piece,
 * so beside a side the cutter does not reach the side's strip and its corners still share whole sides.
 * Gives false where the cutter meets none, or the radii are no rising lengths: the caller lays the pieces
 * as they came.
 */
function bands(lay: Lay, x: number, y: number, rot: number, half: number, radii: readonly number[], cutter: Cutter, tol: number, lap: number): boolean {
  const r = radii[radii.length - 1]!;
  if (radii.length < 2 || !(r > 0) || !(radii[0]! >= 0)) return false;
  for (let b = 1; b < radii.length; b++) if (!(radii[b]! > radii[b - 1]!)) return false;
  return round(lay, x, y, r, r, rot, half, radii[0]! / r, cutter, tol, lap, radii);
}

/**
 * How a cone's own pieces are laid through this sink as one cut (`bands`; shapes.ts, fill), in a colour at a
 * strength: null for a sink that cuts nothing. The pieces go to the sink under every cut, less all that cuts
 * between, by this sink's own lengths; `wash`: through that sink's `wash` where it has one. Laid over their
 * neighbours as `cutSink` lays a piece: a wash and a piece at full strength are, a translucent one is not.
 */
export function bandsOf(sink: WorldSink, colour: number, alpha: number, wash = false): Bands | null {
  const c = CUTS.get(sink);
  if (!c) return null;
  const washed = wash && c.base.wash !== undefined;
  const lap = washed || alpha >= 1 ? c.lap : 0;
  const whole: Lay = washed
    ? (s, px, py, psx, psy, prot, q0, q1) => c.base.wash!(s, px, py, psx, psy, prot, colour, alpha, q0, q1)
    : (s, px, py, psx, psy, prot, q0, q1) => c.base.add(s, px, py, psx, psy, prot, colour, alpha, q0, q1);
  const lay = over(whole, lap, c.most);
  const cutter = allOf(c.cutters);
  return (x, y, rot, half, radii) => bands(lay, x, y, rot, half, radii, cutter, c.tol, lap);
}

/** A sink that lays every shape and every wash less what `cutter` takes, as `holedSink` does for a hole. */
export function cutSink(sink: WorldSink, cutter: Cutter, tol: number, lap = 0, most = 0, bar = 0): WorldSink {
  const out = Object.create(sink) as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  const below = CUTS.get(sink);
  CUTS.set(out, { base: below?.base ?? sink, cutters: [cutter, ...(below?.cutters ?? [])], tol, lap, most });
  out.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => {
    cut((s, px, py, psx, psy, prot, q0, q1) => sink.add(s, px, py, psx, psy, prot, colour, alpha, q0, q1), cutter, tol, shape, x, y, sx, sy, rot, p0, p1, alpha >= 1 ? lap : 0, most, bar);
  };
  out.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => sink.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add);
  if (sink.wash) {
    out.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => {
      cut((s, px, py, psx, psy, prot, q0, q1) => sink.wash!(s, px, py, psx, psy, prot, colour, alpha, q0, q1), cutter, tol, shape, x, y, sx, sy, rot, p0, p1, lap, most);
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
    // The line's two edges: the side itself, and the edge `across` inside the hole.
    const at = (deep: number, t: number): [number, number] => [hole.x - hole.uy * (hole.wide - deep) * s + hole.ux * t, hole.y + hole.ux * (hole.wide - deep) * s + hole.uy * t];
    const own = runsOf(hole, card, grown, (t) => at(0, t));
    const inner = runsOf(hole, card, grown, (t) => at(across, t));
    // The side's own edge says where the line is. Where the inner edge runs with it, piece for piece, each
    // end is laid aslant from the one edge's end to the other's, so the line ends WITH the paint: no corner
    // of it past the mark's outline and none short of it (tests/world/marks/strip-end.test.ts). Where it
    // does not (a paint that ends between the two edges): the line square from end to end of its own edge.
    const aslant = inner.length === own.length && own.every(([a0, a1], i) => Math.max(a0, inner[i]![0]) < Math.min(a1, inner[i]![1]));
    for (let i = 0; i < own.length; i++) {
      const [a0, a1] = own[i]!;
      const [b0, b1] = aslant ? inner[i]! : own[i]!;
      const from = Math.max(a0, b0);
      const to = Math.min(a1, b1);
      const [mx, my] = at(across / 2, (from + to) / 2);
      lay('box', mx, my, to - from, across, rot);
      // Each end's corner: a triangle with its right corner where the box ends on the longer edge.
      if (a0 < b0) right(lay, ...at(0, b0), ...at(0, a0), ...at(across, b0), 0);
      else if (b0 < a0) right(lay, ...at(across, a0), ...at(across, b0), ...at(0, a0), 0);
      if (a1 > b1) right(lay, ...at(0, b1), ...at(0, a1), ...at(across, b1), 0);
      else if (b1 > a1) right(lay, ...at(across, a1), ...at(across, b1), ...at(0, a1), 0);
    }
  }
}

/** The parts of a line along a hole, end to end of it, that lie in a mark's paint (the card grown by `grown`): each its two ends, from the hole's middle. */
function runsOf(hole: Hole, card: Card, grown: number, at: (t: number) => [number, number]): [number, number][] {
  const inside = (t: number): boolean => away(card, ...at(t)) <= grown;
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
  const runs: [number, number][] = [];
  const step = (hole.half * 2) / SIDE_PLACES;
  let start: number | null = inside(-hole.half) ? -hole.half : null;
  for (let i = 1; i <= SIDE_PLACES; i++) {
    const t = -hole.half + step * i;
    const now = inside(t);
    if (now && start === null) start = edge(t - step, t);
    else if (!now && start !== null) {
      const end = edge(t - step, t);
      if (end > start) runs.push([start, end]);
      start = null;
    }
  }
  if (start !== null && hole.half > start) runs.push([start, hole.half]);
  return runs;
}

// THE GROWTH BEHIND A HOLE'S END (`behind`). How many rows of places are asked across the growth, how many
// places a row holds from side to side of the hole, the most rows asked, how far apart two places are asked
// for the way to a card's nearest place, how far off 1 that way's slope may be, and how near a hole's side a
// nearest place counts as in the hole (L).
const BEHIND_ROWS = 8;
const BEHIND_ACROSS = 17;
const BEHIND_ROWS_MOST = 64;
const FOOT_STEP = 1e-6;
const FOOT_SLACK = 1e-3;
const FOOT_IN = 1e-6;

/**
 * How far the paint's growth behind one end of a hole is the hole's to take (`way` 1: the far end; -1: the
 * near one), or 0. It is the hole's where no place behind the end lies in the card's own shape, and the
 * card's nearest place to every painted place behind it lies in the hole: the danger that growth would mark
 * is ground the hole takes. Asked row by row out from the end, until a row lies wholly beyond the paint.
 */
function reachBehind(hole: Hole, card: Card, grown: number, way: 1 | -1): number {
  const step = grown / BEHIND_ROWS;
  for (let k = 1; k <= BEHIND_ROWS_MOST; k++) {
    const t = hole.half + step * k;
    let beyond = true;
    for (let j = 0; j < BEHIND_ACROSS; j++) {
      const v = hole.wide * ((2 * j) / (BEHIND_ACROSS - 1) - 1);
      const x = hole.x + hole.ux * t * way - hole.uy * v;
      const y = hole.y + hole.uy * t * way + hole.ux * v;
      const d = away(card, x, y);
      if (!(d > 0)) return 0;
      if (d > grown) continue;
      beyond = false;
      // The card's nearest place: back down the slope of the way out.
      const gx = (away(card, x + FOOT_STEP, y) - away(card, x - FOOT_STEP, y)) / (2 * FOOT_STEP);
      const gy = (away(card, x, y + FOOT_STEP) - away(card, x, y - FOOT_STEP)) / (2 * FOOT_STEP);
      if (!(Math.abs(Math.hypot(gx, gy) - 1) <= FOOT_SLACK)) return 0;
      const fx = x - gx * d - hole.x;
      const fy = y - gy * d - hole.y;
      if (Math.abs(fx * hole.ux + fy * hole.uy) > hole.half + FOOT_IN || Math.abs(-fx * hole.uy + fy * hole.ux) > hole.wide + FOOT_IN) return 0;
    }
    // One row more: the paint may end between this row's places.
    if (beyond) return step * (k + 1);
  }
  return 0;
}

/**
 * THE HOLE AS THE PAINT IS CUT BY IT: the rules' hole, made longer at an end that lies outside the card where
 * the growth of the paint behind that end marks no danger (`reachBehind`): so no piece of the mark's rim
 * stands alone behind a strip that ends between the rim's lines, and the strip's side lines run on to the
 * paint's end (tests/world/marks/strip-end.test.ts). PICK (game-plan/boss-cards/LA7-gloaming-glade.md l.53:
 * "left unfilled behind it ... the strip runs from the stone's far side to the toadstool ring"). NEVER LESS:
 * a hole that ends inside the card, one with the card's danger ahead of its end, and one that lies beside
 * the card are the rules' hole as it came, the same object. Numbers that are no numbers: as it came.
 */
export function behind(hole: Hole, card: Card, grown: number): Hole {
  if (!(grown > 0) || !Number.isFinite(grown)) return hole;
  const fore = reachBehind(hole, card, grown, 1);
  const back = reachBehind(hole, card, grown, -1);
  if (!(fore > 0) && !(back > 0)) return hole;
  if (!Number.isFinite(fore) || !Number.isFinite(back)) return hole;
  const move = (fore - back) / 2;
  return { ...hole, x: hole.x + hole.ux * move, y: hole.y + hole.uy * move, half: hole.half + (fore + back) / 2 };
}
