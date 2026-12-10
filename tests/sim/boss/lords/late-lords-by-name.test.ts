// THE LORDS OF LANDS 5 TO 8 ASK THE DATA FOR THE NUMBERS OF THEIR CARDS BY NAME (the map's row O375).
// The hands of the Winter Sovereign, the Ashen Monarch, the Gloaming Queen and the Dawn Archon read a measure
// of a card BY ITS PLACE (src/sim/boss/lords/numbers.ts, `measure(card, field, unit, nth)`: "THE SEAM OF THE
// DATA ... when a name lands, the one call here moves") and eight counts by a word of the card's prose. The
// data names each of them since views.lordNumbers (`lordNumber(card, key)` of src/data; the data hand's
// 12106fdc and a1cc1611), and its own record says where it read each (src/data/provenance/views.json).
// Held here, by the deed and not by a search of the code:
//   1. EQUALITY: for every name the view holds on a card of the four lords, the data's number is the number
//      the old reading gives: by place, the frame's own `measure` at the field, the unit and the place the
//      data's record names; by a word, the word the record's pattern finds in the field, read as a count, as
//      a phase's numeral or as a place in a row. So the turn of the hands moves no number.
//   2. THE HANDS: while the four lords are built, no measure of a card of theirs is read by its place, and
//      every name the view holds for their cards is asked of the data by that name. Since the lords' builder's
//      O397 (5acc37a8, under this head by one merge; the lead's order of Dec 10, 2026, 7:54 AM MT: "cure the
//      test so that it holds by name") that is true of the frame too: src/sim/boss/lords/cards.ts `timesOf`
//      asks the open stretch of a Recovery by its name `open_s`, where this test once left the frame its one
//      read by place. What is asked of cards that are not these lords' (the frame's two shared cards) is not
//      held here; that is his tests/sim/boss/lords/reads-by-name.test.ts.
//   3. THE WORDS (the pipeline hand's views.lordWords, `lordWord(card, key)`, his 67f3bb8f of Dec 10, 2026,
//      on my word of 6:54 AM MT): the code of the attack that may follow a card (`followUp`) was the last
//      thing these hands read off a card's raw words by a pattern typed in the code. The data's word is the
//      word the old reading finds; every word the view holds for a card of the four lords is asked of the
//      data by its name; and the raw words of a card of theirs are read by no one while the lords are built
//      (the frame read a Recovery's until O397).
// No number of the game is typed and no card's name: the lands are the hands' own (SOVEREIGN_LAND ...), the
// cards are those of each lord's section, the names are the view's.
import { describe, expect, it, vi } from 'vitest';
import { lordNumber, lordNumbers, lordWord, lordWordHas, views } from '../../../../src/data/index';
import type { LordNumberCard, LordNumberName, LordWordCard, LordWordName } from '../../../../src/data/index';
import provenance from '../../../../src/data/provenance/views.json';
import { ARCHON_LAND, archon } from '../../../../src/sim/boss/lords/archon';
import { MONARCH_LAND, monarch } from '../../../../src/sim/boss/lords/monarch';
import { countWord, lordKit, lordSection, words } from '../../../../src/sim/boss/lords/numbers';
import { QUEEN_LAND, queen } from '../../../../src/sim/boss/lords/queen';
import { SOVEREIGN_LAND, sovereign } from '../../../../src/sim/boss/lords/sovereign';
import { lordFixture } from './helpers';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 60,000 for one that reads a pack"). PICK (no line of the plan): the least the rule
 * names for a test that reads the made data; no test here rides the loop. A limit of the clock only: no rule
 * of the game reads it.
 */
const READS_MADE_DATA_MS = 60_000;

/** What was asked while the lords were built: a measure by its place (card, then field#unit place), a number by its name (card, then name), a word by its name (card, then name), the raw words of a field (card, then field; once for each asking). */
const seen = vi.hoisted(() => ({ byPlace: [] as string[], byName: [] as string[], wordByName: [] as string[], rawWords: [] as string[] }));
const SEP = '\t';

vi.mock('../../../../src/sim/boss/lords/numbers', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../../src/sim/boss/lords/numbers')>();
  return {
    ...real,
    measure: (heading: string, field: string, unit: string, nth: number): number => {
      seen.byPlace.push([heading, `${field}#${unit}${nth}`].join(SEP));
      return real.measure(heading, field, unit, nth);
    },
    words: (heading: string, field: string): string => {
      seen.rawWords.push([heading, field].join(SEP));
      return real.words(heading, field);
    },
  };
});
vi.mock('../../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../../src/data/index')>();
  type Card = Parameters<typeof real.lordNumber>[0];
  type Key = Parameters<typeof real.lordNumber>[1];
  return {
    ...real,
    lordNumber: (card: Card, name: Key): number => {
      seen.byName.push([card, name].join(SEP));
      return real.lordNumber(card, name);
    },
    lordWord: (card: Parameters<typeof real.lordWord>[0], name: Parameters<typeof real.lordWord>[1]): string => {
      seen.wordByName.push([card, name].join(SEP));
      return real.lordWord(card, name);
    },
  };
});

/** The four lords, each by its hand's own land. */
const LORDS = [
  { land: SOVEREIGN_LAND, build: sovereign },
  { land: MONARCH_LAND, build: monarch },
  { land: QUEEN_LAND, build: queen },
  { land: ARCHON_LAND, build: archon },
];
/** The data's record of where it read a name of a card. */
interface Read { field: string; read: string; how: string }
const recordOf = (card: LordNumberCard): Record<string, Read> => (provenance as unknown as { lordNumbers: { cards: Record<string, { names: Record<string, Read> }> } }).lordNumbers.cards[card]!.names;
const BY_PLACE = /^(.+)#([A-Za-z]+)(\d+)$/;
const BY_WORD = /^([^/]+)\/(.+)\/$/;

/** The words of the plan's prose the hands read before the turn: a phase's numeral and a place in a row. Words, no numbers of the game. */
const ROMAN = ['', 'I', 'II', 'III'];
const ORDINALS = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
function inAWord(word: string): number {
  if (ROMAN.includes(word)) return ROMAN.indexOf(word);
  if (ORDINALS.includes(word.toLowerCase())) return ORDINALS.indexOf(word.toLowerCase());
  return countWord(word);
}

/** Every card of the four lords by its heading, by building each lord as the frame does; what was asked meanwhile is in `seen`. */
function builtHeadings(): string[] {
  seen.byPlace.length = 0;
  seen.byName.length = 0;
  seen.wordByName.length = 0;
  seen.rawWords.length = 0;
  const headings: string[] = [];
  for (const { land, build } of LORDS) {
    const f = lordFixture({ land });
    const section = lordSection(f.ctx.data, land);
    build(f.ctx, section, lordKit(f.ctx.data, land));
    headings.push(...Object.values(section.cardHeading));
  }
  return headings;
}
/** The cards of the four lords that the view of the numbers holds. */
const builtCards = (): LordNumberCard[] => builtHeadings().filter((heading) => Object.hasOwn(views.lordNumbers.cards, heading)) as LordNumberCard[];
/** Of some headings, the cards that the view of the words holds. */
const wordCardsOf = (headings: readonly string[]): LordWordCard[] => headings.filter((heading) => Object.hasOwn(views.lordWords.cards, heading)) as LordWordCard[];
const wordsOf = (card: LordWordCard): LordWordName[] => views.lordWords.names.filter((k) => lordWordHas(card, k));
/** The data's record of where it read a word of a card. */
const wordRecordOf = (card: LordWordCard): Record<string, Read> => (provenance as unknown as { lordWords: { cards: Record<string, { names: Record<string, Read> }> } }).lordWords.cards[card]!.names;
const namesOf = (card: LordNumberCard): LordNumberName[] => views.lordNumbers.names.filter((k) => lordNumbers(card).numbers[k] !== undefined);

describe('the lords of lands 5 to 8 ask the data for the numbers of their cards by name (the map\'s row O375)', () => {
  it('EQUALITY: every name the view holds on a card of the four lords is the number the old reading gives', async () => {
    const real = await vi.importActual<typeof import('../../../../src/sim/boss/lords/numbers')>('../../../../src/sim/boss/lords/numbers');
    const cards = builtCards();
    expect(cards.length).toBeGreaterThan(LORDS.length);
    let byPlace = 0;
    let byWord = 0;
    for (const card of cards) {
      for (const name of namesOf(card)) {
        const at = recordOf(card)[name];
        expect(at, `${card} ${name}: no record of where the data read it`).toBeDefined();
        const place = BY_PLACE.exec(at!.read);
        const word = BY_WORD.exec(at!.read);
        if (place) {
          expect(lordNumber(card, name), `${card} ${name}`).toBe(real.measure(card, place[1]!, place[2]!, Number(place[3])));
          byPlace += 1;
        } else {
          expect(word, `${card} ${name}: "${at!.read}" is neither a place nor a pattern`).not.toBeNull();
          const found = new RegExp(word![2]!).exec(words(card, word![1]!))?.[1];
          expect(found, `${card} ${name}`).toBeDefined();
          expect(lordNumber(card, name), `${card} ${name}`).toBe(inAWord(found!));
          byWord += 1;
        }
      }
    }
    expect(byPlace).toBeGreaterThan(0);
    expect(byWord).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('THE HANDS: no measure of a card of the four lords is read by its place, by a hand or by the frame', () => {
    const cards = builtCards();
    expect(cards.length).toBeGreaterThan(LORDS.length);
    const left = [...new Set(seen.byPlace)].filter((s) => (cards as string[]).includes(s.split(SEP)[0]!));
    expect(left).toEqual([]);
  }, READS_MADE_DATA_MS);

  it('THE HANDS: every name the view holds for the cards of the four lords is asked of the data by that name, by a hand or by the frame', () => {
    const cards = builtCards();
    // Of what was asked, the four lords' own cards: the frame asks the data of its two shared cards too
    // (numbers.ts `lordKit`), and those are held by the lords' builder's own test, not here.
    const asked = [...new Set(seen.byName)].filter((s) => cards.includes(s.split(SEP)[0] as LordNumberCard)).sort();
    const held = cards.flatMap((card) => namesOf(card).map((name) => [card, name].join(SEP))).sort();
    expect(held.length).toBeGreaterThan(cards.length);
    expect(asked).toEqual(held);
  }, READS_MADE_DATA_MS);
});

describe('the lords of lands 5 to 8 ask the data for the words of their cards by name (views.lordWords)', () => {
  it('EQUALITY: every word the view holds on a card of the four lords is the word the old reading finds in the card\'s raw words', async () => {
    const real = await vi.importActual<typeof import('../../../../src/sim/boss/lords/numbers')>('../../../../src/sim/boss/lords/numbers');
    const cards = wordCardsOf(builtHeadings());
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(wordsOf(card).length, card).toBeGreaterThan(0);
      for (const name of wordsOf(card)) {
        const at = wordRecordOf(card)[name];
        expect(at, `${card} ${name}: no record of where the data read it`).toBeDefined();
        const word = BY_WORD.exec(at!.read);
        expect(word, `${card} ${name}: "${at!.read}" is no pattern`).not.toBeNull();
        expect(word![1], `${card} ${name}`).toBe(at!.field);
        const found = new RegExp(word![2]!).exec(real.words(card, word![1]!))?.[1];
        expect(found, `${card} ${name}`).toBeDefined();
        expect(lordWord(card, name), `${card} ${name}`).toBe(found);
      }
    }
  }, READS_MADE_DATA_MS);

  it('THE HANDS: every word the view holds for a card of the four lords is asked of the data by that name', () => {
    const cards = wordCardsOf(builtHeadings());
    const asked = [...new Set(seen.wordByName)].sort();
    const held = cards.flatMap((card) => wordsOf(card).map((name) => [card, name].join(SEP))).sort();
    expect(held.length).toBeGreaterThan(0);
    expect(asked).toEqual(held);
  }, READS_MADE_DATA_MS);

  it('THE HANDS: the raw words of a card of the four lords are read by no one while the lords are built, of a card that holds a word and of one that holds none', () => {
    const headings = builtHeadings();
    const withWord = wordCardsOf(headings) as string[];
    expect(withWord.length).toBeGreaterThan(0);
    expect(headings.length).toBeGreaterThan(withWord.length);
    const read = [...new Set(seen.rawWords)].filter((s) => headings.includes(s.split(SEP)[0]!));
    expect(read).toEqual([]);
  }, READS_MADE_DATA_MS);
});
