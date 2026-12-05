// How strong the Censer's smoke may be drawn where no danger mark lies under it (kit/addenda/022, the manager's,
// Dec 4, 2026, 7:29 AM MT; the manager's seat is the lead's since 12:48 PM MT): one setting of the addendum,
// `censer_smoke_alpha_max_outside_mark`, read from the addendum's own line by a row of pipeline/addenda.where.tsv.
// The addendum writes it "in the form of the plan's own cards" (a number, its unit in round brackets), and the
// data holds it in the shape of the plan's two settings beside it. Rule 2: "Inside a mark nothing of the plan
// moves"; rule 3: every other ground effect stays at or under `weapon_ground_alpha_max`; rule 10: the smoke "is
// drawn stronger where no danger lies under it". Rule 6: the smoke itself is built only in one trial with R87
// and R88; this test holds the data's setting alone. Every expected value is read from the addendum's line or
// the made data; none is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

const NAME = 'censer_smoke_alpha_max_outside_mark';
// the plan's cap of every ground effect, and the share inside a danger mark: both stand as the plan has them
const GROUND_CAP = 'weapon_ground_alpha_max';
const IN_MARK = 'effect_in_mark_alpha';
const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; heading?: string; overridden?: unknown } | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown; unit?: string; unitInValue?: string; parsed?: boolean; overridden?: boolean } | undefined>;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the Censer\'s smoke outside a mark (addendum 022)', () => {
  it('is one setting of the data, read from the addendum\'s own line under its heading', () => {
    const s = held[NAME], p = prov[NAME];
    expect(s, NAME).toBeDefined();
    expect(p, NAME).toBeDefined();
    expect(p!.source).toBe('addendum');
    expect(p!.file.startsWith('game-plan/')).toBe(false);
    const text = readFileSync(new URL(`../../${p!.file}`, import.meta.url), 'utf8').split('\n');
    const m = /^- `([^`]+)` = (\S+) \(([^()]+)\)$/.exec(text[p!.line - 1]!);
    expect(m, text[p!.line - 1]).not.toBeNull();
    expect(m![1]).toBe(NAME);
    expect(settingNumber(NAME as SettingName)).toBe(Number(m![2]));
    expect(s!.raw).toBe(m![2]);
    expect(s!.unit).toBe(m![3]);
    expect(text.slice(0, p!.line - 1).filter((l) => /^#{1,6} /.test(l)).pop()).toBe(p!.heading);
  }, READS_CARRIED_FILES_MS);

  it('has the shape and the unit of the plan\'s two settings beside it, which stand as the plan has them', () => {
    const s = held[NAME]!;
    for (const n of [GROUND_CAP, IN_MARK]) {
      expect(held[n], n).toBeDefined();
      expect(prov[n]!.file.startsWith('game-plan/'), n).toBe(true);
      expect(held[n]!.overridden, n).toBeUndefined();
      expect(prov[n]!.overridden, n).toBeUndefined();
      expect(Object.keys(s).sort(), n).toEqual(Object.keys(held[n]!).sort());
      expect(s.unit, n).toBe(held[n]!.unit);
      expect(s.kind, n).toBe(held[n]!.kind);
    }
  }, READS_CARRIED_FILES_MS);

  it('is stronger than the cap of every ground effect and no stronger than a whole', () => {
    expect(settingNumber(NAME as SettingName)).toBeGreaterThan(settingNumber(GROUND_CAP as SettingName));
    expect(settingNumber(NAME as SettingName)).toBeLessThanOrEqual(1);
  }, READS_CARRIED_FILES_MS);
});
