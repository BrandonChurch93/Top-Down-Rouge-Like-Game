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
 * What a standing solid keeps to give way by.
 * The picture is cut across in `n` columns from `left`, each `width` wide: one for a round solid, which gives
 * way whole across; for a long one (a capsule) as many as its picture is wide in its own radius.
 * PICK (the ruling says "drawn in parts along its length" and no width of a part): a part as wide as the
 * solid's radius, half its depth, a length the state holds. To undo: columnsOf.
 */
export interface GiveWay {
  /** The solid's id, and the tick it was last decided at. */
  id: number;
  tick: number;
  /** Whether a painter lays a picture for it: a stand-in is its foot alone and never gives way. */
  painted: boolean;
  /** The box of its picture (measure.ts, boxOf), or of its foot where no painter lays one, in L. */
  x0: number; y0: number; x1: number; y1: number;
  left: number;
  width: number;
  n: number;
  /** The radius of the solid's ground shape: the ramp over the foot is measured by it. */
  r: number;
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
  return { id, tick: -1, painted: false, x0: 0, y0: 0, x1: 0, y1: 0, left: 0, width: 0, n: 0, r: 0, line: [], lossBefore: [], lossNow: [], overBefore: [], overNow: [], under: [], over: [], gives: false, covers: false };
}

/**
 * The y of the top of a solid's foot at `x`: the upper rim of its ground shape, the rules' own (the lead's
 * ruling: "the line is yours, from the solid's ground shape"). A round solid: its middle less its radius. A
 * long one: its spine at `x` (held to the spine's two ends) less its radius.
 * PICK (a spine that runs askew has its upper rim a little higher than this, by the radius over the
 * spine's lean): the spine's own height less the radius, exact on a wall that runs level or straight up. To
 * undo: this function.
 */
export function footTop(shape: SolidShape, x: number): number {
  if (shape.kind !== 'capsule') return shape.y - shape.r;
  if (shape.hx === 0) return shape.y - Math.abs(shape.hy) - shape.r;
  const t = (x - shape.x) / shape.hx;
  return shape.y + shape.hy * (t < -1 ? -1 : t > 1 ? 1 : t) - shape.r;
}

/**
 * Sets the columns of `g` for a solid of the shape `shape` whose picture's box `g` holds; true where their
 * count or their place changed (what the solid kept is then of other columns, and is forgotten).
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
  for (let c = 0; c < n; c++) g.line[c] = footTop(shape, g.left + (c + 0.5) * width);
  return changed;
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
