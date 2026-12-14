// THE HEIGHT A SEAT IS RECKONED FROM, READ FROM A COMPOSING'S ITEMS (the keeper's row O3220): the tests' own
// reading of src/ui/seat.ts `seatTall`, by the seat's own rule of a word's plate (the last thing drawn before
// the word that holds its middle). One reader for every test that makes the seat's sum on a carried plate.
// PICK J82 (row O3220; src/ui/seat.ts `seatTall`, pick J77): the checks of the seat's moments read a grown
// plate's height here and not the plate's own; no tolerance of a clause is widened by it. To undo: the
// plate's own height in each caller.
import type { Item } from '../../src/ui/compose';
import { seatTall, type SeatOf } from '../../src/ui/seat';
import type { Rect } from '../../src/ui/window-rule';

const HALF = 2;
const holds = (outer: Rect, inner: Rect): boolean => {
  const x = inner.x + inner.width / HALF;
  const y = inner.y + inner.height / HALF;
  return x >= outer.x && x <= outer.x + outer.width && y >= outer.y && y <= outer.y + outer.height;
};

/** The plate of the word at `at`: the last thing drawn before it that holds its middle. */
function under(items: readonly Item[], at: number): Item | null {
  for (let i = at - 1; i >= 0; i -= 1) if (items[i]!.kind !== 'text' && holds(items[i]!.rect, items[at]!.rect)) return items[i]!;
  return null;
}

/** The height the seat on `plate` is reckoned from: the plate's, less what the lines beyond the first under its seated word add. */
export function tallOn(items: readonly Item[], plate: Item, of: SeatOf): number {
  let word: Rect | null = null;
  const lines: Rect[] = [];
  items.forEach((one, i) => {
    if (one.kind !== 'text' || under(items, i) !== plate) return;
    if (one.icon === undefined) lines.push(one.rect);
    else if (word === null && one.icon.side === 'left' && of.seat.icons.includes(one.icon.piece.part)) word = one.rect;
  });
  // The lines a list's window leaves wholly out of sight are the plate's lines still (src/ui/compose.ts `hid`).
  if (plate.kind === 'rect' && plate.hid !== undefined) for (const one of plate.hid) if (one.kind === 'text' && one.icon === undefined) lines.push(one.rect);
  return word === null ? plate.rect.height : seatTall(plate.rect, word, lines);
}
