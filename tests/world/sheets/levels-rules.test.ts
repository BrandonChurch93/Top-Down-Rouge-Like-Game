// THE RULES OF THE LEVELS' TABLE, ONE LINE AT A TIME (src/world/sheets/levels.ts).
//
// A sweep of Dec 10, 2026 (the lead's sh38; work/reports/sheets_builder.md): in a scratch copy each rule line
// of the table was changed, one change at a time (a comparison turned, an `and` made an `or`, a `some` an
// `every`, a number moved by one, a line taken out), and the tests that read the table were run. 35 of the 177
// changes turned no test red. The clauses here are for the 27 of them that change what the table answers; each
// names the line it holds. The other eight change no answer of an exported function but one (a name that
// begins with its dot), and are named in the record.
//
// No number of the game is typed: levels, forms, pictures, names and looks are read from the made data, from
// the committed pack and from the table's own answers; a made pack of a clause holds made names alone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { catalogue as madeCatalogue, levels as made, rosters as madeRosters } from '../../../src/data/index';
import { STAGED, groupsOf, levelAfter, levelOf, needsOf, slotBodies, stagesOf } from '../../../src/world/sheets/levels';
import type { Need, Shown } from '../../../src/world/sheets/levels';
import { groupOfPart } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';

type Land = (typeof made)[number];
type Fight = Land['levels'][number]['fights'][number];
interface Table { header: string[]; rows: string[][] }
interface PlanFile { tables: Table[] }

/** The ONE change of a clause to the made data (null: as made): the lands, the rosters, the catalogue, a file of the plan's tables. */
const plan = vi.hoisted(() => ({
  lands: null as null | ((lands: readonly unknown[]) => readonly unknown[]),
  rosters: null as null | ((rosters: readonly unknown[]) => readonly unknown[]),
  catalogue: null as null | ((catalogue: unknown) => unknown),
  tables: null as null | ((file: unknown) => unknown),
}));

vi.mock('../../../src/data/index', async (original) => {
  const real = await original<typeof import('../../../src/data/index')>();
  const mock = {
    ...real,
    planTable: (name: Parameters<typeof real.planTable>[0]) => (plan.tables === null ? real.planTable(name) : plan.tables(real.planTable(name)) as ReturnType<typeof real.planTable>),
  };
  Object.defineProperty(mock, 'levels', { enumerable: true, get: () => (plan.lands === null ? real.levels : plan.lands(real.levels)) });
  Object.defineProperty(mock, 'rosters', { enumerable: true, get: () => (plan.rosters === null ? real.rosters : plan.rosters(real.rosters)) });
  Object.defineProperty(mock, 'catalogue', { enumerable: true, get: () => (plan.catalogue === null ? real.catalogue : plan.catalogue(real.catalogue)) });
  return mock;
});

afterEach(() => { plan.lands = null; plan.rosters = null; plan.catalogue = null; plan.tables = null; });

const ROOT = join(__dirname, '../../..');
/** The table's own staged level: of the tougher tier, with slots and with fights before its last. */
const LEVEL = STAGED[0]!;
const AT = levelOf(LEVEL)!;
const pack = JSON.parse(readFileSync(join(ROOT, 'public/assets', AT.code.toLowerCase(), 'pack.json'), 'utf8')) as PackJson;
const NEEDS = needsOf(LEVEL)!;
const TODAY = stagesOf(pack, LEVEL)!;

/** The words of the table, read from its own answer for the staged level. */
const REGULAR = NEEDS.find((n) => n.picture !== null)!.form!;
const ELITE = NEEDS.find((n) => n.picture === null && n.form !== null)!.form!;
const PICTURES = [...new Set(NEEDS.map((n) => n.picture).filter((p): p is number => p !== null))].sort((a, b) => a - b);
const FIRST = PICTURES[0]!;
const TOUGHER = PICTURES[PICTURES.length - 1]!;
/** The kind of a body's look, as the committed pack says it of a look the level needs. */
const BODY = pack.looks.find((l) => NEEDS.some((n) => n.look === l.look))!.kind;

/** A look of this file that no need of any level names, a form no need names, a kind that is no body's. */
const MADE = 'a look of this test';
const OTHER_FORM = 'a form of this test';
const THIRD_FORM = 'another form of this test';
const OTHER_KIND = `${BODY} of this test`;

type Row = { kind?: string; look?: string; form: string; part: string; picture?: number; group?: string | null };
/** A made pack of looks alone: a row a part, each part a group of its own name (or of the group said; null: of no group). */
function packOf(rows: readonly Row[]): PackJson {
  const groups: Record<string, { parts: string[] }> = {};
  for (const row of rows) {
    const group = row.group === undefined ? row.part : row.group;
    if (group !== null) (groups[group] ??= { parts: [] }).parts.push(row.part);
  }
  const looks = rows.map((row) => ({ kind: row.kind ?? BODY, look: row.look ?? MADE, form: row.form, part: row.part, ...(row.picture === undefined ? {} : { picture: row.picture }) }));
  return { looks, groups } as unknown as PackJson;
}
/** The groups the staged level loads from a made pack for ONE shown body. */
const shownGroups = (rows: readonly Row[], shown: Shown): string[] | null => groupsOf(packOf(rows), LEVEL, [shown]);

/** The staged level's fights changed, and nothing else of the plan. */
function fights(change: (fights: readonly Fight[], land: Land) => readonly Fight[]): void {
  plan.lands = (lands) => (lands as readonly Land[]).map((land) => (land.code !== AT.code ? land : {
    ...land,
    levels: land.levels.map((l) => (l.level !== AT.level ? l : { ...l, fights: change(l.fights, land) })),
  }));
}
/** A fight of a card by the name said, in the place and with the hour of the fight it is made from. */
const fightOf = (from: Fight, name: string): Fight => ({ ...from, lord: undefined, cardName: name, body: undefined }) as unknown as Fight;

/** The catalogue's id of a body of a land by its shown name, as this file reads it: the first row of that land and name. */
function idOf(code: string, name: string): string | null {
  for (const group of Object.values(madeCatalogue)) {
    for (const id of group.order) {
      const item = group.items[id]!;
      if (item['Land']?.raw === code && item['Shown name']?.raw === name) return id;
    }
  }
  return null;
}

describe('the controls: what the clauses below stand on is so in the made data', () => {
  it('the staged level is of the tougher tier, has slots of both sorts and stages; the words read from its answer are four', () => {
    expect(PICTURES.length).toBeGreaterThan(1);
    expect(FIRST).not.toBe(TOUGHER);
    expect(REGULAR).not.toBe(ELITE);
    const slots = slotBodies(AT.code, AT.level);
    expect(slots.some((s) => s.named)).toBe(true);
    expect(slots.some((s) => !s.named)).toBe(true);
    expect(TODAY).not.toBeNull();
    // no need of the staged level names the made look, the made forms or the made kind
    expect(NEEDS.some((n) => n.look === MADE || n.form === OTHER_FORM || n.form === THIRD_FORM)).toBe(false);
    expect(pack.looks.some((l) => l.kind === OTHER_KIND || l.look === MADE)).toBe(false);
  });
});

describe('the row of the picture a shown body says (l.132 to l.137)', () => {
  it('where the pack holds a row of the picture said, that row alone is drawn from, not the first too', () => {
    const rows: Row[] = [{ form: REGULAR, part: 'first' }, { form: REGULAR, part: 'tougher', picture: TOUGHER }];
    expect(shownGroups(rows, { look: MADE, form: REGULAR, picture: TOUGHER })).toEqual(['tougher']);
    // and with the first picture written out as a number, the same
    expect(shownGroups([{ form: REGULAR, part: 'first', picture: FIRST }, rows[1]!], { look: MADE, form: REGULAR, picture: TOUGHER })).toEqual(['tougher']);
    expect(shownGroups(rows, { look: MADE, form: REGULAR, picture: FIRST })).toEqual(['first']);
    expect(shownGroups(rows, { look: MADE, form: REGULAR })).toEqual(['first']);
  });

  it('a row of the picture said in ANOTHER FORM is no row of it for this form: the body wears its first', () => {
    const rows: Row[] = [{ form: REGULAR, part: 'first' }, { form: ELITE, part: 'elite-tougher', picture: TOUGHER }];
    expect(shownGroups(rows, { look: MADE, form: REGULAR, picture: TOUGHER })).toEqual(['first']);
  });

  it('a row of the picture said of ANOTHER KIND is no row of it for a body: the body wears its first', () => {
    const rows: Row[] = [{ form: REGULAR, part: 'first' }, { kind: OTHER_KIND, form: REGULAR, part: 'no-body', picture: TOUGHER }];
    expect(shownGroups(rows, { look: MADE, form: REGULAR, picture: TOUGHER })).toEqual(['first']);
  });
});

describe('the rows a shown body\'s painter draws from, by its form (l.153 to l.158)', () => {
  it('the rows of that very form where the pack names one, though other rows of the look are of other forms', () => {
    const rows: Row[] = [{ form: REGULAR, part: 'plain' }, { form: ELITE, part: 'elite' }];
    expect(shownGroups(rows, { look: MADE, form: ELITE })).toEqual(['elite']);
    expect(shownGroups(rows, { look: MADE, form: REGULAR })).toEqual(['plain']);
  });

  it('EVERY row of the regular form where the pack names none of the form said, and all the look\'s rows are regular', () => {
    const rows: Row[] = [{ form: REGULAR, part: 'body' }, { form: REGULAR, part: 'beside' }];
    expect(shownGroups(rows, { look: MADE, form: OTHER_FORM })).toEqual(['body', 'beside']);
  });

  it('the regular rows, and not the look\'s first row, where the first row is of another form', () => {
    const rows: Row[] = [{ form: ELITE, part: 'elite' }, { form: REGULAR, part: 'plain' }];
    expect(shownGroups(rows, { look: MADE, form: OTHER_FORM })).toEqual(['plain']);
  });

  it('the look\'s FIRST row and no other where the pack names neither the form said nor the regular', () => {
    const rows: Row[] = [{ form: ELITE, part: 'elite' }, { form: THIRD_FORM, part: 'third' }];
    expect(shownGroups(rows, { look: MADE, form: OTHER_FORM })).toEqual(['elite']);
  });

  it('nothing for a look the pack does not hold: an empty list, the scene lays its stand-in', () => {
    expect(shownGroups([{ look: 'another look of this test', form: REGULAR, part: 'plain' }], { look: MADE, form: REGULAR })).toEqual([]);
  });
});

describe('the groups of a level (l.177 to l.191)', () => {
  it('a look that is no body\'s gives no group, though it bears the id of a body the level needs (l.180)', () => {
    const need = NEEDS[0]!;
    const rows: Row[] = [{ kind: OTHER_KIND, look: need.look, form: need.form ?? REGULAR, part: 'no-body' }, { look: need.look, form: need.form ?? REGULAR, part: 'body' }];
    expect(groupsOf(packOf(rows), LEVEL)).toEqual(['body']);
    // the control: as a body's, the same row is a group of the level
    expect(groupsOf(packOf([{ ...rows[0]!, kind: BODY }, rows[1]!]), LEVEL)).toEqual(['no-body', 'body']);
  });

  it('a group of two parts is named ONCE, and a part of no group names none (l.188)', () => {
    const rows: Row[] = [{ form: REGULAR, part: 'body', group: 'both' }, { form: REGULAR, part: 'beside', group: 'both' }, { form: REGULAR, part: 'loose', group: null }];
    const json = packOf(rows);
    expect(groupOfPart(json, 'loose')).toBeNull();
    expect(groupsOf(json, LEVEL, [{ look: MADE, form: REGULAR }])).toEqual(['both']);
  });
});

describe('the level that follows a level (l.258 to l.263)', () => {
  it('every level of every land of the made data: the next of its own land, and none after the land\'s last', () => {
    let asked = 0;
    for (const land of made) {
      const numbers = land.levels.map((l) => l.level);
      for (const n of numbers) {
        const next = numbers.find((m) => m === n + 1);
        expect(levelAfter(`${land.code}.${n}`), `${land.code}.${n}`).toBe(next === undefined ? null : `${land.code}.${next}`);
        asked += 1;
      }
      // the control: a land holds a level with a next and a level with none
      expect(numbers.some((n) => numbers.includes(n + 1))).toBe(true);
      expect(numbers.some((n) => !numbers.includes(n + 1))).toBe(true);
    }
    expect(asked).toBeGreaterThan(made.length);
  });

  it('is read in the level\'s OWN land: a land cut short ends there, though every other land goes on', () => {
    const land = made[0]!;
    const last = Math.max(...land.levels.map((l) => l.level));
    const before = land.levels.map((l) => l.level).filter((n) => n < last).sort((a, b) => b - a)[0]!;
    // the control, as made: the level before the last has a next, in this land and in another
    expect(levelAfter(`${land.code}.${before}`)).toBe(`${land.code}.${last}`);
    const other = made.find((l) => l.code !== land.code && l.levels.some((x) => x.level === last))!;
    expect(other).toBeDefined();
    plan.lands = (lands) => (lands as readonly Land[]).map((l) => (l.code !== land.code ? l : { ...l, levels: l.levels.filter((x) => x.level !== last) }));
    expect(levelAfter(`${land.code}.${before}`)).toBeNull();
    expect(levelAfter(`${other.code}.${before}`)).toBe(`${other.code}.${last}`);
  });
});

describe('the bodies a level shows (l.99 to l.123)', () => {
  it('a NAMED elite of a roster is no regular of any level: no need names its look in the regular form (l.118)', () => {
    let named = 0;
    for (const roster of madeRosters) {
      const land = made.find((l) => l.code === roster.code)!;
      const code: string = roster.code;
      // the named bodies of the land: those a slot of some level of it says are named
      const names = new Set(land.levels.flatMap((l) => slotBodies(code, l.level)).filter((s) => s.named).map((s) => s.name));
      for (const body of roster.bodies) {
        if (!names.has(body.name)) continue;
        const look = idOf(code, body.name);
        const met = body.fields['First met']?.level;
        expect(look, body.name).not.toBeNull();
        expect(met, body.name).toBeDefined();
        for (const l of land.levels) {
          if (l.level < met!) continue;
          named += 1;
          const of = needsOf(`${land.code}.${l.level}`)!.filter((n) => n.look === look);
          expect(of.filter((n) => n.form !== null), `${land.code}.${l.level} ${body.name}`).toEqual([]);
          // it is needed where a slot or a fight of the level holds it, in every form, and nowhere else
          const slot = slotBodies(code, l.level).some((s) => s.name === body.name);
          const fight = l.fights.some((f) => (f.lord === true ? land.lord?.name : f.cardName ?? f.body) === body.name);
          expect(of.length, `${land.code}.${l.level} ${body.name}`).toBe(slot || fight ? 1 : 0);
        }
      }
    }
    expect(named).toBeGreaterThan(0);
  });

  it('a fight of a body that a slot holds in its elite form is needed in EVERY form too, and a body is needed once a form (l.107)', () => {
    const slot = slotBodies(AT.code, AT.level).find((s) => !s.named)!;
    const look = idOf(AT.code, slot.name)!;
    expect(NEEDS.filter((n) => n.look === look && n.picture === null)).toEqual([{ look, form: ELITE, picture: null }]);
    fights((list) => [fightOf(list[0]!, slot.name), ...list]);
    const more = needsOf(LEVEL)!;
    expect(more.filter((n) => n.look === look && n.picture === null)).toEqual([{ look, form: ELITE, picture: null }, { look, form: null, picture: null }]);
    expect(more.length).toBe(NEEDS.length + 1);
    // the same fight twice more: no need is said twice
    fights((list) => [fightOf(list[0]!, slot.name), fightOf(list[0]!, slot.name), ...list, fightOf(list[0]!, slot.name)]);
    expect(needsOf(LEVEL)).toEqual(more);
    const said = (n: Need): string => JSON.stringify([n.look, n.form, n.picture]);
    for (const land of made) for (const l of land.levels) {
      const needs = needsOf(`${land.code}.${l.level}`)!;
      expect(new Set(needs.map(said)).size, `${land.code}.${l.level}`).toBe(needs.length);
    }
  });

  it('a fight of a body the catalogue holds no row of is needed by nothing: no need of no look (l.107)', () => {
    fights((list) => [...list, fightOf(list[0]!, 'a body of this test that the plan does not name')]);
    const needs = needsOf(LEVEL)!;
    expect(needs).toEqual(NEEDS);
    expect(needs.every((n) => typeof n.look === 'string')).toBe(true);
  });

  it('a land the plan holds levels of and NO roster has no needs: the pack is loaded whole, and nothing throws (l.103)', () => {
    plan.rosters = (rosters) => (rosters as typeof madeRosters).filter((r) => r.code !== AT.code);
    expect(needsOf(LEVEL)).toBeNull();
    expect(groupsOf(pack, LEVEL)).toBeNull();
    expect(stagesOf(pack, LEVEL)).toBeNull();
    // another land's level stands
    const other = made.find((l) => l.code !== AT.code)!;
    expect(needsOf(`${other.code}.${other.levels[0]!.level}`)).not.toBeNull();
  });

  it('the catalogue\'s FIRST row of a land and a shown name is the body\'s look, as the rules read it (l.59)', async () => {
    const slot = slotBodies(AT.code, AT.level).find((s) => !s.named)!;
    const look = idOf(AT.code, slot.name)!;
    const SECOND = `${look} a second row of this test`;
    // a second row of the same land and shown name, in a group after every group of the made catalogue
    plan.catalogue = (catalogue) => {
      const real = catalogue as typeof madeCatalogue;
      const home = Object.values(real).find((g) => g.items[look] !== undefined)!;
      return { ...real, 'a group of this test': { ...home, order: [SECOND], items: { [SECOND]: home.items[look]! } } };
    };
    // the table reads the catalogue once: a table of its own for this clause
    vi.resetModules();
    const fresh = await import('../../../src/world/sheets/levels');
    const needs = fresh.needsOf(LEVEL)!;
    expect(needs).toEqual(NEEDS);
    expect(needs.some((n) => n.look === SECOND)).toBe(false);
    // the control: the second row is read, for with the first row gone the body's look is the second
    plan.catalogue = (catalogue) => {
      const real = catalogue as typeof madeCatalogue;
      const out: Record<string, unknown> = {};
      for (const [name, g] of Object.entries(real)) {
        out[name] = g.items[look] === undefined ? g : { ...g, order: g.order.map((id) => (id === look ? SECOND : id)), items: { ...g.items, [SECOND]: g.items[look]! } };
        if (g.items[look] !== undefined) delete (out[name] as { items: Record<string, unknown> }).items[look];
      }
      return out;
    };
    vi.resetModules();
    const again = await import('../../../src/world/sheets/levels');
    expect(again.needsOf(LEVEL)!.some((n) => n.look === SECOND)).toBe(true);
    expect(again.needsOf(LEVEL)!.some((n) => n.look === look)).toBe(false);
  });
});

describe('the slots\' bodies, read from the plan\'s two tables (l.76 to l.91)', () => {
  /** The plan's file that holds the two tables, with its tables changed; any other file as made. */
  const file = (change: (tables: Table[]) => Table[]): void => {
    plan.tables = (f) => ((f as PlanFile).tables.some(isLetters) && (f as PlanFile).tables.some(isBodies) ? { ...(f as PlanFile), tables: change((f as PlanFile).tables) } : f);
  };
  const isLetters = (t: Table): boolean => t.header[0] === 'Level' && t.header.some((h) => h.startsWith('Slot '));
  const isBodies = (t: Table): boolean => t.header[0] === 'Land' && t.header.some((h) => h.startsWith('E1'));
  const SLOTS = slotBodies(AT.code, AT.level);

  it('the table of the slots is the one headed by Level WITH a slot\'s column: a table headed by Level alone before it is not read (l.78)', () => {
    file((tables) => {
      const real = tables.find(isLetters)!;
      const decoy: Table = { ...real, header: real.header.map((h, i) => (i === 0 ? h : `not ${h}`)), rows: real.rows.map((r) => [r[0]!, ...r.slice(1).map(() => 'no letter')]) };
      expect(isLetters(decoy)).toBe(false);
      return [decoy, ...tables];
    });
    expect(slotBodies(AT.code, AT.level)).toEqual(SLOTS);
  });

  it('the table of the bodies is the one headed by Land WITH the named elites\' column: a table headed by Land alone before it is not read (l.79)', () => {
    file((tables) => {
      const real = tables.find(isBodies)!;
      const decoy: Table = { ...real, header: real.header.map((h, i) => (i === 0 ? h : `not ${h}`)) };
      expect(isBodies(decoy)).toBe(false);
      return [decoy, ...tables];
    });
    expect(slotBodies(AT.code, AT.level)).toEqual(SLOTS);
  });

  it('a slot whose cell of the land is EMPTY holds no body: no body of no name, and the other slots stand (l.88)', () => {
    const gone = SLOTS[0]!.name;
    let emptied = 0;
    // every cell of the land's row that names the level's first slot's body is emptied
    file((tables) => tables.map((t) => (!isBodies(t) ? t : {
      ...t,
      rows: t.rows.map((r) => (r[0] !== AT.code ? r : r.map((cell, i) => { if (i === 0 || cell !== gone) return cell; emptied += 1; return ''; }))),
    })));
    const less = slotBodies(AT.code, AT.level);
    expect(emptied).toBeGreaterThan(0);
    expect(less).toEqual(SLOTS.filter((s) => s.name !== gone));
    expect(less.length).toBeLessThan(SLOTS.length);
  });
});

describe('the stages of the staged level (l.223 to l.254)', () => {
  it('a level of TWO fights is staged: the one before the last is early, the last is late (l.231)', () => {
    let count = 0;
    fights((list) => { const two = list.slice(-2); count = two.length; return two; });
    const two = stagesOf(pack, LEVEL)!;
    expect(two).not.toBeNull();
    expect(count).toBeLessThan(TODAY.last + 1);
    expect(two.last).toBe(count - 1);
    expect(two.late).toEqual(TODAY.late);
    expect(two.early.length).toBeGreaterThan(0);
    expect(two.early.every((g) => TODAY.early.includes(g))).toBe(true);
    expect(two.atS).toBe(TODAY.atS);
  });

  it('a shown body of a look that NO fight names stands the whole level: its group is neither early nor late (l.247)', () => {
    const json = { ...pack, looks: [...pack.looks, { kind: BODY, look: MADE, form: REGULAR, part: 'shown-alone' }], groups: { ...pack.groups, 'shown-alone': { parts: ['shown-alone'] } } } as unknown as PackJson;
    const shown: Shown[] = [{ look: MADE, form: REGULAR }];
    expect(groupsOf(json, LEVEL, shown)).toContain('shown-alone');
    const stages = stagesOf(json, LEVEL, shown)!;
    expect(stages).not.toBeNull();
    expect(stages.late).toEqual(TODAY.late);
    expect(stages.early).toEqual(TODAY.early);
  });

  it('a shown body of the LAST fight\'s look, in a form no other need names of that look, is the fight\'s own: the late groups stay late (l.247)', () => {
    const lateLooks = [...new Set(pack.looks.filter((l) => TODAY.late.includes(groupOfPart(pack, l.part) ?? '')).map((l) => l.look))];
    expect(lateLooks.length).toBeGreaterThan(0);
    for (const look of lateLooks) {
      // the control: needs of other looks name the regular form, none names it of this look
      expect(NEEDS.some((n) => n.look !== look && n.form === REGULAR)).toBe(true);
      expect(NEEDS.some((n) => n.look === look && n.form === REGULAR)).toBe(false);
      expect(stagesOf(pack, LEVEL, [{ look, form: REGULAR }]), look).toEqual(TODAY);
    }
  });

  it('a shown body of the last fight\'s look in a form ANOTHER need names of that look is not the fight\'s own: its group stands the whole level (l.247)', () => {
    // the last fight made a fight of a regular of the roster that a slot holds too: the roster names its regular form
    const slot = slotBodies(AT.code, AT.level).find((s) => !s.named)!;
    const look = idOf(AT.code, slot.name)!;
    expect(NEEDS.some((n) => n.look === look && n.form === REGULAR)).toBe(true);
    fights((list) => [...list.slice(0, -1), fightOf({ ...list[0]!, at_s: list[list.length - 1]!.at_s } as Fight, slot.name)]);
    // a picture no need names, of the regular form, and a form no need names: each a part and a group of its own
    const further = TOUGHER + (TOUGHER - FIRST);
    const json = {
      ...pack,
      looks: [...pack.looks, { kind: BODY, look, form: REGULAR, part: 'further-picture', picture: further }, { kind: BODY, look, form: OTHER_FORM, part: 'fight-alone' }],
      groups: { ...pack.groups, 'further-picture': { parts: ['further-picture'] }, 'fight-alone': { parts: ['fight-alone'] } },
    } as unknown as PackJson;
    const shown: Shown[] = [{ look, form: REGULAR, picture: further }];
    const stages = stagesOf(json, LEVEL, shown)!;
    expect(stages).not.toBeNull();
    // the form no need names is the fight's alone: late; the shown picture of the regular form is not: it stands
    expect(stages.late).toEqual(['fight-alone']);
    expect(stages.early).toEqual(TODAY.early);
    // the control: unshown, the further picture is the fight's alone too
    expect(stagesOf(json, LEVEL)!.late).toEqual(['further-picture', 'fight-alone']);
  });
});
