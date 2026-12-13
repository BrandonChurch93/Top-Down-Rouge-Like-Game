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
  const gap = build === 'closing' ? holeGap(card, g) : null;
  if (gap) {
    gapFill(lay, card, g, gap, bands);
    return;
  }
  const from = build === 'band' ? card.hole : build === 'closing' ? closingFrom(card.half, g) : 0;
  if (card.r > from) {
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
  if (build === 'closing') kite(lay, card.x, card.y, card.dir, Math.PI - card.half, g);
}

// A side's strip reaches the gap's middle line where it is wider than the way there by more than this share of it: the rounding of a sum.
const GAP_SLACK = 1e-9;

/**
 * THE GAP OF A CLOSING WEDGE WITH A HOLE (the keeper's row O2707): wider than a half turn, the gap between
 * the two sides narrower at the hole's rim than twice the growth. The two sides begin at the hole's rim,
 * each at its corner; the gap is painted where a place is no farther than `g` from a side, corner and all,
 * and no nearer the point: a hole wider than the growth stays open, with the part of the gap beside it.
 * `b`: the gap's half angle. `h`: how far a corner stands off the gap's middle line. `q`: the way from a
 * corner to the middle line straight off its side. `deep`: how far along the middle line, each way from the
 * foot of a corner, the round about that corner reaches. `alpha`: the angle at a corner between the way to
 * that foot and the way to where its round meets the middle line.
 * `meets`: the strip grown off a side at its corner reaches the middle line (`q` is less than `g`): the two
 * strips are one from the corners on, to the grown apex, as on a wedge with no hole. Else each strip is as
 * broad as the growth from its corner on, and the two rounds about the corners close the gap between them.
 * `from`: where along a side its strip is as broad as the growth: the foot of the grown apex, or the corner.
 * Null for every other wedge, and for one whose hole the growth shuts and whose strips meet: that one's
 * shape is a wedge's with no hole.
 */
export interface HoleGap { readonly b: number; readonly h: number; readonly q: number; readonly deep: number; readonly alpha: number; readonly meets: boolean; readonly from: number }

export function holeGap(card: { r: number; hole: number; half: number }, g: number): HoleGap | null {
  if (!(g > 0) || !(card.hole > 0) || wedgeBuild(card, g) !== 'closing') return null;
  const b = Math.PI - card.half;
  const h = card.hole * Math.sin(b);
  const q = card.hole * Math.tan(b);
  const meets = g - q > g * GAP_SLACK;
  // The hole shut by the growth and the strips one from the corners on: the shape of a wedge with no hole.
  if (meets && !(card.hole - g > 0)) return null;
  return { b, h, q, deep: Math.sqrt(Math.max(0, g * g - h * h)), alpha: Math.acos(Math.min(1, h / g)), meets, from: meets ? closingFrom(card.half, g) : card.hole };
}

/**
 * The fill of such a wedge, in pieces that do not lie over one another and share every side end for end
 * (tests/world/marks/fill-join.test.ts):
 *   - the cone's own angle, from the hole grown inward to the reach grown outward, parted at the hole, at
 *     `from` and at the reach (and, where the strips meet, at the reach and `q`);
 *   - off each side into the gap: where the strips meet, a strip `q` broad from the corner to the reach and
 *     beside it one from `q` to `g` broad from `from` to the reach, each with its part of the round corner
 *     beyond the reach, and between the two inner strips the kite from where they meet to the grown apex;
 *     else one strip `g` broad from the corner to the reach, its round corner beyond the reach, and at the
 *     hole's corner the part of the round about it from the strip's end to the middle line;
 *   - about each corner, the part of its round from the side's own line toward the point to the middle line;
 *   - between the two corners, two triangles on the line from corner to corner: one to where the rounds
 *     meet on the middle line toward the point, one to where the strips (or the rounds) meet away from it.
 */
function gapFill(lay: Lay, card: Extract<Card, { kind: 'wedge' }>, g: number, gap: HoleGap, bands: Bands | null): void {
  const { q, meets, from } = gap;
  const outer = card.r + g;
  const open = Math.max(0, card.hole - g);
  const radii = meets ? [open, card.hole, from, card.r, card.r + q, outer] : [open, card.hole, card.r, outer];
  if (!(bands && bands(card.x, card.y, card.dir, card.half, radii))) {
    for (let i = 0; i + 1 < radii.length; i++) lay('sector', card.x, card.y, radii[i + 1]!, radii[i + 1]!, card.dir, card.half, radii[i]! / radii[i + 1]!);
  }
  for (const side of [-1, 1] as const) {
    const e = card.dir + side * card.half;
    const ux = Math.cos(e);
    const uy = Math.sin(e);
    // The side's normal away from the shape, into the gap.
    const nx = Math.cos(e + side * HALF);
    const ny = Math.sin(e + side * HALF);
    /** A box of a side: from `a` to `z` along it, from `near` to `far` off it. */
    const box = (a: number, z: number, near: number, far: number): void => {
      lay('box', card.x + ux * ((a + z) / 2) + nx * ((near + far) / 2), card.y + uy * ((a + z) / 2) + ny * ((near + far) / 2), z - a, far - near, e);
    };
    const rx = card.x + ux * card.r;
    const ry = card.y + uy * card.r;
    if (meets) {
      box(from, card.r, 0, q);
      box(from, card.r, q, g);
      lay('sector', rx, ry, q, q, e + side * QUARTER, QUARTER, 0);
      lay('sector', rx, ry, g, g, e + side * QUARTER, QUARTER, q / g);
    } else {
      box(card.hole, card.r, 0, g);
      lay('sector', rx, ry, g, g, e + side * QUARTER, QUARTER, 0);
    }
  }
  gapNear(lay, card, g, gap);
}

/**
 * The pieces of such a wedge's fill that lie in the gap short of `from` (gapFill, the same words): off each
 * side the strip from the corner to `from` (where the strips meet) or the part of the corner's round away
 * from the point (where they do not); the part of each corner's round toward the point; the two triangles
 * between the corners; the kite to the grown apex. All of them lie between the two sides' own lines. For a
 * painter that lays them as far as a growing fill has come (paint.ts, front).
 */
export function gapNear(lay: Lay, card: Extract<Card, { kind: 'wedge' }>, g: number, gap: HoleGap): void {
  const { b, h, q, deep, alpha, meets, from } = gap;
  // The part of a corner's round toward the point, and (where the strips do not meet) the part away from it.
  const back = HALF - b - alpha;
  const fore = b - alpha;
  for (const side of [-1, 1] as const) {
    const e = card.dir + side * card.half;
    const ux = Math.cos(e);
    const uy = Math.sin(e);
    const cx = card.x + ux * card.hole;
    const cy = card.y + uy * card.hole;
    if (meets) {
      const mid = (card.hole + from) / 2;
      lay('box', card.x + ux * mid + Math.cos(e + side * HALF) * (q / 2), card.y + uy * mid + Math.sin(e + side * HALF) * (q / 2), from - card.hole, q, e);
    } else if (fore > 0) lay('sector', cx, cy, g, g, e + Math.PI - side * (HALF - fore / 2), fore / 2, 0);
    if (back > 0) lay('sector', cx, cy, g, g, e + Math.PI - side * (back / 2), back / 2, 0);
  }
  // The gap's middle line, away from the cone, and the foot of the two corners on it.
  const mx = -Math.cos(card.dir);
  const my = -Math.sin(card.dir);
  const foot = card.hole * Math.cos(b);
  const away = meets ? h * Math.tan(b) : deep;
  // Toward the point: to where the rounds meet, or (the hole shut by the growth) to the point itself.
  const toward = Math.min(deep, foot);
  if (toward > 0) lay('tri', card.x + mx * (foot - toward / 2), card.y + my * (foot - toward / 2), toward, h * 2, card.dir);
  lay('tri', card.x + mx * (foot + away / 2), card.y + my * (foot + away / 2), away, h * 2, card.dir + Math.PI);
  if (meets) kite(lay, card.x + mx * (card.hole / Math.cos(b)), card.y + my * (card.hole / Math.cos(b)), card.dir, b, g - q);
}

/** How far from the point the pieces of `gapNear` reach: a fill that has come so far has them whole. */
export function gapReach(card: { hole: number }, g: number, gap: HoleGap): number {
  return gap.meets ? g / Math.sin(gap.b) : Math.hypot(card.hole, g);
}

/**
 * How far round from a side of such a wedge, into the gap, the grown shape reaches on the circle of the
 * radius `rho` about the point: the breadth of the side's strip there, or of the round about the side's
 * nearer end. No less than the gap's half angle where the gap is shut on that circle.
 */
export function gapTurn(card: { r: number; hole: number }, g: number, rho: number): number {
  if (!(rho > 0)) return card.hole <= g ? Math.PI : 0;
  const about = (at: number): number => {
    const c = (rho * rho + at * at - g * g) / (2 * rho * at);
    return c >= 1 ? 0 : c <= -1 ? Math.PI : Math.acos(c);
  };
  const along = rho * rho - g * g;
  if (along >= card.hole * card.hole && along <= card.r * card.r) return Math.asin(g / rho);
  return about(along < card.hole * card.hole ? card.hole : card.r);
}

/**
 * The closed part of a safe wedge of the half angle `b` whose apex is at x, y and which opens away from
 * `dir`: a kite from the apex to the apex grown by `g`, as two triangles on the chord between the feet of
 * the grown apex on the two sides.
 */
export function kite(lay: Lay, x: number, y: number, dir: number, b: number, g: number): void {
  const cx = -Math.cos(dir);
  const cy = -Math.sin(dir);
  const chord = 2 * g * Math.cos(b);
  const near = (g * Math.cos(b) * Math.cos(b)) / Math.sin(b);
  const far = g * Math.sin(b);
  lay('tri', x + cx * (near / 2), y + cy * (near / 2), near, chord, dir);
  lay('tri', x + cx * (near + far / 2), y + cy * (near + far / 2), far, chord, dir + Math.PI);
}

/** A line of the width `w` inward from the outline of the shape grown by `g`. Its pieces may lie over one another. */
export function stroke(lay: Lay, card: Card, g: number, w: number): void {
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
  // A closing wedge whose hole stays open: the outline goes about the hole's two corners (holeGap).
  const gap = holeGap(card, g);
  const from = gap ? gap.from : build === 'band' ? card.hole : build === 'closing' ? closingFrom(card.half, g) : 0;
  for (const side of [-1, 1] as const) {
    const e = card.dir + side * card.half;
    const ux = Math.cos(e);
    const uy = Math.sin(e);
    const nx = Math.cos(e + side * HALF);
    const ny = Math.sin(e + side * HALF);
    const mid = (from + card.r) / 2;
    const off = g - w / 2;
    if (card.r > from) lay('box', card.x + ux * mid + nx * off, card.y + uy * mid + ny * off, card.r - from, w, e);
    lay('sector', card.x + ux * card.r, card.y + uy * card.r, g, g, e + side * QUARTER, QUARTER, corner);
    if (build === 'band') lay('sector', card.x + ux * card.hole, card.y + uy * card.hole, g, g, e + side * (Math.PI - QUARTER), QUARTER, corner);
    if (gap) {
      // The round about the corner: from the side's own line toward the point to the gap's middle line, and
      // (where the two sides' lines do not meet) from the line's end at the corner to the middle line.
      const back = HALF - gap.b - gap.alpha;
      const fore = gap.b - gap.alpha;
      if (back > 0) lay('sector', card.x + ux * card.hole, card.y + uy * card.hole, g, g, e + Math.PI - side * (back / 2), back / 2, corner);
      if (!gap.meets && fore > 0) lay('sector', card.x + ux * card.hole, card.y + uy * card.hole, g, g, e + Math.PI - side * (HALF - fore / 2), fore / 2, corner);
    }
  }
  if (gap) {
    // Where two rounds meet on the middle line the outline turns inward, and the two lines about the
    // corners end there on the ways to their corners: between those ways, the line's part as a kite from
    // that place to where the lines' inner edges meet on the middle line. Its two inner sides are straight
    // where the true ones are round. A line wider than the rounds reach across the middle line is laid
    // there as wide as they reach.
    const inner = Math.max(g - w, gap.h);
    const foot = card.hole * Math.cos(gap.b);
    const mx = -Math.cos(card.dir);
    const my = -Math.sin(card.dir);
    const chord = 2 * gap.h * (1 - inner / g);
    const tip = gap.deep * (1 - inner / g);
    const tail = (gap.deep * inner) / g - Math.sqrt(Math.max(0, inner * inner - gap.h * gap.h));
    for (const way of [-1, 1] as const) {
      // Toward the point (the hole open, and the gap beside it), and away from it (the lines not meeting).
      if (way < 0 ? !(foot - gap.deep > 0) : gap.meets) continue;
      if (!(chord > 0) || !(tip > 0)) continue;
      const at = foot + way * ((gap.deep * inner) / g);
      const turn = way > 0 ? card.dir + Math.PI : card.dir;
      lay('tri', card.x + mx * (at + (way * tip) / 2), card.y + my * (at + (way * tip) / 2), tip, chord, turn);
      if (tail > 0) lay('tri', card.x + mx * (at - (way * tail) / 2), card.y + my * (at - (way * tail) / 2), tail, chord, turn + Math.PI);
    }
  }
  if (build === 'pie') {
    const back = HALF - card.half;
    if (back > 0) lay('sector', card.x, card.y, g, g, card.dir + Math.PI, back, corner);
  }
  if (build === 'closing' && (!gap || gap.meets)) {
    // Where the two lines meet at the grown apex: the same kite, as small as the line is wide.
    const b = Math.PI - card.half;
    const thin = Math.min(w, g);
    const at = (g - thin) / Math.sin(b);
    kite(lay, card.x - Math.cos(card.dir) * at, card.y - Math.sin(card.dir) * at, card.dir, b, thin);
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
 * The most a line of straight pieces (arcLine, the same words) stands off its circle: a piece's middle lies
 * on the circle and its two ends stand OUTSIDE it, so toward a piece's ends the line's inner edge as laid
 * lies farther out than the true one, by less than this. For a painter that hides a thing under the line's
 * inner part (paint.ts, front: the bare ends of a grown side's strips).
 */
export function arcOff(r: number, w: number, fine = w): number {
  if (!(r > 0) || !(w > 0)) return 0;
  return Math.min((fine > 0 && fine < w ? fine : w) * ARC_OFF, r);
}

/**
 * A piece of a circle as a line of the width `w` whose middle lies at the radius `r`, from the angle `from`
 * to the angle `to`: straight pieces of the static shape `box`, so a line that moves makes no shape of its
 * own. The pieces lie over one another at their joints: for paint at full strength only. `fine`: the breadth
 * the line's trueness is reckoned by, where it is less than the line's own (a broad dark band about small
 * pale things: toll.ts): the pieces are then as short as a line of that breadth would have them.
 */
export function arcLine(lay: Lay, x: number, y: number, r: number, from: number, to: number, w: number, fine = w): void {
  const span = to - from;
  if (!(r > 0) || !(span > 0) || !(w > 0)) return;
  const tol = arcOff(r, w, fine);
  const step = Math.min(ARC_STEP_MOST, 2 * Math.acos(1 - tol / r));
  const n = Math.max(1, Math.ceil(span / step));
  const each = span / n;
  const len = 2 * (r + w / 2) * Math.sin(each / 2);
  for (let i = 0; i < n; i++) {
    const a = from + each * (i + 0.5);
    lay('box', x + Math.cos(a) * r, y + Math.sin(a) * r, len, w, a + HALF);
  }
}
