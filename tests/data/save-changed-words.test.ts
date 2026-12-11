// THE WORDS OF THE BANNER WHERE A RETRY FOUND THE STORED PROFILE CHANGED (the keeper's row O2851;
// pipeline/words.picks.tsv).
//
// THE PLAN rules the case and gives no wording: game-plan/GAME-PLAN-exact-rules.md line 131 (H7): "If shared
// progress changed while blocked, do not overwrite it automatically; offer export of temporary progress or
// return to the existing saved profile." The banner is the scaffold builder's. Its words there are the lead's
// WORKING WORDS (his ruling sb47 of Dec 11, 2026, as his order pb62 of 1:06 AM MT carries it to the data
// builder: "The sentence: Saved progress changed. This page is not saved. The button: Load saved. Working words
// until the planning sides or Brandons word; say so in the pick"), laid as rows of the table of picks.
// THE SENTENCE IS ITS FIRST SENTENCE ALONE since the lead's order pb65 of Dec 11, 2026, 2:53 AM MT, on the
// scaffold builder's measure of the banner: "turn the pick of the key menu.save.changed in
// pipeline/words.picks.tsv to its first sentence alone", "the words stay a pick on row O2851".
//
// WHAT IS ASKED, of every row of the table whose cell fills says it stands "where a Retry found the stored
// profile changed":
//   1. there are two, a sentence and a button; each is a string of the data under its own key, a pick by its
//      record, with no blank;
//   2. the banner they stand on and its first button there are strings of the data that stood before them (the
//      keys each row's cell names beside the rows themselves), and the sentence's cell names the button;
//   3. the sentence is one sentence, ended by its one full stop, the first of the two the first order gave; it
//      is no line the banner already says;
//   4. the button is written as the first button there is: the same case, no full stop, and no longer;
//   5. each row's source says they are working words, until whose word, and names the order that carries the
//      ruling; the sentence's source names the order that turned it to its first sentence alone as well.
// NOT asked: that a file of the game shows the words (the scaffold builder's, over this data); the fit at real
// widths (the screens' tests); what the press does.
// No key and no word of the game is typed here: the keys are the rows' and their cells', the words the data's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { strings } from '../../src/data/index';
import textProvenance from '../../src/data/provenance/text.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const TABLE = 'pipeline/words.picks.tsv';
/** The mark of these rows in their cell fills. */
const MARK = 'where a Retry found the stored profile changed';
/** The order that carries the ruling, as each row's source must name it. */
const ORDER = 'Dec 11, 2026, 1:06 AM MT';
/** What each row's source must say of the words' standing. */
const STANDING = 'Working words until';
/** The order that turned the sentence to its first sentence alone, as the sentence's source must name it. */
const TURNED = 'Dec 11, 2026, 2:53 AM MT';
/** The sentences of the banner's sentence since that order. A count of the sentence's parts, no number of the game. */
const SENTENCES = 1;
/** The rows of the case: the banner's sentence and its second button. A count of the banner's parts, no number of the game. */
const ROWS = 2;

type Row = { key: string; words: string; fills: string; source: string; line: number };
const prov = textProvenance as unknown as Record<string, { file: string; line: number; source?: string; blanks?: unknown[] } | undefined>;
const held = strings as unknown as Record<string, string | undefined>;
const table: Row[] = readFileSync(new URL(`../../${TABLE}`, import.meta.url), 'utf8').split('\n').filter((l) => l !== '').slice(1)
  .map((l, i) => { const [key, words, fills, source] = l.split('\t') as [string, string, string, string]; return { key, words, fills, source, line: i + 2 }; });
/** The keys a cell names in code marks. */
const keysIn = (cell: string): string[] => [...cell.matchAll(/`([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)`/g)].map((m) => m[1]!);
const stops = (line: string): number => line.split('.').length - 1;
/** The sentences of a line, each without its full stop. */
const sentencesOf = (line: string): string[] => line.split('.').map((s) => s.trim()).filter((s) => s !== '');

describe('the words of the banner where a Retry found the stored profile changed', () => {
  const rows = table.filter((r) => r.fills.includes(MARK));
  const own = new Set(rows.map((r) => r.key));
  /** The sentence is the row that ends with a full stop; the button the one that does not. */
  const sentence = rows.find((r) => r.words.endsWith('.'));
  const button = rows.find((r) => !r.words.endsWith('.'));
  /** The keys the rows name beside themselves: the banner and its first button there. */
  const others = [...new Set(rows.flatMap((r) => keysIn(r.fills)).filter((k) => !own.has(k)))];

  it('there are two, a sentence and a button, each a string of the data under its own key, a pick by its record, with no blank', () => {
    expect(rows.length, `${TABLE}: the rows whose cell fills says "${MARK}"`).toBe(ROWS);
    expect(sentence, 'one row ends with a full stop: the sentence').toBeDefined();
    expect(button, 'one row does not: the button').toBeDefined();
    for (const r of rows) {
      expect(held[r.key], r.key).toBe(r.words);
      expect(prov[r.key], r.key).toMatchObject({ file: TABLE, line: r.line, source: 'pick' });
      expect(/[{}`]/.test(r.words), r.words).toBe(false);
      expect(prov[r.key]!.blanks, r.key).toBeUndefined();
    }
  }, READS_CARRIED_FILES_MS);

  it('the banner and its first button there are strings of the data that stood before them, and the sentence names the button', () => {
    expect(rows.length).toBe(ROWS);
    expect(others.length, 'the keys the rows name beside themselves').toBeGreaterThan(0);
    for (const k of others) {
      expect(held[k], `${k} is a string of the data`).toBeTypeOf('string');
      expect(prov[k]?.file, `${k} stood before these rows: it is no row of ${TABLE} after them`).not.toBe(undefined);
      expect(table.some((r) => r.key === k && r.line >= Math.min(...rows.map((x) => x.line))), `${k} is no row laid with these`).toBe(false);
    }
    expect(keysIn(sentence!.fills), `${sentence!.key}: its cell names its button`).toContain(button!.key);
    // both rows name the same first button: the one key both cells hold beside the rows themselves
    const shared = others.filter((k) => rows.every((r) => keysIn(r.fills).includes(k)));
    expect(shared.length, 'a key both cells name: the first button there').toBeGreaterThan(0);
  }, READS_CARRIED_FILES_MS);

  it('the sentence is one sentence, ended by its one full stop, the first of the two first ordered, and no line the banner already says', () => {
    expect(rows.length).toBe(ROWS);
    const parts = sentencesOf(sentence!.words);
    expect(parts.length, sentence!.words).toBe(SENTENCES);
    expect(stops(sentence!.words), sentence!.words).toBe(parts.length);
    for (const part of parts) expect(part[0], `"${part}" begins with a capital`).toBe(part[0]!.toUpperCase());
    // the first order's two sentences stand in the source as it gave them: the words are the first of them alone
    const ordered = sentence!.source.match(/The sentence: ((?:[^.]+\.){2}) The button:/);
    expect(ordered, `${sentence!.key}: the source holds the first order's sentence`).not.toBeNull();
    expect(sentencesOf(ordered![1]!)[0], `${sentence!.key}: the first sentence of the first order`).toBe(parts[0]);
    for (const k of others) {
      expect(sentence!.words, `${sentence!.key} is not ${k} again`).not.toBe(held[k]);
      for (const part of parts) expect(part, `"${part}" is not ${k} again`).not.toBe(held[k]);
    }
  }, READS_CARRIED_FILES_MS);

  it('the button is written as the first button there is: the same case, no full stop, and no longer', () => {
    expect(rows.length).toBe(ROWS);
    const shared = others.filter((k) => rows.every((r) => keysIn(r.fills).includes(k)));
    // the first button is the shared key whose words end with no full stop, as a button's do
    const firsts = shared.filter((k) => !held[k]!.endsWith('.'));
    expect(firsts.length, 'the first button there, named by both cells').toBeGreaterThan(0);
    for (const k of firsts) {
      const first = held[k]!;
      expect(button!.words === button!.words.toUpperCase(), `${button!.key}: in capitals as ${k} is, or not as it is not`).toBe(first === first.toUpperCase());
      expect(button!.words[0], button!.key).toBe(button!.words[0]!.toUpperCase());
      expect(stops(button!.words), button!.key).toBe(0);
      expect(button!.words, `${button!.key} is not ${k} again`).not.toBe(first);
    }
    expect(Math.max(...firsts.map((k) => held[k]!.length)), `${button!.key}: no more letters than the first button`).toBeGreaterThanOrEqual(button!.words.length);
  }, READS_CARRIED_FILES_MS);

  it('each row\'s source says they are working words and until whose word, and names the order that carries the ruling', () => {
    expect(rows.length).toBe(ROWS);
    for (const r of rows) {
      expect(r.source.startsWith('PICK: '), r.key).toBe(true);
      expect(r.source, `${r.key}: the source says "${STANDING}"`).toContain(STANDING);
      expect(r.source, `${r.key}: the source names the order of ${ORDER}`).toContain(ORDER);
      // the words themselves stand in the source as the order gave them
      expect(r.source, `${r.key}: the source holds the words as ordered`).toContain(r.words);
    }
    expect(sentence!.source, `${sentence!.key}: the source names the order of ${TURNED}`).toContain(TURNED);
  }, READS_CARRIED_FILES_MS);
});
