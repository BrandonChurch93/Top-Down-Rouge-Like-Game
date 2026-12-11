// A PLAN UNLIKE TODAY'S: what the levels' table (src/world/sheets/levels.ts) answers where the plan's staged
// level is not as it is today.
//
// The counted pass of work/reports/sheets_builder.md (Dec 10, 2026) found the guards of `stagesOf` and
// `needsOf` reached by no test of the list: they read the plan the module imports, and the plan of today
// never trips them. Here the made data is handed to the table as it is but for ONE change a clause, and the
// table must answer as its own words say: no stages (the level is loaded whole, as before the stages), or
// the stages with the boss's warning where the last fight is no lord's.
//
// No number of the game is typed: the level is the table's own staged level, the pack is the committed one,
// every other value is read from the made data or from the answer of the plan as it is.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { levels as made, planTable, settingNumber } from '../../../src/data/index';
import { STAGED, groupsOf, levelOf, needsOf, slotBodies, stagesOf } from '../../../src/world/sheets/levels';
import type { PackJson } from '../../../src/world/sheets/pack';

type Land = (typeof made)[number];
type Level = Land['levels'][number];
type Fight = Level['fights'][number];

/** The one change of a clause to the plan's lands (null: the plan as made), and the settings the table asked the plan for, by name. */
const plan = vi.hoisted(() => ({ change: null as null | ((lands: readonly unknown[]) => readonly unknown[]), settings: [] as string[], tables: null as null | ((file: unknown) => unknown) }));

vi.mock('../../../src/data/index', async (original) => {
  const real = await original<typeof import('../../../src/data/index')>();
  const mock = {
    ...real,
    settingNumber: (name: Parameters<typeof real.settingNumber>[0]) => { plan.settings.push(name); return real.settingNumber(name); },
    // a file of the plan's tables, as made or with the ONE change of a clause
    planTable: (name: Parameters<typeof real.planTable>[0]) => (plan.tables === null ? real.planTable(name) : plan.tables(real.planTable(name)) as ReturnType<typeof real.planTable>),
  };
  Object.defineProperty(mock, 'levels', { enumerable: true, get: () => (plan.change === null ? real.levels : plan.change(real.levels)) });
  return mock;
});

const ROOT = join(__dirname, '../../..');
const LEVEL = STAGED[0]!;
const AT = levelOf(LEVEL)!;
const json = JSON.parse(readFileSync(join(ROOT, 'public/assets', AT.code.toLowerCase(), 'pack.json'), 'utf8')) as PackJson;

/** The plan with the staged level's fights changed, and nothing else. */
function fights(change: (fights: readonly Fight[], land: Land) => readonly Fight[]): void {
  plan.change = (lands) => (lands as readonly Land[]).map((land) => (land.code !== AT.code ? land : {
    ...land,
    levels: land.levels.map((l) => (l.level !== AT.level ? l : { ...l, fights: change(l.fights, land) })),
  }));
}
const asMade = (): NonNullable<ReturnType<typeof stagesOf>> => { plan.change = null; return stagesOf(json, LEVEL)!; };

/** The warnings among the settings the table asked for (it asks for others on its way). */
const warningsAsked = (): string[] => plan.settings.filter((name) => name === 'boss_warning_s' || name === 'lord_entry_warning_s');

afterEach(() => { plan.change = null; plan.settings.length = 0; plan.tables = null; });

describe('the levels\' table against a plan unlike today\'s, one change a clause', () => {
  it('the control: the plan as made stages the level, and the change of a clause reaches the table', () => {
    const today = asMade();
    expect(today).not.toBeNull();
    expect(today.early.length).toBeGreaterThan(0);
    expect(today.late.length).toBeGreaterThan(0);
    // the change is read by the table: a level with no fights needs fewer bodies than the level as made
    const needs = needsOf(LEVEL)!.length;
    fights(() => []);
    expect(needsOf(LEVEL)!.length).toBeLessThan(needs);
  });

  it('a staged level with ONE fight has no stages: nothing lies before the last to let go', () => {
    fights((list) => list.slice(-1));
    expect(stagesOf(json, LEVEL)).toBeNull();
    // and it is loaded whole: its groups are still answered
    expect(groupsOf(json, LEVEL)).not.toBeNull();
  });

  it('a last fight with no hour has no stages: the table would not know when to ask for it', () => {
    fights((list) => list.map((f, i) => (i === list.length - 1 ? { ...f, at_s: null } as unknown as Fight : f)));
    expect(stagesOf(json, LEVEL)).toBeNull();
  });

  it('a last fight of a body the plan does not name has no stages', () => {
    fights((list) => list.map((f, i) => (i === list.length - 1 ? { ...f, lord: undefined, cardName: 'a body of this test that the plan does not name' } as unknown as Fight : f)));
    expect(stagesOf(json, LEVEL)).toBeNull();
  });

  it('a last fight that is a boss\'s and no lord\'s keeps the stages and takes the BOSS\'s warning', () => {
    const today = asMade();
    fights((list, land) => list.map((f, i) => (i === list.length - 1 ? { ...f, lord: undefined, cardName: land.lord!.name } as unknown as Fight : f)));
    plan.settings.length = 0;
    const boss = stagesOf(json, LEVEL)!;
    expect(boss).not.toBeNull();
    // by the setting's name, for the two warnings may be as long as each other
    expect(warningsAsked()).toEqual(['boss_warning_s']);
    expect({ early: boss.early, late: boss.late, last: boss.last, atS: boss.atS }).toEqual({ early: today.early, late: today.late, last: today.last, atS: today.atS });
    expect(boss.leadS).toBe(settingNumber('boss_warning_s'));
    expect(today.leadS).toBe(settingNumber('lord_entry_warning_s'));
    plan.settings.length = 0;
    asMade();
    expect(warningsAsked()).toEqual(['lord_entry_warning_s']);
  });

  it('middle fights of the last fight\'s own body are not early: with no other middle body there are no stages', () => {
    fights((list, land) => list.map((f, i) => (i === list.length - 1 ? f : { ...f, cardName: land.lord!.name } as unknown as Fight)));
    expect(stagesOf(json, LEVEL)).toBeNull();
    expect(groupsOf(json, LEVEL)).not.toBeNull();
  });

  it('a level the plan does not hold has no needs, no groups and no stages: the pack is loaded whole', () => {
    plan.change = (lands) => (lands as readonly Land[]).map((land) => (land.code !== AT.code ? land : { ...land, levels: land.levels.filter((l) => l.level !== AT.level) }));
    expect(needsOf(LEVEL)).toBeNull();
    expect(groupsOf(json, LEVEL)).toBeNull();
    expect(stagesOf(json, LEVEL)).toBeNull();
  });

  it('a fight that says no card is named by its body: the level needs the same bodies, and the last fight stages the same', () => {
    plan.change = null;
    const needs = needsOf(LEVEL)!;
    const today = asMade();
    // every fight of a card says its name by `body` in its place (the lord's fight is named by the land)
    fights((list) => list.map((f) => (f.cardName === undefined ? f : { ...f, cardName: undefined, body: f.cardName } as unknown as Fight)));
    expect(needsOf(LEVEL)).toEqual(needs);
    // and a fight that says neither is needed by nothing: fewer bodies than the level as made
    fights((list) => list.map((f) => (f.cardName === undefined ? f : { ...f, cardName: undefined, body: undefined } as unknown as Fight)));
    expect(needsOf(LEVEL)!.length).toBeLessThan(needs.length);
    // the last fight a boss's that says its body alone: the stages of the level as made
    fights((list, land) => list.map((f, i) => (i === list.length - 1 ? { ...f, lord: undefined, cardName: undefined, body: land.lord!.name } as unknown as Fight : f)));
    const boss = stagesOf(json, LEVEL)!;
    expect(boss).not.toBeNull();
    expect({ early: boss.early, late: boss.late, last: boss.last, atS: boss.atS }).toEqual({ early: today.early, late: today.late, last: today.last, atS: today.atS });
    // a fight that says a card AND a body by another name (the plan's stronger forms do) is the CARD's: the same needs, the same stages
    const OTHER = 'a body of this test that the plan does not name';
    fights((list) => list.map((f) => (f.cardName === undefined ? f : { ...f, body: OTHER } as unknown as Fight)));
    expect(needsOf(LEVEL)).toEqual(needs);
    fights((list, land) => list.map((f, i) => (i === list.length - 1 ? { ...f, lord: undefined, cardName: land.lord!.name, body: OTHER } as unknown as Fight : f)));
    const both = stagesOf(json, LEVEL)!;
    expect(both).not.toBeNull();
    expect({ early: both.early, late: both.late, last: both.last, atS: both.atS }).toEqual({ early: today.early, late: today.late, last: today.last, atS: today.atS });
  });

  it('a row of the slots\' table whose label is no level and no range of levels holds no level: the level has no slot\'s body, and the other rows stand', () => {
    type Table = { header: readonly string[]; rows: readonly (readonly string[])[] };
    const isSlots = (t: Table): boolean => t.header[0] === 'Level' && t.header.some((h) => h.startsWith('Slot '));
    const slots = (planTable('ENEMIES-behaviours').tables as readonly Table[]).find(isSlots)!;
    const label = String(AT.level);
    // the staged level's row is said by its own number alone, and another row holds another level
    const other = slots.rows.find((r) => r[0] !== label)!;
    expect(slots.rows.filter((r) => r[0] === label).length).toBe(1);
    const otherLevel = Number(/^\d+/.exec(other[0]!)![0]);
    const today = slotBodies(AT.code, AT.level);
    const beside = slotBodies(AT.code, otherLevel);
    expect(today.length).toBeGreaterThan(0);
    expect(beside.length).toBeGreaterThan(0);
    const needs = needsOf(LEVEL)!;
    expect(needs.some((n) => n.form === 'elite')).toBe(true);
    /** The plan with the staged level's label said another way, and nothing else. */
    const said = (word: string): void => {
      plan.tables = (file) => ({ ...(file as { tables: readonly Table[] }), tables: (file as { tables: readonly Table[] }).tables.map((t) => (!isSlots(t) ? t : { ...t, rows: t.rows.map((r) => (r[0] === label ? [word, ...r.slice(1)] : r)) })) });
    };
    for (const word of ['', 'every', `level ${label}`, `${label}+`, `${label} to`, `to ${label}`, `${label}-${label}`, `${label} to ${label} or so`, `${label}to${label}`]) {
      said(word);
      expect(slotBodies(AT.code, AT.level), `"${word}"`).toEqual([]);
      expect(slotBodies(AT.code, otherLevel), `"${word}", the row beside`).toEqual(beside);
      // the level is still a level: its other bodies are needed, its slots' bodies in their elite form are not
      const now = needsOf(LEVEL)!;
      expect(now.some((n) => n.form === 'elite'), `"${word}"`).toBe(false);
      expect(now.length, `"${word}"`).toBeLessThan(needs.length);
    }
    // the same level said as a range of itself, or with room about it, is the level
    for (const word of [`${label} to ${label}`, `  ${label}  `]) {
      said(word);
      expect(slotBodies(AT.code, AT.level), `"${word}"`).toEqual(today);
    }
    // a range holds its two ends and what lies between, and nothing beside them
    said(`${Math.min(otherLevel, AT.level)} to ${Math.max(otherLevel, AT.level)}`);
    expect(slotBodies(AT.code, AT.level)).toEqual(today);
    said(`${AT.level + 1} to ${AT.level + 2}`);
    expect(slotBodies(AT.code, AT.level)).toEqual([]);
    expect(slotBodies(AT.code, AT.level + 1)).toEqual(today);
    expect(slotBodies(AT.code, AT.level + 2)).toEqual(today);
    expect(slotBodies(AT.code, AT.level + 3)).toEqual([]);
  });
});
