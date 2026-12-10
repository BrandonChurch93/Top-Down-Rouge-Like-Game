// THE LORDS' MEASURES BY NAME (the mapper's rows O375 and O397: "the seam of the data: calls of
// measure(card, field, unit, nth), a measure read by its place and not by a name"; "Each waits for its
// measure's name"; the lead's ruling of Dec 5, 2026, 2:38 AM MT: "names by card are a row of Phase 3 (one sha
// of the data, one of the lords)". This is the data's sha.)
//
// THE PLAN: game-plan/ENEMIES-lords.md, the lords' cards and the two shared cards above them. The plan gives
// the measures of a card no names; pipeline/lord-numbers.where.tsv gives each one the lords' code reads a key
// under its card's own heading and says where it stands in the card (views.lordNumbers).
//
// WHAT IS ASKED:
//   1. every row of the where file is a key of the view under its card, in the file's order of cards, and the
//      view holds no key the file does not; `lordNumber(card, key)` gives it, `lordNumberHas` knows it, and a
//      key the card does not hold throws;
//   2. every key's number is the one THE PLAN'S OWN LINE holds at the row's place: the line the provenance
//      names is the card's own line of that field (it opens with the field's name, and the nearest heading
//      above it is the card's), and the measures of the row's unit on it are counted here from the plan's
//      words, not from the made data;
//   2b. a number the card writes in a word (a count, a place in an order, a phase's numeral: the rows of Dec 9,
//      2026, the numbers the lords' code read off the cards' words by a typed pattern) is the word the row's
//      pattern finds on that same line of the plan, read here by this file's own lists of such words;
//   3. the keys are spelled as their reads are: a length ends _L, a time _s, an angle _deg; no card names one
//      place twice; a key that is also a name the data gives that field of the card (enemyCardNumber) holds
//      that name's number, so that one word never means two numbers of a field.
// No heading, no key and no number of the game is typed here: all are read from the where file, the made data
// and the plan.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enemyCardMeasures, lordNumber, lordNumberHas, lordNumbers, views } from '../../src/data/index';
import type { LordNumberCard, LordNumberName } from '../../src/data/index';
import provenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data, the
// where file and one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const WHERE = 'pipeline/lord-numbers.where.tsv';
interface Row { card: string; key: string; field: string; unit: string; place: number; line: number }
/** A row that reads a number the card writes in a word (a count, a place in an order, a phase's numeral) by a pattern of the plan's words with one group. */
interface WordRow { card: string; key: string; field: string; source: string; read: string; line: number }
const wordRows: WordRow[] = [];
const rows: Row[] = readFileSync(WHERE, 'utf8').split('\n').slice(1).flatMap((l, i) => {
  if (l.trim() === '' || l.startsWith('#')) return [];
  const [card, key, read] = l.split('\t');
  const w = /^([^/#~.]+)\/(.+)\/$/.exec(read ?? '');
  if (card && key && w) { wordRows.push({ card, key, field: w[1]!, source: w[2]!, read: read!, line: i + 2 }); return []; }
  const m = /^(.+)#([A-Za-z]+)(\d+)$/.exec(read ?? '');
  if (!card || !key || !m) throw new Error(`${WHERE} line ${i + 2}: no row of a card, a key and a read by place or by a pattern`);
  return [{ card, key, field: m[1]!, unit: m[2]!, place: Number(m[3]), line: i + 2 }];
});
/** Every row of the file in its order: the reads by place and the reads of a word. */
const allRows: { card: string; key: string; line: number }[] = [...rows, ...wordRows].sort((a, b) => a.line - b.line);
/** The words of a count (from nought), of a place in an order and of a numeral (from one): lists of words, no number of the game. */
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const ORDER_WORDS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const inAWord = (word: string): number => {
  const w = word.toLowerCase();
  return COUNT_WORDS.includes(w) ? COUNT_WORDS.indexOf(w) : ORDER_WORDS.includes(w) ? ORDER_WORDS.indexOf(w) + 1 : NUMERALS.includes(word) ? NUMERALS.indexOf(word) + 1 : Number.NaN;
};

interface KeyProv { field: string; file: string; line: number; read: string; where: { file: string; line: number } }
const prov = (provenance as unknown as { lordNumbers: { file: string; where: string; counts: { cards: number; numbers: number; byPlace: number }; cards: Record<string, { file: string; line: number; names: Record<string, KeyProv> }> } }).lordNumbers;

// How the plan writes a measure of each unit the rows read: its figures, then the unit's own mark.
const UNIT_MARK: Record<string, string> = { L: 'L', s: 's', degree: '(?:degrees?|°)' };
const SUFFIX: Record<string, string> = { L: '_L', s: '_s', degree: '_deg' };
const measuresOn = (line: string, unit: string): number[] => {
  const mark = UNIT_MARK[unit];
  if (!mark) throw new Error(`the unit ${unit} is none this test can count on a line of the plan`);
  return [...line.matchAll(new RegExp(`(\\d+(?:\\.\\d+)?)[ -]?${mark}(?![A-Za-z])`, 'g'))].map((x) => Number(x[1]));
};

describe('the lords\' measures by name (views.lordNumbers)', () => {
  it('holds every row of the where file under its card and nothing else, and the readers give it', () => {
    expect(allRows.length).toBeGreaterThan(0);
    expect(prov.where).toBe(WHERE);
    const cards = [...new Set(allRows.map((r) => r.card))];
    expect(views.lordNumbers.order as string[]).toEqual(cards);
    expect(views.lordNumbers.names as string[]).toEqual([...new Set(allRows.map((r) => r.key))].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
    expect(prov.counts.cards).toBe(cards.length);
    expect(prov.counts.numbers).toBe(allRows.length);
    for (const card of cards) {
      const own = allRows.filter((r) => r.card === card).map((r) => r.key);
      const held = lordNumbers(card as LordNumberCard);
      expect(held.heading).toBe(card);
      expect(held.file).toBe(prov.file);
      expect(Object.keys(held.numbers).sort(), card).toEqual([...own].sort());
      // a key of another card that this card does not hold is not known here and throws
      const other = (views.lordNumbers.names as string[]).find((k) => !own.includes(k));
      if (other !== undefined) {
        expect(lordNumberHas(card as LordNumberCard, other as LordNumberName), `${card} ${other}`).toBe(false);
        expect(() => lordNumber(card as LordNumberCard, other as LordNumberName), `${card} ${other}`).toThrow(/names no/);
      }
    }
    for (const r of allRows) {
      expect(lordNumberHas(r.card as LordNumberCard, r.key as LordNumberName), `${r.card} ${r.key}`).toBe(true);
      const v = lordNumber(r.card as LordNumberCard, r.key as LordNumberName);
      expect(Number.isFinite(v), `${r.card} ${r.key}`).toBe(true);
      expect(views.lordNumbers.cards[r.card as LordNumberCard].numbers[r.key as LordNumberName]).toBe(v);
    }
  }, READS_MADE_DATA_MS);

  it('reads every key from the plan\'s own line of the card\'s field, at the row\'s place', () => {
    const plan = readFileSync(prov.file, 'utf8').split('\n');
    for (const r of rows) {
      const p = prov.cards[r.card]!.names[r.key]!;
      const at = `${r.card}, ${r.key} (${WHERE} line ${r.line})`;
      expect(p, at).toBeDefined();
      expect(p.file, at).toBe(prov.file);
      expect(p.where, at).toEqual({ file: WHERE, line: r.line });
      expect(p.field, at).toBe(r.field);
      expect(p.read, at).toBe(`${r.field}#${r.unit}${r.place}`);
      const line = plan[p.line - 1] ?? '';
      // the line is that field's own line ...
      expect(line.startsWith(`- **${r.field}**:`), `${at}: ${prov.file} line ${p.line} opens "${line.slice(0, 40)}"`).toBe(true);
      // ... of that card: the nearest heading above it is the card's
      let h = p.line - 1;
      while (h > 0 && !/^#{1,6} /.test(plan[h - 1] ?? '')) h--;
      expect((plan[h - 1] ?? '').replace(/^#{1,6} /, ''), at).toBe(r.card);
      expect(prov.cards[r.card]!.line, at).toBe(h);
      // ... and the plan's words hold the number at that place among the line's measures of the unit
      const onLine = measuresOn(line, r.unit);
      expect(onLine.length, `${at}: ${prov.file} line ${p.line} holds ${onLine.length} measures in ${r.unit}`).toBeGreaterThan(r.place);
      expect(lordNumber(r.card as LordNumberCard, r.key as LordNumberName), at).toBe(onLine[r.place]);
    }
  }, READS_MADE_DATA_MS);

  it('reads a number the card writes in a word from the plan\'s own line of the card\'s field, by the row\'s pattern', () => {
    const plan = readFileSync(prov.file, 'utf8').split('\n');
    for (const r of wordRows) {
      const p = prov.cards[r.card]!.names[r.key]!;
      const at = `${r.card}, ${r.key} (${WHERE} line ${r.line})`;
      expect(p, at).toBeDefined();
      expect(p.file, at).toBe(prov.file);
      expect(p.where, at).toEqual({ file: WHERE, line: r.line });
      expect(p.field, at).toBe(r.field);
      expect(p.read, at).toBe(r.read);
      const line = plan[p.line - 1] ?? '';
      expect(line.startsWith(`- **${r.field}**:`), `${at}: ${prov.file} line ${p.line} opens "${line.slice(0, 40)}"`).toBe(true);
      let h = p.line - 1;
      while (h > 0 && !/^#{1,6} /.test(plan[h - 1] ?? '')) h--;
      expect((plan[h - 1] ?? '').replace(/^#{1,6} /, ''), at).toBe(r.card);
      // the pattern types no figure, and the word it finds in the field's words is the number, read by this file's lists
      expect(/\d/.test(r.source.replace(/\\d/g, '')), `${at}: the pattern holds a figure`).toBe(false);
      const word = new RegExp(r.source).exec(line.slice(`- **${r.field}**: `.length))?.[1];
      expect(word, `${at}: the line holds no words of the pattern`).toBeDefined();
      expect(Number.isFinite(inAWord(word!)), `${at}: "${word}" is no count, no place in an order and no numeral`).toBe(true);
      expect(lordNumber(r.card as LordNumberCard, r.key as LordNumberName), at).toBe(inAWord(word!));
      // a number in a word is a count or a place: its key ends in no unit
      for (const suffix of Object.values(SUFFIX)) expect(r.key.endsWith(suffix), `${at}: a key of a count ends in no unit`).toBe(false);
    }
  }, READS_MADE_DATA_MS);

  it('spells a key as its read is, names no place twice and never means another number than the data\'s name', () => {
    const places = new Map<string, string>();
    for (const r of rows) {
      const at = `${r.card}, ${r.key} (${WHERE} line ${r.line})`;
      expect(SUFFIX[r.unit], `${at}: the unit ${r.unit}`).toBeDefined();
      expect(r.key.endsWith(SUFFIX[r.unit]!), `${at}: a key of the unit ${r.unit} ends ${SUFFIX[r.unit]}`).toBe(true);
      const place = `${r.card}\t${r.field}#${r.unit}${r.place}`;
      expect(places.get(place), `${at}: the place has the key ${places.get(place)} already`).toBeUndefined();
      places.set(place, r.key);
      const named = enemyCardMeasures[r.card]?.[r.field]?.named ?? {};
      if (Object.hasOwn(named, r.key)) expect(named[r.key], `${at}: the data's ${r.key} of the card's ${r.field} is another number`).toBe(lordNumber(r.card as LordNumberCard, r.key as LordNumberName));
    }
  }, READS_MADE_DATA_MS);
});
