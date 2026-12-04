// A value the plan says in more places than one (the mapper's O873): where a row of pipeline/views.where.tsv names
// a setting in its column agrees_with, the made view of that other place holds the setting's own number, and its
// record names the setting. Among them are the lengths a boss card says again: the Lantern Courtier's exit point
// and the Sun-Archer's mirrors. No number is typed here: the names come from the made records.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber, settings, views } from '../../src/data/index';
import type { ProseValueName, SettingName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';
import settingsProvenance from '../../src/data/provenance/settings.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data alone.
const READS_MADE_DATA_MS = 60_000;

const record = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; agreesWith?: string }> } }).prose.values;
const settingAt = settingsProvenance as unknown as Record<string, { file: string; line: number; words?: string }>;
const MARK = 'setting:';
const again = (Object.keys(views.prose) as ProseValueName[]).filter((n) => record[n]!.agreesWith?.startsWith(MARK));
const settingOf = (n: ProseValueName): SettingName => record[n]!.agreesWith!.slice(MARK.length) as SettingName;

describe('a value the plan says again in another place', () => {
  it('holds the number of the setting its row names, on another place of the plan than the setting\'s own', () => {
    expect(again.length).toBeGreaterThan(0);
    for (const n of again) {
      const name = settingOf(n), at = settingAt[name]!, here = record[n]!;
      expect(name in settings, `${n}: ${name}`).toBe(true);
      expect(proseNumber(n), `${n} (${here.file} l.${here.line}) against ${name} (${at.file} l.${at.line})`).toBe(settingNumber(name));
      const sameLine = here.file === at.file && here.line === at.line;
      if (sameLine) expect(at.words !== undefined && !at.words.includes(views.prose[n].raw) && !views.prose[n].raw.includes(at.words), n).toBe(true);
    }
  }, READS_MADE_DATA_MS);

  it('holds the other places of a length a boss card gives its setting: the Courtier\'s exit point and the Sun-Archer\'s mirrors', () => {
    const ofCard = again.filter((n) => settingAt[settingOf(n)]!.file.includes('/boss-cards/'));
    const bodies = new Set(ofCard.map((n) => settingOf(n).split('.')[0]));
    expect([...bodies].sort()).toEqual(['courtier', 'sunarcher']);
    // the exit point is said in more places than one beside the setting's own
    const exit = ofCard.filter((n) => settingOf(n).startsWith('courtier.'));
    expect(new Set(exit.map(settingOf)).size).toBe(1);
    expect(exit.length).toBeGreaterThan(1);
    // the mirrors' width, thickness and place are each said on the card again and in the decision record's row
    const mirrors = ofCard.filter((n) => settingOf(n).startsWith('sunarcher.'));
    const places = new Map<string, Set<string>>();
    for (const n of mirrors) places.set(settingOf(n), (places.get(settingOf(n)) ?? new Set()).add(record[n]!.file));
    expect(places.size).toBeGreaterThan(1);
    for (const [name, files] of places) expect(files.size, name).toBeGreaterThan(1);
  }, READS_MADE_DATA_MS);
});
