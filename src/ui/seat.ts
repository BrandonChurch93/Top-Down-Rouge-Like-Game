// THE SEAT (the lead's ruling of Dec 5, 2026, 8:58 AM MT, "by the painter"; the kit's part `button.seat`; the
// approved picture UI5-1): on a button's plate the icon stands in a round socket at the plate's left end, one
// upright rule after it, the word after the rule. The carried layouts lay the icon and its word as one centred
// group (src/ui/beside.ts) and are not changed; where the register holds a row with a `seat` and the word's
// plate is one of that seat's, the painter draws the group this way instead (src/ui/paint.ts `seated`). Every
// number is a word of the kit's row (src/ui/kit-register.ts `SeatWord`): none is typed here. Where a thing
// stands hangs on the plate's box and the word's drawn width, so the sums are here for the painter. No Pixi.
import type { KitPart, KitRegister, SeatWord } from './kit-register';
import type { Rect } from './window-rule';

/** The thinnest a rule is drawn, in px of the screen: a line thinner than one is not a line. A fineness of the drawing, no number of the game. */
export const HAIR_PX = 1;

/**
 * How much of itself the gap after a seat's rule yields to its plate's word at the most (src/ui/paint.ts
 * `wordRoom`; row O3220): where the room between the gap and a rivet in the word's own rows does not hold the
 * word at its size, the word starts that much nearer the rule, before any ink lies on the rivet and before
 * anything is made smaller. A share of the painter's, as `HAIR_PX` is a length of its own: the kit's row tells
 * the gap, not what it may give. Half: the word stays nearer the gap's far end than the rule.
 * PICK J78 (row O3220; UI5-1's RESUME paints no rivet in a word's own rows and names no share): the gap
 * yields before any word is set smaller, and no ink lies on a rivet. To undo: nought here (the room then
 * begins after the whole gap).
 */
export const GAP_YIELDS = 1 / 2;

/** The register's seat: the row that carries the word, by its part. */
export interface SeatOf { part: string; row: KitPart; seat: SeatWord }

/** The seat of a register (the first row that carries a `seat`), or null: an older pack, or a row ill made and left out. */
export function seatOf(register: KitRegister): SeatOf | null {
  for (const [part, row] of Object.entries(register.parts)) if (row.seat !== undefined) return { part, row, seat: row.seat };
  return null;
}

/** A plate with its seat laid: the socket's box, the rule's, the edge under the rule (null where the row gives none), and where the word may start (the rule's end and the gap). */
export interface Seated { seat: Rect; rule: Rect; edge: Rect | null; from: number }

/**
 * How much a seat grows on a plate (KIT 41, the kit's own sum, pipeline/art/ui_kit.mjs `seatGrows`): 1, or the
 * share that makes the socket `across_least` of the plate's WIDTH where that is more than `across` of its
 * height (UI5-1 paints one socket down a column of plates of two heights). A row without the word never grows.
 */
export function growOf(seat: SeatWord, plate: Rect): number {
  if (seat.across_least === undefined || !(plate.height > 0)) return 1;
  return Math.max(1, (seat.across_least * plate.width) / (seat.across * plate.height));
}

/**
 * The height a seat is reckoned from on a plate (my ruling of Dec 11, 2026, 8:23 PM MT, on the second screens'
 * helper's ask; the keeper's row O3220): the plate's height less what the lines BEYOND THE FIRST under its word
 * add to it, from the foot of the first line under the word to the foot of the last. UI5-1 paints the seat on a
 * plate of a word and one line; the planning grows a plate for a further line and sets no word smaller
 * (pipeline/compose/moments/main_menu.py, "the plate grows; no word is set smaller"), so the socket, the rule's
 * place and the room after the rule are those of the same plate without that line. `lines`: the words of the
 * plate that carry no icon; one counts as under the word where its middle lies at or under the word's foot.
 * A plate with fewer than two such lines is its own height.
 * PICK J77 (game-plan/LEAD-RULINGS.md, the window rule LR515; UI5-1's RESUME, which paints the seat on a plate
 * of a word and one line and on none taller): a line beyond the first is more plate, not a larger button, so
 * every button of a column keeps one socket; socket and rule stand on the grown plate's middle. To undo:
 * give the plate's own height.
 */
export function seatTall(plate: Rect, word: Rect, lines: readonly Rect[]): number {
  const feet = lines.filter((line) => line.y + line.height / 2 >= word.y + word.height).map((line) => line.y + line.height).sort((a, b) => a - b);
  if (feet.length < 2) return plate.height;
  const tall = plate.height - (feet[feet.length - 1]! - feet[0]!);
  return tall > 0 ? tall : plate.height;
}

/**
 * The seat on a plate drawn in `plate`: the socket `across` of the plate's height wide, in its picture's own
 * shape (the picture less its bleed), its middle `in` of the height from the plate's left end; the rule upright,
 * its middle `rule_in` from the left end, never thinner than `hair`; both on the plate's middle line. EVERY
 * LENGTH ALONG THE PLATE (`across`, `in`, `rule_in`, `rule_thick`, `rule_edge_thick`, `gap`) is laid grown
 * (`growOf`); the rule's height is not. The edge lies under the rule, on its middle, as tall as it, never
 * thinner than the rule as drawn, and moves no word.
 * `tall`: the height those lengths along the plate are reckoned from (`seatTall`), the plate's own where it is
 * not told. The middle line and the rule's height stay the whole plate's: the rule parts every line of it.
 */
export function seatIn(plate: Rect, of: SeatOf, hair: number, tall: number = plate.height): Seated {
  const h = plate.height;
  const { seat, row } = of;
  const along = tall * growOf(seat, { ...plate, height: tall });
  const [w, high] = row.turned === true ? [row.size[1], row.size[0]] : row.size;
  const innerW = w - (row.bleed?.left ?? 0) - (row.bleed?.right ?? 0);
  const innerH = high - (row.bleed?.top ?? 0) - (row.bleed?.bottom ?? 0);
  const width = seat.across * along;
  const height = innerW > 0 && innerH > 0 ? (width * innerH) / innerW : width;
  const middle = plate.y + h / 2;
  const thick = Math.max(seat.rule_thick * along, hair);
  const at = plate.x + seat.rule_in * along;
  const rule: Rect = { x: at - thick / 2, y: middle - (seat.rule_tall * h) / 2, width: thick, height: seat.rule_tall * h };
  const wide = seat.rule_edge_thick !== undefined ? Math.max(seat.rule_edge_thick * along, thick) : 0;
  const edge: Rect | null = seat.rule_edge !== undefined && seat.rule_edge_thick !== undefined ? { x: at - wide / 2, y: rule.y, width: wide, height: rule.height } : null;
  return { seat: { x: plate.x + seat.in * along - width / 2, y: middle - height / 2, width, height }, rule, edge, from: rule.x + rule.width + seat.gap * along };
}

/**
 * The icon in its socket: `share` of the socket's width at its widest or highest, its own shape kept (`shape`:
 * its width over its height), about the socket's middle.
 */
export function iconIn(seat: Rect, share: number, shape: number): Rect {
  const side = share * seat.width;
  const width = shape >= 1 ? side : side * shape;
  const height = shape >= 1 ? side / shape : side;
  return { x: seat.x + (seat.width - width) / 2, y: seat.y + (seat.height - height) / 2, width, height };
}

/**
 * Where a word `width` wide starts across: where its own room lays it by its `align` while that is no nearer
 * the plate's left end than `from`; else by its `align` in the room between `from` and `to`, and no nearer than
 * `from` however wide it is (it hangs out at its far end, never over the rule).
 * `to`: WHERE THE ROOM AFTER THE RULE ENDS (the lead's order of Dec 8, 2026, 12:16 AM MT: "the ink's middle of a
 * pushed word, and of the line under it, on the middle of the room between rule plus gap and the end of the
 * plate's face"): the inner rim of the plate's face, told by the painter. The word's own room ends at the plate's
 * OUTER end, so a pushed word stood right of the middle of what the eye takes for its room: LEVEL SELECT on the
 * sideways phone's Main Menu 9.4 px, its last letter on the plate's rivet. Not told: the room's own end.
 * `lean`: how far the middle of the word's INK stands right of the middle of its `width` (its first letter's
 * empty margin less its last's, halved); a pushed word set in the middle is set by its ink.
 */
export function wordFrom(room: Rect, from: number, width: number, align: 'left' | 'center' | 'right', to: number = room.x + room.width, lean: number = 0): number {
  const lies = (start: number, length: number): number => (align === 'left' ? start : align === 'right' ? start + length - width : start + (length - width) / 2);
  const own = lies(room.x, room.width);
  return own >= from ? own : Math.max(from, lies(from, to - from) - (align === 'center' ? lean : 0));
}

/**
 * Where a line of a seated plate starts across when the plate's lines are moved together: its own place moved by
 * `lead` (the most any line of the plate is pushed by the rule), so the lines stand over one another as the
 * layout lays them, and no further than the room after the rule lets it (it ends at `to`, never outside: the
 * end of the plate's face, or its own room's end where that is not told). Where it would then still stand
 * nearer than `from` (it is wider than the room after the rule), it is laid as a word is (`wordFrom`). A `lead`
 * of nothing is a word's own laying.
 */
export function lineFrom(room: Rect, from: number, width: number, align: 'left' | 'center' | 'right', lead: number, to: number = room.x + room.width, lean: number = 0): number {
  const own = align === 'left' ? room.x : align === 'right' ? room.x + room.width - width : room.x + (room.width - width) / 2;
  const moved = Math.min(own + lead, to - width);
  return lead > 0 && moved >= from && moved >= own ? moved : wordFrom(room, from, width, align, to, lean);
}
