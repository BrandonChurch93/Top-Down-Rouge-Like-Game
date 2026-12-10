// THE LANDING RING OF A FLIER'S DIVE (numbers.ts, DIVE, PICK 77; the lead's rulings of Dec 9, 2026, 8:42 AM
// MT on the second A1 sheet: "FORM 2, one break and two arrowheads"). ONE CHILD THAT CAN BE LEFT OUT: paint.ts
// asks it of a whole round mark's tell whose item carries the word, IN PLACE of the disk's growing head and
// of its unbroken rim, and where it says no (or where it is taken out) the mark wears what it wears without
// the word.
//
// THE PLAN (game-plan/ENEMIES-behaviours.md l.50, l.441; game-plan/GAME-PLAN-settings.md l.136: "A glyph's
// own size ... and every line weight are not scaled"; l.137: "Every pale line is `Bright interior motion` at
// full strength, with the dark surround ... All of it lies inside the two edge lines").
//
// WHAT IT LAYS:
//   THE RIM, STILL: the mark's two edge lines with ONE BREAK about the foot of the ring (6 o'clock), DIVE's
//   length of the painted outline, each line cut along the ring's own radius; and over both lines, last, each
//   end closed in the dark, the dark line's own breadth of the rim. The wash under the break is not touched.
//   THE PAIR, TURNING: two pale arrowheads, one behind the other, each pointing the way they turn
//   (clockwise), each in its dark surround (round: every place within the surround's breadth of it), riding
//   as far out as leaves the surround inside the pale edge's inner side. The middle of the pair stands under
//   the middle of the break at the turn's share 0 and at 1.
// It reads no clock: the turn's share is handed in (paint.ts, diveOf). It never throws.
import { DIVE } from './numbers';
import { share, type Card, type Lay } from './shapes';

const TURN = Math.PI * 2;
const RAD = Math.PI / 180;

/** The widths of a mark's paint that the form reads, in L (paint.ts, Widths). */
interface Lines { readonly dark: number; readonly pale: number; readonly surround: number }

/**
 * How a ring holds the form: `breakHalf`, half the break's angle about the mark's middle; `capRad`, the
 * angle of each closed end, inside the rim's end; `at`, the radius of the circle the arrowheads' middles ride;
 * `step`, the angle between the two middles.
 */
export interface DiveRoom { readonly breakHalf: number; readonly capRad: number; readonly at: number; readonly step: number }

/**
 * Whether a mark can wear the form, and how: a whole round mark (no hole) on which the break and the pair
 * with its surrounds each take no more than DIVE.mostTurn of a turn. Null: it wears what it wears without the word.
 */
export function diveRoom(card: Card, outsetL: number, w: Lines): DiveRoom | null {
  if (card.kind !== 'round' || card.hole > 0) return null;
  const outline = card.r + outsetL;
  const inside = outline - w.dark - w.pale;
  const long = DIVE.headLongL;
  const across = DIVE.headAcrossL;
  if (!Number.isFinite(card.x + card.y + outline + inside + w.surround) || !(w.dark > 0) || !(w.pale > 0) || !(w.surround >= 0) || !(inside - w.surround > long / 2)) return null;
  // The farthest place of an arrowhead from the mark's middle is the outer corner of its base: that corner's
  // surround touches the pale edge's inner side.
  const at = Math.sqrt((inside - w.surround) ** 2 - (long / 2) ** 2) - across / 2;
  if (!(at > across / 2 + w.surround)) return null;
  const breakHalf = DIVE.breakL / 2 / outline;
  const capRad = w.dark / outline;
  const step = DIVE.pairStepL / at;
  const run = step + (long + w.surround * 2) / at;
  const most = TURN * DIVE.mostTurn;
  if (!(breakHalf * 2 + capRad * 2 <= most) || !(run <= most)) return null;
  return { breakHalf, capRad, at, step };
}

/** The angle of the break's middle: the foot of the ring (the angle grows clockwise from 3 o'clock, y down). */
const FOOT = DIVE.breakAtDeg * RAD;

/**
 * One of the rim's lines with the break: the stroke of the breadth `wide` whose outer side lies `g` beyond
 * the card's own radius (shapes.ts, stroke, of a round card), less the break. One part of a ring, the same
 * at every moment of the tell. `short`: how far inside the break's edge its two ends stop, as a share of a
 * closed end: 1, where the closed ends begin (the pale line laid alone, with no closed end over it); 0.5,
 * under the middle of the closed end laid over it (the pale line of the mark's own painting: an end ON the
 * closed end's own edge left one pale pixel bare in the break on the upright phone's grid).
 */
export function rimStroke(lay: Lay, card: Extract<Card, { kind: 'round' }>, g: number, wide: number, room: DiveRoom, short = 0): void {
  const outer = card.r + g;
  if (!(outer > 0) || !(wide > 0)) return;
  lay('sector', card.x, card.y, outer, outer, FOOT + Math.PI, Math.PI - room.breakHalf - short * room.capRad, share((outer - wide) / outer));
}

/** The two closed ends of the rim at the break: each the whole breadth `wide` of the two lines from the painted outline in, inside the rim's end. */
export function rimCaps(lay: Lay, card: Extract<Card, { kind: 'round' }>, outsetL: number, wide: number, room: DiveRoom): void {
  const outer = card.r + outsetL;
  if (!(outer > 0) || !(wide > 0) || !(room.capRad > 0)) return;
  for (const side of [-1, 1]) lay('sector', card.x, card.y, outer, outer, FOOT + side * (room.breakHalf + room.capRad / 2), room.capRad / 2, share((outer - wide) / outer));
}

/**
 * The turning pair at the share `turn` of its one turn (0 and 1: home, the middle of the pair under the
 * middle of the break): the two surrounds through `dark`, then the two arrowheads through `pale`.
 */
export function divePair(card: Extract<Card, { kind: 'round' }>, turn: number, room: DiveRoom, dark: Lay, pale: Lay, surround: number): void {
  const p = turn > 0 && turn < 1 ? turn : 0;
  const middle = FOOT + TURN * p;
  const long = DIVE.headLongL;
  const across = DIVE.headAcrossL;
  const heads = [-1, 1].map((side) => {
    const a = middle + (side * room.step) / 2;
    // The way it points: along its circle, the way the angle grows.
    const way = a + Math.PI / 2;
    return { x: card.x + Math.cos(a) * room.at, y: card.y + Math.sin(a) * room.at, way, ux: Math.cos(way), uy: Math.sin(way) };
  });
  for (const h of heads) headSurround(dark, h.x, h.y, h.way, long, across, surround);
  for (const h of heads) pale('tri', h.x, h.y, long, across, h.way);
}

/**
 * THE ROUND DARK SURROUND OF AN ARROWHEAD (the game's tick: the Dive's pair above, a Shockwave ring's ticks
 * of shock.ts): every place within `surround` of the triangle whose middle is x, y, `long` from its base to
 * its tip along `way` and `across` its base. Laid before the arrowhead, which lies over its middle.
 */
export function headSurround(dark: Lay, x: number, y: number, way: number, long: number, across: number, surround: number): void {
  if (!(surround > 0)) return;
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  // The arrowhead's corners: its tip, and the two ends of its base (across the way it points).
  const corners: [number, number][] = [
    [x + (ux * long) / 2, y + (uy * long) / 2],
    [x - (ux * long) / 2 - (uy * across) / 2, y - (uy * long) / 2 + (ux * across) / 2],
    [x - (ux * long) / 2 + (uy * across) / 2, y - (uy * long) / 2 - (ux * across) / 2],
  ];
  for (let i = 0; i < 3; i++) {
    const [ax, ay] = corners[i]!;
    const [bx, by] = corners[(i + 1) % 3]!;
    dark('box', (ax + bx) / 2, (ay + by) / 2, Math.hypot(bx - ax, by - ay), surround * 2, Math.atan2(by - ay, bx - ax));
    dark('disc', ax, ay, surround, surround, 0);
  }
}
