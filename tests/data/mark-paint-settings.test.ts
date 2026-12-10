// THE PAINT SETTINGS OF A MARK THAT THE PLAN NAMES ARE SETTINGS OF THE DATA.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md, the paragraph on who paints a mark: "The paint settings of this
// section are the painter's and the build's ... Each has its value once, where its rule stands below:" and a
// list of names in code marks. Three of them the data did not carry (the marks painter's own words in
// src/world/marks/numbers.ts: "THE DATA DOES NOT HOLD THE NAME ... the plan's two numbers stand here once, by
// the plan's line, until the data names them"):
//   the faint stretch's strength, a value a land ("a start value for each land: ... on <lands>, and ... on <land>");
//   the lit stretch's surround and the tie of two tracks, each a word in the code marks of its own name.
//
// WHAT IS ASKED:
//   1. every name of that list is a setting of the data;
//   2. the strength is a value a land: every land of the rosters has one, and it is the number the plan's
//      line writes before that land's code;
//   3. the two words are the words the plan's lines write in the code marks of their names.
// No number and no word of the game is typed here but the plan's own names of the settings.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rosters, settingFlag, settingOfLand, settingWord, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import provenance from '../../src/data/provenance/settings.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const PLAN = 'game-plan/GAME-PLAN-settings.md';
const LIST_OPENS = 'Each has its value once, where its rule stands below: ';
const STRENGTH = 'bolt_track_ghost_strength' as SettingName;
const SURROUND = 'bolt_lit_surround' as SettingName;
const TIE = 'bolt_tie_paint' as SettingName;
const prov = provenance as unknown as Record<string, { file: string; line: number; words: string }>;
const plan = readFileSync(PLAN, 'utf8').split('\n');
const NAME = /`([a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*)`/g;

describe('the paint settings of a mark that the plan names', () => {
  it('every name of the plan\'s list "Each has its value once, where its rule stands below" is a setting of the data', () => {
    const lines = plan.filter((l) => l.includes(LIST_OPENS));
    expect(lines.length).toBe(1);
    // the list runs to the end of its sentence
    const list = lines[0]!.split(LIST_OPENS)[1]!.split('. ')[0]!;
    // a name in round brackets after another is where that one is mirrored, not a name of the list
    const names = [...list.replace(/\([^)]*\)/g, '').matchAll(NAME)].map((m) => m[1]!);
    expect(names.length).toBeGreaterThan(0);
    for (const n of [STRENGTH, SURROUND, TIE]) expect(names, n).toContain(n);
    const missing = names.filter((n) => !Object.hasOwn(settings, n));
    expect(missing, `named by ${PLAN} and no setting of the data: ${missing.join(', ')}`).toEqual([]);
  }, READS_MADE_DATA_MS);

  it('the strength of the faint stretch is a value a land: every land of the rosters, by the number the plan writes before its code', () => {
    const s = settings[STRENGTH];
    expect(s).toBeDefined();
    expect(s.kind in { map: 0 }).toBe(true);
    expect(Object.keys(s.value as Record<string, number>).sort()).toEqual(rosters.map((l) => l.code).sort());
    const p = prov[STRENGTH]!;
    expect(p.file).toBe(PLAN);
    const line = plan[p.line - 1]!;
    expect(line).toContain('`' + STRENGTH + '`');
    expect(line).toContain(s.raw as string);
    const raw = s.raw as string;
    for (const land of rosters) {
      // the land's code stands once in the words, whole
      const at = [...raw.matchAll(new RegExp(`(?<![A-Za-z0-9])${land.code}(?![0-9])`, 'g'))];
      expect(at.length, land.code).toBe(1);
      // the number of its clause: the last "<n> on " before it
      const before = [...raw.slice(0, at[0]!.index).matchAll(/(\d+(?:\.\d+)?) on /g)];
      expect(before.length, land.code).toBeGreaterThan(0);
      expect(settingOfLand(STRENGTH, land.code), land.code).toBe(Number(before[before.length - 1]![1]));
    }
    // a strength is a share from nought to the whole (the plan's line: "an opacity from 0 to 1")
    const range = /an opacity from (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?)/.exec(line);
    expect(range).not.toBeNull();
    for (const land of rosters) {
      expect(settingOfLand(STRENGTH, land.code)).toBeGreaterThanOrEqual(Number(range![1]));
      expect(settingOfLand(STRENGTH, land.code)).toBeLessThanOrEqual(Number(range![2]));
    }
    // a land the rosters do not hold is a fault by name, never a number
    expect(() => settingOfLand(STRENGTH, rosters.map((l) => l.code).join(''))).toThrow(STRENGTH);
    // a setting that is no value a land is a fault too
    expect(() => settingOfLand(TIE, rosters[0]!.code)).toThrow(TIE);
  }, READS_MADE_DATA_MS);

  it('the surround of the lit stretch and the tie of two tracks are the words the plan writes in the code marks of their names', () => {
    for (const name of [SURROUND, TIE]) {
      const p = prov[name]!;
      expect(p.file, name).toBe(PLAN);
      expect(plan[p.line - 1], name).toContain('`' + name + ' = ' + settingWord(name) + '`');
      // once in the file
      expect(plan.filter((l) => l.includes('`' + name + ' = ')).length, name).toBe(1);
    }
    // the surround is a switch the plan writes on: the data reads it as a yes
    expect(settingFlag(SURROUND)).toBe(true);
  }, READS_MADE_DATA_MS);
});
