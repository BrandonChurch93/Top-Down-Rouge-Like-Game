// The door by which the lords of lands 5 to 8 (sovereign.ts, monarch.ts, queen.ts, archon.ts) ask the data
// for a number of one of their cards BY ITS NAME: the data's view of the lords' numbers (views.lordNumbers,
// `lordNumber(card, key)` of src/data). Before the view named them, these hands read each such number by its
// place among the measures of a field (numbers.ts, `measure`: THE SEAM OF THE DATA) or by a word of the
// card's prose; the map's row O375 turned them here. tests/sim/boss/lords/late-lords-by-name.test.ts holds
// that every name gives the number the old reading gave, and that the four hands ask by name.
// The same door for a WORD of a card: the data's view of the lords' words (views.lordWords, `lordWord(card,
// key)`; the pipeline hand's 67f3bb8f of Dec 10, 2026). The code of the attack that may follow a card
// (`followUp`) was read off the card's raw words by a pattern typed in each hand; the same test holds that
// the data's word is the word that reading found, and that the hands read no raw words of a card any more.
// No number of the game is typed here.
import { lordNumber, lordWord, views } from '../../../data/index';
import type { LordNumberCard, LordNumberName, LordWordCard, LordWordName } from '../../../data/index';

/**
 * One number of a lord's card, by the card's heading (a lord's section names it: `cardHeading`) and the data's
 * name of the number. Throws when the view holds no such card, or the card no such name.
 */
export function byName(heading: string, name: LordNumberName): number {
  if (!Object.hasOwn(views.lordNumbers.cards, heading)) throw new Error(`"${heading}" is no card of the data's view of the lords' numbers`);
  return lordNumber(heading as LordNumberCard, name);
}

/**
 * One word of a lord's card, by the card's heading and the data's name of the word. Throws when the view
 * holds no such card, or the card no such word.
 */
export function wordByName(heading: string, name: LordWordName): string {
  if (!Object.hasOwn(views.lordWords.cards, heading)) throw new Error(`"${heading}" is no card of the data's view of the lords' words`);
  return lordWord(heading as LordWordCard, name);
}
