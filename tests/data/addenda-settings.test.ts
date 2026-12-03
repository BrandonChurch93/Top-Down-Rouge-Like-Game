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

describe('the settings of the kit\'s addenda', () => {
  it('holds every line of the addendum\'s list as one number, by the addendum\'s own name, with its file and line', () => {
    expect(laid.length).toBeGreaterThan(0);
    let lines = 0;
    for (const file of files) {
      const text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
      const heading = prov[laid.find((n) => prov[n]!.file === file)!]!.heading!;
      const start = text.findIndex((l) => l.trim() === heading);
      expect(start, `${file}: ${heading}`).toBeGreaterThanOrEqual(0);
      for (let i = start + 1; i < text.length && !/^#{1,6} /.test(text[i]!); i++) {
        if (!text[i]!.startsWith('- `')) continue;
        const m = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[i]!);
        expect(m, text[i]).not.toBeNull();
        const [, name, number, unit] = m!;
        lines++;
        expect(laid, name).toContain(name);
        expect(settingNumber(name as SettingName), name).toBe(Number(number));
        expect(settings[name as SettingName].unitInValue, name).toBe(unit);
        expect(prov[name!]!.line, name).toBe(i + 1);
      }
    }
    expect(lines).toBe(laid.length);
  });
  it('names each addendum as a source of the data set, and no setting of an addendum is a setting of the plan', () => {
    const sources = manifest.sources as Record<string, { sha256: string }>;
    for (const file of files) expect(sources[file]?.sha256, file).toMatch(/^[0-9a-f]{64}$/);
    expect((manifest.counts as unknown as { settingsFromAddenda: number }).settingsFromAddenda).toBe(laid.length);
    const dir = (manifest.counts as unknown as { addendaRead: string[] }).addendaRead;
    expect([...dir].sort()).toEqual([...files].sort());
    for (const n of laid) expect(prov[n]!.file.startsWith('game-plan/'), n).toBe(false);
  });
});
