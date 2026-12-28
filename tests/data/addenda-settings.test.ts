// The settings an addendum of the kit lays (the lead's order of Dec 3, 2026, 9:30 AM MT; kit/addenda/012): each is
// read by name as the plan's are, and each holds the number of its own line of the addendum, read here again from
// the addendum's file. No name and no number is typed here: both come from the addendum's lines.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import manifest from '../../src/data/MANIFEST.json';

const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; heading?: string }>;
const laid = (Object.keys(settings) as SettingName[]).filter((n) => prov[n]!.source === 'addendum');
const files = [...new Set(laid.map((n) => prov[n]!.file))];
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit, and none
// stands on vitest's 5,000 ms. These read the addenda and the where file from the disk.
const READS_CARRIED_FILES_MS = 60_000;
// A line of an addendum's list: one number with at most one unit, or (since addendum 032) a list by commas in the
// form of the plan's own cards, each part a number, or (since addendum 036) one colour of six signs. Neither a name nor a number is typed: both are the line's.
type Line = { name: string; number?: string; unit?: string; parts?: number[]; written: string };
const lineOf = (text: string): Line | null => {
  const many = /^- `([^`]+)` = ([^,\s]+(?:, [^,\s]+)+)$/.exec(text);
  if (many) return { name: many[1]!, parts: many[2]!.split(', ').map(Number), written: many[2]! };
  const one = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text);
  return one ? { name: one[1]!, number: one[2]!, unit: one[3], written: one[3] ? `${one[2]!} ${one[3]}` : one[2]! } : null;
};
// A line a NEWER addendum set anew (the lead's ruling of Dec 4, 2026: an older addendum is never edited; a number
// of an addendum changes by a newer addendum that names the older one's setting, and the data takes the newest):
// the manifest lists the older line with the newer line that stands for it.
type SetAnew = { name: string; file: string; line: number; by: { file: string; line: number } };
const setAnew = (manifest.counts as unknown as { addendaSetAnew: SetAnew[] }).addendaSetAnew;
const numberOf = (file: string): string => /^(\d+)-/.exec(file.split('/').pop()!)![1]!;
/** True where the data holds a newer addendum's line for the setting of this line; it fails by name where the manifest does not list it so. */
const isSetAnew = (name: string, file: string, line: number): boolean => {
  if (prov[name]!.file === file) return false;
  const listed = setAnew.filter((a) => a.name === name && a.file === file && a.line === line);
  expect(listed, `${file} line ${line}: ${name} is of ${prov[name]!.file} in the data and is not listed as set anew`).toHaveLength(1);
  return true;
};
/** The words the plan's own flags bear in the data (the settings of the plan whose unit is `flag`): no word is typed here. */
const planFlagWords = (Object.keys(settings) as SettingName[])
  .filter((n) => prov[n]!.source !== 'addendum' && (settings[n] as unknown as { unit?: string }).unit === 'flag')
  .map((n) => (settings[n] as unknown as { raw: string }).raw);
const holds = (l: Line): void => {
  const s = settings[l.name as SettingName] as unknown as { kind: string; of?: string; value: unknown; raw: string };
  if (l.parts) {
    for (const v of l.parts) expect(Number.isFinite(v), `${l.name}: ${l.written}`).toBe(true);
    expect(s.kind, l.name).toBe('list');
    expect(s.of, l.name).toBe('number');
    expect(s.value, l.name).toEqual(l.parts);
    expect(s.raw, l.name).toBe(l.written);
  } else if (/^#[0-9A-Fa-f]{6}$/.test(l.number!)) {
    // a colour, in the form of the plan's own cards (addendum 036): the six signs as written, and no unit
    expect(s.kind, l.name).toBe('colour');
    expect(s.value, l.name).toBe(l.number);
    expect(s.raw, l.name).toBe(l.written);
    expect(l.unit, l.name).toBeUndefined();
  } else if (l.unit === undefined && planFlagWords.includes(l.number!)) {
    // a flag (addendum 064): a word that a flag of the plan itself bears, as written, and no unit
    expect(s.kind, l.name).toBe('word');
    expect(s.value, l.name).toBe(l.number);
    expect(s.raw, l.name).toBe(l.written);
  } else {
    expect(settingNumber(l.name as SettingName), l.name).toBe(Number(l.number));
  }
};

describe('the settings of the kit\'s addenda', () => {
  it('holds every line of the addendum\'s list as one number or one list of numbers by commas, by the addendum\'s own name, with its file and line', () => {
    expect(laid.length).toBeGreaterThan(0);
    let lines = 0;
    for (const file of files) {
      const text = readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
      const heading = prov[laid.find((n) => prov[n]!.file === file)!]!.heading!;
      const start = text.findIndex((l) => l.trim() === heading);
      expect(start, `${file}: ${heading}`).toBeGreaterThanOrEqual(0);
      for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
        if (!text[i]!.startsWith('- `')) continue;
        const m = lineOf(text[i]!);
        expect(m, text[i]).not.toBeNull();
        const { name, unit } = m!;
        if (isSetAnew(name, file, i + 1)) continue; // held under the newer addendum's own file, and by the test of the lines set anew
        lines++;
        expect(laid, name).toContain(name);
        holds(m!);
        expect(settings[name as SettingName].unitInValue, name).toBe(unit);
        expect(prov[name]!.line, name).toBe(i + 1);
      }
    }
    expect(lines).toBe(laid.length);
  }, READS_CARRIED_FILES_MS);
  // A row of the where file whose addendum has no setting in the made data would not be seen above (the files
  // there are the ones the data's settings name): so every row is held here, by the row's own file and heading.
  it('holds every row of pipeline/addenda.where.tsv: its addendum is read, and each line of its list stands in the made data at the addendum\'s number', () => {
    const where = (manifest.counts as unknown as { addendaRead: string[] }).addendaRead;
    const rows = readFileSync(new URL('../../pipeline/addenda.where.tsv', import.meta.url), 'utf8').split('\n').filter((l) => l !== '').slice(1).map((l) => l.split('\t'));
    expect(rows.length).toBeGreaterThan(0);
    for (const [name, heading] of rows) {
      const file = where.find((f) => f.endsWith(`/${name!}`));
      expect(file, `${name!}: a row of the where file, and no addendum of that name is read into the data`).toBeDefined();
      expect(files, name).toContain(file);
      const text = readFileSync(new URL(`../../${sourcePath(file!)}`, import.meta.url), 'utf8').split('\n');
      const start = text.findIndex((l) => l.trim() === heading);
      expect(start, `${name!}: ${heading!}`).toBeGreaterThanOrEqual(0);
      let lines = 0;
      for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
        const m = lineOf(text[i]!);
        if (!m) continue;
        lines++;
        expect(Object.keys(settings), `${m.name} of ${file!} line ${i + 1}`).toContain(m.name);
        if (isSetAnew(m.name, file!, i + 1)) continue;
        holds(m);
        expect(prov[m.name]!.file, m.name).toBe(file);
      }
      expect(lines, `${file!}: the lines under ${heading!}`).toBeGreaterThan(0);
    }
    expect(rows.length).toBe(files.length);
  }, READS_CARRIED_FILES_MS);
  // Step 2 of addendum 031 is the first (the lead's order of Dec 5, 2026, 10:01 PM MT): the start value of the
  // field's view by a newer addendum. Neither a name nor a number is typed: the lines are the manifest's.
  it('holds, for a setting a newer addendum sets anew, the newer line\'s number at the older setting\'s kind and unit; the newer names the older in its words and the older line stands unedited', () => {
    expect(setAnew.length, 'the lines of an addendum that a newer addendum set anew').toBeGreaterThan(0);
    const text = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
    // the line that stands for a setting today: the last that set it anew
    for (const name of new Set(setAnew.map((a) => a.name))) {
      const chain = setAnew.filter((a) => a.name === name);
      const last = chain[chain.length - 1]!.by;
      expect({ file: prov[name]!.file, line: prov[name]!.line }, name).toEqual(last);
      const now = lineOf(text(last.file)[last.line - 1]!);
      expect(now?.name, `${last.file} line ${last.line}`).toBe(name);
      holds(now!);
      expect(settings[name as SettingName].unitInValue, name).toBe(now!.unit);
      for (const a of chain) {
        // the older line still stands in its file, under the same name, in the same form (a number or a list) and unit
        const old = lineOf(text(a.file)[a.line - 1]!);
        expect(old?.name, `${a.file} line ${a.line}`).toBe(name);
        expect(old!.parts === undefined, name).toBe(now!.parts === undefined);
        expect(old!.unit, name).toBe(now!.unit);
        // newer by the number its file's name opens with, and it names the older addendum in its own words
        expect(Number(numberOf(a.by.file)), `${a.by.file} is newer than ${a.file}`).toBeGreaterThan(Number(numberOf(a.file)));
        expect(text(a.by.file).join('\n'), `${a.by.file} names addendum ${numberOf(a.file)}`).toMatch(new RegExp(`\\baddendum ${numberOf(a.file)}\\b`));
        // both files are sources of the data set
        for (const f of [a.file, a.by.file]) expect((manifest.sources as Record<string, { sha256: string }>)[f]?.sha256, f).toMatch(/^[0-9a-f]{64}$/);
      }
    }
  }, READS_CARRIED_FILES_MS);
  it('names each addendum as a source of the data set, and no setting of an addendum is a setting of the plan', () => {
    const sources = manifest.sources as Record<string, { sha256: string }>;
    for (const file of files) expect(sources[file]?.sha256, file).toMatch(/^[0-9a-f]{64}$/);
    expect((manifest.counts as unknown as { settingsFromAddenda: number }).settingsFromAddenda).toBe(laid.length);
    const dir = (manifest.counts as unknown as { addendaRead: string[] }).addendaRead;
    expect([...dir].sort()).toEqual([...files].sort());
    for (const n of laid) expect(prov[n]!.file.startsWith('game-plan/'), n).toBe(false);
  }, READS_CARRIED_FILES_MS);
});
