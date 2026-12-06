// How a test of tests/data reads the list of settings an addendum of the kit lays, by the addendum's own row of
// pipeline/addenda.where.tsv: its file, its heading, every line `name` = value under it, and the made data's
// entry and source for each. Shared by the tests of the addenda's own settings (level-up-settings.test.ts for 037
// and 038, bar-lift-and-marker-settings.test.ts for 039 and 041, results-settings.test.ts for 043). No name and no number of an addendum is typed
// here: a test names the addendum by the number its file's name opens with, and reads the rest.
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

export type At = { file: string; line: number; source: string; heading?: string; where?: { file: string; line: number } };
export const prov = settingsProvenance as unknown as Record<string, At | undefined>;
export const held = settings as unknown as Record<string, { kind: string; of?: string; raw: string; value: unknown; unit?: string; unitInValue?: string } | undefined>;
export const lines = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
export const WHERE = 'pipeline/addenda.where.tsv';
export type Line = { name: string; written: string; line: number };
/** The addendum of that number as its row of the where-file names it: its file, its heading, its list's lines. */
export const addendum = (number: string): { rows: { cells: string[]; line: number }[]; file: string; heading: string; text: string[]; start: number; listed: Line[] } => {
  const rows = lines(WHERE).map((l, i) => ({ cells: l.split('\t'), line: i + 1 })).filter((r) => (r.cells[0] ?? '').startsWith(`${number}-`));
  if (rows.length !== 1) return { rows, file: '', heading: '', text: [], start: -1, listed: [] };
  const file = `kit/addenda/${rows[0]!.cells[0]}`, heading = rows[0]!.cells[1]!;
  const text = lines(file), start = text.findIndex((l) => l.trim() === heading);
  const listed: Line[] = [];
  for (let i = start + 1; start >= 0 && i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
    const m = /^- `([^`]+)` = (.+)$/.exec(text[i]!);
    if (m) listed.push({ name: m[1]!, written: m[2]!, line: i + 1 });
  }
  return { rows, file, heading, text, start, listed };
};
export const num = (name: string): number => settingNumber(name as SettingName);
// the count an addendum says of its list in a word ("Thirty, all new", "One, new", "Two, both new"): the English word of a count
export const COUNT_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
  'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one', 'thirty-two'];
/** Every line of the list is one setting of the data at the line's writing, file, line, heading and row; the count is the addendum's own word. */
export const holdsTheList = (a: ReturnType<typeof addendum>, number: string): void => {
  expect(a.rows, `the one row of ${WHERE} that names addendum ${number}`).toHaveLength(1);
  expect(a.start, a.heading).toBeGreaterThanOrEqual(0);
  const said = /^([A-Z][a-z-]+), (?:all |both )?new/.exec(a.text.slice(a.start + 1).find((l) => l.trim() !== '') ?? '');
  expect(said, `${a.file}: the count under ${a.heading}`).not.toBeNull();
  expect(a.listed).toHaveLength(COUNT_WORDS.indexOf(said![1]!.toLowerCase()) + 1);
  for (let i = a.start + 1; i < a.text.length && !/^#{1,6} /.test(a.text[i]!); i++) {
    if (a.text[i]!.startsWith('- `')) expect(a.listed.some((l) => l.line === i + 1), a.text[i]).toBe(true);
  }
  for (const l of a.listed) {
    const at = prov[l.name], is = held[l.name];
    expect(at, l.name).toBeDefined();
    expect(is, l.name).toBeDefined();
    expect({ source: at!.source, file: at!.file, line: at!.line, heading: at!.heading, where: at!.where }, l.name)
      .toEqual({ source: 'addendum', file: a.file, line: l.line, heading: a.heading, where: { file: WHERE, line: a.rows[0]!.line } });
    expect(is!.raw, l.name).toBe(l.written);
  }
  for (const n of Object.keys(prov)) if (prov[n]!.file === a.file) expect(a.listed.map((l) => l.name), n).toContain(n);
};

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
export const READS_CARRIED_FILES_MS = 60_000;
