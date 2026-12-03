// The parts register (npm run parts): the register and the data agree by kind, read here a second time and not
// through the register's own list; nothing is ever removed; the script never moves a state; a kind is struck in one line.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as script from '../../pipeline/parts.mjs';

// The script is plain .mjs: its shapes are read here as they come.
const { KINDS, STATES, REGISTER_FILE, STAND_INS_FILE, buildRegister, compare, readSources, recordText, serialize, standInCountStated, standInLines } = script as any;

const root = join(import.meta.dirname, '..', '..');
const json = (file: string) => JSON.parse(readFileSync(join(root, file), 'utf8'));
const cfg = json('config/showcase.json');
const data: string = cfg.paths.data;
const register = json(REGISTER_FILE);
type Part = { id: string; kind: string; unit: string; state: string; file: string | null; hash: string | null; gone?: true };
const parts: Part[] = register.parts;
const held = parts.filter((p) => !p.gone);
const byKind = (kind: string) => held.filter((p) => p.kind === kind);

/** The data's count of a kind, read here from src/data and from STAND-INS.md's own count, not from pipeline/parts.mjs. */
function dataCounts(): Record<string, number> {
  const catalogue = json(`${data}catalogue.json`).groups;
  const group = (name: string) => Object.keys(catalogue[name].items).length;
  const weapons = json(`${data}weapons.json`);
  const sound = json(`${data}sound.json`);
  const text = json(`${data}text.json`);
  const stated = standInCountStated(recordText(root, STAND_INS_FILE));
  return {
    body: Object.keys(catalogue).filter((g) => g.startsWith('Bestiary / LA')).reduce((n, g) => n + group(g), 0),
    attack: group('Bestiary / Attacks'),
    land_ground: json(`${data}levels.json`).lands.length,
    weapon: group('Armoury and build IDs'),
    evolved_form: new Set(Object.values(catalogue['Armoury and build IDs'].items).map((i: any) => i['Evolved ID'].raw)).size,
    fusion: group('Armoury and build IDs (Fusion ID)'),
    relic: Object.keys(json(`${data}relics.json`).items).length,
    mount: group('Stable'),
    mutation_stage: Object.keys(text.strings).filter((k) => /^card\.mutation\..+\.line$/.test(k)).length,
    armour: group('Store and Outfitter / Armour'),
    dye: group('Store and Outfitter / Dyes'),
    horse_cloth: group('Store and Outfitter / Horse Cloth'),
    banner: group('Store and Outfitter / Banners'),
    card_frame: group('Store and Outfitter / Card Frames'),
    screen: json(`${data}ui/screens_run.json`).counts.screens + json(`${data}ui/screens_menus.json`).counts.screens,
    screen_stand_in: stated.lines,
    scene_stand_in: readFileSync(join(root, 'src/scenes/level/STAND-INS.md'), 'utf8').split('\n').filter((l) => l.startsWith('| `level.')).length,
    sound_cue: Object.keys(sound.cues).length,
    music_line: Object.keys(sound.music).length,
    weaponsOfTheWeaponsFile: Object.keys(weapons.weapons).length,
    fusionsOfTheWeaponsFile: Object.keys(weapons.fusions).length,
  };
}

describe('parts/PARTS.json beside the data', () => {
  const counts = dataCounts();
  const on: string[] = KINDS.filter((k: any) => k.on).map((k: any) => k.kind);

  it('holds, for every kind that is registered, as many parts as the data holds', () => {
    const table = on.map((kind) => ({ kind, register: byKind(kind).length, data: counts[kind] }));
    for (const row of table) expect(row, `the kind ${row.kind}`).toEqual({ kind: row.kind, register: row.data, data: row.data });
    expect(held.length).toBe(on.reduce((n, kind) => n + counts[kind], 0));
    expect(Object.keys(register.counts.by_kind).sort()).toEqual([...on].sort());
  });

  it('reads the two files of the weapons alike: the catalogue and src/data/weapons.json name the same weapons and fusions', () => {
    expect(counts.weaponsOfTheWeaponsFile).toBe(counts.weapon);
    expect(counts.fusionsOfTheWeaponsFile).toBe(counts.fusion);
  });

  it('is what the script gives now from the sources (the committed file is not stale), part by part', () => {
    const fresh = buildRegister(readSources(root), register);
    const record = compare(register, fresh);
    expect(record.missing).toEqual([]);
    expect(record.extra).toEqual([]);
    expect(record.badState).toEqual([]);
    expect(record.register.byKind).toEqual(record.data.byKind);
    expect(serialize(fresh)).toBe(readFileSync(join(root, REGISTER_FILE), 'utf8'));
  });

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
  });

  it('puts every land\'s bodies, attacks and ground in that land\'s unit, and every land has some', () => {
    const lands: { number: number }[] = json(`${data}levels.json`).lands;
    for (const land of lands) {
      for (const kind of ['body', 'attack', 'land_ground']) expect(byKind(kind).filter((p) => p.unit === `land-${land.number}`).length, `${kind} of land ${land.number}`).toBeGreaterThan(0);
    }
    for (const kind of ['body', 'attack', 'land_ground']) for (const p of byKind(kind)) expect(p.unit).toMatch(/^land-[0-9]+$/);
  });

  it('reads as many stand-in lines out of STAND-INS.md as the file itself counts', () => {
    const text = recordText(root, STAND_INS_FILE);
    const lines: string[] = standInLines(text);
    expect(lines.length).toBe(standInCountStated(text).lines);
    expect(new Set(lines.map((l) => l.split(' ')[0])).size).toBe(standInCountStated(text).screens);
    expect(new Set(lines).size).toBe(lines.length);
  });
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
  });

  it('never moves a state: a new part is a stand-in, a part that is there keeps the state it has', () => {
    const before = buildRegister(sources);
    expect(before.parts.every((p: Part) => p.state === 'stand-in')).toBe(true);
    const moved = { ...before, parts: before.parts.map((p: Part, i: number) => (i === 0 ? { ...p, state: 'built' } : p)) };
    const after = buildRegister(sources, moved);
    expect(after.parts[0].state).toBe('built');
    expect(after.counts.by_state).toEqual({ built: 1, 'stand-in': before.parts.length - 1 });
    const bad = { ...before, parts: before.parts.map((p: Part, i: number) => (i === 0 ? { ...p, state: 'approved' } : p)) };
    expect(() => buildRegister(sources, bad)).toThrow(/state "approved"/);
  });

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
  });

  it('takes a part\'s file from the list of files and hashes it; refuses a unit the config does not name', () => {
    const first = buildRegister(sources).parts[0];
    const files = new Map([[`${first.kind}:${first.id}`, 'some/file.png']]);
    const withFile = buildRegister(sources, null, files, (f: string) => `hash of ${f}`);
    expect(withFile.parts[0]).toMatchObject({ file: 'some/file.png', hash: 'hash of some/file.png', state: 'stand-in' });
    expect(withFile.parts[1]).toMatchObject({ file: null, hash: null });
    expect(() => buildRegister({ ...sources, units: sources.units.filter((u: string) => u !== first.unit) })).toThrow(/does not name/);
  });
});
