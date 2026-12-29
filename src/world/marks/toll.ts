// THE TWO SIGNS OF THE TOLL RETURNS (numbers.ts, TOLL_SIGNS, PICK 88; MARKS 206). A WORKING LOOK under the
// guard. ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of a row of kind hazard that says the card
// (WorldItem.card), and where it says no (or where it is taken out) the mark wears what it wears without the
// card: the shockwave's growing fill and its head's arc.
//
// THE PLAN (game-plan/ENEMIES-lords.md l.264, card B5 The Toll Returns of the Drowned Baron: "Two-way
// Shockwave ring with a fixed dry notch, 1.55 s. Give the first outward wake one stripe and the second inward
// drain surge two dotted stripes, both visible from lock"; game-plan/GAME-PLAN-settings.md l.137) and THE
// RULING (the lead's mp41 of Dec 9, 2026, 11:53 PM MT: "the picture lays BOTH signs on the one ring from the
// lock, read by the marks card (Hazard.card), not by a new key").
//
// WHAT IT LAYS, after the mark's wash (and its strike's fill) and before its two edge lines: the darks, then
// the pales.
//   - THE ONE STRIPE (the outward wake, the first beat): the game's pale line in a dark stripe that holds it
//     with the surround's breadth on both sides, an arc about the mark's middle from side to side of the
//     print: its ends lie under the print's own edge lines, none of it in the notch. Its radius is handed
//     as a share of its run (`run`): from where it stands at the lock out to its stop inside the dotted
//     stripes. Not laid where the share is none (the strike has begun).
//   - THE TWO DOTTED STRIPES (the inward surge, the second beat): each a dark stripe from side to side of
//     the print, as broad as a dot and its surround on both sides, and on it pale dots a step apart along
//     the stripe, one on the mark's own way, each whole inside the two edge lines. They do not move.
// It reads no clock and no item: the share is handed in (paint.ts, tollOf). It never throws.
import type { WorldItem } from '../../contracts/world';
import { lordNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { chevronStep, REDUCE_MOTION_BIT, TOLL_SIGNS } from './numbers';
import { arcLine, type Card, type Lay } from './shapes';

const HALF = Math.PI / 2;

/** The widths of a mark's paint that the form reads, in L (paint.ts, Widths). */
interface Lines { readonly dark: number; readonly pale: number; readonly surround: number }

/** The signs at a moment: `run`, the share of the one stripe's run that is run (0 to 1); null where the stripe is not laid. */
export interface TollAsk { readonly run: number | null; readonly drain?: number }

const dropAt = ticksOf(lordNumber(TOLL_SIGNS.heading, 'outEnd_s'));
export const tollReturnAt = ticksOf(lordNumber(TOLL_SIGNS.heading, 'backAt_s'));

// During the harmless drop the hazard is a tell again, but its original
// tell share is already spent. Follow the same two boundaries as the crest.
export function tollDrop(it: WorldItem, elapsed: number): TollAsk {
  if (!it.lordMark || it.mark !== 'cone.front' || it.form !== 'tell' ||
      elapsed < dropAt || elapsed >= tollReturnAt) return { run: null };
  const t = (elapsed - dropAt) / (tollReturnAt - dropAt);
  return { run: null, drain: it.flags & REDUCE_MOTION_BIT ? chevronStep(t) : t };
}

/**
 * How a mark holds the signs: `rows`, the radius of each dotted stripe's middle, the outmost first; `from`
 * and `stop`, the radius of the one stripe's middle at the lock and at release; `most`, how far outside the
 * card's own shape a dot's middle may lie with its surround inside the two edge lines.
 */
export interface TollRoom { readonly rows: readonly number[]; readonly from: number; readonly stop: number; readonly most: number }

/**
 * Whether a mark can wear the signs, and how: a fan wider than a half turn with no hole (a disk with a
 * notch), on which the one stripe has a run longer than the stripes stand apart. Null: it wears what it
 * wears without the card.
 */
export function tollRoom(card: Card, outsetL: number, w: Lines): TollRoom | null {
  if (card.kind !== 'wedge' || card.hole > 0 || !(card.half > HALF) || !(card.half < Math.PI)) return null;
  const { dotL, rowGapL, stepL, fromL, back } = TOLL_SIGNS;
  if (!Number.isFinite(card.x + card.y + card.r + card.dir + outsetL) || !(w.dark > 0) || !(w.pale > 0) || !(w.surround >= 0) || !(dotL > 0) || !(stepL > 0) || !(rowGapL > 0) || !(back >= 1)) return null;
  // A dot with its surround: the outmost stripe touches the card's own edge with it.
  const q = dotL / 2 + w.surround;
  const most = outsetL - w.dark - w.pale - q;
  if (!(most >= 0)) return null;
  const rows: number[] = [];
  for (let k = 0; k < back; k++) rows.push(card.r - q - k * rowGapL);
  const stop = card.r - q - back * rowGapL;
  if (!(stop - fromL > rowGapL)) return null;
  return { rows, from: fromL, stop, most };
}

/** How far a place lies outside a fan with no hole: 0 inside it. */
function beyond(card: Extract<Card, { kind: 'wedge' }>, x: number, y: number): number {
  const dx = x - card.x;
  const dy = y - card.y;
  const d = Math.hypot(dx, dy);
  let phi = Math.atan2(dy, dx) - card.dir;
  while (phi > Math.PI) phi -= Math.PI * 2;
  while (phi < -Math.PI) phi += Math.PI * 2;
  if (Math.abs(phi) <= card.half) return Math.max(0, d - card.r);
  // Beside the fan's angle: the way to the nearer side, a stretch from the middle to the rim.
  const e = card.dir + (phi > 0 ? card.half : -card.half);
  const ux = Math.cos(e);
  const uy = Math.sin(e);
  const along = Math.min(card.r, Math.max(0, dx * ux + dy * uy));
  return Math.hypot(dx - ux * along, dy - uy * along);
}

/**
 * The signs of a mark that holds them (tollRoom): the one stripe at the share `ask.run` of its run, where
 * one is handed, and the dotted stripes. `under`: how far outside the card's own sides the print's paint
 * runs under its edge lines (paint.ts: the middle of the pale edge); a stripe ends there.
 */
export function tollSigns(card: Card, ask: TollAsk, room: TollRoom, dark: Lay, pale: Lay,
  under: number, w: Lines, crest?: () => void): void {
  if (card.kind !== 'wedge') return;
  const { x, y, dir } = card;
  const { dotL, stepL } = TOLL_SIGNS;
  // A stripe's half angle at a radius: the card's own, and on over each grown side as far as the print is laid.
  const span = (mid: number): number => Math.min(Math.PI, card.half + (under > 0 && mid > under ? Math.asin(under / mid) : 0));
  const run = ask.run === null ? null : ask.run > 0 ? (ask.run < 1 ? ask.run : 1) : 0;
  const line = run === null ? null : room.from + (room.stop - room.from) * run;
  // The darks: the one stripe's surround, and the dotted stripes; each as true to its circle as its pale is
  // (a line of the pale's breadth, a dot's: a broad dark's own pieces show their corners at true size).
  if (line !== null) arcLine(dark, x, y, line, dir - span(line), dir + span(line), w.pale + w.surround * 2, w.pale);
  for (const r of room.rows) arcLine(dark, x, y, r, dir - span(r), dir + span(r), dotL + w.surround * 2, dotL);
  // A few beads peel off the inner dotted stripe in inward-pointing
  // threes. Leave both rim stripes standing and never paint a live fill.
  if (ask.drain !== undefined) {
    const radius = room.stop - ask.drain * (room.stop - room.from);
    const gap = 2 * card.half / 9;
    const size = dotL / 2 + w.surround;
    if (radius * Math.sin(gap / 2) > size + dotL) {
      for (const lay of [dark, pale]) {
        const q = lay === dark ? size : dotL / 2;
        for (let i = -4; i <= 4; i++) {
          const a = dir + i * gap, c = Math.cos(a), s = Math.sin(a);
          for (let side = -1; side <= 1; side++) {
            const r = radius + Math.abs(side) * dotL;
            lay('disc', x + r*c - side*dotL*s, y + r*s + side*dotL*c, q, q, 0);
          }
        }
      }
    }
  }
  // The first inward crest is thinner than the outer stripe's dark bed.
  // Let the moving hit show between the dots without tinting the dots.
  crest?.();
  // The pales: the one stripe's line, and the dots.
  if (line !== null) arcLine(pale, x, y, line, dir - span(line), dir + span(line), w.pale);
  for (const r of room.rows) {
    const step = stepL / r;
    pale('disc', x + Math.cos(dir) * r, y + Math.sin(dir) * r, dotL / 2, dotL / 2, 0);
    // To both sides alike, as far as a dot's surround stays inside the two edge lines.
    for (let j = 1; j * step <= Math.PI; j++) {
      const px = x + Math.cos(dir + j * step) * r;
      const py = y + Math.sin(dir + j * step) * r;
      if (beyond(card, px, py) > room.most) break;
      pale('disc', px, py, dotL / 2, dotL / 2, 0);
      pale('disc', x + Math.cos(dir - j * step) * r, y + Math.sin(dir - j * step) * r, dotL / 2, dotL / 2, 0);
    }
  }
}
