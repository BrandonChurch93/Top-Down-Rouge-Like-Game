// Row O3545: the mark on the small icon of an evolve partner on a level-up card (kit/addenda/059, written on the
// lead's order pb122 of Dec 13, 2026, 1:38 AM MT). Addendum 037, rule 4, draws the partners "as small icons marked
// EVO" and its rule 15 takes every word from the text file; the text file held no such word. The data holds it as a
// string of src/data/text.json under the addendum's own key, by the addendum's row of
// pipeline/addenda-words.where.tsv; tests/data/addenda-words.test.ts holds the string, the room, the file and the
// line of every such row. Held here is what addendum 059's own words say of its one. No key and no word is typed
// here: each is read from the addendum's table, and the older addendum is found by the number the row's own cell
// names.
// The code that reads the key is the apps' builder's (the card's face). The fit: the data's reader judges no fit of
// an addendum's word; the Room of the row is a marked pick until the kit's form of the mark is cut.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';
import { COUNT_WORDS, READS_CARRIED_FILES_MS } from './addendum-list';

type At = { file: string; line: number; source?: string; heading?: string };
const prov = textProvenance as unknown as Record<string, At | undefined>;
const strings = (textData as unknown as { strings: Record<string, string> }).strings;
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
const WHERE = 'pipeline/addenda-words.where.tsv';
const DIR = 'kit/addenda';
const NUMBER = '059';
type Word = { key: string; words: string; status: string; room: string; fills: string; line: number };
/** The addendum as its one row of the where-file names it, and the rows of its table as written. */
const addendum = (): { rows: string[][]; file: string; heading: string; text: string[]; laid: Word[] } => {
  const rows = lines(WHERE).map((l) => l.split('\t')).filter((c) => (c[0] ?? '').startsWith(`${NUMBER}-`));
  if (rows.length !== 1) return { rows, file: '', heading: '', text: [], laid: [] };
  const file = `${DIR}/${rows[0]![0]}`, heading = rows[0]![1]!;
  const text = lines(file), start = text.findIndex((l) => l.trim() === heading);
  const laid: Word[] = [];
  for (let i = start + 1; start >= 0 && i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
    const m = /^\| `([^`]+)` \| `([^`]*)` \| ([^|]*) \| ([^|]*) \| ([^|]*) \|$/.exec(text[i]!);
    if (m) laid.push({ key: m[1]!, words: m[2]!, status: m[3]!.trim(), room: m[4]!.trim(), fills: m[5]!.trim(), line: i + 1 });
  }
  return { rows, file, heading, text, laid };
};

describe('the mark on a partner\'s icon of a level-up card (addendum 059)', () => {
  const a = addendum();

  it('holds the row of the addendum\'s table as a string of the data under the row\'s key, from the addendum\'s file and line, and no other string of that file', () => {
    expect(a.rows, `the one row of ${WHERE} that names addendum ${NUMBER}`).toHaveLength(1);
    const said = /^([A-Z][a-z-]+) rows?, new/.exec(a.text.slice(a.text.findIndex((l) => l.trim() === a.heading) + 1).find((l) => l.trim() !== '') ?? '');
    expect(said, `${a.file}: the count under ${a.heading}`).not.toBeNull();
    expect(a.laid).toHaveLength(COUNT_WORDS.indexOf(said![1]!.toLowerCase()) + 1);
    for (const w of a.laid) {
      expect(strings[w.key], w.key).toBe(w.words);
      expect({ file: prov[w.key]?.file, line: prov[w.key]?.line, source: prov[w.key]?.source, heading: prov[w.key]?.heading }, w.key).toEqual({ file: a.file, line: w.line, source: 'addendum', heading: a.heading });
    }
    for (const k of Object.keys(prov)) if (prov[k]!.file === a.file) expect(a.laid.map((w) => w.key), k).toContain(k);
  }, READS_CARRIED_FILES_MS);

  it('holds the word as the older addendum\'s rule draws it: the rule the row\'s Status names says "marked" and that very word, in capitals, with no blank', () => {
    expect(a.laid.length).toBeGreaterThan(0);
    for (const w of a.laid) {
      const named = /\baddendum (\d{3}), rule (\d+)\b/.exec(w.status);
      expect(named, `${w.key}: the Status names an addendum and its rule: ${w.status}`).not.toBeNull();
      expect(Number(named![1]), `${w.key}: the addendum named is an older one`).toBeLessThan(Number(NUMBER));
      const files = readdirSync(new URL(`../../${sourcePath(DIR)}/`, import.meta.url)).filter((n) => n.startsWith(`${named![1]}-`) && n.endsWith('.md'));
      expect(files, `the one file of addendum ${named![1]}`).toHaveLength(1);
      const rule = lines(`${DIR}/${files[0]}`).filter((l) => l.startsWith(`${named![2]}. `));
      expect(rule, `${files[0]}: its rule ${named![2]}`).toHaveLength(1);
      expect(rule[0]!.includes(`marked ${strings[w.key]}`), `${files[0]}, rule ${named![2]}: marked ${strings[w.key]}`).toBe(true);
      expect(strings[w.key], w.key).toBe(strings[w.key]!.toUpperCase());
      expect(/[{}]/.test(strings[w.key]!), w.key).toBe(false);
      expect(/\bNo blank\b/.test(w.fills), `${w.key}: ${w.fills}`).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds a Room marked as a pick with its undo for as long as the addendum says the mark\'s form is not cut', () => {
    expect(a.laid.length).toBeGreaterThan(0);
    for (const w of a.laid) {
      const pick = a.text.filter((t) => t.startsWith('PICK') && t.includes(`the Room ${w.room}`));
      expect(pick, `${a.file}: the PICK line of the Room ${w.room}`).toHaveLength(1);
      expect(/\bTo undo: /.test(pick[0]!), 'the pick says its undo').toBe(true);
    }
  }, READS_CARRIED_FILES_MS);
});
