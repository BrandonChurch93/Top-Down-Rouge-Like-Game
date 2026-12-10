// THE NAMES OF A HAND STEP DOWN THEIR LADDER TOGETHER, AND NO FURTHER THAN THE CARD'S OWN WORDS (the keeper's row
// O2754: "at Text 150 a card's name of two lines runs under its tags and over its own "New" and pips row on both
// phones, on the first hand of a new save's first ride"; the lead's cm178 and cm179 of Dec 10, 2026: "(d), the
// ladder ... build (d) in the lent file as the second screens helper picked"; this file lent to the sound's
// builder by the second screens helper, whose it is).
// THE FAULT: the carried files lay a hand's rows for ONE sample hand, and the binder says every card the rules
// deal into them (../level_up.ts `bindCard`). Beside the picture (the phones, the iPad's two halves) the name's
// room stands as the file has it (../level_up.ts `layElement`: "there a second line would ask the row itself to
// grow"), so a name the breaker tells on more lines than that room holds is drawn over its tags and its rank
// words.
// THE RULE, research/round7/compose/look/level_up/RULES.md l.27 (the lead, Dec 2, 2026): "every name of that
// hand steps down its ladder together (`name_l` to `name`) ...; where no rung is left, the names go down together
// two points at a time, to the size of the card's own words and no further. The picture, the kind's chip, the
// rank's words and the pips keep their sizes, and the card does not grow."
// THE CURE: where any name of the hand is told on more lines than its room holds, every name of the hand takes
// the first size of ONE list at which every name holds, and the list's last where none does. The list is the
// shape's, largest first, the floor last (`nameSizes`): the sizes at Text size 100%, as the layouts carry a
// word's size; what the Text size makes of each is the one rule of ../../text-size.ts. A hand whose names all
// hold is not touched. Nothing but the names' `size` moves: no box, no line, no other word.
// PICK (RULES.md l.27 names the ladder as the cure of a name that "would stand nearer" than a quarter of its
// rung's size to its tags; the row is a name on more lines than its room, and the second screens helper's pick,
// taken by the lead, is the ladder for it): the walk begins where a name does not HOLD, not where its air is
// short. The air of a quarter is NOT HELD here. To undo: do not call `handNames`.
// PICK (the same line says "every name of that hand"): the names of the hand are the name of every shown row of
// cards and of the pane beside the rows (RULES.md l.23: "the pane's first line is the open choice's name, in the
// name's role"), so the pane says its choice at the size the list says it. To undo: drop `PANE` from `isCard`.
// PICK (no line says what a name does where the table of the faces' widths has not come): it is taken to hold,
// as ../level_up.ts `layElement` leaves its box; the page lays the screen again when the widths come
// (src/app/game.ts `widthsOwed`).
// No number of the game is typed here: every size is the table's (./hand-names.json, made by
// pipeline/compose/hand_names.py from the planning's one type scale).
import { each, kids } from '../../bind';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { needOf } from '../../own-words';
import table from './hand-names.json';

/** A card's row in a carried file, by its name's head; a card's name in it, by its name's tail (../level_up.ts `isCard`, `cardParts`). */
const CARD_ROW = 'card ';
const NAME = / name$/;
/** The pane beside the rows where one choice is open in it, by its name in the carried files. */
const PANE = 'card pane';
/** The place of a box's height among its four numbers. */
const HEIGHT = 3;
/** Less than this of a unit of the layout is the same height (the files write three decimals at the most). */
const HAIR = 1e-3;

type Shape = { rungs: readonly number[]; floor: number };
const shapes = table.shapes as Record<string, Shape | undefined>;

/**
 * The sizes a card's name may wear on a shape, at Text size 100%: largest first, the floor last; none where the
 * table does not name the shape. THE ONE READ OF THE TABLE: when the data's own table lands
 * (src/data/views.json `handNames`, its `ladder`), this line reads that list and nothing else here moves.
 */
export function nameSizes(shape: string): readonly number[] {
  const row = shapes[shape];
  return row === undefined ? [] : [...row.rungs, row.floor];
}

const isCard = (el: LayoutElement): boolean => (el.role === 'row' && el.name.startsWith(CARD_ROW)) || el.name === PANE;
/** The names a hand shows: of every shown row of cards and of the shown pane, in the file's order. */
function namesOf(elements: LayoutElement[]): LayoutElement[] {
  return [...each(elements)]
    .filter((el) => isCard(el) && el.hidden !== true)
    .flatMap((card) => kids(card).filter((kid) => NAME.test(kid.name) && kid.hidden !== true && kid.size !== undefined && kid.box !== undefined));
}
/** Whether a name's words at the size it wears take no more height than its room has (../../own-words.ts `needOf`: the lines by the faces' widths). */
function holds(name: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>): boolean {
  const need = needOf(name, file);
  return need === null || need.height <= name.box![HEIGHT]! + HAIR;
}

/** What a walk of the list came to: the size of the list the names were set by (null where nothing moved), and the names still over their room. */
export interface HandNames { size: number | null; over: LayoutElement[] }

/**
 * THE WALK. Where a name of the hand is told on more lines than its room holds, every name of the hand takes the
 * first of `sizes` at which every name holds, the last where none does; a name never grows over its own size.
 * A hand whose names all hold is left as it is. `sizes` is the shape's list unless one is given.
 * Called once on a hand as bound, after its cards are said (../level_up.ts `bindHand`: the app builder's line).
 */
export function handNames(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, sizes: readonly number[] = nameSizes(file.shape)): HandNames {
  const names = namesOf(elements);
  const own = names.map((name) => name.size!);
  const over = (): LayoutElement[] => names.filter((name) => !holds(name, file));
  let size: number | null = null;
  if (over().length === 0) return { size, over: [] };
  for (const next of sizes) {
    names.forEach((name, i) => { name.size = Math.min(own[i]!, next); });
    size = next;
    if (over().length === 0) break;
  }
  return { size, over: over() };
}
