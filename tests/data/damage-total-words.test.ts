// The two lines of words of a weapon's total written short (kit/addenda/040, a weapon's total is written short
// from ten thousand up; the lead's addendum of Dec 6, 2026, 6:52 AM MT: "The data builder lays the where-file's
// row for this heading in round T52 and his reader takes the two from this table, so that no letter of them is
// typed in code"). Each is a string of src/data/text.json under the addendum's own key, by the addendum's row of
// pipeline/addenda-words.where.tsv; tests/data/addenda-words.test.ts holds the string, the room, the file and the
// line of every such row. Held here is what addendum 040's own words say of its two. No key, no word and no
// number of the addendum is typed here: each is read from its table and its rules.
// The code that reads them is the second screens helper's (the results' binder, src/ui/binders/results.ts).
// The fit: the data's reader judges no fit of an addendum's word and reads the Room as the row writes it (the
// lead's ruling of Dec 6, 2026, 7:14 AM MT). By the plan's own check (game-plan/model/check_text.py, fits(): a
// string in capitals takes the wider letter) the Room holds four characters of a form with its letter, so the
// five-character forms do not pass the text file's first gate; the addendum's own line of the Room says so (mended
// by the lead before the landing, on the data builder's measure of 7:11 AM MT), and the last clause below holds
// that line's two counts against the text file's model. The fit itself is held on real widths by the screens' own
// test (the text file: the model "is the first gate, not the last").
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import textData from '../../src/data/text.json';
import textProvenance from '../../src/data/provenance/text.json';
import { COUNT_WORDS, READS_CARRIED_FILES_MS } from './addendum-list';

type At = { file: string; line: number; source?: string; heading?: string };
const prov = textProvenance as unknown as Record<string, At | undefined>;
const strings = (textData as unknown as { strings: Record<string, string> }).strings;
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
const WHERE = 'pipeline/addenda-words.where.tsv';
const NUMBER = '040';
type Word = { key: string; words: string; room: string; fills: string; line: number };
/** The addendum as its one row of the where-file names it, and the rows of its table: key, words and Fills as written. */
const addendum = (): { rows: string[][]; file: string; heading: string; text: string[]; laid: Word[] } => {
  const rows = lines(WHERE).map((l) => l.split('\t')).filter((c) => (c[0] ?? '').startsWith(`${NUMBER}-`));
  if (rows.length !== 1) return { rows, file: '', heading: '', text: [], laid: [] };
  const file = `kit/addenda/${rows[0]![0]}`, heading = rows[0]![1]!;
  const text = lines(file), start = text.findIndex((l) => l.trim() === heading);
  const laid: Word[] = [];
  for (let i = start + 1; start >= 0 && i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
    const m = /^\| `([^`]+)` \| `([^`]*)` \| .* \| ([^|]*) \| ([^|]*) \|$/.exec(text[i]!);
    if (m) laid.push({ key: m[1]!, words: m[2]!, room: m[3]!.trim(), fills: m[4]!.trim(), line: i + 1 });
  }
  return { rows, file, heading, text, laid };
};
/** The row's own bound of its blank: "Longest: `{n}` `99.9`". */
const longestOf = (w: Word): { blank: string; value: string } | null => {
  const m = /Longest: `\{(\w+)\}` `([^`]+)`/.exec(w.fills);
  return m ? { blank: m[1]!, value: m[2]! } : null;
};

describe('the words of a weapon\'s total written short (addendum 040)', () => {
  const a = addendum();

  it('holds each row of the addendum\'s table as a string of the data under the row\'s key, from the addendum\'s file and line', () => {
    expect(a.rows, `the one row of ${WHERE} that names addendum ${NUMBER}`).toHaveLength(1);
    const said = /^([A-Z][a-z-]+) rows, new/.exec(a.text.slice(a.text.findIndex((l) => l.trim() === a.heading) + 1).find((l) => l.trim() !== '') ?? '');
    expect(said, `${a.file}: the count under ${a.heading}`).not.toBeNull();
    expect(a.laid).toHaveLength(COUNT_WORDS.indexOf(said![1]!.toLowerCase()) + 1);
    for (const w of a.laid) {
      expect(strings[w.key], w.key).toBe(w.words);
      expect({ file: prov[w.key]?.file, line: prov[w.key]?.line, source: prov[w.key]?.source, heading: prov[w.key]?.heading }, w.key).toEqual({ file: a.file, line: w.line, source: 'addendum', heading: a.heading });
    }
    for (const k of Object.keys(prov)) if (prov[k]!.file === a.file) expect(a.laid.map((w) => w.key), k).toContain(k);
  }, READS_CARRIED_FILES_MS);

  it('holds each as one blank and one letter with no space between ("no space stands between the figures and the letter"), the two letters apart', () => {
    expect(a.laid.length).toBeGreaterThan(0);
    const letters: string[] = [];
    for (const w of a.laid) {
      const longest = longestOf(w);
      expect(longest, `${w.key}: the row's own "Longest:"`).not.toBeNull();
      expect(w.fills, w.key).toContain('no space stands between the figures and the letter');
      const m = new RegExp(`^\\{${longest!.blank}\\}(\\p{Lu})$`, 'u').exec(strings[w.key] ?? '');
      expect(m, `${w.key}: ${strings[w.key]}`).not.toBeNull();
      letters.push(m![1]!);
    }
    expect(new Set(letters).size, letters.join(' ')).toBe(letters.length);
  }, READS_CARRIED_FILES_MS);

  it('holds each at its longest within the rule\'s count of characters, the letter counted, and the blank within the figures the row says', () => {
    // "6. Five characters at most, the letter counted."
    const rule = a.text.map((t) => /^\d+\. ([A-Z][a-z-]+) characters at most, the letter counted\./.exec(t)).find((m) => m);
    expect(rule, 'the rule of the most characters').toBeDefined();
    const most = COUNT_WORDS.indexOf(rule![1]!.toLowerCase()) + 1;
    expect(most).toBeGreaterThan(0);
    for (const w of a.laid) {
      const longest = longestOf(w)!;
      const filled = strings[w.key]!.replace(`{${longest.blank}}`, longest.value);
      expect(filled.includes('{'), `${w.key}: ${filled}`).toBe(false);
      expect(filled.length, `${w.key}: ${filled}`).toBeLessThanOrEqual(most);
      // "The blank holds three figures and at most one full stop"
      const figures = /The blank holds ([a-z-]+) figures and at most ([a-z-]+) full stop/.exec(w.fills);
      expect(figures, `${w.key}: the row's word of its blank`).not.toBeNull();
      expect(longest.value.replace(/\D/g, '').length, `${w.key}: ${longest.value}`).toBe(COUNT_WORDS.indexOf(figures![1]!) + 1);
      expect(longest.value.replace(/\d/g, '').length, `${w.key}: ${longest.value}`).toBeLessThanOrEqual(COUNT_WORDS.indexOf(figures![2]!) + 1);
      expect(/^[\d.]+$/.test(longest.value), `${w.key}: ${longest.value}`).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds each key in the rule that says its form, and the key the first rule leaves whole as a word of the plan', () => {
    for (const w of a.laid) expect(a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${w.key}\``)), `the rule that names ${w.key}`).toHaveLength(1);
    // "1. Where. ... the damage a second beside it stays whole under its own key (`run.result.damage_dps`)"
    const beside = a.text.map((t) => /^\d+\. Where\..* stays whole under its own key \(`([a-z0-9_.]+)`\)/.exec(t)).find((m) => m);
    expect(beside, 'the first rule\'s key of the damage a second').toBeDefined();
    expect(strings[beside![1]!], beside![1]).toBeDefined();
    expect(prov[beside![1]!]?.file.startsWith('game-plan/'), beside![1]).toBe(true);
    expect(a.laid.map((w) => w.key)).not.toContain(beside![1]);
  }, READS_CARRIED_FILES_MS);

  it('holds the addendum\'s own line of the Room against the text file\'s length model: the characters a form with no letter and a form with its letter get in each row\'s Room are the two counts the line says', () => {
    // game-plan/GAME-PLAN-text.md: "Characters per line = floor(0.95 x width / (font size x k)). k = 0.52 for mixed case and 0.66 for a string in capitals."
    const PLAN_TEXT = 'game-plan/GAME-PLAN-text.md';
    const model = lines(PLAN_TEXT).map((l) => /Characters per line = floor\((\d+(?:\.\d+)?) x width \/ \(font size x k\)\)\. k = (\d+(?:\.\d+)?) for mixed case and (\d+(?:\.\d+)?) for a string in capitals\./.exec(l)).filter((m) => m);
    expect(model, `${PLAN_TEXT}: the one line of the length model`).toHaveLength(1);
    const [, share, kMixed, kCapitals] = model[0]!;
    // "that room holds five characters of a form with no letter (`9,999`: k is 0.52) and four of a form with its letter (`99.9K`: ... and k is 0.66)"
    const said = a.text.map((t) => /that room holds ([a-z-]+) characters of a form with no letter \(`([^`]+)`: k is (\d+(?:\.\d+)?)\) and ([a-z-]+) of a form with its letter \(`([^`]+)`: [^)]* k is (\d+(?:\.\d+)?)\)/.exec(t)).find((m) => m);
    expect(said, `${a.file}: the line of the Room's characters`).toBeDefined();
    const [, bare, bareForm, bareK, lettered, letteredForm, letteredK] = said!;
    expect([bareK, letteredK], 'the two k of the line are the model\'s, mixed case and capitals').toEqual([kMixed, kCapitals]);
    // the gate's own reading of a string in capitals (check_text.py, fits()): it equals its upper case and holds a letter
    const capitals = (s: string): boolean => s.toUpperCase() === s && /\p{L}/u.test(s);
    expect([capitals(bareForm!), capitals(letteredForm!)], `${bareForm} and ${letteredForm}`).toEqual([false, true]);
    expect(a.laid.map((w) => strings[w.key]!.replace(`{${longestOf(w)!.blank}}`, longestOf(w)!.value)), `the lettered form of the line is a row's longest`).toContain(letteredForm);
    for (const w of a.laid) {
      const room = /^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\/(\d+)$/.exec(w.room);
      expect(room, `${w.key}: the Room ${w.room} as width/size/lines`).not.toBeNull();
      const holds = (k: string): number => Math.floor((Number(share) * Number(room![1])) / (Number(room![2]) * Number(k)));
      expect([holds(kMixed!), holds(kCapitals!)], `${w.key}: the Room ${w.room} by the model`).toEqual([COUNT_WORDS.indexOf(bare!) + 1, COUNT_WORDS.indexOf(lettered!) + 1]);
    }
  }, READS_CARRIED_FILES_MS);
});
