// The words of the lords' cards by name (views.lordWords, `lordWord`): the attack that may follow a lord's card
// is asked of the data by its name `followUp`, not read off the card's words by a pattern typed in the code
// (the ask of the builder of the lords of lands 5 to 8, Dec 10, 2026, 6:54 AM MT, beside the map's rows O2543
// and O2544). Every expected value is read from the made data and its provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import { lordWord, views } from '../../src/data/index';
import type { LordWordCard, LordWordName } from '../../src/data/index';
import enemyCardsJson from '../../src/data/enemy-cards.json';
import viewsProvenance from '../../src/data/provenance/views.json';

type NameProv = { field: string; file: string; line: number; read: string; where: { file: string; line: number } };
const prov = (viewsProvenance as unknown as { lordWords: { file: string; where: string; cards: Record<string, { names: Record<string, NameProv> }> } }).lordWords;
const enemyCards = (enemyCardsJson as unknown as { cards: { heading: string; file: string; fields: Record<string, { raw: string }> }[] }).cards;
const words = views.lordWords;
/** A lord's card by its heading: "<code>. <name>, <lord>". */
const parts = (heading: string) => /^(\w+)\. .+, (.+)$/.exec(heading);

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the words of the lords\' cards', () => {
  it('gives every word by its key: the words of the pattern on the card\'s own field, the code of another card of the same lord', () => {
    expect(words.order.length).toBeGreaterThan(0);
    for (const card of words.order) {
      const own = enemyCards.filter((c) => c.heading === card && c.file === prov.file);
      expect(own.length, card).toBe(1);
      const lord = parts(card)![2];
      const keys = Object.keys(words.cards[card].words) as LordWordName[];
      expect(keys.length, card).toBeGreaterThan(0);
      for (const key of keys) {
        const p = prov.cards[card]!.names[key]!, word = lordWord(card, key);
        // THE EQUALITY: what a pattern on the raw words gives today (as the lords' files read it) is what the name gives.
        const source = p.read.slice(p.read.indexOf('/') + 1, -1);
        expect(new RegExp(source).exec(own[0]!.fields[p.field]!.raw)?.[1], `${card} ${key}`).toBe(word);
        expect(enemyCards.filter((c) => c.file === prov.file && parts(c.heading)?.[1] === word && parts(c.heading)?.[2] === lord).length, `${card} ${key}`).toBe(1);
        expect(words.names).toContain(key);
        expect(p.where.file).toBe(prov.where);
      }
    }
  }, READS_MADE_DATA_MS);

  it('throws by name for a word a card does not hold', () => {
    const card = words.order[0] as LordWordCard;
    expect(() => lordWord(card, 'no such word' as LordWordName)).toThrow(/names no word/);
  }, READS_MADE_DATA_MS);
});
