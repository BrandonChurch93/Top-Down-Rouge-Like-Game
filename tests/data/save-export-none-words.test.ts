// The words the full view of a save this build cannot read says after a press on EXPORT CODE where nothing of
// the store reads and no code is made (the keeper's row O3134; the lead's ruling sb59 (2) of Dec 11, 2026,
// 8:00 AM MT to the scaffold builder, whose view it is: the press "is answered in words on the view (the line
// of menu.save.export_done where a code was made, one new sentence where nothing reads; his sentence is a
// working pick of words)"). The plan gives the answer where a code was made (game-plan/rulings/LR508.md line 21
// (g), `menu.save.export_done`) and no words for a press that makes none. The sentence is floor reader 4's, a
// WORKING PICK, laid as a row of the table of picks as the banner's words of row O2851 were
// (tests/data/save-changed-words.test.ts).
//
// WHAT IS ASKED, of every row of the table whose cell fills says it stands "where nothing of the store reads":
//   1. there is one, a string of the data under its own key, a pick by its record, with no blank;
//   2. its cell names the button pressed, the answer where a code was made and the two views' own notices, each
//      a string of the data that stood before it;
//   3. it is one sentence, ended by its one full stop, and no line those keys already say;
//   4. it is no longer than the longest line its cell names;
//   5. its source says they are working words, until whose word, names the row and the ruling's day, and holds
//      the words themselves.
// NOT asked: that a file of the game shows the words or where (the scaffold builder's, over this data); the fit
// at real widths (the screens' tests); what the press does.
// No key and no word of the game is typed here: the key is the row's, the others its cell's, the words the data's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { strings } from '../../src/data/index';
import textProvenance from '../../src/data/provenance/text.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;
const TABLE = 'pipeline/words.picks.tsv';
/** The mark of the row in its cell fills. */
const MARK = 'where nothing of the store reads';
/** The row of the keeper's list, as the source must name it. */
const ROW = 'O3134';
/** The day and minute of the ruling, as the source must name it. */
const RULED = 'Dec 11, 2026, 8:00 AM MT';
/** What the source must say of the words' standing. */
const STANDING = 'Working words until';
/** The rows of the case. A count of the answer's parts, no number of the game. */
const ROWS = 1;
/** The sentences of the answer. A count of its parts, no number of the game. */
const SENTENCES = 1;
/** The keys its cell must name beside itself: the button, the answer where a code was made, the two notices. */
const NAMED = 4;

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

describe('the words of the view of a save this build cannot read, after a press on its export where nothing reads', () => {
  const rows = table.filter((r) => r.fills.includes(MARK));
  const row = rows[0];
  /** The keys the row names beside itself. */
  const others = row ? [...new Set(keysIn(row.fills).filter((k) => k !== row.key))] : [];

  it('there is one, a string of the data under its own key, a pick by its record, with no blank', () => {
    expect(rows.length, `${TABLE}: the rows whose cell fills says "${MARK}"`).toBe(ROWS);
    expect(held[row!.key], row!.key).toBe(row!.words);
    expect(prov[row!.key], row!.key).toMatchObject({ file: TABLE, line: row!.line, source: 'pick' });
    expect(/[{}`]/.test(row!.words), row!.words).toBe(false);
    expect(prov[row!.key]!.blanks, row!.key).toBeUndefined();
  }, READS_CARRIED_FILES_MS);

  it('its cell names the button, the answer where a code was made and the two notices, each a string of the data that stood before it', () => {
    expect(rows.length).toBe(ROWS);
    expect(others.length, 'the keys the row names beside itself').toBe(NAMED);
    for (const k of others) {
      expect(held[k], `${k} is a string of the data`).toBeTypeOf('string');
      expect(table.some((r) => r.key === k), `${k} stood before the picks: it is no row of ${TABLE}`).toBe(false);
    }
  }, READS_CARRIED_FILES_MS);

  it('it is one sentence, ended by its one full stop, and no line those keys already say', () => {
    expect(rows.length).toBe(ROWS);
    const parts = sentencesOf(row!.words);
    expect(parts.length, row!.words).toBe(SENTENCES);
    expect(stops(row!.words), row!.words).toBe(SENTENCES);
    expect(row!.words.endsWith('.'), row!.words).toBe(true);
    expect(parts[0]![0], `"${parts[0]}" begins with a capital`).toBe(parts[0]![0]!.toUpperCase());
    for (const k of others) {
      expect(row!.words, `${row!.key} is not ${k} again`).not.toBe(held[k]);
      expect(sentencesOf(held[k]!), `"${parts[0]}" is no sentence of ${k}`).not.toContain(parts[0]);
    }
  }, READS_CARRIED_FILES_MS);

  it('it is no longer than the longest line its cell names', () => {
    expect(rows.length).toBe(ROWS);
    const longest = Math.max(...others.map((k) => held[k]!.length));
    expect(row!.words.length, `${row!.words.length} letters against ${longest}`).toBeLessThanOrEqual(longest);
  }, READS_CARRIED_FILES_MS);

  it('its source says they are working words and until whose word, names the row and the ruling, and holds the words', () => {
    expect(rows.length).toBe(ROWS);
    expect(row!.source.startsWith('PICK: '), row!.key).toBe(true);
    expect(row!.source, `${row!.key}: the source names the row ${ROW}`).toContain(ROW);
    expect(row!.source, `${row!.key}: the source names the ruling of ${RULED}`).toContain(RULED);
    expect(row!.source, `${row!.key}: the source says "${STANDING}"`).toContain(STANDING);
    expect(row!.source, `${row!.key}: the source holds the words`).toContain(row!.words);
  }, READS_CARRIED_FILES_MS);
});
