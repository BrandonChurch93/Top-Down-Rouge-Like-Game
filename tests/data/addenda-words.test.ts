// The words an addendum of the kit lays (pipeline/addenda-words.where.tsv; the first: kit/addenda/038, "## The
// words", the one new line of addendum 037, rule 15; the lead's rulings of Dec 5, 2026, 10:59 PM and 11:30 PM MT).
// Each is a string of src/data/text.json under the addendum's own key, read from the addendum's own row by the
// plan's own reader of a table of words. No key and no word is typed here: both are read from the addendum's
// table, and what is held of them is what the table's own cells say.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import manifest from '../../src/data/MANIFEST.json';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';

type At = { file: string; line: number; source?: string; heading?: string; status?: string; fills?: string; room?: { widthPt: number; sizePt: number; lines: number }; where?: { file: string; line: number } };
const prov = textProvenance as unknown as Record<string, At | undefined>;
const strings = (textData as unknown as { strings: Record<string, string> }).strings;
const rankCards = (textData as unknown as { rankCards: Record<string, unknown> }).rankCards;
const counts = manifest.counts as unknown as { strings: number; stringsFromAddenda: number; addendaWordsRead: string[]; addendaWordsSetAnew: { key: string; file: string; line: number; by: { file: string; line: number } }[] };
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
const WHERE = 'pipeline/addenda-words.where.tsv';
const DIR = 'kit/addenda';
/** The plan's file of words, whose tables' form an addendum's table of words takes (pipeline/README.md, "Where the build needs a line of words the plan does not give"). */
const PLAN_TEXT = 'game-plan/GAME-PLAN-text.md';
/** An addendum of the kit: a file of the folder named by its number. */
const ADDENDUM = /^\d+-.*\.md$/;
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

  // Row O3218 (Dec 11, 2026): the lead's addendum 053 lays one line of words (`## The words`) that the build's
  // cards wait for. A table of words that no row of the where-file names is read by nothing: its key is no string
  // of the data and the game falls silent where the addendum says it speaks. The form is not typed here: it is
  // the header of the tables the where-file names already, which is the header of the plan's own file of words.
  it('leaves no table of words of an addendum unread: every table in that form, in any addendum of the kit, stands under a heading the where-file names for its file', () => {
    const forms = new Set<string>();
    for (const r of rows) {
      const text = lines(`${DIR}/${r.cells[0]}`), start = text.findIndex((l) => l.trim() === r.cells[1]);
      const first = text.findIndex((l, i) => i > start && l.startsWith('| `'));
      expect(first, `${r.cells[0]}: a row of words under ${r.cells[1]}`).toBeGreaterThan(start);
      forms.add(text.slice(start, first).filter((l) => l.startsWith('|'))[0]!.trim());
    }
    expect([...forms], 'the tables read already have one header').toHaveLength(1);
    const [form] = [...forms];
    expect(lines(PLAN_TEXT).some((l) => l.trim() === form), `${PLAN_TEXT} writes its tables of words under the same header`).toBe(true);
    const named = rows.map((r) => `${r.cells[0]}: ${r.cells[1]}`);
    const found: string[] = [];
    for (const name of readdirSync(new URL(`../../${sourcePath(DIR)}/`, import.meta.url)).filter((n) => ADDENDUM.test(n)).sort()) {
      const text = lines(`${DIR}/${name}`);
      text.forEach((l, i) => {
        if (l.trim() !== form) return;
        let h = i;
        while (h >= 0 && !/^#{1,6} /.test(text[h]!)) h--;
        found.push(`${name}: ${h < 0 ? '' : text[h]!.trim()}`);
      });
    }
    expect(found.length).toBeGreaterThanOrEqual(rows.length);
    expect(found.filter((f) => !named.includes(f)), 'tables of words of an addendum that the where-file does not name').toEqual([]);
  }, READS_CARRIED_FILES_MS);
});
