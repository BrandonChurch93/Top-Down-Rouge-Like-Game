// Row O3303: three numbers of the game the plan writes only in its words, which stood typed in src/sim/weapons
// because the data held no name for them: the stacks of Bleed a wave of the evolved Iron Bulwark deals, the
// stacks of Chill a hit of the Rime Glaive deals (the settings hold only its yes or no a rank), and the rank
// the starter weapon opens a level at. Each is held here to the plan's own words and to the settings beside it.
// Every expected value is read from the made data; none is typed here.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingFlag, settingNumber, settings, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';

import viewsProvenance from '../../src/data/provenance/views.json';

const numbersOf = (text: string): number[] => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;

const provenance = viewsProvenance.prose.values as Record<string, { file: string; line: number; words: string }>;
const BULWARK: ProseValueName = 'w_bulwark_bleed_stacks_per_hit_evolved';
const GLAIVE_FROM: ProseValueName = 'w_glaive_chill_from_rank';
const GLAIVE: ProseValueName = 'w_glaive_chill_stacks';
const STARTER: ProseValueName = 'starter_weapon_rank';

/** A count the game can hold: a whole number above nought. */
const isCount = (n: number): boolean => Number.isInteger(n) && n > 0;

describe('the numbers of the weapons the plan writes only in its words (O3303)', () => {
  it('holds each by name, read from the prose, with its plan file, its line and the plan\'s words', () => {
    for (const n of [BULWARK, GLAIVE_FROM, GLAIVE, STARTER]) {
      const v = views.prose[n], p = provenance[n];
      expect(v, n).toBeDefined();
      expect(p, n).toBeDefined();
      expect(v.readFromProse, n).toBe(true);
      expect(p!.line, n).toBeGreaterThan(0);
      expect(v.raw.includes(p!.words), n).toBe(true);
      expect(numbersOf(p!.words), n).toContain(proseNumber(n));
      expect(isCount(proseNumber(n)), n).toBe(true);
    }
  }, READS_MADE_DATA_MS);

  it('gives the stacks of Bleed a wave of the evolved Iron Bulwark deals, from the line of its ranks', () => {
    const p = provenance[BULWARK]!;
    expect(p.file).toBe('game-plan/BALANCE-weapons.md');
    expect(p.words).toMatch(/Evolved Bleed/);
    expect(numbersOf(p.words)).toEqual([proseNumber(BULWARK)]);
    // the count is of a status the evolved form deals, and no hit lays more than a body can carry
    expect(settingFlag('w_bulwark_bleed_evolved')).toBe(true);
    expect(proseNumber(BULWARK)).toBeLessThanOrEqual(settingNumber('status_bleed_max_stacks'));
  }, READS_MADE_DATA_MS);

  it('gives the stacks of Chill a hit of the Rime Glaive deals, and the rank it starts at as the settings\' yes or no has it', () => {
    const from = provenance[GLAIVE_FROM]!, stacks = provenance[GLAIVE]!;
    expect(stacks.file).toBe('game-plan/BALANCE-weapons.md');
    expect([from.file, from.line, from.words]).toEqual([stacks.file, stacks.line, stacks.words]);
    expect(stacks.words).toMatch(/Chill from rank/);
    // the words hold the rank and the count, in that order
    expect(numbersOf(stacks.words)).toEqual([proseNumber(GLAIVE_FROM), proseNumber(GLAIVE)]);
    // the settings hold the yes or no of every rank: the first yes is the rank the words name, and it stays yes
    const chills = settings.w_glaive_chill.value as boolean[];
    expect(chills.length).toBe(settingNumber('rank_cap'));
    expect(chills.indexOf(true) + 1).toBe(proseNumber(GLAIVE_FROM));
    expect(chills.slice(chills.indexOf(true)).every((yes) => yes)).toBe(true);
    expect(settingFlag('w_glaive_chill_evolved')).toBe(true);
    // one hit alone does not freeze
    expect(proseNumber(GLAIVE)).toBeLessThan(settingNumber('status_chill_stacks_to_freeze'));
  }, READS_MADE_DATA_MS);

  it('gives the rank the starter weapon opens a level at, from the run\'s own line, inside the ranks a weapon has', () => {
    const p = provenance[STARTER]!;
    expect(p.file).toBe('game-plan/GAME-PLAN-systems.md');
    expect(p.words).toMatch(/starter weapon at rank/);
    expect(numbersOf(p.words)).toContain(proseNumber(STARTER));
    expect(proseNumber(STARTER)).toBeLessThanOrEqual(settingNumber('rank_cap'));
  }, READS_MADE_DATA_MS);
});
