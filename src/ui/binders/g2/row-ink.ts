// A picture and a word laid as one row on a plate stand on it BY THEIR INK (row O2069; the lead's order of Dec 8,
// 2026, 6:57 AM MT, on the measures of the words' judge: the head title of the World Map 3.5 px left of every
// place it may stand on the iPad and 3.7 px on the sideways phone, the price of the buy prompt 2.2 px left on
// the iPad; the lead's rule of a word in its box, Dec 6, 2026, 1:50 AM MT, point 2: "the icon and the word as
// ONE group in the middle of the face"; Dec 6, 4:05 AM MT: "more than 2 px is a fault").
// THE FAULT: the carried files lay a head's seal and its title as one row whose BOXES have their middle on the
// head's plate, and the price of the buy prompt in the middle of the box between its rule and the pill's pad. A
// word's ink ends before its letters do (the last letter's own margin, src/ui/face-ink.json, and the spacing a
// browser counts after it), and the title's box is cut wider than its letters, so the ink stood left: by the
// same sum on every screen with that head, under two pixels in the computer's window alone.
// THE CURE, at the bind, in the file's own units, the letters' width by the widths' table (src/ui/own-words.ts)
// and the ink's ends by the face's (src/ui/strip-words.ts, `wordInk`), as the composer reckons its own groups:
//  - THE HEAD (`headed`): the seal and the title move together, the gap between them kept, so that the row's ink
//    (the seal's left end to the title's last ink) has its middle on the plate's.
//  - THE PRICE (`priced`): the amount's box moves so that its ink has its middle in the middle of the room the
//    pill's pictures leave it, from the rule after the coin to the pill's inner rim (src/ui/part-edges.json).
// UP AND DOWN, THE STACK (`layStack`; the lead's row of Dec 8, 2026, 2:32 PM MT, on the judge's measure at Text
// 150: the prices of Upgrades on the row plate "stand 4 px high" on the upright phone; his ruling (C) of Dec 7,
// 1:05 PM MT: the room a picture leaves is the word's container). A row with no room for its name, its pips and
// its price on one line carries the pips OVER the price, and the carried files lay the two as one group whose
// boxes have their middle on the row's BOX. The price's box moves so that its middle stands in the middle of the
// room the pips leave it: from the pips' foot to the foot of the row's PAINTED FACE, the foot rim of the row's
// picture told by ../../frame-faces.json (the one table of the frames' faces, made from the pictures by
// tests/ui/frame-faces.py; the lead's ruling of Dec 8, 2026, 4:52 PM MT: "ONE table of the frames faces") at the scale the
// frame is laid at (src/ui/kit-register.ts `lay`). The composer sets the word's capitals in the middle of its box.
// PICK (the lead's order names the two places; LEAD-RULINGS.md LR515, one look in the four windows): each is
// moved the least that sets it in a place the rule gives: the head with its seal as one on the plate's middle,
// the price in the middle of its room; and every head laid so by a binder of these screens takes the cure, not
// the World Map's alone, so that a prompt's head stands where the head of the screen under it stands.
// Before the table of widths has come nothing is measured and the row stands as composed: the app lays the
// screen again when it has (src/ui/own-words.ts, `widthsOwed`). The numbers here are the layout tool's own.
import styles from '../../../data/ui/styles.json';
import { each } from '../../bind';
import type { Binder } from '../../bind';
import faces from '../../frame-faces.json';
import { COMMITTED, lay } from '../../kit-register';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { saidBy, wordWidth } from '../../own-words';
import edges from '../../part-edges.json';
import { wordInk } from '../../strip-words';
import { sizeAt } from '../../text-size';

type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const HALF = 2;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** Two middles of the file's own boxes are one within this of a unit (the files are laid in halves of a unit). */
const SAME = 1 / HALF;
/** The head's plate, its seal and its title, as every carried file of these screens names them. */
const [HEAD_PLATE, HEAD_SEAL, HEAD_TITLE] = ['header plate', 'header seal', 'screen title'] as const;
/** The price's pill, the rule after its coin and its amount, as the buy prompt's files name them. */
const [PRICE_PILL, PRICE_RULE, PRICE_AMOUNT] = ['price plate', 'price line', 'price amount'] as const;

/** A row's pips, as the kit names them (public/assets/ui/kit/register.json). */
const PIPS = 'pips';
/** The file's own unit: a box is told in it, and a frame laid in a box of it tells its scale in it. */
const UNIT = 1;

const STYLES = (styles as unknown as { styles: Record<string, { weight?: number; tracking_em?: number } | undefined> }).styles;
const FACES = (faces as unknown as { parts: Record<string, { foot: number } | undefined> }).parts;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; face?: number[]; flat_ends?: [number, number] } | undefined> }).parts;

const inSight = (elements: readonly LayoutElement[], name: string): LayoutElement | undefined => elements.find((el) => el.name === name && el.hidden !== true && el.box !== undefined);
const middle = (box: readonly number[]): number => box[X]! + box[W]! / HALF;
const lapsAcross = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! - HAIR && b[X]! < a[X]! + a[W]! - HAIR;
const footOf = (box: readonly number[]): number => box[Y]! + box[H]!;
const lapsDown = (a: readonly number[], b: readonly number[]): boolean => a[Y]! < b[Y]! + b[H]! - HAIR && b[Y]! < a[Y]! + a[H]! - HAIR;

/**
 * The ink of a word on one line as the painter sets it in its box (src/ui/paint.ts: the letters in the box as
 * the word is aligned, drawn smaller where they are wider than it): [first, last], in the units of the box. Null
 * where it cannot be told: no size, more lines than one, a padding or an icon of its own, a style or a letter
 * the tables do not hold, the table of widths not come.
 */
export function inkOf(el: LayoutElement, file: Room): [number, number] | null {
  const row = el.style === undefined ? undefined : STYLES[el.style];
  if (el.box === undefined || el.size === undefined || row === undefined || (el.lines ?? 1) !== 1 || el.pad !== undefined || el.icon !== undefined) return null;
  const said = saidBy(el);
  const size = sizeAt(el, file);
  const ink = wordInk(said, size, (el as { weight?: number }).weight ?? row.weight ?? 0);
  const letters = wordWidth(el, file, said);
  if (ink === null || letters === null || letters <= 0) return null;
  const fit = Math.min(1, el.box[W]! / letters);
  const wide = letters * fit;
  const start = el.align === 'left' ? el.box[X]! : el.align === 'right' ? el.box[X]! + el.box[W]! - wide : el.box[X]! + (el.box[W]! - wide) / HALF;
  return [start + ink.left * fit, start + wide - ((el.tracking_em ?? row.tracking_em ?? 0) * size + ink.right) * fit];
}

/**
 * THE HEAD: where a list of siblings holds the head's plate, its seal and its title, and their boxes stand as
 * one row on the plate's middle (the seal's left end and the title's right end as far from it), the seal and
 * the title move by what sets the row's ink there. A head laid another way (the title between Back and the
 * wallet on the upright phone, a title set beside its seal at the plate's left) is left as laid; so is a row
 * that has been moved already. Returns the two that moved.
 */
export function layHead(elements: LayoutElement[], file: Room): LayoutElement[] {
  const [plate, seal, title] = [HEAD_PLATE, HEAD_SEAL, HEAD_TITLE].map((name) => inSight(elements, name));
  if (plate === undefined || seal === undefined || title === undefined || !lapsDown(seal.box!, title.box!) || seal.box![X]! > title.box![X]!) return [];
  const on = middle(plate.box!);
  if (Math.abs((seal.box![X]! + title.box![X]! + title.box![W]!) / HALF - on) > SAME) return [];
  const ink = inkOf(title, file);
  if (ink === null) return [];
  const by = on - (Math.min(seal.box![X]!, ink[0]) + Math.max(seal.box![X]! + seal.box![W]!, ink[1])) / HALF;
  if (Math.abs(by) < HAIR) return [];
  for (const el of [seal, title]) el.box = el.box!.map((n, i) => (i === X ? n + by : n));
  return [seal, title];
}

/**
 * THE PRICE: in each pill of a price, the amount's box moves so that its ink has its middle in the middle of
 * the room between the rule after the coin and the pill's inner rim at the right (the table's `flat_ends`,
 * `face` where it tells no such columns, at the height the pill is laid). Left as laid where the table does not
 * tell the pill's rim or the room is none. Returns the amounts that moved.
 */
export function layPrice(elements: LayoutElement[], file: Room): LayoutElement[] {
  const moved: LayoutElement[] = [];
  for (const pill of each(elements)) {
    if (pill.name !== PRICE_PILL || pill.hidden === true || pill.box === undefined || pill.part === undefined) continue;
    const [rule, amount] = [PRICE_RULE, PRICE_AMOUNT].map((name) => inSight(pill.children ?? [], name));
    const edge = EDGES[pill.part];
    const rim = edge?.flat_ends?.[1] ?? edge?.face?.[HALF];
    if (rule === undefined || amount === undefined || edge === undefined || rim === undefined) continue;
    const [from, to] = [rule.box![X]! + rule.box![W]!, pill.box[W]! - (rim * pill.box[H]!) / edge.size[1]];
    const ink = inkOf(amount, file);
    if (ink === null || to <= from) continue;
    const by = (from + to) / HALF - (ink[0] + ink[1]) / HALF;
    if (Math.abs(by) < HAIR) continue;
    amount.box = amount.box!.map((n, i) => (i === X ? n + by : n));
    moved.push(amount);
  }
  return moved;
}

/**
 * THE STACK: in each row drawn on a frame the table tells the face of (../../frame-faces.json), every word that
 * stands under the row's pips (its box begins at their foot or lower and laps them across) moves, up or down,
 * so that the middle of its box stands in the middle of the room the pips leave it: from the pips' foot to the
 * foot of the frame's painted face, as the frame is laid in the row's box. The boxes of a row's own are told
 * from the row's corner. Left as laid: a row with no pips over a word, a frame not laid by its picture, a room
 * of no height. Returns the words that moved.
 */
export function layStack(elements: LayoutElement[]): LayoutElement[] {
  const moved: LayoutElement[] = [];
  for (const row of each(elements)) {
    const face = row.part === undefined ? undefined : FACES[row.part];
    if (face === undefined || row.hidden === true || row.box === undefined) continue;
    const piece = { part: row.part!, pt: UNIT, ...(row.state === undefined ? {} : { state: row.state }), ...(row.slice_pt === undefined ? {} : { slice_pt: row.slice_pt }) };
    const laid = lay(COMMITTED, piece, { x: 0, y: 0, width: row.box[W]!, height: row.box[H]! });
    if (laid.kind !== 'slices') continue;
    const foot = row.box[H]! - face.foot * laid.scale;
    const own = (row.children ?? []).filter((el) => el.hidden !== true && el.box !== undefined);
    const pips = own.filter((el) => (el.children ?? []).length > 0 && el.children!.every((pip) => pip.part === PIPS));
    for (const cell of own) {
      if (cell.text === undefined && cell.text_key === undefined) continue;
      const over = pips.filter((el) => footOf(el.box!) <= cell.box![Y]! + HAIR && lapsAcross(el.box!, cell.box!));
      if (over.length === 0) continue;
      const from = Math.max(...over.map((el) => footOf(el.box!)));
      const by = (from + foot) / HALF - (cell.box![Y]! + cell.box![H]! / HALF);
      if (foot <= from || Math.abs(by) < HAIR) continue;
      cell.box = cell.box!.map((n, i) => (i === Y ? n + by : n));
      moved.push(cell);
    }
  }
  return moved;
}

/** A binder with the head's row set by its ink after it has laid the screen (`layHead`). */
export const headed = (bind: Binder): Binder => (elements, ctx) => {
  bind(elements, ctx);
  layHead(elements, ctx.file);
};

/** A binder with each price set by its ink after it has laid the screen (`layPrice`). */
export const priced = (bind: Binder): Binder => (elements, ctx) => {
  bind(elements, ctx);
  layPrice(elements, ctx.file);
};
