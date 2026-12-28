// The largest side of a picture the game ships and a device loads as one picture (kit/addenda/028, the lead's
// ruling of Dec 4, 2026, 3:05 PM MT): one setting of the addendum, `shipped_picture_side_max_px`, read from the
// addendum's own line by a row of pipeline/addenda.where.tsv. The name is the addendum's own (the data agent's
// pick, taken by the lead at 3:11 PM MT and written into the addendum). The plan's own ceiling of a sprite sheet
// (`sprite_sheet_side_max_px`, game-plan/STORES.md) stands above it (rule 2 of the addendum: "a second, lower
// line"). The packer, the kit's build and the host check read it by this name (rules 3, 5 and 7).
// Every expected value is read from the addendum's line or the made data; none is typed.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

const NAME = 'shipped_picture_side_max_px';
// the plan's ceiling, which the addendum leaves as it is
const CEILING = 'sprite_sheet_side_max_px';
const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; heading?: string; overridden?: unknown } | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown; unitInValue?: string; overridden?: boolean } | undefined>;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the largest side of a shipped picture (addendum 028)', () => {
  it('is one setting of the data, read from the addendum\'s own line under its heading', () => {
    const s = held[NAME], p = prov[NAME];
    expect(s, NAME).toBeDefined();
    expect(p, NAME).toBeDefined();
    expect(p!.source).toBe('addendum');
    expect(p!.file.startsWith('game-plan/')).toBe(false);
    const text = readFileSync(new URL(`../../${sourcePath(p!.file)}`, import.meta.url), 'utf8').split('\n');
    const m = /^- `([^`]+)` = (\S+)(?: (\S+))?$/.exec(text[p!.line - 1]!);
    expect(m, text[p!.line - 1]).not.toBeNull();
    expect(m![1]).toBe(NAME);
    expect(settingNumber(NAME as SettingName)).toBe(Number(m![2]));
    expect(s!.unitInValue).toBe(m![3]);
    expect(text.slice(0, p!.line - 1).filter((l) => /^#{1,6} /.test(l)).pop()).toBe(p!.heading);
  }, READS_CARRIED_FILES_MS);

  it('is a second, lower line under the plan\'s ceiling of a sprite sheet, which stands as the plan has it', () => {
    const c = held[CEILING], cp = prov[CEILING];
    expect(c, CEILING).toBeDefined();
    expect(cp!.file.startsWith('game-plan/')).toBe(true);
    expect(c!.overridden).toBeUndefined();
    expect(cp!.overridden).toBeUndefined();
    expect(c!.unitInValue).toBe(held[NAME]!.unitInValue);
    expect(settingNumber(NAME as SettingName)).toBeGreaterThan(0);
    expect(Number.isInteger(settingNumber(NAME as SettingName))).toBe(true);
    expect(settingNumber(NAME as SettingName)).toBeLessThanOrEqual(settingNumber(CEILING as SettingName));
  }, READS_CARRIED_FILES_MS);
});
