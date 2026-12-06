// A SWEPT CONE'S EDGE (Castellan Vane's V1 Gate Sweep and V5 Banner Reversal; numbers.ts, SWEEP, PICK 75;
// the mapper's row O1474: "Castellan Vane's cones, lanes and rows are drawn as the generic mark").
// ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of the tell of a cone with no hole whose item carries the
// word of it (SWEEP.word), and where it says no (or where it is taken out) the cone wears its crescent as
// before. NOTHING WRITES THE WORD YET: a dev lay hands it by hand (dev/sweep-hand.ts).
//
// THE PLAN (game-plan/ENEMIES-lords.md l.64, V1: "Tell: Cone, 1.25 s. A bright edge sweeps through the fill
// in the blade's direction"; l.108, V5: "A pale stripe sweeps in the opposite direction to V1"; l.113: "Stay
// out until the moving fill makes the reversal clear"; l.58: "the arc fill to show which side he sweeps";
// l.28: "A swept cone advances its leading edge across the arc"; GAME-PLAN-settings.md l.136: "an angle is
// not changed ... every line weight [is] not scaled"; l.137: "Every pale line is `Bright interior motion` at
// full strength, with the dark surround ... All of it lies inside the two edge lines. The order of painting
// is wash, fill, surround, pale lines, dark edge, pale edge").
//
// WHAT IT LAYS, in that order, after the cone's wash and before its two edges:
//   THE FILL (where asked): the core's colour at the core's strength, once on every place, from the side
//     the blade enters at to the edge: slices of the static shape `tri` about the apex, each from the apex
//     to the circle under the rim's two lines, every one but the last standing where it stands at every
//     share of the tell (two neighbours share one whole side, corner for corner: no piece ends on the
//     middle of another's side but where the cone's own wash does); the last slice ends on the edge's middle,
//     under its surround. Outside the entering side, the grown strip the wash wears there: the side's box, the
//     round corner at its far end and the half of the round apex on that side, from the first frame. The strip
//     outside the far side is not filled: the edge crosses the card's angle and ends on the card's far side
//     (a cone's strike lays no fill of the core: paint.ts, front; so the fill is the tell's alone).
//   THE EDGE: one straight pale line of the rim's pale breadth in its dark surround, from the apex to the
//     cone's stopping place, at the tell's share of the card's angle from the entering side.
// It makes no shape that changes as the tell runs: the two made shapes it lays (the round corner and the
// half apex) are those of the first frame. It reads no clock: where the edge stands is the tell's share
// alone. It never throws.
import { SWEEP, chevronStep } from './numbers';
import type { Card, Lay } from './shapes';

/** The widths of a mark's paint that the edge reads, in L (paint.ts, Widths). */
interface Lines { readonly pale: number; readonly surround: number }

/**
 * How a cone's swept edge is asked. `turn`: 1, the edge crosses with the state's growing angle (clockwise
 * on the screen); -1, against it. `filled`: the fill behind the edge is laid. `stepped`: Reduce Motion is on
 * (GAME-PLAN-settings.md l.103): the edge and its fill stand at the last of the data's steps the tell has
 * reached (numbers.ts, chevronStep).
 */
export interface SweepAsk { readonly turn: 1 | -1; readonly filled: boolean; readonly stepped: boolean }

const HALF = Math.PI / 2;
const QUARTER = Math.PI / 4;
// A slice or a strip thinner than this is not laid (radians, L).
const NOTHING = 1e-9;

/**
 * What a word of an item's `mark` asks of the sweep, or null where it asks none: the word of the sweep
 * alone, or that word and, after a point each, the words of its way and of its look. A word with a part
 * this file does not know asks none: a cone so named wears its crescent.
 */
export function sweepAsk(mark: string | undefined, stepped: boolean): SweepAsk | null {
  if (typeof mark !== 'string') return null;
  const [first, ...rest] = mark.split('.');
  if (first !== SWEEP.word) return null;
  let turn: 1 | -1 = 1;
  let filled: boolean = SWEEP.filled;
  for (const part of rest) {
    if (part === SWEEP.asAgainst) turn = -1;
    else if (part === SWEEP.asBare) filled = false;
    else if (part === SWEEP.asFilled) filled = true;
    else return null;
  }
  return { turn, filled, stepped };
}

/**
 * The swept edge of a cone's tell at the share `p`, and its fill where asked. `stop`: how far from the apex
 * the edge reaches (the cone's own stopping place). `under`: how far outside the card what is translucent
 * ends (under the middle of the rim's pale line). Says whether it laid the edge: false of a cone it cannot
 * be laid on (no angle, no reach, a number that is none), which then wears its crescent.
 */
export function sweepFront(card: Extract<Card, { kind: 'wedge' }>, p: number, core: Lay, dark: Lay, pale: Lay, stop: number, under: number, w: Lines, ask: SweepAsk): boolean {
  const { x, y, half, dir } = card;
  if (!(half > 0) || !(half <= HALF) || !(stop > 0) || !Number.isFinite(x + y + dir + card.r + under)) return false;
  const share = ask.stepped ? chevronStep(p) : p > 0 ? (p < 1 ? p : 1) : 0;
  // The side the edge starts from, and the angle it has crossed.
  const from = dir - ask.turn * half;
  const span = 2 * half * share;
  const head = from + ask.turn * span;
  if (ask.filled) {
    const most = card.r + under;
    if (most > 0) {
      const count = Math.max(1, Math.ceil((2 * half) / SWEEP.sliceRad));
      const each = (2 * half) / count;
      const whole = Math.min(count, Math.floor(span / each + NOTHING));
      const slice = (a: number, b: number): void => {
        const mid = from + ask.turn * ((a + b) / 2);
        const high = most * Math.cos((b - a) / 2);
        core('tri', x + Math.cos(mid) * (high / 2), y + Math.sin(mid) * (high / 2), high, 2 * most * Math.sin((b - a) / 2), mid + Math.PI);
      };
      for (let i = 0; i < whole; i++) slice(i * each, (i + 1) * each);
      if (span - whole * each > NOTHING) slice(whole * each, span);
    }
    if (under > NOTHING) {
      // The grown strip outside the entering side (shapes.ts, fill: the same three pieces, of one side).
      const side = -ask.turn;
      const ux = Math.cos(from);
      const uy = Math.sin(from);
      const nx = Math.cos(from + side * HALF);
      const ny = Math.sin(from + side * HALF);
      if (card.r > 0) {
        core('box', x + ux * (card.r / 2) + nx * (under / 2), y + uy * (card.r / 2) + ny * (under / 2), card.r, under, from);
        core('sector', x + ux * card.r, y + uy * card.r, under, under, from + side * QUARTER, QUARTER, 0);
      }
      const back = (HALF - half) / 2;
      if (back > NOTHING) core('sector', x, y, under, under, from + side * (HALF + back), back, 0);
    }
  }
  const line = w.pale;
  const around = line + w.surround * 2;
  const mx = x + Math.cos(head) * (stop / 2);
  const my = y + Math.sin(head) * (stop / 2);
  dark('box', mx, my, stop + w.surround * 2, around, head);
  pale('box', mx, my, stop, line, head);
  return true;
}
