// The words an addendum of the kit lays (pipeline/addenda-words.where.tsv; the first: kit/addenda/038, "## The
// words", the one new line of addendum 037, rule 15; the lead's rulings of Dec 5, 2026, 10:59 PM and 11:30 PM MT).
// Each is a string of src/data/text.json under the addendum's own key, read from the addendum's own row by the
// plan's own reader of a table of words. No key and no word is typed here: both are read from the addendum's
// table, and what is held of them is what the table's own cells say.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import manifest from '../../src/data/MANIFEST.json';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';

type At = { file: string; line: number; source?: string; heading?: string; status?: string; fills?: string; room?: { widthPt: number; sizePt: number; lines: number }; where?: { file: string; line: number } };
const prov = textProvenance as unknown as Record<string, At | undefined>;
const strings = (textData as unknown as { strings: Record<string, string> }).strings;
const rankCards = (textData as unknown as { rankCards: Record<string, unknown> }).rankCards;
const counts = manifest.counts as unknown as { strings: number; stringsFromAddenda: number; addendaWordsRead: string[]; addendaWordsSetAnew: { key: string; file: string; line: number; by: { file: string; line: number } }[] };
const lines = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const WHERE = 'pipeline/addenda-words.where.tsv';
const DIR = 'kit/addenda';
const rows = lines(WHERE).map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r, i) => i > 0 && r.cells[0] !== '');
/** The cells of a table's row as written, a bar inside code marks kept. */
const cellsOf = (row: string): string[] => {
  const cells: string[] = [];
  let cur = '', inCode = false;
  for (const ch of row.trim().replace(/^\|/, '').replace(/\|$/, '')) {
    if (ch === '`') inCode = !inCode;
    if (ch === '|' && !inCode) { cells.push(cur.trim()); cur = ''; } else cur += ch;
  }
  cells.push(cur.trim());
  return cells;
};
type Row = { key: string; words: string; status: string; room: string; fills: string; file: string; heading: string; line: number; whereLine: number };
/** Every row of a table of words under the heading a row of the where-file names. */
const laid = (): Row[] => {
  const out: Row[] = [];
  for (const r of rows) {
    const file = `${DIR}/${r.cells[0]}`, heading = r.cells[1]!;
    const text = lines(file), start = text.findIndex((l) => l.trim() === heading);
    expect(start, `${file}: ${heading}`).toBeGreaterThanOrEqual(0);
    for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
      if (!text[i]!.startsWith('| `')) continue;
      const cells = cellsOf(text[i]!);
      const key = /^`([^`]+)`$/.exec(cells[0] ?? ''), words = /^`(.*)`$/.exec(cells[1] ?? '');
      expect(key, `${file} line ${i + 1}: the key in code marks`).not.toBeNull();
      expect(words, `${file} line ${i + 1}: the words in code marks`).not.toBeNull();
      out.push({ key: key![1]!, words: words![1]!, status: cells[2] ?? '', room: cells[3] ?? '', fills: cells[4] ?? '', file, heading, line: i + 1, whereLine: r.line });
    }
  }
  return out;
};

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the words of the kit\'s addenda', () => {
  it('holds every row of an addendum\'s table of words as one string of the data, under the row\'s key, with the words as written, the room, what it fills, the file and the line', () => {
    expect(rows.length).toBeGreaterThan(0);
    const all = laid();
    expect(all.length).toBeGreaterThan(0);
    let stand = 0;
    for (const w of all) {
      const at = prov[w.key];
      expect(at, w.key).toBeDefined();
      if (at!.file !== w.file) {
        // set anew by a newer addendum: the manifest lists this row with the newer row that stands for it
        expect(counts.addendaWordsSetAnew.filter((a) => a.key === w.key && a.file === w.file && a.line === w.line), `${w.file} line ${w.line}: ${w.key}`).toHaveLength(1);
        continue;
      }
      stand++;
      expect(strings[w.key], w.key).toBe(w.words);
      const room = /^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\/(\d+)$/.exec(w.room);
      expect(room, `${w.key}: the Room ${w.room} as width/size/lines`).not.toBeNull();
      expect({ file: at!.file, line: at!.line, source: at!.source, heading: at!.heading, status: at!.status, fills: at!.fills, room: at!.room, where: at!.where }, w.key).toEqual({
        file: w.file, line: w.line, source: 'addendum', heading: w.heading, status: w.status, fills: w.fills,
        room: { widthPt: Number(room![1]), sizePt: Number(room![2]), lines: Number(room![3]) }, where: { file: WHERE, line: w.whereLine },
      });
      // the words are written as the player reads them: no code mark, and the room can hold a line
      expect(w.words.includes('`'), w.key).toBe(false);
      expect(w.words.trim(), w.key).toBe(w.words);
      expect(w.words.length, w.key).toBeGreaterThan(0);
      for (const n of [room![1], room![2], room![3]]) expect(Number(n), `${w.key}: the Room ${w.room}`).toBeGreaterThan(0);
      // no rank card and no other source holds the key
      expect(Object.hasOwn(rankCards, w.key), w.key).toBe(false);
    }
    expect(counts.stringsFromAddenda).toBe(stand);
    expect(counts.addendaWordsRead).toEqual(rows.map((r) => `${DIR}/${r.cells[0]}`));
  }, READS_CARRIED_FILES_MS);

  it('holds no other string of the data from an addendum: every string whose source is an addendum is a row of a table the where-file names', () => {
    const keys = laid().map((w) => w.key);
    const fromAddenda = Object.keys(prov).filter((k) => prov[k]!.source === 'addendum' || String(prov[k]!.file).startsWith(`${DIR}/`));
    expect(fromAddenda.length).toBeGreaterThan(0);
    for (const k of fromAddenda) expect(keys, k).toContain(k);
    expect(counts.strings).toBe(Object.keys(strings).length);
  }, READS_CARRIED_FILES_MS);

  it('holds what the addendum\'s own cell says of the words\' end: a row whose Fills says "No full stop" ends with none', () => {
    const said = laid().filter((w) => /\bNo full stop\b/.test(w.fills));
    for (const w of said) expect(/[.!?]$/.test(strings[w.key]!), `${w.key}: ${strings[w.key]}`).toBe(false);
    // the first word an addendum laid says so of itself; a table whose rows say nothing of it holds nothing here
    expect(said.length + laid().filter((w) => !/\bNo full stop\b/.test(w.fills)).length).toBe(laid().length);
  }, READS_CARRIED_FILES_MS);
});
