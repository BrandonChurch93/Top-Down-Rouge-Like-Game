// The settings an addendum of the kit lays (the lead's order of Dec 3, 2026, 9:30 AM MT; kit/addenda/012): each is
// read by name as the plan's are, and each holds the number of its own line of the addendum, read here again from
// the addendum's file. No name and no number is typed here: both come from the addendum's lines.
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
// form of the plan's own cards, each part a number. Neither a name nor a number is typed: both are the line's.
type Line = { name: string; number?: string; unit?: string; parts?: number[]; written: string };
const lineOf = (text: string): Line | null => {
  const many = /^- `([^`]+)` = ([^,\s]+(?:, [^,\s]+)+)$/.exec(text);
  if (many) return { name: many[1]!, parts: many[2]!.split(', ').map(Number), written: many[2]! };
  const one = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text);
  return one ? { name: one[1]!, number: one[2]!, unit: one[3], written: one[3] ? `${one[2]!} ${one[3]}` : one[2]! } : null;
};
const holds = (l: Line): void => {
  const s = settings[l.name as SettingName] as unknown as { kind: string; of?: string; value: unknown; raw: string };
  if (l.parts) {
    for (const v of l.parts) expect(Number.isFinite(v), `${l.name}: ${l.written}`).toBe(true);
    expect(s.kind, l.name).toBe('list');
    expect(s.of, l.name).toBe('number');
    expect(s.value, l.name).toEqual(l.parts);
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
      const text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
      const heading = prov[laid.find((n) => prov[n]!.file === file)!]!.heading!;
      const start = text.findIndex((l) => l.trim() === heading);
      expect(start, `${file}: ${heading}`).toBeGreaterThanOrEqual(0);
      for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
        if (!text[i]!.startsWith('- `')) continue;
        const m = lineOf(text[i]!);
        expect(m, text[i]).not.toBeNull();
        const { name, unit } = m!;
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
      const text = readFileSync(new URL(`../../${file!}`, import.meta.url), 'utf8').split('\n');
      const start = text.findIndex((l) => l.trim() === heading);
      expect(start, `${name!}: ${heading!}`).toBeGreaterThanOrEqual(0);
      let lines = 0;
      for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
        const m = lineOf(text[i]!);
        if (!m) continue;
        lines++;
        expect(Object.keys(settings), `${m.name} of ${file!} line ${i + 1}`).toContain(m.name);
        holds(m);
        expect(prov[m.name]!.file, m.name).toBe(file);
      }
      expect(lines, `${file!}: the lines under ${heading!}`).toBeGreaterThan(0);
    }
    expect(rows.length).toBe(files.length);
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
