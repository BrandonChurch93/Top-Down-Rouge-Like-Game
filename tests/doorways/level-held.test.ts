// WHAT A LEVEL LOADS OF ITS LAND'S PACK (tests/doorways/level-held.mjs), held on made tables and made rows: the
// played check's judging "by the level: the base and the groups pipeline/art/LEVELS.tsv names" (the lead's yes
// of Dec 5, 2026, 6:08 AM MT; the sheets' builder's T47: a level loads its own bodies). No name and no number
// of the game is typed here; the tree's own table is read where the tree holds one.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEDGER, PACK_FILE, SHIPS } from '../../src/app/doorways/picture-memory.mjs';
import { heldOfFiles } from './land-held.mjs';
import { COLUMNS, GROUP_FIELD, LEVELS, levelFiles, levelsOf } from './level-held.mjs';

const root = resolve(__dirname, '..', '..');
// The file's own patience (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a pack or a carried
// file names its own limit, of a minute at least).
const READ_MS = 60_000;

const TABLE = ['# a made table', `${COLUMNS.level}\t${COLUMNS.bytes}\tbase\tgroups\twhole\t${COLUMNS.names}`, 'ZZ1.1\t700\t300\t400\t1600\tbody-a body-b', 'ZZ1.2\t1200\t300\t900\t1600\tbody-c', 'ZZ1.3\t300\t300\t0\t1600\t', ''].join('\n');
const row = (file: string, w: number, h: number, bytes: number) => ({ group: 'ZZ1', file, size: `${w}x${h}`, bytes });
/** A made land: two sheets of the base and a sheet a body. */
const LAND = [row('zz1/zz1-0.png', 10, 10, 100), row('zz1/zz1-1.png', 20, 10, 200), row('zz1/zz1-2.png', 30, 10, 150), row('zz1/zz1-3.png', 40, 10, 250), row('zz1/zz1-4.png', 50, 10, 900)];
const GROUPS: Record<string, string> = { 'zz1/zz1-2.png': 'body-a', 'zz1/zz1-3.png': 'body-b', 'zz1/zz1-4.png': 'body-c' };
const groupOf = (file: string) => GROUPS[file] ?? null;

describe('what a level loads of its land\'s pack', () => {
  it('reads the table by its header\'s names: a level, the bytes it loads and the groups it names', () => {
    const levels = levelsOf(TABLE);
    expect([...levels.keys()]).toEqual(['ZZ1.1', 'ZZ1.2', 'ZZ1.3']);
    expect(levels.get('ZZ1.1')).toEqual({ bytes: 700, names: ['body-a', 'body-b'], whole: 1600 });
    expect(levels.get('ZZ1.3')).toEqual({ bytes: 300, names: [], whole: 1600 });
    expect(() => levelsOf('level\tbytes\n')).toThrow(/names/);
    expect(() => levelsOf('# only a comment\n')).toThrow(/header/);
    expect(() => levelsOf(`${COLUMNS.level}\t${COLUMNS.bytes}\t${COLUMNS.names}\nZZ1.1\tmany\tbody-a\n`)).toThrow(/no level or no bytes/);
  }, READ_MS);

  it('RED FIRST: a level loads the base and its own groups, not the land whole; the rest of the land is named', () => {
    const one = levelFiles({ land: LAND, level: 'ZZ1.1', levels: levelsOf(TABLE), groupOf });
    expect(one.files.map((r) => r.file)).toEqual(['zz1/zz1-0.png', 'zz1/zz1-1.png', 'zz1/zz1-2.png', 'zz1/zz1-3.png']);
    expect(one.rest.map((r) => r.file)).toEqual(['zz1/zz1-4.png']);
    expect(one.whole).toBe(false);
    expect(one.groups).toEqual(['body-a', 'body-b']);
    // The table's bytes are the bytes of the files it names: the judging holds the two together.
    expect(one.files.reduce((n, r) => n + r.bytes, 0)).toBe(one.tableBytes);
    // A level of no body loads the base alone.
    const bare = levelFiles({ land: LAND, level: 'ZZ1.3', levels: levelsOf(TABLE), groupOf });
    expect(bare.files.map((r) => r.file)).toEqual(['zz1/zz1-0.png', 'zz1/zz1-1.png']);
    expect(bare.rest.length).toBe(3);
  }, READ_MS);

  it('the page\'s count is judged by the level\'s files: its own held whole, none of the land\'s others', () => {
    const { files, rest } = levelFiles({ land: LAND, level: 'ZZ1.2', levels: levelsOf(TABLE), groupOf });
    const rows = [...LAND, { group: 'base', file: 'bar.png', size: '7x7', bytes: 196 }];
    // A run of ZZ1.2 as the loader makes it: the base's two sheets and body-c's.
    const run = { held: { '10x10': 1, '20x10': 1, '50x10': 1, '7x7': 1 } };
    expect(heldOfFiles(run, files, rows)).toEqual({ files: 3, told: 3, textures: 3, bytes: 100 + 200 + 900 });
    expect(heldOfFiles(run, rest, rows)).toEqual({ files: 2, told: 2, textures: 0, bytes: 0 });
    // The land whole in the run (the loader before the groups) is seen: the others are held.
    const whole = { held: { '10x10': 1, '20x10': 1, '30x10': 1, '40x10': 1, '50x10': 1 } };
    expect(heldOfFiles(whole, rest, rows).textures).toBe(2);
  }, READ_MS);

  it('a tree with no table, and a land whose pack names no group, load the land whole, as before', () => {
    for (const ask of [{ levels: null, groupOf }, { levels: levelsOf(TABLE), groupOf: () => null }, { levels: undefined, groupOf: () => undefined }]) {
      const all = levelFiles({ land: LAND, level: 'ZZ9.9', ...ask });
      expect(all.files).toEqual(LAND);
      expect(all).toMatchObject({ rest: [], whole: true, groups: [], tableBytes: null });
    }
  }, READ_MS);

  it('the red control: a level that is no row of the table, and a group no sheet carries, are a throw', () => {
    expect(() => levelFiles({ land: LAND, level: 'ZZ1.9', levels: levelsOf(TABLE), groupOf })).toThrow(/no row of the level ZZ1\.9/);
    const odd = levelsOf(TABLE.replace('body-a body-b', 'body-a body-x'));
    expect(() => levelFiles({ land: LAND, level: 'ZZ1.1', levels: odd, groupOf })).toThrow(/body-x/);
  }, READ_MS);

  it('THE TREE: where it holds the table, every level of it names groups its land\'s pack carries, and its bytes are the ledger\'s of the files it loads', () => {
    if (!existsSync(resolve(root, LEVELS))) return; // a tree before the groups: every level loads its land whole
    const levels = levelsOf(readFileSync(resolve(root, LEVELS), 'utf8'));
    expect(levels.size).toBeGreaterThan(0);
    const rows = readFileSync(resolve(root, LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file, , , bytes]) => ({ group: group!, file: file!, bytes: Number(bytes) }));
    const packs = new Map<string, { sheets?: { file: string; group?: string }[] }>();
    const groupIn = (file: string): string | null => {
      const pack = join(dirname(file), PACK_FILE);
      if (!packs.has(pack)) packs.set(pack, existsSync(resolve(root, SHIPS, pack)) ? JSON.parse(readFileSync(resolve(root, SHIPS, pack), 'utf8')) : {});
      const sheet = (packs.get(pack)!.sheets ?? []).find((s) => join(dirname(file), s.file) === file);
      return (sheet as Record<string, unknown> | undefined)?.[GROUP_FIELD] as string | undefined ?? null;
    };
    for (const [level] of levels) {
      const land = rows.filter((r) => level.toLowerCase().startsWith(r.group.toLowerCase()));
      expect(land.length, `${level}: its land has rows in ${LEDGER}`).toBeGreaterThan(0);
      const loads = levelFiles({ land, level, levels, groupOf: groupIn });
      if (loads.tableBytes !== null) expect(loads.files.reduce((n, r) => n + r.bytes, 0), `${level}: the table's bytes`).toBe(loads.tableBytes);
    }
  }, READ_MS);
});
