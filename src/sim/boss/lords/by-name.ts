// The door by which the lords of lands 5 to 8 (sovereign.ts, monarch.ts, queen.ts, archon.ts) ask the data
// for a number of one of their cards BY ITS NAME: the data's view of the lords' numbers (views.lordNumbers,
// `lordNumber(card, key)` of src/data). Before the view named them, these hands read each such number by its
// place among the measures of a field (numbers.ts, `measure`: THE SEAM OF THE DATA) or by a word of the
// card's prose; the map's row O375 turned them here. tests/sim/boss/lords/late-lords-by-name.test.ts holds
// that every name gives the number the old reading gave, and that the four hands ask by name.
// No number of the game is typed here.
import { lordNumber, views } from '../../../data/index';
import type { LordNumberCard, LordNumberName } from '../../../data/index';

/**
 * One number of a lord's card, by the card's heading (a lord's section names it: `cardHeading`) and the data's
 * name of the number. Throws when the view holds no such card, or the card no such name.
 */
export function byName(heading: string, name: LordNumberName): number {
  if (!Object.hasOwn(views.lordNumbers.cards, heading)) throw new Error(`"${heading}" is no card of the data's view of the lords' numbers`);
  return lordNumber(heading as LordNumberCard, name);
}
