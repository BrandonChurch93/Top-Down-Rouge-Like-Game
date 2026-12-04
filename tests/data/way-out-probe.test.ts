// The probe of the rule "Keep a way out" (the lead's order of Dec 3, 2026, 7:12 AM MT, for the rider and field
// agent's way out): its step of time and its count of bearings, each a setting under the plan's own name, from
// the plan's line that names it. No value of the game is typed here: a value is held to the figures of the
// words it was read from.
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data';
import type { SettingName } from '../../src/data';
import settingsProvenance from '../../src/data/provenance/settings.json';

const prov = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; words: string; nameIsAPick?: string; nameIsThePlans?: string }>;
const figures = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the probe that keeps a way out', () => {
  const names = ['route_probe_step_s', 'route_probe_directions'] as SettingName[];
  it('holds each name as a number, on the plan\'s words that bear the name in code marks', () => {
    for (const name of names) {
      const p = prov[name]!;
      expect(settings[name].kind, name).toBe('number');
      expect(p.words, name).toContain('`' + name + '`');
      expect(figures(p.words.slice(p.words.indexOf('`' + name + '`'))), name).toContain(settingNumber(name));
      expect(figures(String(settings[name].raw)), name).toEqual([settingNumber(name)]);
      // the name is the plan's own, not a pick of this file
      expect(p.nameIsAPick, name).toBeUndefined();
      expect(p.nameIsThePlans, name).toBeTruthy();
    }
  }, READS_MADE_DATA_MS);
  it('stands on one line of the plan, the step in seconds and the bearings a whole count', () => {
    const [step, bearings] = names as [SettingName, SettingName];
    expect(prov[step]!.file).toBe(prov[bearings]!.file);
    expect(prov[step]!.line).toBe(prov[bearings]!.line);
    expect(settings[step].unitInValue).toBe(step.slice(step.lastIndexOf('_') + 1));
    expect(Number.isInteger(settingNumber(bearings))).toBe(true);
    expect(settingNumber(step)).toBeGreaterThan(0);
    expect(settingNumber(step)).toBeLessThan(settingNumber(bearings));
  }, READS_MADE_DATA_MS);
});
