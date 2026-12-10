// The parts register (npm run parts): the register and the sources agree by kind, read here a second time and not
// through the register's own list; no row of the kit's table (kit/03-METHOD.md) is left without parts; nothing is
// ever removed; making the register never moves a state; a kind is struck in one line.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as script from '../../pipeline/parts.mjs';
import { everyStandIn } from '../../src/scenes/level/parts';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

// The script is plain .mjs: its shapes are read here as they come.
const { KINDS, STATES, REGISTER_FILE, FIRST_RUN_FILE, FIRST_RUN_WAYS, FIRST_RUN_MARKED, STAND_INS_FILE, STRUCK_DIR, KIT_PARTS_FILE, METHOD_FILE, FIRST_LEVEL_ROW, buildRegister, compare, readSources, recordText, rowTable, serialize, standInCountStated, standInLines } = script as any;

const root = join(import.meta.dirname, '..', '..');
const json = (file: string) => JSON.parse(readFileSync(join(root, file), 'utf8'));
const cfg = json('config/showcase.json');
const data: string = cfg.paths.data;
const register = json(REGISTER_FILE);
type Part = { id: string; kind: string; row: string; unit: string; state: string; file: string | null; hash: string | null; sample?: true; gone?: true };
const parts: Part[] = register.parts;
const held = parts.filter((p) => !p.gone);
const byKind = (kind: string) => held.filter((p) => p.kind === kind);

/** The lines the owners' tables of the screens' stand-ins say are gone, counted here plainly from the files (parts/struck/<owner>.tsv: id, tab, `built` or `gone`, tab, the test or the reason). */
function struckGone(): number {
  const dir = join(root, STRUCK_DIR ?? 'parts/struck');
  if (!existsSync(dir)) return 0;
  return readdirSync(dir).flatMap((name) => readFileSync(join(dir, name), 'utf8').split('\n')).filter((l) => !l.startsWith('#') && l.split('\t')[1] === 'gone').length;
}

/** The data's count of a kind, read here from src/data and from STAND-INS.md's own count, not from pipeline/parts.mjs. */
function dataCounts(): Record<string, number> {
  const catalogue = json(`${data}catalogue.json`).groups;
  const group = (name: string) => Object.keys(catalogue[name].items).length;
  const weapons = json(`${data}weapons.json`);
  const sound = json(`${data}sound.json`);
  const text = json(`${data}text.json`);
  const stated = standInCountStated(recordText(root, STAND_INS_FILE));
  const kit = JSON.parse(recordText(root, KIT_PARTS_FILE));
  const systems: { header: string[]; rows: string[][] }[] = json(`${data}plan-tables/GAME-PLAN-systems.json`).tables;
  const rowsOf = (first: string, last: string) => systems.filter((t) => t.header[0] === first && t.header.at(-1) === last).reduce((n, t) => n + t.rows.length, 0);
  const forms = group('Armoury and build IDs') * 2 + group('Armoury and build IDs (Fusion ID)');
  return {
    body: Object.keys(catalogue).filter((g) => g.startsWith('Bestiary / LA')).reduce((n, g) => n + group(g), 0),
    attack: group('Bestiary / Attacks'),
    land_ground: json(`${data}levels.json`).lands.length,
    weapon: group('Armoury and build IDs'),
    evolved_form: new Set(Object.values(catalogue['Armoury and build IDs'].items).map((i: any) => i['Evolved ID'].raw)).size,
    fusion: group('Armoury and build IDs (Fusion ID)'),
    weapon_effect: forms,
    relic: Object.keys(json(`${data}relics.json`).items).length,
    pickupsAndChests: rowsOf('Pickup', 'Picture'),
    status: rowsOf('Status', 'Icon'),
    mount: group('Stable'),
    mutation_stage: Object.keys(text.strings).filter((k) => /^card\.mutation\..+\.line$/.test(k)).length,
    armour: group('Store and Outfitter / Armour'),
    dye: group('Store and Outfitter / Dyes'),
    horse_cloth: group('Store and Outfitter / Horse Cloth'),
    banner: group('Store and Outfitter / Banners'),
    card_frame: group('Store and Outfitter / Card Frames'),
    screen: json(`${data}ui/screens_run.json`).counts.screens + json(`${data}ui/screens_menus.json`).counts.screens,
    // less the lines an owner's table says are no stand-in in the game: each keeps its line, marked gone (tests/tools/parts-struck.test.ts)
    screen_stand_in: stated.lines - struckGone(),
    // The kit's own counts: its summary, not its lists (the script reads the lists).
    kit_piece: kit.summary.parts,
    icon: kit.summary.small_icons + kit.summary.medals + kit.summary.icons_cut_from_passed_sheets + kit.summary.icons_standing_cut_outs + kit.summary.pickup_reference_drawings,
    // The scene's own list, as the scene gives it (src/scenes/level/parts.ts).
    scene_stand_in: everyStandIn().length,
    sound_cue: Object.keys(sound.cues).length,
    film: methodTable().filter((r) => /film/i.test(r.name)).reduce((n, r) => n + r.units.length, 0),
    weaponsOfTheWeaponsFile: Object.keys(weapons.weapons).length,
    fusionsOfTheWeaponsFile: Object.keys(weapons.fusions).length,
  };
}

/** The table of kit/03-METHOD.md, read here a second time: the first cell and the units of each of its rows. */
function methodTable(): { name: string; units: string[] }[] {
  const lines = recordText(root, METHOD_FILE).split('\n') as string[];
  const at = lines.findIndex((l) => l.startsWith('| Part or group | Unit |'));
  const out: { name: string; units: string[] }[] = [];
  for (let i = at + 2; lines[i]?.startsWith('|'); i += 1) {
    const cells = lines[i]!.split('|').map((c) => c.trim());
    out.push({ name: cells[1]!, units: [...cells[2]!.matchAll(/`([^`]+)`/g)].map((m) => m[1]!) });
  }
  return out;
}

/**
 * The limit of a test that runs pipeline/parts.mjs as a process of its own, in ms: a loaded machine's, no number of the
 * game. The first run's test starts the script five times and the test of --state three, and each start reads the
 * whole register and the sources. Alone the first run's test takes 675 ms; in a whole npm test under load it took
 * 7,119 ms against vitest's own 5,000 ms (the lead's mail of Dec 3, 2026, 3:40 PM MT, of the second boss agent's
 * whole run). The limit is a minute, a time no run came near: it only keeps a script that hangs from holding the
 * whole run, and what the tests prove is in their expects.
 */
const SCRIPT_LIMIT_MS = 60 * 1000;

/*
 * The limit each test below names is `FILE_LIMIT_MS`, declared once at this file's top: the tools' builder's line,
 * which came to main with the walls' landing and holds the same value this file had named for itself (the lead's
 * rule 1 of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file has a named limit of its own). Each of them
 * reads the committed register, the data or a carried file; none rides the loop.
 * PICK: the least the rule names, the same minute as the scripts' (no line of the plan: a rule of the build).
 */

describe('parts/PARTS.json beside the data', () => {
  const counts = dataCounts();
  const on: string[] = KINDS.filter((k: any) => k.on).map((k: any) => k.kind);

  it('holds, for every kind that is registered, as many parts as the sources hold', () => {
    const count = (kind: string) => (kind === 'pickup' || kind === 'field_chest' ? undefined : counts[kind]);
    const table = on.map((kind) => ({ kind, register: byKind(kind).length, data: count(kind) })).filter((r) => r.data !== undefined);
    for (const row of table) expect(row, `the kind ${row.kind}`).toEqual({ kind: row.kind, register: row.data, data: row.data });
    // the pickups and the chests on the field are the rows of one table of the plan
    expect(byKind('pickup').length + byKind('field_chest').length).toBe(counts.pickupsAndChests);
    expect(byKind('pickup').length).toBeGreaterThan(0);
    expect(byKind('field_chest').length).toBeGreaterThan(0);
    expect(held.length).toBe(table.reduce((n, r) => n + r.data!, 0) + counts.pickupsAndChests);
    expect(Object.keys(register.counts.by_kind).sort()).toEqual([...on].sort());
    expect(register.counts.parts).toBe(held.length);
  }, FILE_LIMIT_MS);

  it('leaves no row of the table of kit/03-METHOD.md without parts, and puts every part in one row and a unit of that row', () => {
    const table = methodTable();
    expect(table.length).toBeGreaterThan(0);
    expect(register.rows.map((r: any) => r.name)).toEqual(table.map((r) => r.name));
    const again = rowTable(parts, register.rows);
    for (const [i, row] of table.entries()) {
      const mine = register.rows[i];
      const own = mine.row === FIRST_LEVEL_ROW ? held.filter((p) => p.sample) : held.filter((p) => p.row === mine.row);
      expect(own.length, `the row "${row.name}" has no part`).toBeGreaterThan(0);
      expect(mine.parts).toBe(own.length);
      expect(again[i].parts).toBe(own.length);
      // every unit the row names by itself holds a part of it; a part of a row is in a unit of the row, or is the whole game's
      if (mine.row !== FIRST_LEVEL_ROW) {
        for (const unit of row.units.filter((u) => !/-[0-9]+$/.test(u))) expect(own.filter((p) => p.unit === unit).length, `the row "${row.name}" in the unit ${unit}`).toBeGreaterThan(0);
        for (const p of own) expect(p.unit === 'game' || mine.units.includes(p.unit), `${p.kind}:${p.id} in ${p.unit}`).toBe(true);
      }
      for (const state of Object.keys(mine.by_state)) expect(STATES).toContain(state);
    }
    // every part that stands is in a row of the table, and the rows hold every part once
    const rowKeys = new Set(register.rows.map((r: any) => r.row));
    for (const p of held) expect(rowKeys.has(p.row) && p.row !== FIRST_LEVEL_ROW, `${p.kind}:${p.id} in the row ${p.row}`).toBe(true);
    expect(register.rows.filter((r: any) => r.row !== FIRST_LEVEL_ROW).reduce((n: number, r: any) => n + r.parts, 0)).toBe(held.length);
    // a row with no part is a fault of the check
    const none = rowTable(parts.filter((p) => p.row !== 'film'), register.rows).filter((r: any) => r.parts === 0);
    expect(none.map((r: any) => r.row)).toEqual(['film']);
  }, FILE_LIMIT_MS);

  it('names the scene\'s stand-ins as the scene itself does (src/scenes/level/parts.ts)', () => {
    expect(byKind('scene_stand_in').map((p) => p.id)).toEqual(everyStandIn());
  }, FILE_LIMIT_MS);

  it('counts the music once: every music line of the data is a cue, and the heard things are the cues', () => {
    const sound = json(`${data}sound.json`);
    for (const id of Object.keys(sound.music)) expect(sound.cues[id], `the music line ${id}`).toBeDefined();
    expect(byKind('sound_cue').length).toBe(Object.keys(sound.cues).length);
    expect(byKind('music_line')).toEqual([]);
    for (const p of byKind('sound_cue')) expect(p.unit).toBe('game');
    expect(held.filter((p) => p.row === 'sound').length).toBe(Object.keys(sound.cues).length);
  }, FILE_LIMIT_MS);

  it('marks the first level\'s parts: the first land\'s floor, bodies of that land, the knight and a mount, starting weapons', () => {
    const first = json(`${data}levels.json`).lands[0];
    const sample = held.filter((p) => p.sample);
    expect(sample.filter((p) => p.kind === 'land_ground').map((p) => p.id)).toEqual([first.code]);
    for (const p of sample.filter((q) => q.kind === 'body' || q.kind === 'attack')) expect(p.unit).toBe(`land-${first.number}`);
    for (const kind of ['body', 'mount', 'weapon', 'weapon_effect', 'scene_stand_in']) expect(sample.filter((p) => p.kind === kind).length, kind).toBeGreaterThan(0);
    expect(register.counts.sample).toBe(sample.length);
  }, FILE_LIMIT_MS);

  it('marks the screens a first run meets by the list of parts/FIRST-RUN.json, each with its stand-in lines, and no screen that nobody proves', () => {
    // Read here a second time, not through the script: the list, the two lists of screens, the register's marks.
    const list = json(FIRST_RUN_FILE);
    const screens: string[] = [...json(`${data}ui/screens_run.json`).screens, ...json(`${data}ui/screens_menus.json`).screens].map((x: any) => x.id);
    for (const line of list.screens) {
      expect(screens, line.id).toContain(line.id);
      expect(FIRST_RUN_WAYS, line.id).toContain(line.way);
      expect(line.by.length, `${line.id} names who proves it`).toBeGreaterThan(0);
    }
    expect(new Set(list.screens.map((x: any) => x.id)).size).toBe(list.screens.length);
    const met = list.screens.filter((x: any) => FIRST_RUN_MARKED.includes(x.way)).map((x: any) => x.id).sort();
    expect(met.length).toBeGreaterThan(0);
    expect(byKind('screen').filter((p) => p.sample).map((p) => p.id).sort()).toEqual(met);
    // A stand-in line is `<screen>.<line>`; a screen's id has no dot in it.
    for (const id of screens) expect(id).not.toContain('.');
    for (const p of byKind('screen_stand_in')) expect(p.sample === true, p.id).toBe(met.includes(p.id.split('.')[0]!));
    // What nobody proves is not marked: a way that is not of the marked ones, and a screen of no line.
    const not = screens.filter((id) => !met.includes(id));
    expect(not.length).toBe(screens.length - met.length);
    for (const id of not) expect(byKind('screen').find((p) => p.id === id)!.sample, id).toBeUndefined();
  }, FILE_LIMIT_MS);

  it('writes the first run\'s list by --first-run alone, and refuses a screen or a way it does not know', () => {
    const dir = mkdtempSync(join(tmpdir(), 'parts-'));
    try {
      const out = join(dir, 'PARTS.json');
      const file = join(dir, 'FIRST-RUN.json');
      const run = (...words: string[]) => spawnSync(process.execPath, [join(root, 'pipeline/parts.mjs'), '--out', out, '--first-run-file', file, ...words], { encoding: 'utf8' });
      const first: string = json(`${data}ui/screens_menus.json`).screens[0].id;
      expect(run('--first-run', `${first}=always`).status, 'no --by').toBe(1);
      expect(run('--first-run', 'no_such_screen=always', '--by', 'a test').status).toBe(1);
      expect(run('--first-run', `${first}=perhaps`, '--by', 'a test').status).toBe(1);
      expect(existsSync(file)).toBe(false);
      expect(run('--first-run', `${first}=always`, '--by', 'a test').status).toBe(0);
      expect(JSON.parse(readFileSync(file, 'utf8')).screens).toEqual([{ id: first, way: 'always', by: 'a test' }]);
      const made = JSON.parse(readFileSync(out, 'utf8')).parts.filter((p: Part) => p.kind === 'screen' && p.sample);
      expect(made.map((p: Part) => p.id)).toEqual([first]);
      // The same screen named again moves its way; `unknown` takes the mark off.
      expect(run('--first-run', `${first}=unknown`, '--by', 'a test').status).toBe(0);
      expect(JSON.parse(readFileSync(out, 'utf8')).parts.filter((p: Part) => p.kind === 'screen' && p.sample)).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, SCRIPT_LIMIT_MS);

  it('reads the two files of the weapons alike: the catalogue and src/data/weapons.json name the same weapons and fusions', () => {
    expect(counts.weaponsOfTheWeaponsFile).toBe(counts.weapon);
    expect(counts.fusionsOfTheWeaponsFile).toBe(counts.fusion);
  }, FILE_LIMIT_MS);

  it('reads the mutation stages from the data\'s own table `mutations`, a stage a part, and the cards\' names stand for the same stages', () => {
    // The data's builder's line of Dec 6, 2:57 AM MT: src/data/tables.json holds the table (game-plan/GAME-PLAN-systems.md,
    // "The six lines"), a line a row, each with its stages; the register read the cards' names of src/data/text.json
    // and said the data held no table. Nothing of the game is typed here: the lines and the stages are the data's.
    const table = json(`${data}tables.json`).tables.mutations;
    const stages: string[] = table.order.flatMap((line: string) => table.rows[line].stages.map((s: { id: string }) => s.id));
    expect(table.order.length).toBeGreaterThan(0);
    for (const line of table.order) expect(table.rows[line].stages.length, line).toBeGreaterThan(0);
    const kind = KINDS.find((k: { kind: string }) => k.kind === 'mutation_stage');
    expect(kind.from).toContain(`${data}tables.json`);
    expect(kind.from).toContain('`mutations`');
    expect(kind.from).not.toMatch(/holds no table/);
    expect(held.filter((p) => p.kind === 'mutation_stage').map((p) => p.id).sort()).toEqual([...stages].sort());
    expect(new Set(stages).size).toBe(stages.length);
    // The cards' names, read a second time: one name a stage, and no name of a stage the table does not hold.
    const named = Object.keys(json(`${data}text.json`).strings).map((k) => /^card\.mutation\.(.+)\.name$/.exec(k)?.[1]).filter(Boolean);
    expect([...named].sort()).toEqual([...stages].sort());
  });
  it('is what the script gives now from the sources (the committed file is not stale), part by part', () => {
    const fresh = buildRegister(readSources(root), register);
    const record = compare(register, fresh);
    expect(record.missing).toEqual([]);
    expect(record.extra).toEqual([]);
    expect(record.badState).toEqual([]);
    expect(record.register.byKind).toEqual(record.data.byKind);
    expect(serialize(fresh)).toBe(readFileSync(join(root, REGISTER_FILE), 'utf8'));
  }, FILE_LIMIT_MS);

  it('gives every part an id of its own within its kind, a unit of the config, and one of the three states', () => {
    const units = new Set(Object.keys(cfg.units));
    const keys = new Set(parts.map((p) => `${p.kind}:${p.id}`));
    expect(keys.size).toBe(parts.length);
    for (const p of parts) {
      expect(units.has(p.unit), `${p.kind}:${p.id} has the unit ${p.unit}`).toBe(true);
      expect(STATES).toContain(p.state);
      expect(p.file === null ? p.hash : typeof p.hash, `${p.kind}:${p.id}`).toBe(p.file === null ? null : 'string');
    }
    expect(STATES).toEqual(['stand-in', 'built', 'fallback']);
  }, FILE_LIMIT_MS);

  it('puts every land\'s bodies, attacks and ground in that land\'s unit, and every land has some', () => {
    const lands: { number: number }[] = json(`${data}levels.json`).lands;
    for (const land of lands) {
      for (const kind of ['body', 'attack', 'land_ground']) expect(byKind(kind).filter((p) => p.unit === `land-${land.number}`).length, `${kind} of land ${land.number}`).toBeGreaterThan(0);
    }
    for (const kind of ['body', 'attack', 'land_ground']) for (const p of byKind(kind)) expect(p.unit).toMatch(/^land-[0-9]+$/);
    // the floor a land's stand-in draws is in that land's unit
    for (const land of lands.slice(1) as any[]) expect(byKind('scene_stand_in').find((p) => p.id === `level.ground.${land.code}`)?.unit).toBe(`land-${land.number}`);
  }, FILE_LIMIT_MS);

  it('reads as many stand-in lines out of STAND-INS.md as the file itself counts', () => {
    const text = recordText(root, STAND_INS_FILE);
    const lines: string[] = standInLines(text);
    expect(lines.length).toBe(standInCountStated(text).lines);
    expect(new Set(lines.map((l) => l.split(' ')[0])).size).toBe(standInCountStated(text).screens);
    expect(new Set(lines).size).toBe(lines.length);
  }, FILE_LIMIT_MS);
});

describe('the rules of the register', () => {
  const sources = readSources(root);

  it('removes nothing: a part the sources no longer name keeps its line, marked gone', () => {
    const before = buildRegister(sources);
    const fewer = { ...sources, sound: { ...sources.sound, cueOrder: sources.sound.cueOrder.slice(1) } };
    const after = buildRegister(fewer, before);
    const lost = `sound_cue:${sources.sound.cueOrder[0]}`;
    expect(after.parts.length).toBe(before.parts.length);
    expect(after.parts.filter((p: Part) => p.gone).map((p: Part) => `${p.kind}:${p.id}`)).toEqual([lost]);
    expect(compare(before, after).extra).toEqual([lost]); // the committed register is stale until the script runs again
    expect(compare(after, after).extra).toEqual([]);
    expect(compare(after, after).gone).toEqual([lost]);
    // and it comes back unmarked when the sources name it again
    expect(buildRegister(sources, after).parts.filter((p: Part) => p.gone)).toEqual([]);
  }, FILE_LIMIT_MS);

  /**
   * The rule of the states, asked of one set of sources: the tree's own, or the same with an owner's table of
   * struck lines beside them (parts/struck/<owner>.tsv), as the tree holds them once an owner writes his first.
   */
  function neverMovesAState(src: any): void {
    const before = buildRegister(src);
    // A new part is a stand-in, but for the one kind whose state the register reads (rule 3): a screens' line
    // its owner's table says built comes built, and one it says gone is no part of a fresh register.
    const said = (p: Part): string => (p.kind === 'screen_stand_in' && src.struck?.get(p.id)?.says === 'built' ? 'built' : 'stand-in');
    expect(before.parts.filter((p: Part) => p.state !== said(p)).map((p: Part) => `${p.kind}:${p.id}`)).toEqual([]);
    const saidGone: string[] = [...(src.struck ?? new Map()).entries()].filter(([, line]: any) => line.says === 'gone').map(([id]: any) => id);
    expect(before.parts.filter((p: Part) => p.kind === 'screen_stand_in' && saidGone.includes(p.id))).toEqual([]);
    const builtBefore = before.parts.filter((p: Part) => p.state === 'built').length;
    // The part that is moved by hand is the first whose state the register does not read.
    const at = before.parts.findIndex((p: Part) => p.kind !== 'screen_stand_in');
    expect(at).toBeGreaterThanOrEqual(0);
    const moved = { ...before, parts: before.parts.map((p: Part, i: number) => (i === at ? { ...p, state: 'built' } : p)) };
    const after = buildRegister(src, moved);
    expect(after.parts[at].state).toBe('built');
    expect(after.counts.by_state).toEqual({ built: builtBefore + 1, 'stand-in': before.parts.length - builtBefore - 1 });
    // a painted piece is `built` and passes: its row counts it, and the check finds no fault in it
    const rowOf = (list: Part[]) => rowTable(list, src.rows).find((r: any) => r.row === before.parts[at].row);
    expect(rowOf(after.parts).by_state.built).toBe((rowOf(before.parts).by_state.built ?? 0) + 1);
    const record = compare(after, buildRegister(src, after));
    expect([record.missing, record.extra, record.badState, record.emptyRows]).toEqual([[], [], [], []]);
    expect(record.register.byState.built).toBe(builtBefore + 1);
    const bad = { ...before, parts: before.parts.map((p: Part, i: number) => (i === at ? { ...p, state: 'approved' } : p)) };
    expect(() => buildRegister(src, bad)).toThrow(/state "approved"/);
  }

  it('never moves a state: a new part is a stand-in, a part that is there keeps the state it has', () => {
    neverMovesAState(sources);
  }, FILE_LIMIT_MS);

  it('holds that rule beside an owner\'s table of struck lines: the first table an owner writes turns it not red', () => {
    // The case of the second screens' helper (his mail of Dec 9, 2026, 6:36 PM MT): a table in the tree, lines built
    // and lines gone, and this file red at the rule above. Made here in memory: two lines of the stand-ins, one each.
    const ids: string[] = standInLines(sources.standIns).map((id: string) => id.replace(' ', '.'));
    const file = `${STRUCK_DIR}/an_owner.tsv`;
    const struck = new Map<string, { says: string; by: string; owner: string; file: string }>([
      [ids[0], { says: 'built', by: 'tests/tools/parts.test.ts', owner: 'an_owner', file }],
      [ids[1], { says: 'gone', by: 'no stand-in in the game', owner: 'an_owner', file }],
    ]);
    neverMovesAState({ ...sources, struck });
  }, FILE_LIMIT_MS);

  it('moves a state by --state alone, part by named part, and refuses a part or a state it does not know', () => {
    const dir = mkdtempSync(join(tmpdir(), 'parts-'));
    try {
      const out = join(dir, 'PARTS.json');
      copyFileSync(join(root, REGISTER_FILE), out);
      // The first part the register still counts a stand-in: since the bodies a pack paints are built
      // (tests/tools/parts-painted.test.ts), the register's first line is one no longer.
      const at = parts.findIndex((p) => !p.gone && p.state === 'stand-in');
      const first = parts[at]!;
      const builtBefore = held.filter((p) => p.state === 'built').length;
      const run = (...moves: string[]) => spawnSync(process.execPath, [join(root, 'pipeline/parts.mjs'), '--out', out, '--state', ...moves], { encoding: 'utf8' });
      expect(run(`${first.kind}:${first.id}=built`).status).toBe(0);
      const moved = JSON.parse(readFileSync(out, 'utf8'));
      expect(moved.parts[at].state).toBe('built');
      expect(moved.counts.by_state.built).toBe(builtBefore + 1);
      expect(moved.parts.length).toBe(parts.length);
      expect(run(`${first.kind}:no_such_part=built`).status).toBe(1);
      expect(run(`${first.kind}:${first.id}=approved`).status).toBe(1);
      expect(JSON.parse(readFileSync(out, 'utf8')).parts[at].state).toBe('built');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, SCRIPT_LIMIT_MS);

  it('strikes a kind in one line: with `on: false` the kind registers nothing and the other kinds stand', () => {
    const whole = buildRegister(sources);
    const struck = KINDS.map((k: any) => (k.kind === 'sound_cue' ? { ...k, on: false } : k));
    const without = buildRegister(sources, null, new Map(), () => null, struck);
    expect(without.counts.by_kind.sound_cue).toBeUndefined();
    expect(without.parts.length).toBe(whole.parts.length - whole.counts.by_kind.sound_cue);
    // struck over a register that held the kind: the lines stay, marked gone (nothing is removed)
    const over = buildRegister(sources, whole, new Map(), () => null, struck);
    expect(over.parts.length).toBe(whole.parts.length);
    expect(over.counts.gone).toBe(whole.counts.by_kind.sound_cue);
  }, FILE_LIMIT_MS);

  it('takes a part\'s file from the list of files and hashes it; refuses a unit the config does not name', () => {
    const first = buildRegister(sources).parts[0];
    const files = new Map([[`${first.kind}:${first.id}`, 'some/file.png']]);
    const withFile = buildRegister(sources, null, files, (f: string) => `hash of ${f}`);
    expect(withFile.parts[0]).toMatchObject({ file: 'some/file.png', hash: 'hash of some/file.png', state: 'stand-in' });
    expect(withFile.parts[1]).toMatchObject({ file: null, hash: null });
    expect(() => buildRegister({ ...sources, units: sources.units.filter((u: string) => u !== first.unit) })).toThrow(/does not name/);
  }, FILE_LIMIT_MS);
});
