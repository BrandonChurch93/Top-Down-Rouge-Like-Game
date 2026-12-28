// The label of the setting of the second thumb's aim (kit/addenda/064, written by the lead on Brandon's yes of
// Dec 16, 2026, 9:56 AM MT; the lead's orders pr472 and pr476 of that day). The addendum lays one setting the plan
// does not hold, so the plan's text file holds no label for its row of the Settings screen. The data holds the label
// as a string of src/data/text.json under the addendum's own key, by the addendum's row of
// pipeline/addenda-words.where.tsv; tests/data/addenda-words.test.ts holds the string, the room, the file and the
// line of every such row. Held here is what addendum 064's own words say of its one. No key and no word is typed
// here: each is read from the addendum's table, the setting's name from the addendum's list, and the keys of the two
// choices from the addendum's own sentence.
// The words typed here are no keys and no words of the game and are others' own: "row, new" is the wording of the
// addendum's own sentence under its heading (the count of its rows), and `addendum` is the data's own name for the
// source of a string an addendum lays (as tests/data/partner-mark-word.test.ts has both).
// WHAT HOLDS WHAT: case 1 holds the DATA against the addendum's row. Case 2 holds the row's key against the
// addendum's own list and against the keys of the data. Case 3 holds the addendum's sentence against the data.
// The code that reads the key is the apps' builder's (the row of the Settings screen). The fit: the data's reader
// judges no fit of an addendum's word. The word is a working word, Brandon's to change.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';
import { COUNT_WORDS, READS_CARRIED_FILES_MS, held } from './addendum-list';

type At = { file: string; line: number; source?: string; heading?: string };
const prov = textProvenance as unknown as Record<string, At | undefined>;
const strings = (textData as unknown as { strings: Record<string, string> }).strings;
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
const WHERE = 'pipeline/addenda-words.where.tsv';
const DIR = 'kit/addenda';
const NUMBER = '064';
type Word = { key: string; words: string; line: number };
/** The addendum as its one row of the where-file names it: the rows of its table as written, the lines under its heading that are no row, and the names its list of settings lays. */
const addendum = (): { rows: string[][]; file: string; heading: string; text: string[]; laid: Word[]; said: string[]; settings: string[] } => {
  const rows = lines(WHERE).map((l) => l.split('\t')).filter((c) => (c[0] ?? '').startsWith(`${NUMBER}-`));
  if (rows.length !== 1) return { rows, file: '', heading: '', text: [], laid: [], said: [], settings: [] };
  const file = `${DIR}/${rows[0]![0]}`, heading = rows[0]![1]!;
  const text = lines(file), start = text.findIndex((l) => l.trim() === heading);
  const laid: Word[] = [], said: string[] = [];
  for (let i = start + 1; start >= 0 && i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
    const m = /^\| `([^`]+)` \| `([^`]*)` \| ([^|]*) \| ([^|]*) \| ([^|]*) \|$/.exec(text[i]!);
    if (m) laid.push({ key: m[1]!, words: m[2]!, line: i + 1 });
    else if (!text[i]!.startsWith('|')) said.push(text[i]!);
  }
  const settings = text.map((l) => /^- `([^`]+)` = /.exec(l)).filter((m) => m !== null).map((m) => m![1]!);
  return { rows, file, heading, text, laid, said, settings };
};

describe('the label of the setting of the second thumb\'s aim (addendum 064)', () => {
  const a = addendum();

  it('holds the row of the addendum\'s table as a string of the data under the row\'s key, from the addendum\'s file and line, and no other string of that file', () => {
    expect(a.rows, `the one row of ${WHERE} that names addendum ${NUMBER}`).toHaveLength(1);
    const count = /^([A-Z][a-z-]+) rows?, new/.exec(a.said.find((l) => l.trim() !== '') ?? '');
    expect(count, `${a.file}: the count under ${a.heading}`).not.toBeNull();
    expect(a.laid).toHaveLength(COUNT_WORDS.indexOf(count![1]!.toLowerCase()) + 1);
    for (const w of a.laid) {
      expect(strings[w.key], w.key).toBe(w.words);
      expect({ file: prov[w.key]?.file, line: prov[w.key]?.line, source: prov[w.key]?.source, heading: prov[w.key]?.heading }, w.key).toEqual({ file: a.file, line: w.line, source: 'addendum', heading: a.heading });
    }
    for (const k of Object.keys(prov)) if (prov[k]!.file === a.file) expect(a.laid.map((w) => w.key), k).toContain(k);
  }, READS_CARRIED_FILES_MS);

  it('names the setting the same addendum lays, in the form of a label the data holds already: the key of another setting\'s label with this setting\'s name in the place of the other\'s', () => {
    expect(a.laid.length).toBeGreaterThan(0);
    expect(a.settings.length).toBeGreaterThan(0);
    for (const w of a.laid) {
      const mine = a.settings.filter((name) => w.key.includes(`.${name}.`));
      expect(mine, `${w.key}: the one setting of ${a.file} it names`).toHaveLength(1);
      const sisters = Object.keys(held).filter((other) => other !== mine[0] && Object.hasOwn(strings, w.key.replace(`.${mine[0]}.`, `.${other}.`)));
      expect(sisters.length, `${w.key}: a setting of the data whose label has this form`).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('lays no word for the two choices: the keys the addendum\'s sentence names for them are strings the data holds from another file', () => {
    expect(a.laid.length).toBeGreaterThan(0);
    const named = a.said.flatMap((l) => [...l.matchAll(/`([a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)+)`/g)].map((m) => m[1]!));
    expect(named.length, `${a.file}: the keys named under ${a.heading}`).toBeGreaterThan(1);
    for (const key of named) {
      expect(strings[key], key).toBeDefined();
      expect(prov[key]?.file, key).not.toBe(a.file);
    }
  }, READS_CARRIED_FILES_MS);
});
