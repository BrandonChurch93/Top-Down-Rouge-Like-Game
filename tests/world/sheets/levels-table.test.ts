// The tables of what a level loads of its land's pack (pipeline/art/dev/levels.mjs), held by packs, lands and
// readers MADE BY THE TEST, small enough that every figure is worked out by hand beside it:
// tests/world/sheets/groups.test.ts and staged.test.ts hold the two files to the game's own packs and data,
// where no pack is without groups, no land without levels and no reader answers "all of it".
// And the command itself, as it is typed with no flag: it prints the two tables as the files hold them and
// writes nothing.
// No number of the game is typed: every size here is of the test's own packs.
import { spawnSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FILE, STAGES_FILE, heaviestOf, shownOf, stagesTableOf, tableOf } from '../../../pipeline/art/dev/levels.mjs';
import { ROOT } from '../../../tools/lib.mjs';

type SheetRow = { width: number; height: number; bytes: number; group?: string };
type Pack = { pack: string; memoryBytes: number; sheets: SheetRow[]; groups?: Record<string, { memoryBytes: number; sheets: number[] }> };

/** The count of the ledger: red, green, blue, alpha. */
const A_PX = 4;
/**
 * The test's land: two sheets of the base (10 by 10 and 20 by 5) and three groups; `a` lies on two files.
 * `memoryBytes` of the pack is a figure of no sum, so that a row's `whole` is seen to be read and not added up.
 */
const LAND: Pack = {
  pack: 'la1', memoryBytes: 9999,
  sheets: [
    { width: 10, height: 10, bytes: 100 },
    { width: 20, height: 5, bytes: 200 },
    { width: 8, height: 8, bytes: 300, group: 'a' },
    { width: 4, height: 4, bytes: 400, group: 'b' },
    { width: 2, height: 2, bytes: 500, group: 'c' },
    { width: 8, height: 8, bytes: 50, group: 'a' },
  ],
  groups: { a: { memoryBytes: 2 * 8 * 8 * A_PX, sheets: [2, 5] }, b: { memoryBytes: 4 * 4 * A_PX, sheets: [3] }, c: { memoryBytes: 2 * 2 * A_PX, sheets: [4] } },
};
const BASE = (10 * 10 + 20 * 5) * A_PX;
const [MEM_A, MEM_B, MEM_C] = [LAND.groups!.a!.memoryBytes, LAND.groups!.b!.memoryBytes, LAND.groups!.c!.memoryBytes];
/** The shared pack: sheets and no groups. */
const SHARED: Pack = { pack: 'common', memoryBytes: 4, sheets: [{ width: 1, height: 1, bytes: 1 }] };
/** A pack with groups whose land the data does not hold. */
const STRAY: Pack = { ...LAND, pack: 'la9' };
/** A land's pack with sheets and no groups: its land has a level in the data, and no row. */
const BARE: Pack = { pack: 'la2', memoryBytes: 8, sheets: [{ width: 1, height: 2, bytes: 1 }] };
/** The data's lands: the test's land with three levels, and a land whose pack has no groups. */
const LEVELS = [{ code: 'LA1', levels: [{ level: 1 }, { level: 2 }, { level: 3 }] }, { code: 'LA2', levels: [{ level: 1 }] }];

type Body = { look: string; form: string; picture: number | undefined };
/** A reader of a level's groups made by the test: what it answers by the level's name, and what it was asked. */
const reader = <T>(answers: Record<string, T>): { read: (json: unknown, level: string, shown?: unknown) => T; asked: [string, string, unknown][] } => {
  const asked: [string, string, unknown][] = [];
  return { asked, read: (json, level, shown) => { asked.push([(json as Pack).pack, level, shown]); return answers[level] as T; } };
};
const HEAD = '# What a level loads of its land\'s pack: the base and the groups of its bodies. Made by: node pipeline/art/dev/levels.mjs --write';
const COLUMNS = 'level\tbytes\tbase\tgroups\twhole\tnames';
const STAGES_HEAD = '# What a level that loads in stages holds of its land\'s pack in each stage (a level weighs its heaviest). Made by: node pipeline/art/dev/levels.mjs --write';
const STAGES_COLUMNS = 'level\tstage\tbytes\tbase\tgroups\twhole\tawayBytes\tkept\taway\tnames';

describe('the table of the levels: a row a level, the base and the groups of its bodies by the ledger\'s count', () => {
  it('weighs the base by the sheets of no group, adds the level\'s groups, reads the land\'s whole, and names the groups in order', () => {
    const names = ['b', 'a'];
    const groups = reader<string[] | null>({ 'LA1.1': names, 'LA1.2': null, 'LA1.3': [] });
    const text = tableOf([SHARED, BARE, LAND, STRAY], LEVELS, groups.read) as string;
    expect(text).toBe([
      HEAD, COLUMNS,
      // two groups: the reader's names sorted on the row
      ['LA1.1', BASE + MEM_A + MEM_B, BASE, MEM_A + MEM_B, 9999, 'a b'].join('\t'),
      // the reader says no list: every group of the pack
      ['LA1.2', BASE + MEM_A + MEM_B + MEM_C, BASE, MEM_A + MEM_B + MEM_C, 9999, 'a b c'].join('\t'),
      // a level with no group: the base alone
      ['LA1.3', BASE, BASE, 0, 9999, ''].join('\t'),
    ].join('\n') + '\n');
    // the reader's own list is left in its order
    expect(names).toEqual(['b', 'a']);
    // a pack of no groups (the shared one, and a land's whose level the data holds) and a pack whose land the
    // data does not hold are asked nothing; no reader of bodies: none is handed on
    expect(groups.asked).toEqual([['la1', 'LA1.1', null], ['la1', 'LA1.2', null], ['la1', 'LA1.3', null]]);
  });

  it('writes the head alone where no pack has groups or no land has a level', () => {
    const groups = reader<string[] | null>({});
    expect(tableOf([SHARED], LEVELS, groups.read)).toBe(`${HEAD}\n${COLUMNS}\n`);
    expect(tableOf([BARE], LEVELS, groups.read)).toBe(`${HEAD}\n${COLUMNS}\n`);
    expect(tableOf([STRAY], LEVELS, groups.read)).toBe(`${HEAD}\n${COLUMNS}\n`);
    expect(tableOf([], LEVELS, groups.read)).toBe(`${HEAD}\n${COLUMNS}\n`);
    expect(tableOf([LAND], [{ code: 'LA1', levels: [] }], groups.read)).toBe(`${HEAD}\n${COLUMNS}\n`);
    expect(groups.asked).toEqual([]);
  });

  it('hands the reader the bodies the scene says the level can show, the very list, a level at a time', () => {
    const lists: Record<string, Body[]> = { 'LA1.1': [{ look: 'x', form: 'regular', picture: undefined }], 'LA1.2': [], 'LA1.3': [{ look: 'y', form: 'elite', picture: undefined }] };
    const groups = reader<string[] | null>({ 'LA1.1': ['a'], 'LA1.2': ['a'], 'LA1.3': ['a'] });
    const seen: string[] = [];
    tableOf([LAND], LEVELS, groups.read, (level: string) => { seen.push(level); return lists[level]!; });
    expect(seen).toEqual(['LA1.1', 'LA1.2', 'LA1.3']);
    for (const [, level, shown] of groups.asked) expect(shown).toBe(lists[level]);
  });
});

type StageRow = { level: string; stage: number; bytes: number; base: number; groups: number; whole: number; awayBytes: number; kept: number; away: string[]; names: string[] };
type Plan = { early: readonly string[]; late: readonly string[] } | null;

describe('the table of the stages: two rows a staged level, what is away in each and what is kept packed', () => {
  it('weighs each stage without the groups that are away, the level whole beside it, and the packed bytes of every staged file', () => {
    const groups = reader<string[] | null>({ 'LA1.1': ['c', 'b', 'a'], 'LA1.2': ['a'], 'LA1.3': null });
    const stages = reader<Plan>({ 'LA1.1': { early: ['a'], late: ['b'] }, 'LA1.2': null, 'LA1.3': { early: ['a'], late: ['b'] } });
    const table = stagesTableOf([SHARED, BARE, LAND, STRAY], LEVELS, groups.read, stages.read) as { text: string; rows: StageRow[] };
    const whole = BASE + MEM_A + MEM_B + MEM_C;
    // the files of `a` (two) and of `b`: kept packed for the level's whole stay
    const kept = 300 + 50 + 400;
    expect(table.rows).toEqual([
      // from the start: the last fight's group is away
      { level: 'LA1.1', stage: 1, bytes: BASE + MEM_A + MEM_C, base: BASE, groups: MEM_A + MEM_C, whole, awayBytes: MEM_B, kept, away: ['b'], names: ['a', 'c'] },
      // after the turn: the middle fights' group is away
      { level: 'LA1.1', stage: 2, bytes: BASE + MEM_B + MEM_C, base: BASE, groups: MEM_B + MEM_C, whole, awayBytes: MEM_A, kept, away: ['a'], names: ['b', 'c'] },
    ]);
    expect(table.text).toBe([
      STAGES_HEAD, STAGES_COLUMNS,
      ['LA1.1', 1, BASE + MEM_A + MEM_C, BASE, MEM_A + MEM_C, whole, MEM_B, kept, 'b', 'a c'].join('\t'),
      ['LA1.1', 2, BASE + MEM_B + MEM_C, BASE, MEM_B + MEM_C, whole, MEM_A, kept, 'a', 'b c'].join('\t'),
    ].join('\n') + '\n');
    // a level with no plan (LA1.2) and a level whose groups the reader does not list (LA1.3) have no row;
    // the land whose pack has no groups (LA2) is asked nothing
    expect(stages.asked.map(([pack, level]) => `${pack} ${level}`)).toEqual(['la1 LA1.1', 'la1 LA1.2', 'la1 LA1.3']);
  });

  it('names the groups that are away in order, more than one a stage, and sums them', () => {
    const groups = reader<string[] | null>({ 'LA1.1': ['c', 'b', 'a'] });
    const stages = reader<Plan>({ 'LA1.1': { early: ['c', 'a'], late: ['b'] } });
    const { rows } = stagesTableOf([LAND], [{ code: 'LA1', levels: [{ level: 1 }] }], groups.read, stages.read) as { rows: StageRow[] };
    expect(rows.map((r) => [r.stage, r.away, r.awayBytes, r.names, r.groups, r.kept])).toEqual([
      [1, ['b'], MEM_B, ['a', 'c'], MEM_A + MEM_C, 300 + 50 + 400 + 500],
      [2, ['a', 'c'], MEM_A + MEM_C, ['b'], MEM_B, 300 + 50 + 400 + 500],
    ]);
  });

  it('writes the head alone, and no row, where no level is staged', () => {
    const groups = reader<string[] | null>({ 'LA1.1': ['a'], 'LA1.2': ['a'], 'LA1.3': ['a'] });
    const stages = reader<Plan>({ 'LA1.1': null, 'LA1.2': null, 'LA1.3': null });
    expect(stagesTableOf([SHARED, LAND], LEVELS, groups.read, stages.read)).toEqual({ text: `${STAGES_HEAD}\n${STAGES_COLUMNS}\n`, rows: [] });
    expect(stagesTableOf([STRAY], LEVELS, groups.read, stages.read)).toEqual({ text: `${STAGES_HEAD}\n${STAGES_COLUMNS}\n`, rows: [] });
    const asked = stages.asked.length;
    expect(stagesTableOf([BARE], LEVELS, groups.read, stages.read)).toEqual({ text: `${STAGES_HEAD}\n${STAGES_COLUMNS}\n`, rows: [] });
    expect(stages.asked.length).toBe(asked);
  });

  it('hands both readers the bodies the scene says the level can show, the very list', () => {
    const list: Body[] = [{ look: 'x', form: 'regular', picture: undefined }];
    const groups = reader<string[] | null>({ 'LA1.1': ['a', 'b'] });
    const stages = reader<Plan>({ 'LA1.1': { early: ['a'], late: ['b'] } });
    stagesTableOf([LAND], [{ code: 'LA1', levels: [{ level: 1 }] }], groups.read, stages.read, () => list);
    expect(groups.asked[0]![2]).toBe(list);
    expect(stages.asked[0]![2]).toBe(list);
    const none = reader<Plan>({ 'LA1.1': null });
    stagesTableOf([LAND], [{ code: 'LA1', levels: [{ level: 1 }] }], groups.read, none.read);
    expect(none.asked[0]![2]).toBeNull();
  });
});

describe('the bodies a level can show, as the table reads them from the director\'s list', () => {
  /** The three modules as the test makes them: the tougher tier begins at the third level, the further picture is the test's own. */
  const FURTHER = 2;
  const modules = (bodies: { body: string; form: string }[], asked: unknown[] = []) => ({
    sim: { levelBodies: (data: unknown, level: unknown) => { asked.push([data, level]); return bodies; } },
    contract: { buildData: () => ({ made: 'data', level: (id: string) => ({ id }) }), parseLevelId: (id: string) => ({ level: Number(id.split('.')[1]) }) },
    kinds: { tougherFromLevel: () => 3, bodyLook: (body: string) => ({ id: `look-${body}` }), FURTHER_PICTURE: FURTHER },
  });
  const BODIES = [{ body: 'x', form: 'regular' }, { body: 'y', form: 'elite' }, { body: 'x', form: 'regular' }, { body: 'z', form: 'boss' }];

  it('says a body once, in the director\'s order, by the look the scene gives it, on a level before the tougher tier', () => {
    const shown = shownOf(modules(BODIES)) as (level: string) => Body[];
    expect(shown('LA1.2')).toEqual([
      { look: 'look-x', form: 'regular', picture: undefined },
      { look: 'look-y', form: 'elite', picture: undefined },
      { look: 'look-x', form: 'regular', picture: undefined },
      { look: 'look-z', form: 'boss', picture: undefined },
    ]);
  });

  it('says a regular twice from the tougher tier on, the first picture and then the further, and no other form twice', () => {
    const shown = shownOf(modules(BODIES)) as (level: string) => Body[];
    for (const level of ['LA1.3', 'LA1.4', 'LA1.10']) {
      expect(shown(level), level).toEqual([
        { look: 'look-x', form: 'regular', picture: undefined },
        { look: 'look-x', form: 'regular', picture: FURTHER },
        { look: 'look-y', form: 'elite', picture: undefined },
        { look: 'look-x', form: 'regular', picture: undefined },
        { look: 'look-x', form: 'regular', picture: FURTHER },
        { look: 'look-z', form: 'boss', picture: undefined },
      ]);
    }
  });

  it('asks the director by the data made once and the level of that data, and says nothing where he lists no body', () => {
    const asked: unknown[] = [];
    const shown = shownOf(modules([], asked)) as (level: string) => Body[];
    expect(shown('LA1.3')).toEqual([]);
    expect(shown('LA2.1')).toEqual([]);
    expect(asked.map((a) => (a as [{ made: string }, { id: string }])[1])).toEqual([{ id: 'LA1.3' }, { id: 'LA2.1' }]);
    expect((asked[0] as [unknown, unknown])[0]).toBe((asked[1] as [unknown, unknown])[0]);
  });
});

describe('the heaviest of a land\'s rows: the line the command says of each land', () => {
  it('is the row of the most bytes, read as a number and not as letters', () => {
    // '9' sorts after '10' as letters
    expect(heaviestOf([['LA1.1', '9'], ['LA1.2', '10'], ['LA1.3', '2']])).toEqual(['LA1.2', '10']);
    expect(heaviestOf([['LA1.1', '30'], ['LA1.2', '10']])).toEqual(['LA1.1', '30']);
    expect(heaviestOf([['LA1.1', '5']])).toEqual(['LA1.1', '5']);
  });

  it('of levels as heavy as each other the first stands', () => {
    const rows = [['LA1.1', '4'], ['LA1.2', '7'], ['LA1.3', '7'], ['LA1.4', '7'], ['LA1.5', '1']];
    expect(heaviestOf(rows)).toBe(rows[1]);
  });

  it('is nothing where the land has no row', () => {
    expect(heaviestOf([])).toBeNull();
  });
});

describe('the command with no flag: it prints the two tables as the files hold them and writes nothing', () => {
  const MB = (n: number): string => (n / 1e6).toFixed(1);
  it('prints LEVELS.tsv, the heaviest level of each land, STAGES.tsv and a line a stage; the files are left as they were', () => {
    const files = [join(ROOT, FILE), join(ROOT, STAGES_FILE)];
    const before = files.map((f) => [readFileSync(f, 'utf8'), statSync(f).mtimeMs]);
    const ran = spawnSync(process.execPath, ['pipeline/art/dev/levels.mjs'], { cwd: ROOT, encoding: 'utf8' });
    expect(ran.status, ran.stderr).toBe(0);
    expect(ran.stderr).toBe('');
    expect(files.map((f) => [readFileSync(f, 'utf8'), statSync(f).mtimeMs])).toEqual(before);
    const [levels, stages] = before.map((b) => b[0] as string) as [string, string];
    const rows = levels.split('\n').filter((l) => /^LA\d/.test(l)).map((l) => l.split('\t'));
    const names = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    const heaviest: string[] = [];
    for (const name of names) {
      const json = JSON.parse(readFileSync(join(ROOT, 'public/assets', name, 'pack.json'), 'utf8')) as Pack;
      const mine = rows.filter((r) => r[0]!.startsWith(`${json.pack.toUpperCase()}.`));
      if (!json.groups || !mine.length) continue;
      // of levels as heavy as each other the first stands
      let most = mine[0]!;
      for (const r of mine) if (Number(r[1]) > Number(most[1])) most = r;
      heaviest.push(`levels: ${json.pack}: the heaviest level is ${most[0]} with ${most[1]} bytes (${MB(Number(most[1]))} MB) of the land's ${json.memoryBytes} whole (${MB(json.memoryBytes)} MB)`);
    }
    expect(heaviest.length).toBeGreaterThan(0);
    const staged = stages.split('\n').filter((l) => /^LA\d/.test(l)).map((l) => l.split('\t'))
      .map((r) => `levels: ${r[0]} stage ${r[1]}: ${r[2]} bytes (${MB(Number(r[2]))} MB) of the land's pack, ${r[6]} (${MB(Number(r[6]))} MB) under the level whole; ${r[7]} bytes kept packed`);
    expect(ran.stdout).toBe(`${levels}${heaviest.join('\n')}\n${stages}${staged.length ? `${staged.join('\n')}\n` : ''}`);
    expect(ran.stdout).not.toContain('wrote');
  }, 60_000);
});
