// The app's one door (kit/REQUESTS.md, R8): `install()` of src/world/index.ts. Under Node it loads nothing;
// on a page with no pack on disk it answers false, names the fault, and leaves the scene its stand-ins.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ANY, FLAG, SHARED, entered, install, lookFor, packOf } from '../../../src/world/index';
import { PACKS } from '../../../src/world/sheets/load';
import { AHEAD } from '../../../src/world/sheets/words';
import { ROOT, mine } from '../../../pipeline/art/pack.mjs';
import { PAINTED } from '../../../src/world/bodies/index';
import { FLAG as SCENE_FLAG } from '../../../src/scenes/level/kinds';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000). It is a limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });


afterEach(() => { vi.unstubAllGlobals(); });

describe('the door of the painted world', () => {
  it('gives the register\'s words on before it reads the first painter, from a file that reads none', () => {
    // each painter imports src/world/index.ts and is imported by it: a word a painter uses while its own file
    // is read (`ANY` in a table of rows) must stand by then, or the page stops at its start
    const lines = readFileSync(join(ROOT, 'src/world/index.ts'), 'utf8').split('\n').filter((l) => /^(import|export)\b.*\bfrom '/.test(l) && !l.startsWith('import type'));
    expect(lines[0]).toBe("export { ANY, FLAG } from './sheets/words';");
    const words = readFileSync(join(ROOT, 'src/world/sheets/words.ts'), 'utf8').split('\n').filter((l) => l.startsWith('import'));
    for (const l of words) expect(l.startsWith('import type'), l).toBe(true);
    expect(ANY).toBe('*');
    expect(Object.keys(FLAG).length).toBeGreaterThan(0);
  });

  it('gives every flag a bit of its own, the veteran\'s (kit/REQUESTS.md R46), Reduce Motion\'s (R63) and the hit tint\'s (R75) with them', () => {
    const ahead = AHEAD as Record<string, number>;
    const here = FLAG as unknown as Record<string, number>;
    const bits = [...(Object.values(FLAG) as number[]), ...Object.values(ahead)];
    for (const b of bits) expect(Number.isInteger(Math.log2(b)), String(b)).toBe(true);
    expect(new Set(bits).size).toBe(bits.length);
    // a plain key, as in the scene's own list (src/scenes/level/kinds.ts) since SCENE 21 is on main
    expect(Object.keys(FLAG)).toContain('veteran');
    // plain keys since main fc03d98d (T34 LANDED: the scene's own list holds both), no more read ahead of it
    for (const k of ['reduceMotion', 'hitTint']) expect(Object.keys(FLAG), k).toContain(k);
    // The bits asked by the scene whose rev is not on main yet (words.ts, AHEAD and the PICK): each is read by
    // its name with its bit and is not among the keys, on a main with and without that rev. None today.
    expect(Object.keys(ahead)).toEqual([]);
    for (const [k, b] of Object.entries(ahead)) {
      expect(k in FLAG, k).toBe(true);
      expect(here[k], k).toBe(b);
      expect(Object.keys(FLAG), k).not.toContain(k);
    }
    // The two lists are one: every key of this one is the scene's with the same bit, and every key of the scene's
    // is read here by its name with the same bit; a key of the scene's that is not counted here is one of AHEAD.
    // When the scene's list on main holds a key of AHEAD (SCENE 29 landed), it leaves AHEAD and becomes a plain
    // key of FLAG; with AHEAD empty the line is whole again, `Object.keys(FLAG).sort()` equal to the scene's.
    const scene = SCENE_FLAG as Record<string, number>;
    for (const k of Object.keys(FLAG)) expect(scene[k], k).toBe(here[k]);
    for (const k of Object.keys(scene)) expect(here[k], k).toBe(scene[k]);
    expect(Object.keys(scene).filter((k) => !Object.keys(FLAG).includes(k)).filter((k) => !(k in ahead))).toEqual([]);
    // AHEAD is empty: the line is whole, the two lists hold the same keys.
    expect(Object.keys(FLAG).sort()).toEqual(Object.keys(scene).sort());
  });

  it('names the pack of a level by its land', () => {
    expect(packOf('LA1.1')).toBe('la1');
    expect(packOf('LA1')).toBe('la1');
    expect(packOf('la1')).toBe('la1');
    for (const b of PAINTED) expect([packOf('LA1.1'), SHARED]).toContain(b.pack);
  });

  it('under Node asks for no file, answers false and registers nothing', async () => {
    const asked = vi.fn(() => { throw new Error('a file was asked for'); });
    vi.stubGlobal('fetch', asked);
    const world = install();
    await expect(world.ready).resolves.toBe(false);
    await expect(world.enter('LA1.1')).resolves.toBe(false);
    expect(asked).not.toHaveBeenCalled();
    expect(world.faults()).toEqual([]);
    expect(lookFor('ground', '', '')).toBeNull();
    for (const b of PAINTED) expect(lookFor('enemy', b.id, 'regular')).toBeNull();
    expect(() => world.leave('LA1.1')).not.toThrow();
  });

  it('on a page with no pack on disk never rejects: false, the fault named, the stand-ins kept', async () => {
    const asked: string[] = [];
    vi.stubGlobal('document', {});
    vi.stubGlobal('fetch', (url: string) => { asked.push(url); return Promise.resolve({ ok: false, status: 404 }); });
    const world = install('/nowhere/');
    await expect(world.ready).resolves.toBe(false);
    await expect(world.enter('LA1.1')).resolves.toBe(false);
    expect(asked).toContain('/nowhere/common/pack.json');
    expect(asked).toContain('/nowhere/la1/pack.json');
    expect(world.faults().some((f) => f.startsWith('la1: '))).toBe(true);
    expect(world.faults().some((f) => f.startsWith(`${SHARED}: `))).toBe(true);
    // the door asks for the shared pack anew at each level's start while it does not stand: a fault is named
    // once, however often the same pack fails the same way (else the list grows by two lines a level)
    await expect(world.enter('LA1.1')).resolves.toBe(false);
    expect(asked.filter((u) => u === '/nowhere/common/pack.json').length).toBeGreaterThan(1);
    expect(world.faults().filter((f) => f.startsWith(`${SHARED}: `))).toHaveLength(1);
    expect(world.faults().filter((f) => f.startsWith('la1: '))).toHaveLength(1);
    expect(entered('la1')).toBe(false);
    expect(lookFor('ground', '', '')).toBeNull();
    for (const b of PAINTED) expect(lookFor('enemy', b.id, 'regular')).toBeNull();
    world.leave('LA1.1');
    // a page that answers its own HTML for a path it does not hold: the same
    vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError('<')) }));
    await expect(install('/nowhere/').enter('LA1')).resolves.toBe(false);
    expect(lookFor('ground', '', '')).toBeNull();
  });

  it('asks for no file of a land that has no pack, and names no fault for it', async () => {
    const asked: string[] = [];
    vi.stubGlobal('document', {});
    vi.stubGlobal('fetch', (url: string) => { asked.push(url); return Promise.resolve({ ok: false, status: 404 }); });
    const world = install('/nowhere/', []);
    await expect(world.ready).resolves.toBe(false);
    await expect(world.enter('LA1.1')).resolves.toBe(false);
    expect(PACKS).not.toContain('la99');
    await expect(install('/nowhere/', [SHARED]).enter('LA99.1')).resolves.toBe(false);
    expect(asked.filter((u) => !u.includes(`/${SHARED}/`))).toEqual([]);
    expect(world.faults()).toEqual([]);
  });

  it('knows the packs that lie in public/assets/, and no other', () => {
    const dir = join(ROOT, 'public/assets');
    const onDisk = existsSync(dir) ? readdirSync(dir).filter((n) => mine(join(dir, n))).sort() : [];
    expect([...PACKS]).toEqual(onDisk);
  });

  it('is safe twice, and leaves the shared pack standing', async () => {
    const a = install();
    const b = install();
    await expect(Promise.all([a.ready, b.ready])).resolves.toEqual([false, false]);
    expect(() => { a.leave(SHARED); b.leave('LA1.1'); a.leave('LA1.1'); }).not.toThrow();
  });
});
