// THE LIST OF STAND-INS ASKS THE BODIES OF THE LEVEL IN HAND (the lead's ruling of Dec 9, 2026, 3:57 AM MT,
// (1), which changes his words of Dec 3, 2026, 9:02 AM MT): "an id leaves when every look of its kind that
// the LEVEL in hand can show has a painter. ONE source: the list of a level asks the bodies the loader loads
// for that level (its own and those the caller says the level can show; src/world/index.ts), and a test
// holds that every body the rules of the level can field stands in that list, so the narrowing hides no
// body a player meets."
//
// What is asked here, by the data alone and with no ride:
//   - for every level of every land the bodies of the list (table.ts, casesOf with the level's name) are the
//     loader's: the looks of its own list (src/world/sheets/levels.ts, needsOf) joined to the looks the scene
//     says the level can show (level-looks.ts, levelLooks: what the app hands the door);
//   - each body stands in the list in the forms its kind can show, the land's own rows of it, no more and no
//     less: the forms are not narrowed here;
//   - the rows of a body follow it: the health marks, the wind-ups and the deaths ask the same bodies;
//   - every body the director says the level can bear stands in the list;
//   - the first land's pack loads no group for a level that holds no body of its list, and every body of the
//     list the pack holds has a group loaded;
//   - a land's code alone asks the land whole, as the door loads it whole; no word asks every land.
// The rides (what the rules put on a field) hold the list from the other side in forms-held.test.ts.
//
// No number of the game is typed here: the lands, the levels and the bodies are read from the data.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { buildData, levelId } from '../../../src/sim/contract/index';
import type { EnemyForm, LevelId } from '../../../src/sim/contract/index';
import { eliteSlots, levelBodies } from '../../../src/sim/director/index';
import { FORMS_WITH_HEALTH, SWING_FORMS, bodyLook, landBodies } from '../../../src/scenes/level/kinds';
import { FIRST_LAND } from '../../../src/scenes/level/lands';
import { levelLooks } from '../../../src/scenes/level/level-looks';
import { casesOf, standInCases } from '../../../src/scenes/level/table';
import { groupsOf, needsOf } from '../../../src/world/sheets/levels';
import { groupOfPart } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';

/** The kind of a body's item (src/contracts/world.ts). */
const BODY = 'enemy';

/** Every level of every land of the data: its name as the app says it, its land's code and its id. */
const LEVELS = levels.flatMap((land) => land.levels.map((row) => {
  const id = levelId({ land: land.number, level: row.level });
  return { name: String(id), id, code: land.code };
}));

/** The looks the loader loads for a level: its own list joined to the list the scene hands the door. */
function loaderLooks(level: string): string[] {
  const own = needsOf(level);
  expect(own, level).not.toBeNull();
  return [...new Set([...own!.map((need) => need.look), ...levelLooks(level).map((shown) => shown.look)])].sort();
}

/** The bodies a kind's row is asked for with that word, each once, in order of their names. */
function listLooks(kind: 'enemy' | 'health' | 'swing' | 'burst', at?: string): string[] {
  return [...new Set(casesOf(kind, at).map(([look]) => look))].sort();
}

const pair = (look: string, form: string): string => `${look} as ${form}`;

/** The form of a Regular in an elite slot. */
const ELITE: EnemyForm = 'elite';

describe('the list of stand-ins asks the bodies of the level in hand', () => {
  it('for every level of every land, the bodies of the list are the ones the loader loads: its own and those the scene says the level can show', () => {
    expect(LEVELS.length).toBeGreaterThan(0);
    for (const { name } of LEVELS) {
      const want = loaderLooks(name);
      expect(want.length, name).toBeGreaterThan(0);
      expect(listLooks(BODY, name), name).toEqual(want);
    }
  });

  // The lead's ruling of Dec 9, 2026, 5:07 AM MT (the residue of (1) "rides with (2)"): the one form a level
  // narrows is the elite, which the rules send from the level's own slot alone (the director's eliteSlots).
  it('each body of a level stands in the list in the forms its kind can show: the land\'s own rows of it, an elite where the level\'s own slot names it', () => {
    const data = buildData();
    for (const { name, id, code } of LEVELS) {
      const looks = new Set(loaderLooks(name));
      const slotted = new Set(eliteSlots(data, data.level(id)).filter((slot) => slot.form === ELITE).map((slot) => bodyLook(slot.body).id));
      const want = landBodies().filter((body) => looks.has(body.id))
        .flatMap((body) => body.forms.filter((form) => form !== ELITE || slotted.has(body.id)).map((form) => pair(body.id, form))).sort();
      expect(casesOf(BODY, name).map(([look, form]) => pair(look, form)).sort(), name).toEqual(want);
      // No pair of the level is one the land's own list lacks: a level narrows, it adds nothing.
      const land = new Set(casesOf(BODY, code).map(([look, form]) => pair(look, form)));
      for (const p of want) expect(land.has(p), `${name}: ${p}`).toBe(true);
    }
  });

  it('the health marks, the wind-ups and the deaths ask the bodies of the level, each in its own forms', () => {
    for (const { name } of LEVELS) {
      const bodies = casesOf(BODY, name);
      expect(bodies.length, name).toBeGreaterThan(0);
      const keep = (forms: readonly EnemyForm[]): string[] => bodies.filter(([, form]) => forms.includes(form as EnemyForm)).map(([look, form]) => pair(look, form));
      expect(casesOf('health', name).map(([look, form]) => pair(look, form)), name).toEqual(keep(FORMS_WITH_HEALTH));
      expect(casesOf('swing', name).map(([look, form]) => pair(look, form)), name).toEqual(keep(SWING_FORMS));
      expect(casesOf('burst', name).map(([look, form]) => pair(look, form)), name).toEqual(bodies.map(([look, form]) => pair(look, form)));
    }
  });

  it('every body the director says a level can bear stands in the list of that level, in the form it is born in', () => {
    const data = buildData();
    for (const { name, id } of LEVELS) {
      const list = new Set(casesOf(BODY, name).map(([look, form]) => pair(look, form)));
      const born = levelBodies(data, data.level(id as LevelId));
      expect(born.length, name).toBeGreaterThan(0);
      for (const b of born) expect(list.has(pair(bodyLook(b.body).id, b.form)), `${name}: ${b.body} as ${b.form}, by ${b.by}`).toBe(true);
    }
  });

  it('a level narrows its land: the first level of a land asks fewer bodies than the land, and a body first shown later is not asked on it', () => {
    for (const land of levels) {
      const names = LEVELS.filter((l) => l.code === land.code).map((l) => l.name);
      const first = listLooks(BODY, names[0]);
      const whole = listLooks(BODY, land.code);
      expect(first.length, land.code).toBeLessThan(whole.length);
      for (const look of first) expect(whole, `${land.code}: ${look}`).toContain(look);
      const later = [...new Set(names.slice(1).flatMap((name) => listLooks(BODY, name)))].filter((look) => !first.includes(look));
      expect(later.length, land.code).toBeGreaterThan(0);
      // The stand-ins' own cases follow: none of the first level names a body shown later.
      const cases = [...standInCases(names[0]).values()].flat().filter(([kind]) => kind === BODY).map(([, look]) => look);
      expect(cases.length, land.code).toBeGreaterThan(0);
      for (const look of later) expect(cases, `${names[0]}: ${look}`).not.toContain(look);
    }
  });

  it('a land\'s code alone asks the land whole, as the door loads it whole, and no word asks every land', () => {
    for (const land of levels) expect(listLooks(BODY, land.code), land.code).toEqual(landBodies(land.code).map((b) => b.id).sort());
    expect(listLooks(BODY)).toEqual(landBodies().map((b) => b.id).sort());
    expect(listLooks(BODY).length).toBeGreaterThan(listLooks(BODY, FIRST_LAND).length);
  });

  it('the first land\'s pack: every group the loader loads for a level holds a body of its list, and every body of the list the pack holds has a group loaded', () => {
    const pack = FIRST_LAND.toLowerCase();
    const json = JSON.parse(readFileSync(`public/assets/${pack}/pack.json`, 'utf8')) as PackJson;
    const rows = json.looks.filter((row) => row.kind === BODY);
    expect(rows.length).toBeGreaterThan(0);
    for (const { name } of LEVELS.filter((l) => l.code === FIRST_LAND)) {
      const list = new Set(listLooks(BODY, name));
      const loaded = groupsOf(json, name, levelLooks(name));
      expect(loaded, name).not.toBeNull();
      expect(loaded!.length, name).toBeGreaterThan(0);
      for (const group of loaded!) {
        const held = rows.filter((row) => groupOfPart(json, row.part) === group).map((row) => row.look);
        expect(held.some((look) => list.has(look)), `${name}: the group ${group} holds ${[...new Set(held)].join(', ')}`).toBe(true);
      }
      for (const look of list) {
        const groups = rows.filter((row) => row.look === look).map((row) => groupOfPart(json, row.part));
        if (groups.length === 0) continue;
        expect(groups.some((group) => group !== null && loaded!.includes(group)), `${name}: ${look}`).toBe(true);
      }
    }
  });
});
