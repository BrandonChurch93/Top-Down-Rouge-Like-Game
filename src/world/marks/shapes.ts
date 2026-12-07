// The shapes of a mark, laid as the scene's unit shapes (src/contracts/world.ts, WorldSink.add). A card's
// shape is one of three: a round (a circle, or a ring with its hole), a lane (a capsule, or with `square`
// the rectangle that holds it) and a wedge (a sector, with or without a hole; a ring with an open gap is a
// wedge whose safe wedge is the gap).
//
// `fill` lays the shape grown by a length as pieces that touch and never lie over one another, so a
// translucent paint is laid once on every place. `stroke` lays a line of a width inward from the grown
// outline, as pieces that may lie over one another: it is for paint at full strength only.
// The offset is the true one, with round corners (GAME-PLAN-settings.md l.132): a hole and a safe wedge
// shrink by the same length, and one that closes is painted closed.
import type { WorldShape } from '../../contracts/world';

export type Card =
  | { readonly kind: 'round'; readonly x: number; readonly y: number; readonly r: number; readonly hole: number }
  | {
      readonly kind: 'lane'; readonly x: number; readonly y: number; readonly x2: number; readonly y2: number; readonly r: number; readonly square?: boolean;
      /**
       * Of a square-ended lane whose rectangle is said whole (src/scenes/level/footprint.ts, Lane: `half` and
       * `way`): how far the rectangle reaches along the lane beyond each of the two ends, and the way of its
       * length. Left out, the rectangle is the one that holds the capsule: it reaches `r` beyond each end, along
       * the line from the first end to the second. A rectangle shorter than wide has its two ends in one place
       * and reaches less than `r`.
       */
      readonly reach?: number; readonly way?: number;
    }
  | {
      readonly kind: 'wedge'; readonly x: number; readonly y: number; readonly r: number; readonly hole: number; readonly dir: number; readonly half: number; readonly ring?: boolean;
      /**
       * THE PRINT OF A BEAM'S FAN (the lead's order of Dec 6, 2026, 11:59 AM MT: "under the word sweep.beam
       * the printed fan is the plan s cone widened by half of part.wide a side and round about its point, the
       * rim not moved out"; src/sim/contract/marks.ts, inBeamPrint and markPadOf): of a cone with no hole,
       * narrower than a half turn, how far its two sides are moved out and how far it reaches round behind
       * its point, in L. The shape is then every place no farther than this from the fan and no farther from
       * its point than `r`; `fill` and `stroke` grow THAT shape (`padOf`). Left out, or on any other wedge:
       * the fan itself.
       */
      readonly pad?: number;
    };

/** One unit shape in a colour and a strength that the caller holds. */
export type Lay = (shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, p0?: number, p1?: number) => void;

const QUARTER = Math.PI / 4;
const HALF = Math.PI / 2;
// A share is laid in steps of this many to a whole, so that two marks of one card share one made shape.
const SHARE_STEPS = 4096;

/** A share of a radius held between 0 and 1, in the steps the made shapes are kept by. */
export function share(v: number): number {
  if (!(v > 0)) return 0;
  if (v >= 1) return 1;
  return Math.round(v * SHARE_STEPS) / SHARE_STEPS;
}

/**
 * How a wedge grown by `g` is built.
 * `pie`: no hole is left; the two sides meet at the apex, which is round.
 * `band`: a hole is left open and each side ends on it with a round corner.
 * `closing`: the safe wedge is narrower than twice `g` near the apex: it is painted closed there and opens
 * where it is wide enough.
 * `round`: the safe wedge closes wholly (GAME-PLAN-settings.md l.132): the shape is painted as a round.
 */
export type WedgeBuild = 'pie' | 'band' | 'closing' | 'round';

export function wedgeBuild(card: { r: number; hole: number; half: number }, g: number): WedgeBuild {
  if (card.half >= Math.PI) return 'round';
  const open = card.hole - g > 0;
  if (card.half <= HALF) return open ? 'band' : 'pie';
  const sin = Math.sin(Math.PI - card.half);
  if (card.r * sin <= g) return 'round';
  if (open && card.hole * sin >= g) return 'band';
  return 'closing';
}

/**
 * How far a wedge's two sides are moved out (Card, `pad`), where `fill` and `stroke` build its print: a cone
 * with no hole, narrower than a half turn, longer than the way its sides are moved, grown by no less than
 * nothing. 0 for every other: the wedge is built as without it.
 */
export function padOf(card: Extract<Card, { kind: 'wedge' }>, g: number): number {
  const pad = card.pad;
  if (pad === undefined || !(pad > 0) || !(g >= 0) || card.hole > 0 || !(card.half > 0) || !(card.half < HALF) || !(card.r > pad)) return 0;
  return pad;
}

/** The print of a beam's fan in its own lengths: how much farther round its rim runs at each side, and how long a side moved out is to where it meets the rim. */
function printOf(card: Extract<Card, { kind: 'wedge' }>, pad: number): { more: number; along: number } {
  return { more: Math.asin(pad / card.r), along: Math.sqrt(card.r * card.r - pad * pad) };
}

/**
 * The print of a beam's fan grown by `g`, in pieces that do not lie over one another and share each side
 * end for end (as `fill` parts a cone's):
 *   - about the point, the fan as far round as its rim runs (its half angle and `more`), parted at half the
 *     reach and at the reach, and its growth beyond the rim;
 *   - beside each side, the right triangle between the fan's point, the point moved out and the place the
 *     side moved out meets the rim: two `tri`s whose points meet on the middle of its long side, which lies
 *     on the fan's (so the parting at half the reach); then the growth's box along the side moved out, and
 *     its round corner at the rim, from the rim's way out to the side's;
 *   - behind the point, the round about it between the two sides' ways out, parted where the growth begins.
 */
function printFill(lay: Lay, card: Extract<Card, { kind: 'wedge' }>, pad: number, g: number, bands: Bands | null): void {
  const { x, y, r, dir, half } = card;
  const { more, along } = printOf(card, pad);
  const outer = r + g;
  const mid = r / 2;
  if (!(bands && bands(x, y, dir, half + more, g > 0 ? [0, mid, r, outer] : [0, mid, r]))) {
    lay('sector', x, y, mid, mid, dir, half + more, 0);
    lay('sector', x, y, r, r, dir, half + more, mid / r);
    if (g > 0) lay('sector', x, y, outer, outer, dir, half + more, r / outer);
  }
  for (const side of [-1, 1] as const) {
    const e = dir + side * half;
    const ux = Math.cos(e);
    const uy = Math.sin(e);
    const out = e + side * HALF;
    const nx = Math.cos(out);
    const ny = Math.sin(out);
    // The triangle's two: one on its short side (from the point to the point moved out), one on the side moved out.
    lay('tri', x + nx * (pad / 2) + ux * (along / 4), y + ny * (pad / 2) + uy * (along / 4), along / 2, pad, e);
    lay('tri', x + ux * (along / 2) + nx * (pad * 0.75), y + uy * (along / 2) + ny * (pad * 0.75), pad / 2, along, out + Math.PI);
    if (!(g > 0)) continue;
    lay('box', x + ux * (along / 2) + nx * (pad + g / 2), y + uy * (along / 2) + ny * (pad + g / 2), along, g, e);
    const turn = (HALF - more) / 2;
    lay('sector', x + ux * along + nx * pad, y + uy * along + ny * pad, g, g, e + side * (more + turn), turn, 0);
  }
  const back = HALF - half;
  lay('sector', x, y, pad, pad, dir + Math.PI, back, 0);
  if (g > 0) lay('sector', x, y, pad + g, pad + g, dir + Math.PI, back, pad / (pad + g));
}

/** A line of the width `w` inward from the outline of the print of a beam's fan grown by `g` (printFill). Its pieces may lie over one another. */
function printStroke(lay: Lay, card: Extract<Card, { kind: 'wedge' }>, pad: number, g: number, w: number): void {
  const { x, y, r, dir, half } = card;
  const { more, along } = printOf(card, pad);
  const outer = r + g;
  lay('sector', x, y, outer, outer, dir, half + more, share((outer - w) / outer));
  for (const side of [-1, 1] as const) {
    const e = dir + side * half;
    const ux = Math.cos(e);
    const uy = Math.sin(e);
    const out = e + side * HALF;
    const off = pad + g - w / 2;
    lay('box', x + ux * (along / 2) + Math.cos(out) * off, y + uy * (along / 2) + Math.sin(out) * off, along, w, e);
    if (!(g > 0)) continue;
    const turn = (HALF - more) / 2;
    lay('sector', x + ux * along + Math.cos(out) * pad, y + uy * along + Math.sin(out) * pad, g, g, e + side * (more + turn), turn, share((g - w) / g));
  }
  const round = pad + g;
  lay('sector', x, y, round, round, dir + Math.PI, HALF - half, share((round - w) / round));
}

/** Where along a side of a closing wedge the open part begins: the foot of the grown apex on the side. */
function closingFrom(half: number, g: number): number {
  return g / Math.tan(Math.PI - half);
}

/**
 * THE ISLAND OF A CLOSING WEDGE WHOSE HOLE STAYS OPEN under the growth `g` (wedgeBuild: `closing`, and the
 * hole less the growth above 0): the paint closes the safe wedge's mouth between the two corners where the
 * sides end on the hole, and the floor about the middle point stays bare: the round of the hole less the
 * growth and, toward the wedge, a point between the rounds of the growth about the two corners
 * (game-plan/GAME-PLAN-settings.md l.132: the footprint is the hit shape grown; a wedge that closes is
 * painted closed; tests/world/marks/closing-hole.test.ts). Null where no hole stays open.
 * Every length lies on the wedge's middle way, from the middle point of the band:
 *   `near`: where the two corners' rounds first meet, the island's point;
 *   `mid`: the place between the two corners;
 *   `far`: where the two rounds meet again;
 *   `tip`: the grown apex, where the two sides moved out meet.
 * `foot`: how far along a side the foot of the grown apex lies. `before`: the hole ends before that foot, so
 * the closed part runs on to the grown apex between the two sides moved out; else the sides moved out begin
 * beyond it, and the closed part ends round, at `far`.
 */
interface Island { b: number; foot: number; before: boolean; near: number; mid: number; far: number; tip: number }

function islandOf(card: Extract<Card, { kind: 'wedge' }>, g: number): Island | null {
  if (!(card.hole - g > 0)) return null;
  const b = Math.PI - card.half;
  const beside = card.hole * Math.sin(b);
  const mid = card.hole * Math.cos(b);
  const reach = Math.sqrt(Math.max(0, g * g - beside * beside));
  const foot = closingFrom(card.half, g);
  return { b, foot, before: card.hole <= foot, near: mid - reach, mid, far: mid + reach, tip: g / Math.sin(b) };
}

// A piece smaller than this (L) is not laid: two places that are one place but for the rounding of a sum.
const NO_SIZE = 1e-9;

/** A triangle with two equal sides, its point at p and its base from q to r. */
function pointed(lay: Lay, px: number, py: number, qx: number, qy: number, rx: number, ry: number): void {
  const mx = (qx + rx) / 2;
  const my = (qy + ry) / 2;
  const high = Math.hypot(px - mx, py - my);
  const base = Math.hypot(rx - qx, ry - qy);
  if (!(high > NO_SIZE) || !(base > NO_SIZE)) return;
  lay('tri', (px + mx) / 2, (py + my) / 2, high, base, Math.atan2(py - my, px - mx));
}

/** The piece of a round about x, y between the way to a and the way to b, the short way round, from the share `inner` of its radius `r` out. */
function slice(lay: Lay, x: number, y: number, r: number, ax: number, ay: number, bx: number, by: number, inner: number): void {
  const from = Math.atan2(ay - y, ax - x);
  let turn = Math.atan2(by - y, bx - x) - from;
  while (turn > Math.PI) turn -= Math.PI * 2;
  while (turn < -Math.PI) turn += Math.PI * 2;
  if (!(Math.abs(turn) * r > NO_SIZE)) return;
  lay('sector', x, y, r, r, from + turn / 2, Math.abs(turn) / 2, inner);
}

/**
 * The closed part of a closing wedge beside its island, on one side of the wedge's middle way, in pieces
 * that do not lie over one another and share every side end for end (closing-hole.test.ts):
 *   - the round of the growth about the corner c where the side ends on the hole, from the side's own line
 *     toward the middle point round to the island's point;
 *   - `before`: from there the floor between the side, the side moved out's first end and the middle way, as
 *     three triangles with a right corner (at the place between the corners, twice, and at the foot of the
 *     grown apex), each laid as two with two equal sides whose points meet on the middle of its long side;
 *     the round about the corner is parted at half its radius, where the first of them ends on it;
 *   - else: the triangle from the corner to the two places the rounds meet at, and the round about the
 *     corner from the farther of them on to the side moved out's first end.
 */
function closedBeside(lay: Lay, card: Extract<Card, { kind: 'wedge' }>, g: number, isle: Island, side: -1 | 1): void {
  const e = card.dir + side * card.half;
  const ux = Math.cos(e);
  const uy = Math.sin(e);
  const nx = Math.cos(e + side * HALF);
  const ny = Math.sin(e + side * HALF);
  const wx = -Math.cos(card.dir);
  const wy = -Math.sin(card.dir);
  const cx = card.x + ux * card.hole;
  const cy = card.y + uy * card.hole;
  const tx = card.x + wx * isle.near;
  const ty = card.y + wy * isle.near;
  if (!isle.before) {
    const fx = card.x + wx * isle.far;
    const fy = card.y + wy * isle.far;
    slice(lay, cx, cy, g, cx - ux, cy - uy, tx, ty, 0);
    pointed(lay, cx, cy, tx, ty, fx, fy);
    slice(lay, cx, cy, g, fx, fy, cx + nx, cy + ny, 0);
    return;
  }
  const hx = card.x + wx * isle.mid;
  const hy = card.y + wy * isle.mid;
  const gx = card.x + wx * isle.tip;
  const gy = card.y + wy * isle.tip;
  const fx = card.x + ux * isle.foot;
  const fy = card.y + uy * isle.foot;
  slice(lay, cx, cy, g / 2, cx - ux, cy - uy, tx, ty, 0);
  slice(lay, cx, cy, g, cx - ux, cy - uy, tx, ty, 1 / 2);
  // The middle of the way from the corner to the island's point, and of the way from the corner to the grown apex.
  const sx = (cx + tx) / 2;
  const sy = (cy + ty) / 2;
  const mx = (cx + gx) / 2;
  const my = (cy + gy) / 2;
  pointed(lay, sx, sy, cx, cy, hx, hy);
  pointed(lay, sx, sy, hx, hy, tx, ty);
  pointed(lay, mx, my, cx, cy, hx, hy);
  pointed(lay, mx, my, hx, hy, gx, gy);
  pointed(lay, mx, my, cx, cy, fx, fy);
  pointed(lay, mx, my, fx, fy, gx, gy);
}

/** Any triangle, for a line at full strength (its pieces may lie over one another): from the corner that faces its longest side, two with a right corner, each as two with two equal sides. */
function threeSided(lay: Lay, ax: number, ay: number, bx: number, by: number, cx: number, cy: number): void {
  const ab = Math.hypot(bx - ax, by - ay);
  const bc = Math.hypot(cx - bx, cy - by);
  const ca = Math.hypot(ax - cx, ay - cy);
  // p faces the longest side, from q to r.
  const [px, py, qx, qy, rx, ry] = bc >= ab && bc >= ca ? [ax, ay, bx, by, cx, cy] : ca >= ab ? [bx, by, cx, cy, ax, ay] : [cx, cy, ax, ay, bx, by];
  const vx = rx - qx;
  const vy = ry - qy;
  const long = vx * vx + vy * vy;
  if (!(long > NO_SIZE * NO_SIZE)) return;
  const t = ((px - qx) * vx + (py - qy) * vy) / long;
  const fx = qx + vx * t;
  const fy = qy + vy * t;
  for (const [ex, ey] of [[qx, qy], [rx, ry]] as const) {
    const mx = (px + ex) / 2;
    const my = (py + ey) / 2;
    pointed(lay, mx, my, fx, fy, px, py);
    pointed(lay, mx, my, fx, fy, ex, ey);
  }
}

/**
 * The edge line of the closed part of a closing wedge beside its island, on one side of the middle way: a
 * line of the width `w` inward from the round of the growth about the corner, from the side's own line
 * round to where the two corners' rounds meet (the island's edge toward the wedge); and where the closed
 * part ends round (not `before`), from where they meet again on to the side moved out's first end.
 * Where two rounds meet, the line of each ends on the middle way, not on the way from its corner: the bit
 * between the two is laid straight (`threeSided`), from the round's end to where the line's inner edge
 * meets the middle way, or to the place between the corners where it meets it nowhere.
 */
function closedLine(lay: Lay, card: Extract<Card, { kind: 'wedge' }>, g: number, w: number, isle: Island, side: -1 | 1): void {
  const e = card.dir + side * card.half;
  const ux = Math.cos(e);
  const uy = Math.sin(e);
  const wx = -Math.cos(card.dir);
  const wy = -Math.sin(card.dir);
  const cx = card.x + ux * card.hole;
  const cy = card.y + uy * card.hole;
  const beside = card.hole * Math.sin(isle.b);
  const thin = Math.max(g - w, 0);
  const inner = share(thin / g);
  // The place between the corners, and where the way from the corner to it crosses the line's inner edge.
  const hx = card.x + wx * isle.mid;
  const hy = card.y + wy * isle.mid;
  const kx = cx + ((hx - cx) / beside) * thin;
  const ky = cy + ((hy - cy) / beside) * thin;
  // How far from the place between the corners the line's inner edge meets the middle way: nowhere, 0.
  const reach = thin > beside ? Math.sqrt(thin * thin - beside * beside) : 0;
  const meet = (at: number, toward: -1 | 1): void => {
    // The round's end on the middle way, and that end on the line's inner edge.
    const tx = card.x + wx * at;
    const ty = card.y + wy * at;
    const ex = cx + ((tx - cx) / g) * thin;
    const ey = cy + ((ty - cy) / g) * thin;
    if (reach > 0) {
      threeSided(lay, ex, ey, tx, ty, card.x + wx * (isle.mid + toward * reach), card.y + wy * (isle.mid + toward * reach));
      return;
    }
    threeSided(lay, ex, ey, tx, ty, hx, hy);
    threeSided(lay, ex, ey, hx, hy, kx, ky);
  };
  slice(lay, cx, cy, g, cx - ux, cy - uy, card.x + wx * isle.near, card.y + wy * isle.near, inner);
  meet(isle.near, -1);
  if (isle.before) return;
  slice(lay, cx, cy, g, card.x + wx * isle.far, card.y + wy * isle.far, cx + Math.cos(e + side * HALF), cy + Math.sin(e + side * HALF), inner);
  meet(isle.far, 1);
}

/** A lane's length between its two ends, the way of that length, and how far its rectangle reaches beyond each end. */
export function laneFrame(card: Extract<Card, { kind: 'lane' }>): { len: number; turn: number; reach: number } {
  const dx = card.x2 - card.x;
  const dy = card.y2 - card.y;
  return {
    len: Math.hypot(dx, dy),
    turn: card.square && card.way !== undefined ? card.way : Math.atan2(dy, dx),
    reach: card.square && card.reach !== undefined ? Math.max(card.reach, 0) : card.r,
  };
}

// How many slices a round corner of a square-ended lane is cut into where a part of the lane ends inside it.
const CORNER_SLICES = 32;
// A grown end counts as whole where no more than this share of it is missing: the rounding of a sum.
const WHOLE_SLACK = 1e-9;

/**
 * How wide the paint of a square-ended lane grown by `g` is at a place along it, `at` from the card's first
 * end: the card's rectangle (the rectangle that holds the capsule, src/scenes/level/footprint.ts, laneOf)
 * grown as a true offset, so its four corners are quarters of a circle of the radius `g` (GAME-PLAN-
 * settings.md l.132: "as a true offset with round corners"; the manager's BUILD-36, Dec 3, 2026, 4:54 PM MT:
 * "the paint's corners are round, not square"). Nothing beyond its two painted ends.
 */
export function squareAcross(card: Extract<Card, { kind: 'lane' }>, g: number, at: number): number {
  const { len, reach } = laneFrame(card);
  const big = card.r + g;
  const out = reach + g;
  if (!(big > 0) || at < -out || at > len + out) return 0;
  if (!(g > 0)) return big * 2;
  const off = at < -reach ? -reach - at : at > len + reach ? at - len - reach : 0;
  return (card.r + Math.sqrt(Math.max(0, g * g - off * off))) * 2;
}

/**
 * The part of a square-ended lane grown by `g` that lies between two places along it, `from` and `to` from
 * the card's first end, in pieces that do not lie over one another: the whole of it from `-(reach + g)` to
 * the length and `reach + g` (laneFrame: the reach is `r` where the card says none). Where the part ends inside a round corner the corner is laid in slices that end
 * inside the round, none thinner than `thin`; a corner that is whole is laid as its true quarter circles.
 */
export function squareBand(lay: Lay, card: Extract<Card, { kind: 'lane' }>, g: number, from: number, to: number, thin: number): void {
  const big = card.r + g;
  if (!(big > 0)) return;
  const { len, turn, reach } = laneFrame(card);
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const a = Math.max(from, -(reach + g));
  const b = Math.min(to, len + reach + g);
  if (!(b > a)) return;
  const box = (x0: number, x1: number, across: number): void => {
    if (x1 > x0 && across > 0) lay('box', card.x + ux * ((x0 + x1) / 2), card.y + uy * ((x0 + x1) / 2), x1 - x0, across, turn);
  };
  if (!(g > 0)) {
    // Not grown, or drawn in: a rectangle, its corners square.
    box(a, b, big * 2);
    return;
  }
  // The two ends of the card's rectangle: between them the paint is as wide as the rectangle grown.
  const back = -reach;
  const far = len + reach;
  /** The grown end beyond a short side: the side's own strip and a quarter circle at each of its corners. */
  const end = (at: number, dir: number, x0: number, x1: number): void => {
    if (!(x1 > x0)) return;
    // Whole, but for what the sum of two lengths loses.
    if (x1 - x0 >= g * (1 - WHOLE_SLACK)) {
      box(x0, x1, card.r * 2);
      for (const side of [-1, 1]) lay('sector', card.x + ux * at - uy * card.r * side, card.y + uy * at + ux * card.r * side, g, g, turn + (dir > 0 ? 0 : Math.PI) + side * dir * QUARTER, QUARTER, 0);
      return;
    }
    const each = Math.max(g / CORNER_SLICES, thin);
    for (let x = x0; x < x1; x += each) {
      const y = Math.min(x + each, x1);
      const off = Math.max(Math.abs(x - at), Math.abs(y - at));
      box(x, y, (card.r + Math.sqrt(Math.max(0, g * g - off * off))) * 2);
    }
  };
  end(back, -1, a, Math.min(b, back));
  box(Math.max(a, back), Math.min(b, far), big * 2);
  end(far, 1, Math.max(a, far), b);
}

/**
 * How a cone's own pieces are laid where the sink cuts the cone (hole.ts, bandsOf): the parts of the circles
 * about x, y between each radius of `radii` and the next, within `half` to each side of the way `rot`, cut
 * as one. Gives false where nothing cuts them: the caller lays them as they came.
 */
export type Bands = (x: number, y: number, rot: number, half: number, radii: readonly number[]) => boolean;

/**
 * The shape grown by `g`, in pieces that do not lie over one another.
 * `bands`: for a sink that cuts the cone (hole.ts, cutting), how the cone's own pieces are laid through it.
 */
export function fill(lay: Lay, card: Card, g: number, bands: Bands | null = null): void {
  if (card.kind === 'round') {
    const outer = card.r + g;
    if (outer <= 0) return;
    lay('annulus', card.x, card.y, outer, outer, 0, share((card.hole - g) / outer));
    return;
  }
  if (card.kind === 'lane') {
    const big = card.r + g;
    if (big <= 0) return;
    const dx = card.x2 - card.x;
    const dy = card.y2 - card.y;
    const len = Math.hypot(dx, dy);
    const turn = Math.atan2(dy, dx);
    if (card.square) {
      // Square ends: the card's rectangle (the one that holds the capsule) grown as a true offset.
      squareBand(lay, card, g, -Infinity, Infinity, 0);
      return;
    }
    if (len > 0) lay('box', (card.x + card.x2) / 2, (card.y + card.y2) / 2, len, big * 2, turn);
    lay('half', card.x2, card.y2, big, big, turn);
    lay('half', card.x, card.y, big, big, turn + Math.PI);
    return;
  }
  const pad = padOf(card, g);
  if (pad > 0) {
    printFill(lay, card, pad, g, bands);
    return;
  }
  const build = wedgeBuild(card, g);
  const outer = card.r + g;
  if (outer <= 0) return;
  const inner = share((card.hole - g) / outer);
  if (build === 'round') {
    lay('annulus', card.x, card.y, outer, outer, 0, inner);
    return;
  }
  if (!(g > 0)) {
    lay('sector', card.x, card.y, outer, outer, card.dir, card.half, inner);
    return;
  }
  // A closing wedge whose hole stays open (islandOf): its closed part is laid beside the island, not over it.
  const isle = build === 'closing' ? islandOf(card, g) : null;
  const from = build === 'band' || (isle && !isle.before) ? card.hole : build === 'closing' ? closingFrom(card.half, g) : 0;
  if (isle && isle.before) {
    // Parted as below, and where the round about each corner ends on the side and is parted (closedBeside).
    const radii = [card.hole - g, card.hole - g / 2, card.hole, from, card.r, outer].filter((r, i, all) => i === 0 || r - all[i - 1]! > NO_SIZE);
    if (!(bands && bands(card.x, card.y, card.dir, card.half, radii))) {
      for (let i = 1; i < radii.length; i++) lay('sector', card.x, card.y, radii[i]!, radii[i]!, card.dir, card.half, radii[i - 1]! / radii[i]!);
    }
  } else if (card.r > from) {
    // PARTED where a side's strip begins and at the card's reach, so that the strip's box and its two round
    // corners each share a whole side with one piece, end for end: no piece ends on the middle of another's
    // side (tests/world/marks/fill-join.test.ts; the cause of single bare pixels along a side's join, as in
    // sweep.ts, cure b). Every end is laid at its true share: a step of `share` would part the pieces from
    // each other, and the innermost end from the round corner a side ends on the hole with.
    const low = from > 0 ? Math.max(0, (card.hole - g) / from) : 1;
    // Through a sink that cuts the cone the pieces are cut as one: a slice the cutter meets is laid straight
    // from the innermost circle to the outermost, so no straight side lies on a circle two of them share
    // (hole.ts, bands).
    if (!(bands && bands(card.x, card.y, card.dir, card.half, low < 1 ? [low * from, from, card.r, outer] : [from, card.r, outer]))) {
      if (low < 1) lay('sector', card.x, card.y, from, from, card.dir, card.half, low);
      lay('sector', card.x, card.y, card.r, card.r, card.dir, card.half, from / card.r);
      lay('sector', card.x, card.y, outer, outer, card.dir, card.half, card.r / outer);
    }
  } else lay('sector', card.x, card.y, outer, outer, card.dir, card.half, inner);
  for (const side of [-1, 1] as const) {
    const e = card.dir + side * card.half;
    const ux = Math.cos(e);
    const uy = Math.sin(e);
    // The side's normal away from the shape.
    const nx = Math.cos(e + side * HALF);
    const ny = Math.sin(e + side * HALF);
    const mid = (from + card.r) / 2;
    if (card.r > from) lay('box', card.x + ux * mid + nx * (g / 2), card.y + uy * mid + ny * (g / 2), card.r - from, g, e);
    // The round corner at the side's far end: a quarter of a disc between the side's line and its normal.
    lay('sector', card.x + ux * card.r, card.y + uy * card.r, g, g, e + side * QUARTER, QUARTER, 0);
    // The round corner where the side ends on the hole.
    if (build === 'band') lay('sector', card.x + ux * card.hole, card.y + uy * card.hole, g, g, e + side * (Math.PI - QUARTER), QUARTER, 0);
  }
  if (build === 'pie') {
    // The round apex: the part of a disc about it between the two normals, behind the shape.
    const back = HALF - card.half;
    if (back > 0) lay('sector', card.x, card.y, g, g, card.dir + Math.PI, back, 0);
    return;
  }
  if (isle) {
    closedBeside(lay, card, g, isle, -1);
    closedBeside(lay, card, g, isle, 1);
    return;
  }
  if (build === 'closing') kite(lay, card.x, card.y, card.dir, Math.PI - card.half, g);
}

/**
 * The closed part of a safe wedge of the half angle `b` whose apex is at x, y and which opens away from
 * `dir`: a kite from the apex to the apex grown by `g`, as two triangles on the chord between the feet of
 * the grown apex on the two sides.
 */
function kite(lay: Lay, x: number, y: number, dir: number, b: number, g: number): void {
  const cx = -Math.cos(dir);
  const cy = -Math.sin(dir);
  const chord = 2 * g * Math.cos(b);
  const near = (g * Math.cos(b) * Math.cos(b)) / Math.sin(b);
  const far = g * Math.sin(b);
  lay('tri', x + cx * (near / 2), y + cy * (near / 2), near, chord, dir);
  lay('tri', x + cx * (near + far / 2), y + cy * (near + far / 2), far, chord, dir + Math.PI);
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

/** Every straight three-sided bit laid through `lay` is laid out over its neighbours by `lap` (`lapped`); every other piece as it comes. */
function bitsOver(lay: Lay, lap: number, most: number): Lay {
  if (!(lap > 0)) return lay;
  return (shape, x, y, sx, sy, rot, p0, p1) => {
    if (shape !== 'tri') return lay(shape, x, y, sx, sy, rot, p0, p1);
    const [gx, gy, gsx, gsy] = lapped('tri', x, y, sx, sy, rot, lap, most);
    lay(shape, gx, gy, gsx, gsy, rot, p0, p1);
  };
}

/**
 * A line of the width `w` inward from the outline of the shape grown by `g`. Its pieces may lie over one another.
 * `lap`, `most` (the cut's own: paint.ts, lapOf; numbers.ts STRIP): where the line of a closing wedge with an
 * open hole is laid in straight bits (closedLine; the kite beside them), each bit is laid out over its
 * neighbours by `lap`, no corner further than `most` (tests/world/marks/line-lap.test.ts): a corner of one
 * bit lies on the middle of its neighbour's side there, and the two parted by a share of a pixel on the
 * card. No other piece of any line is moved: every other meets its neighbour corner for corner.
 */
export function stroke(lay: Lay, card: Card, g: number, w: number, lap = 0, most = 0): void {
  if (!(w > 0)) return;
  if (card.kind === 'round') {
    roundStroke(lay, card.x, card.y, card.r, card.hole, g, w);
    return;
  }
  if (card.kind === 'lane') {
    const big = card.r + g;
    if (big <= 0) return;
    const dx = card.x2 - card.x;
    const dy = card.y2 - card.y;
    const len = Math.hypot(dx, dy);
    const turn = Math.atan2(dy, dx);
    const inner = share((big - w) / big);
    if (card.square) {
      const frame = laneFrame(card);
      const ux = Math.cos(frame.turn);
      const uy = Math.sin(frame.turn);
      const mx = (card.x + card.x2) / 2;
      const my = (card.y + card.y2) / 2;
      // Half the rectangle's length, and half the length of the outline grown.
      const h = len / 2 + frame.reach;
      const out = h + g;
      if (!(out > 0)) return;
      // A line is no wider than the way to the middle: wider, it would come out past the far outline.
      const across = Math.min(w, big);
      const beside = Math.min(w, out);
      const off = big - across / 2;
      const along = out - beside / 2;
      if (!(g > 0)) {
        // Not grown, or drawn in: the outline is a rectangle, its corners square.
        for (const side of [-1, 1]) {
          lay('box', mx - uy * off * side, my + ux * off * side, out * 2, across, frame.turn);
          if (big > across) lay('box', mx + ux * along * side, my + uy * along * side, beside, (big - across) * 2, frame.turn);
        }
        return;
      }
      // Grown: a line beside each side of the card's rectangle, as long as the side, and at each corner a
      // quarter of a ring about it. A line wider than the growth reaches into the rectangle, where the
      // lines of two sides lie over one another at the corner.
      const corner = share((g - w) / g);
      const turn = frame.turn;
      for (const side of [-1, 1]) {
        if (h > 0) lay('box', mx - uy * off * side, my + ux * off * side, h * 2, across, turn);
        if (card.r > 0) lay('box', mx + ux * along * side, my + uy * along * side, beside, card.r * 2, turn);
        for (const end of [-1, 1]) {
          lay('sector', mx + ux * h * end - uy * card.r * side, my + uy * h * end + ux * card.r * side, g, g, turn + (end > 0 ? 0 : Math.PI) + side * end * QUARTER, QUARTER, corner);
        }
      }
      return;
    }
    if (len > 0) {
      const nx = -dy / len;
      const ny = dx / len;
      const off = big - w / 2;
      for (const side of [-1, 1]) lay('box', (card.x + card.x2) / 2 + nx * off * side, (card.y + card.y2) / 2 + ny * off * side, len, w, turn);
    }
    lay('sector', card.x2, card.y2, big, big, turn, HALF, inner);
    lay('sector', card.x, card.y, big, big, turn + Math.PI, HALF, inner);
    return;
  }
  const pad = padOf(card, g);
  if (pad > 0) {
    printStroke(lay, card, pad, g, w);
    return;
  }
  const build = wedgeBuild(card, g);
  if (build === 'round') {
    roundStroke(lay, card.x, card.y, card.r, card.hole, g, w);
    return;
  }
  const outer = card.r + g;
  if (outer <= 0) return;
  lay('sector', card.x, card.y, outer, outer, card.dir, card.half, share((outer - w) / outer));
  const hole = card.hole - g;
  if (hole > 0) lay('sector', card.x, card.y, hole + w, hole + w, card.dir, card.half, share(hole / (hole + w)));
  if (!(g > 0)) {
    // Not grown: the two sides are lines on the card's own sides.
    for (const side of [-1, 1] as const) {
      const e = card.dir + side * card.half;
      const mid = (Math.max(card.hole, 0) + card.r) / 2;
      const nx = Math.cos(e - side * HALF);
      const ny = Math.sin(e - side * HALF);
      lay('box', card.x + Math.cos(e) * mid + nx * (w / 2), card.y + Math.sin(e) * mid + ny * (w / 2), card.r - Math.max(card.hole, 0), w, e);
    }
    return;
  }
  const corner = share((g - w) / g);
  const isle = build === 'closing' ? islandOf(card, g) : null;
  const from = build === 'band' || (isle && !isle.before) ? card.hole : build === 'closing' ? closingFrom(card.half, g) : 0;
  for (const side of [-1, 1] as const) {
    const e = card.dir + side * card.half;
    const ux = Math.cos(e);
    const uy = Math.sin(e);
    const nx = Math.cos(e + side * HALF);
    const ny = Math.sin(e + side * HALF);
    const mid = (from + card.r) / 2;
    const off = g - w / 2;
    if (isle) closedLine(bitsOver(lay, lap, most), card, g, w, isle, side);
    if (card.r > from) lay('box', card.x + ux * mid + nx * off, card.y + uy * mid + ny * off, card.r - from, w, e);
    lay('sector', card.x + ux * card.r, card.y + uy * card.r, g, g, e + side * QUARTER, QUARTER, corner);
    if (build === 'band') lay('sector', card.x + ux * card.hole, card.y + uy * card.hole, g, g, e + side * (Math.PI - QUARTER), QUARTER, corner);
  }
  if (build === 'pie') {
    const back = HALF - card.half;
    if (back > 0) lay('sector', card.x, card.y, g, g, card.dir + Math.PI, back, corner);
  }
  if (build === 'closing' && !(isle && !isle.before)) {
    // Where the two lines meet at the grown apex: the same kite, as small as the line is wide.
    const b = Math.PI - card.half;
    const thin = Math.min(w, g);
    const at = (g - thin) / Math.sin(b);
    kite(isle ? bitsOver(lay, lap, most) : lay, card.x - Math.cos(card.dir) * at, card.y - Math.sin(card.dir) * at, card.dir, b, thin);
  }
}

function roundStroke(lay: Lay, x: number, y: number, r: number, hole: number, g: number, w: number): void {
  const outer = r + g;
  if (outer <= 0) return;
  lay('annulus', x, y, outer, outer, 0, share((outer - w) / outer));
  const open = hole - g;
  if (open > 0) lay('annulus', x, y, open + w, open + w, 0, share(open / (open + w)));
}

// How far a line of straight pieces may lie off its circle, as a share of the line's width.
const ARC_OFF = 1 / 8;
const ARC_STEP_MOST = Math.PI / 12;

/**
 * A piece of a circle as a line of the width `w` whose middle lies at the radius `r`, from the angle `from`
 * to the angle `to`: straight pieces of the static shape `box`, so a line that moves makes no shape of its
 * own. The pieces lie over one another at their joints: for paint at full strength only.
 */
export function arcLine(lay: Lay, x: number, y: number, r: number, from: number, to: number, w: number): void {
  const span = to - from;
  if (!(r > 0) || !(span > 0) || !(w > 0)) return;
  const tol = Math.min(w * ARC_OFF, r);
  const step = Math.min(ARC_STEP_MOST, 2 * Math.acos(1 - tol / r));
  const n = Math.max(1, Math.ceil(span / step));
  const each = span / n;
  const len = 2 * (r + w / 2) * Math.sin(each / 2);
  for (let i = 0; i < n; i++) {
    const a = from + each * (i + 0.5);
    lay('box', x + Math.cos(a) * r, y + Math.sin(a) * r, len, w, a + HALF);
  }
}
