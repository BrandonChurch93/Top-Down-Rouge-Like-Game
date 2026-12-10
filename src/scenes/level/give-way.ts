// How a standing solid gives way to what lies behind it (the lead's rulings of Dec 4, 2026: 12:17 PM MT,
// BUILD-57, point 9, "It is the solid that gives way, never the mark or the body"; and 2:18 PM MT, by outcome):
//  (1) "THE FOOT OF A SOLID IS NEVER THINNED ... What gives way is the part of the picture that stands ABOVE
//      the foot ... the foot, the part of the picture over the solid's own ground shape, stays whole ... for
//      a pillar and a stone the line is yours, from the solid's ground shape, no painter asked. If a hard
//      line shows where the two meet, a ramp of two or three steps."
//  (2) "A LONG SOLID GIVES WAY ONLY WHERE THE THING BEHIND IT LIES, never along its whole length ... each
//      part thinned by what lies behind that part, with a step or two of ramp at the ends."
//  (4) "A FADE, in and out, by ticks so that every picture rate and a replay draw the same."
// This file holds what a solid keeps for that from tick to tick and the arithmetic on it; what lies behind
// a solid is the model's to say (model.ts, decideGives), and the picture is cut by the table (table.ts,
// layItem). Pure: no clock, nothing of the machine.
import type { SolidShape } from '../../sim/contract/index';

/**
 * The steps of the ramp between the foot, which is whole, and the part over it that gives way: the lead's
 * "a ramp of two or three steps". The scene's own drawing fineness, no number of the game.
 */
export const FOOT_RAMP_STEPS = 3;
/**
 * How high one step of that ramp is, as a share of the solid's own radius (the foot's half depth): the
 * three together are as high as three quarters of the half depth of the foot they end on. The scene's own
 * drawing fineness, no number of the game.
 */
export const FOOT_RAMP_STEP_OF_RADIUS = 1 / 4;
/**
 * The steps of the ramp at each end of the stretch of a long solid that gives way: the lead's "a step or two
 * of ramp at the ends". The scene's own drawing fineness, no number of the game.
 */
export const END_RAMP_STEPS = 2;

/**
 * THE SLIVER (the mapper's row O1264; the lead's sc167 of Dec 10, 2026, 4:45 AM MT, point 5: "a body of which
 * only a sliver shows counts as hidden and the solid gives way. The measure is yours: ONE named number on the
 * draw side, a share of the bodys drawn pixels; no number of the rules moves"): the share of a body's picture
 * that may show beside a standing solid or over its top and the body still counts as hidden, so that the
 * solid gives way to it (model.ts, bodyHidden; shownShare below).
 * FIXED BY THE LEAD from the sheet of Dec 10, 5:29 AM MT (sc168 of 5:43 AM MT, point 1: "MY WORD ON THE
 * NUMBER: 0.45 ... at 0.25 the stone stands whole over a foe of whom 432 of 2,732 painted pixels show, a
 * sliver of his back, and a player does not read him; at 0.45 it gives way for him; at 0.65 it would give
 * way also where 1,250 of 2,745 show, which thins the stones too often"). Before it, nothing: the letter of
 * the ruling of Dec 4, 2026, 2:18 PM MT, point 3 ("only when NO part of its picture shows"). A model takes
 * another for a test and a dev page's sheet (SceneModel.bodySliverShare).
 * PICK (the scene holds no outline of a body's picture): the share is reckoned on the body's picture as the
 * scene takes it, a box (model.ts, bodyBox), not on its painted pixels; a mane or a horn that shows is a
 * smaller share of the pixels than of the box. To undo: an outline of the body from its painter.
 * The scene's own drawing rule, no number of the game.
 */
export const BODY_SLIVER_SHARE = 0.45;

/**
 * What a standing solid keeps to give way by.
 * The picture is cut across in `n` columns from `left`, each `width` wide: one for a round solid, which gives
 * way whole across; for a long one (a capsule) as many as its picture is wide in its own radius.
 * PICK (the ruling says "drawn in parts along its length" and no width of a part): a part as wide as the
 * solid's radius, half its depth, a length the state holds. To undo: columnsOf.
 * The columns run across the solid's picture as its painter lays it: where the picture is turned, they are
 * turned with it (the frame of `rot`), so the pieces are pieces of the painted picture, edge to edge.
 */
export interface GiveWay {
  /** The solid's id, and the tick it was last decided at. */
  id: number;
  tick: number;
  /** Whether a painter lays a picture for it: a stand-in is its foot alone and never gives way. */
  painted: boolean;
  /**
   * How many pictures its painter lays for it. Which of them stand each frame's own word says
   * (src/contracts/world.ts, FrameStand.lies; measure.ts, turnedBoxOf); of those that say nothing the last
   * is the solid itself, and those before it lie on the ground under it (a painted shadow) and are neither
   * cut nor thinned (a PICK there).
   */
  pictures: number;
  /**
   * Of the pictures that say nothing: how many, counted from the first picture laid, lie on the ground and
   * are neither cut nor thinned: all but the last, or none where every picture stands (a raised row:
   * model.ts, decideGives, allStand). A picture whose frame says its word is read by the word (table.ts, cutBy).
   */
  flat: number;
  /**
   * The frame everything below is measured in: the ground turned by `rot` about the solid's place (px, py),
   * as its painter turns its picture (a wall is painted in a few ways and turned by what is left; a round
   * solid's picture is not turned, and the frame is then the ground itself). `cos` and `sin` are of `rot`.
   */
  px: number; py: number; rot: number; cos: number; sin: number;
  /** The box of its picture in that frame (measure.ts, turnedBoxOf), or of its foot where no painter lays one, in L. */
  x0: number; y0: number; x1: number; y1: number;
  left: number;
  width: number;
  n: number;
  /** The radius of the solid's ground shape: the ramp over the foot is measured by it. */
  r: number;
  /**
   * What stands of the solid, as far as the scene can tell it from the rules' ground shape and the measured
   * picture: from `footLeft` to `footRight` (the reach of its ground shape across the frame), and over each
   * column's foot as high as `high`: how far the picture's top stands over the highest top of the foot.
   * PICK, for a picture that says no tops (`strips` 0; the scene then knows a picture's box and not its
   * outline): the solid is taken as its ground shape raised by that height, so the clear corners of a
   * picture's box, beside the solid and over the low end of a wall painted askew, hide nothing and give way
   * to nothing.
   */
  footLeft: number;
  footRight: number;
  high: number;
  /**
   * THE PAINTED TOPS (the mapper's row O1261; src/contracts/world.ts, FrameStand.top), where the solid's one
   * standing picture says them (measure.ts, TurnedBox.top): `strips` equal strips across the picture's box
   * from `x0` to `x1`, and for each the y in the frame where the paint that hides begins (`y1` where the
   * strip holds none). The solid is then no more than is painted of it, strip by strip, and `high` is not
   * read. 0 strips: the pack says none, and the pick above stands.
   * `columnTop`: for each column, the highest of the tops of the strips it reaches into.
   */
  strips: number;
  stripTop: number[];
  columnTop: number[];
  /** For each column, the y of the foot's top (footTop): the picture from there down is never thinned. */
  line: number[];
  /**
   * For each column, the share of its strength the part over the foot has lost, at the tick before and at
   * this tick: 0 whole, 1 less the share it is seen through at when a mark or a body lies behind it.
   */
  lossBefore: number[];
  lossNow: number[];
  /**
   * For each column, how far the part over the foot has gone over the knight, at the tick before and at this
   * tick: 0 where it lies in the solid's own place of the order (under him, R93), 1 where it is laid after
   * him and nothing of it under him.
   */
  overBefore: number[];
  overNow: number[];
  /**
   * At the picture being listed, for each column: the strength of the part over the foot where the solid
   * lies in its own place (`under`), and of the part laid after the knight (`over`). `gives`: some column of
   * `under` is not whole; `covers`: some column of `over` is laid at all.
   */
  under: number[];
  over: number[];
  gives: boolean;
  covers: boolean;
}

/** Which of a solid's two items one is: the solid in its own place, or the part over its foot laid after the knight. */
export type GivePart = 'under' | 'over';

export function blankGive(id: number): GiveWay {
  return { id, tick: -1, painted: false, pictures: 0, flat: 0, px: 0, py: 0, rot: 0, cos: 1, sin: 0, x0: 0, y0: 0, x1: 0, y1: 0, left: 0, width: 0, n: 0, r: 0, footLeft: 0, footRight: 0, high: 0, strips: 0, stripTop: [], columnTop: [], line: [], lossBefore: [], lossNow: [], overBefore: [], overNow: [], under: [], over: [], gives: false, covers: false };
}

/** Sets the frame of `g`: the ground turned by `rot` about (px, py). */
export function frameOf(g: GiveWay, px: number, py: number, rot: number): void {
  g.px = px;
  g.py = py;
  if (rot !== g.rot) {
    g.rot = rot;
    g.cos = Math.cos(rot);
    g.sin = Math.sin(rot);
  }
}

/** The place (x, y) of the ground in the frame of `g`: its x, and its y. */
export function frameX(g: GiveWay, x: number, y: number): number {
  return g.rot === 0 ? x : g.px + (x - g.px) * g.cos + (y - g.py) * g.sin;
}
export function frameY(g: GiveWay, x: number, y: number): number {
  return g.rot === 0 ? y : g.py - (x - g.px) * g.sin + (y - g.py) * g.cos;
}
/** The place (x, y) of the frame of `g` on the ground: its x, and its y. */
export function groundX(g: GiveWay, x: number, y: number): number {
  return g.rot === 0 ? x : g.px + (x - g.px) * g.cos - (y - g.py) * g.sin;
}
export function groundY(g: GiveWay, x: number, y: number): number {
  return g.rot === 0 ? y : g.py + (x - g.px) * g.sin + (y - g.py) * g.cos;
}

/**
 * The y of the top of a solid's foot at `x`: the upper rim of its ground shape, the rules' own (the lead's
 * ruling: "the line is yours, from the solid's ground shape"). A round solid: its middle less its radius,
 * wherever `x` is (its picture gives way whole across, so its foot is taken whole across). A long one (a
 * capsule: every place no farther than its radius from its spine): the highest of the rim's three parts at
 * `x`, the straight side over the spine and the round of each end; past its ends, as at its end.
 */
export function footTop(shape: SolidShape, x: number): number {
  if (shape.kind !== 'capsule') return shape.y - shape.r;
  const r = shape.r;
  // The spine from its left end to its right.
  const flip = shape.hx < 0 ? -1 : 1;
  const hx = shape.hx * flip;
  const hy = shape.hy * flip;
  const lx = shape.x - hx;
  const rx = shape.x + hx;
  const at = x < lx - r ? lx - r : x > rx + r ? rx + r : x;
  let top = Infinity;
  for (const [ex, ey] of [[lx, shape.y - hy], [rx, shape.y + hy]] as const) {
    const d = at - ex;
    if (d >= -r && d <= r) top = Math.min(top, ey - Math.sqrt(Math.max(0, r * r - d * d)));
  }
  const len = Math.hypot(hx, hy);
  if (hx > 0 && len > 0) {
    // The straight side: the spine moved by the radius across itself, upward.
    const ux = hx / len;
    const uy = hy / len;
    const sx = at - r * uy;
    if (sx >= lx && sx <= rx) top = Math.min(top, shape.y + (sx - shape.x) * (hy / hx) - r * ux);
  }
  return top;
}

/** The highest the top of a solid's foot stands from `xa` to `xb`: no part of the foot stands over it there. */
export function footTopAcross(shape: SolidShape, xa: number, xb: number): number {
  let top = Math.min(footTop(shape, xa), footTop(shape, xb));
  if (shape.kind !== 'capsule') return top;
  // The rim's straight side is highest at one of the two bounds; the round of an end, over the end itself.
  for (const ex of [shape.x - shape.hx, shape.x + shape.hx]) if (ex > xa && ex < xb) top = Math.min(top, footTop(shape, ex));
  return top;
}

/**
 * Sets the columns of `g` for a solid of the shape `shape` (in the frame of `g`) whose picture's box `g`
 * holds; true where their count or their place changed (what the solid kept is then of other columns, and is forgotten).
 */
export function columnsOf(g: GiveWay, shape: SolidShape): boolean {
  const wide = g.x1 - g.x0;
  const long = shape.kind === 'capsule' && shape.r > 0 && wide > shape.r;
  const n = long ? Math.ceil(wide / shape.r) : 1;
  const width = long ? shape.r : wide;
  const changed = n !== g.n || g.left !== g.x0 || g.width !== width;
  g.n = n;
  g.left = g.x0;
  g.width = width;
  g.r = shape.r;
  for (const list of [g.line, g.lossBefore, g.lossNow, g.overBefore, g.overNow, g.under, g.over]) {
    while (list.length < n) list.push(0);
    list.length = n;
  }
  let top = Infinity;
  for (let c = 0; c < n; c++) {
    const line = footTopAcross(shape, g.left + c * width, g.left + (c + 1) * width);
    g.line[c] = line;
    if (line < top) top = line;
  }
  const reach = shape.r + (shape.kind === 'capsule' ? Math.abs(shape.hx) : 0);
  g.footLeft = Math.max(g.x0, shape.x - reach);
  g.footRight = Math.min(g.x1, shape.x + reach);
  g.high = Math.max(0, top - g.y0);
  return changed;
}

/**
 * Sets the painted tops of `g` from the list its one standing picture's frame says (FrameStand.top: shares of
 * the frame's height counted down from its top row, left to right; `mirror`: the picture is laid left to
 * right, and the list runs from the box's right side). `top` null or empty: none, and `g` is read by its
 * height (`high`). Called after columnsOf, whose box and columns it reads.
 */
export function topsOf(g: GiveWay, top: readonly number[] | null, mirror: boolean): void {
  const k = top ? top.length : 0;
  g.strips = k;
  if (!top || k === 0) return;
  const tall = g.y1 - g.y0;
  g.stripTop.length = k;
  for (let i = 0; i < k; i++) {
    const share = top[mirror ? k - 1 - i : i]!;
    g.stripTop[i] = g.y0 + (share < 0 ? 0 : share > 1 ? 1 : share) * tall;
  }
  g.columnTop.length = g.n;
  for (let c = 0; c < g.n; c++) g.columnTop[c] = topAcross(g, g.left + c * g.width, g.left + (c + 1) * g.width, false);
}

/**
 * The painted top of `g` from `xa` to `xb` of its frame, of the strips that stretch reaches into: the highest
 * of them (the least y), or with `lowest` the lowest (the greatest y: nothing shows over it anywhere from
 * `xa` to `xb`). `y1`, the picture's foot, where the stretch reaches no strip. For a solid with strips alone.
 */
export function topAcross(g: GiveWay, xa: number, xb: number, lowest: boolean): number {
  const wide = (g.x1 - g.x0) / g.strips;
  if (!(wide > 0) || xb <= g.x0 || xa >= g.x1) return g.y1;
  let from = Math.floor((xa - g.x0) / wide);
  let to = Math.ceil((xb - g.x0) / wide) - 1;
  if (from < 0) from = 0;
  if (to > g.strips - 1) to = g.strips - 1;
  let top = g.stripTop[from]!;
  for (let i = from + 1; i <= to; i++) {
    const t = g.stripTop[i]!;
    if (lowest ? t > top : t < top) top = t;
  }
  return top;
}

/**
 * The top of what stands of the solid in the column `c`: the highest painted top of the column where the
 * picture says its tops (topsOf); else the foot's top there less the solid's height, never over the
 * picture's top.
 */
export function standTop(g: GiveWay, c: number): number {
  return g.strips > 0 ? g.columnTop[c]! : Math.max(g.y0, g.line[c]! - g.high);
}

/**
 * The share of the box from (x0, y0) to (x1, y1) of the frame of `g` (a body's picture, model.ts bodyBox)
 * that SHOWS: the part of it beside the two sides of what stands of the solid (footLeft, footRight), over the
 * top of what stands in each strip it lies under (the painted tops where the picture says them, else the
 * columns' standTop) and under the picture's foot. 1 where no part of the box lies between the two sides: such
 * a body is behind nothing. Each part is counted once, by its width and its height.
 */
export function shownShare(g: GiveWay, x0: number, y0: number, x1: number, y1: number): number {
  const wide = x1 - x0;
  const tall = y1 - y0;
  if (!(wide > 0) || !(tall > 0)) return 1;
  const xa = Math.max(x0, g.footLeft);
  const xb = Math.min(x1, g.footRight);
  if (xb <= xa) return 1;
  // Beside the two sides, the whole height of it.
  let shown = (Math.max(0, xa - x0) + Math.max(0, x1 - xb)) * tall;
  // Under the picture's foot.
  const under = Math.min(tall, Math.max(0, y1 - Math.max(g.y1, y0)));
  const strips = g.strips > 0;
  const k = strips ? g.strips : g.n;
  const first = strips ? g.x0 : g.left;
  const w = strips ? (g.x1 - g.x0) / g.strips : g.width;
  if (k <= 0 || !(w > 0)) return (shown + (xb - xa) * tall) / (wide * tall);
  // Between the sides and outside every strip: nothing stands there.
  shown += (Math.max(0, Math.min(xb, first) - xa) + Math.max(0, xb - Math.max(xa, first + k * w))) * tall;
  let from = Math.floor((xa - first) / w);
  let to = Math.ceil((xb - first) / w) - 1;
  if (from < 0) from = 0;
  if (to > k - 1) to = k - 1;
  for (let i = from; i <= to; i++) {
    const a = Math.max(xa, first + i * w);
    const b = Math.min(xb, first + (i + 1) * w);
    if (b <= a) continue;
    const top = strips ? g.stripTop[i]! : standTop(g, i);
    const over = Math.min(tall, Math.max(0, top - y0));
    shown += (b - a) * Math.min(tall, over + under);
  }
  return shown / (wide * tall);
}

/** Whether anything of the solid stands over its foot in the column `c`: a column that is all foot gives way to nothing (ruling (1)). */
export function standsOver(g: GiveWay, c: number): boolean {
  return g.line[c]! > standTop(g, c);
}

/** The first and the last column of `g` that the stretch from `xa` to `xb` reaches into; `to` under `from` where none. */
export function columnsAcross(g: GiveWay, xa: number, xb: number, out: { from: number; to: number }): void {
  if (g.n <= 0 || !(g.width > 0) || xb <= g.left || xa >= g.left + g.n * g.width) {
    out.from = 0;
    out.to = -1;
    return;
  }
  const from = Math.floor((xa - g.left) / g.width);
  const to = Math.ceil((xb - g.left) / g.width) - 1;
  out.from = from < 0 ? 0 : from;
  out.to = to > g.n - 1 ? g.n - 1 : to;
}

/**
 * Lays the ramp at the ends of each stretch that is wanted (ruling (2)): a column beside a wanted one takes
 * a share of its want, a step less for each column farther, END_RAMP_STEPS steps; a column never loses want.
 * `want` is changed in place; `spare` is the caller's, as long as `want`.
 */
export function rampEnds(want: number[], n: number, spare: number[]): void {
  if (n <= 1) return;
  for (let c = 0; c < n; c++) spare[c] = want[c]!;
  for (let c = 0; c < n; c++) {
    let most = spare[c]!;
    for (let d = 1; d <= END_RAMP_STEPS; d++) {
      const share = 1 - d / (END_RAMP_STEPS + 1);
      if (c - d >= 0 && spare[c - d]! * share > most) most = spare[c - d]! * share;
      if (c + d < n && spare[c + d]! * share > most) most = spare[c + d]! * share;
    }
    want[c] = most;
  }
}

/**
 * The room left for the sums of floats: a column within this share of a step of its want stands at it, so a
 * fade ends on its want exactly and a solid that has come back is whole again. No number of the game.
 */
const FLOAT_ROOM = 1e-9;

function toward(from: number, to: number, step: number): number {
  const left = to - from;
  if (Math.abs(left) <= step * (1 + FLOAT_ROOM)) return to;
  return left > 0 ? from + step : from - step;
}

/**
 * Takes `g` to the tick `tick` with what is wanted of each column there (`wantLoss`, `wantOver`): each
 * column moves toward its want by `lossStep` and `overStep` a tick (ruling (4): by ticks).
 *  - Decided at the tick right before: what it was at is kept as the tick before, and it moves one step.
 *  - Decided at this very tick already: it moves again from the same tick before, so twice is as once.
 *  - Else (a solid first met, a tick jumped to, columns changed: `fresh`): it stands at its want at once,
 *    as a state the scene was not ticked with is looked at as it stands.
 */
export function stepGive(g: GiveWay, tick: number, wantLoss: readonly number[], wantOver: readonly number[], lossStep: number, overStep: number, fresh: boolean): void {
  const n = g.n;
  if (fresh || (g.tick !== tick && g.tick !== tick - 1)) {
    for (let c = 0; c < n; c++) {
      g.lossBefore[c] = g.lossNow[c] = wantLoss[c]!;
      g.overBefore[c] = g.overNow[c] = wantOver[c]!;
    }
  } else {
    if (g.tick === tick - 1) {
      for (let c = 0; c < n; c++) {
        g.lossBefore[c] = g.lossNow[c]!;
        g.overBefore[c] = g.overNow[c]!;
      }
    }
    for (let c = 0; c < n; c++) {
      g.lossNow[c] = toward(g.lossBefore[c]!, wantLoss[c]!, lossStep);
      g.overNow[c] = toward(g.overBefore[c]!, wantOver[c]!, overStep);
    }
  }
  g.tick = tick;
}

/**
 * The strengths of `g` at a picture the share `a` between the tick before and this one, into `g.under` and
 * `g.over`. Where the part over the foot has gone the share `o` over the knight, the solid in its own place
 * keeps 1 - o of what it has there and the part laid after him takes o of the strength it is seen through at
 * over him (`overKnight`, or less where a mark or a body has thinned it more): at o = 0 the picture is R93's,
 * the knight over a whole solid, at o = 1 he is under the thinned part alone, and between the two nothing
 * jumps.
 */
export function strengthsAt(g: GiveWay, a: number, overKnight: number): void {
  let gives = false;
  let covers = false;
  for (let c = 0; c < g.n; c++) {
    const loss = g.lossBefore[c]! + (g.lossNow[c]! - g.lossBefore[c]!) * a;
    const o = g.overBefore[c]! + (g.overNow[c]! - g.overBefore[c]!) * a;
    const whole = 1 - loss;
    const under = whole * (1 - o);
    const over = o * Math.min(whole, overKnight);
    g.under[c] = under;
    g.over[c] = over;
    if (under < 1) gives = true;
    if (over > 0) covers = true;
  }
  g.gives = gives && g.painted;
  g.covers = covers && g.painted;
}

/** The strength of the step `k` (1 the nearest the foot, FOOT_RAMP_STEPS the farthest) of the ramp over the foot, in the solid's own place: from the foot's whole down to `strength`. */
export function rampUnder(strength: number, k: number): number {
  return strength + (1 - strength) * (1 - k / (FOOT_RAMP_STEPS + 1));
}

/** The strength of the step `k` of the ramp over the foot, of the part laid after the knight: from nothing at the foot up to `strength`. */
export function rampOver(strength: number, k: number): number {
  return strength * (k / (FOOT_RAMP_STEPS + 1));
}
