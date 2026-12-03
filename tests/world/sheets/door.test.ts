// The app's one door (kit/REQUESTS.md, R8): `install()` of src/world/index.ts. Under Node it loads nothing;
// on a page with no pack on disk it answers false, names the fault, and leaves the scene its stand-ins.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SHARED, entered, install, lookFor, packOf } from '../../../src/world/index';
import { PACKS } from '../../../src/world/sheets/load';
import { ROOT } from '../../../pipeline/art/pack.mjs';
import { PAINTED } from '../../../src/world/bodies/index';

afterEach(() => { vi.unstubAllGlobals(); });

describe('the door of the painted world', () => {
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
    const onDisk = existsSync(dir) ? readdirSync(dir).filter((n) => existsSync(join(dir, n, 'pack.json'))).sort() : [];
    expect([...PACKS]).toEqual(onDisk);
  });

  it('is safe twice, and leaves the shared pack standing', async () => {
    const a = install();
    const b = install();
    await expect(Promise.all([a.ready, b.ready])).resolves.toEqual([false, false]);
    expect(() => { a.leave(SHARED); b.leave('LA1.1'); a.leave('LA1.1'); }).not.toThrow();
  });
});
