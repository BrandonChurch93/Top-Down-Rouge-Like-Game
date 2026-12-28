// The parts register against the painted grounds (npm run parts). THE RULE (the lead's mail of Dec 6, 2026,
// 1:03 AM MT, on the mapper's pick): LANDS names the original painter's looks, not every painter.
// Require the land's own complete packed floor and its actual installed painter; the walls and props are parts of
// their own and are counted by their own rows. Read here from the floors' own code and from the committed pack,
// never typed. A state moves by `npm run parts -- --state` alone; this file says the line.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as script from '../../pipeline/parts.mjs';
import { packedFloor } from '../../tools/lib/parts-ground.mjs';
import type { WorldItem, WorldSink } from '../../src/contracts/world';
import { LANDS, paintGround, registerFloors, unregisterFloors } from '../../src/world/floors/index';
import { PACK, PART } from '../../src/world/floors/layout';
import { frameInfo, install, leave, lookFor, packOf, SHARED } from '../../src/world/index';
import { holdSide, PACKS } from '../../src/world/sheets/load';
import { FALLBACKS, FALLBACKS_BY_LAND } from '../../src/scenes/level/standins';
import { standInIdsLeft } from '../../src/scenes/level/table';

// Only transport and the texture backend are substituted. The production install,
// pack list, sheet data, frame book, painter dispatch and leave path are real.
vi.mock('pixi.js', () => ({
  Assets: { load: async () => ({ source: { autoGarbageCollect: true } }), unload: async () => undefined },
  Rectangle: class {}, Texture: class { destroy(): void {} }, ImageSource: class {},
}));

// The script is plain .mjs: its shapes are read here as they come.
const { REGISTER_FILE, PACKS_DIR, SOURCES_DIR, stateCommand } = script as any;

const root = join(import.meta.dirname, '..', '..');
type Part = { id: string; kind: string; state: string; by_land?: Record<string, string>; gone?: true };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8')) as { parts: Part[] };
const grounds = register.parts.filter((p) => !p.gone && p.kind === 'land_ground');

const proven = new Set<string>();
const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const lands: { code: string; levels: { level: number }[] }[] = json(join(root, 'src/data/levels.json')).lands;

beforeAll(async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, status: 200, json: async () => json(join(root, 'public', url)),
  }));
  holdSide(2048);
  try {
    const door = install('/assets/');
    for (const { code, levels } of lands) {
      const pack = packOf(code);
      const dir = join(root, PACKS_DIR, pack);
      const manifest = join(dir, 'pack.json');
      const part = 'floor-' + pack;
      if (!PACKS.includes(pack) || !existsSync(manifest)) continue;
      const book = json(manifest);
      if (!Object.hasOwn(book.parts, part)) continue;
      const source = json(join(root, SOURCES_DIR, part, 'part.json'));
      const names = packedFloor(pack, source, book, (file: string) => readFileSync(join(dir, file)));
      const level = code + '.' + levels[0]!.level;
      const id = pack === PACK ? 'level.ground' : 'level.ground.' + code;
      expect(lookFor('ground', code, '')).toBeNull();
      expect(standInIdsLeft(code).has(id), id).toBe(true);
      try {
        expect(await door.enter(level), door.faults().join('; ')).toBe(true);
        const painter = lookFor('ground', code, '');
        if (!painter) continue; // a packed but unregistered floor is not built
        if (pack === PACK) expect(painter).toBe(paintGround);
        for (const name of names) expect(frameInfo(name), name).not.toBeNull();
        const pictures = new Set<string>();
        const sink = {
          add: () => undefined,
          picture(name: string, _x: number, _y: number, w: number, h: number, _r: number, _t: number, alpha: number) {
            expect(frameInfo(name), name).not.toBeNull();
            if (w && h && alpha > 0) pictures.add(name);
          },
        } as unknown as WorldSink;
        painter({ kind: 'ground', look: code, form: '', x: 0, y: 0, x2: 24, y2: 18, size: 1 } as WorldItem, sink);
        expect(pictures.has(part + '/base'), code).toBe(true);
        for (const row of levels) {
          const scope = code + '.' + row.level;
          expect(standInIdsLeft(scope).has(id), scope).toBe(false);
        }
        proven.add(code);
      } finally {
        door.leave(level);
        expect(lookFor('ground', code, ''), code).toBeNull();
        expect(standInIdsLeft(code).has(id), id).toBe(true);
      }
    }
  } finally {
    leave(SHARED);
    holdSide(null);
    vi.unstubAllGlobals();
  }
}, 60_000);

describe('the parts register and the painted grounds', () => {
  it('the floors\' part is a folder of the sources and names the pack it goes to', () => {
    expect(grounds.length).toBeGreaterThan(0);
    const part = JSON.parse(readFileSync(join(root, SOURCES_DIR, PART, 'part.json'), 'utf8')) as { part: string; pack: string; frames: unknown[] };
    expect(part.part).toBe(PART);
    expect(part.pack).toBe(PACK);
    expect(part.frames.length).toBeGreaterThan(0);
    const first = lands[0]!.code;
    expect(LANDS).toContain(first);
    expect(packOf(first)).toBe(PACK);
    expect(PART).toBe('floor-' + PACK);
    registerFloors();
    try { expect(lookFor('ground', first, '')).toBe(paintGround); }
    finally { unregisterFloors(); }
    expect(proven.has(first)).toBe(true);
  });

  it('counts no ground a stand-in that the floors paint from the land\'s pack', () => {
    const owed = grounds.filter((p) => p.state === 'stand-in' && proven.has(p.id)).map((p) => `land_ground:${p.id}`);
    expect(owed, `painted and counted a stand-in. Run: ${stateCommand(owed)}`).toEqual([]);
  });

  it('counts no ground built that the rule does not hold painted', () => {
    const wrong = grounds.filter((p) => p.state === 'built' && !proven.has(p.id)).map((p) => `land_ground:${p.id}`);
    expect(wrong, `counted built against the rule. Run: ${stateCommand(wrong, 'stand-in')}`).toEqual([]);
  });

  it('the rule says no for a land the floors do not name, and no painter is left named after the reading', () => {
    expect(proven.has('no-such-land')).toBe(false);
    for (const code of ['no-such-land', ...grounds.map(p => p.id)]) expect(lookFor('ground', code, '')).toBeNull();
  });

  it('never calls the stand-in itself built or retires it without both the scene declaration and a painted floor', () => {
    for (const [index, land] of lands.entries()) {
      const id = index === 0 ? 'level.ground' : 'level.ground.' + land.code;
      const row = register.parts.find(p => !p.gone && p.kind === 'scene_stand_in' && p.id === id);
      const fallback = FALLBACKS.includes(id);
      const local = FALLBACKS_BY_LAND[land.code]?.includes(id) ?? false;
      if (fallback || local) expect(proven.has(land.code), id).toBe(true);
      expect(row?.state, id).toBe(fallback ? 'fallback' : 'stand-in');
      expect(row?.by_land ?? {}, id).toEqual(local ? { [land.code]: 'fallback' } : {});
    }
  });

  it('rejects a borrowed pack, a missing frame, a bad rectangle and a changed sheet despite the part name', () => {
    const dir = join(root, PACKS_DIR, PACK);
    const source = json(join(root, SOURCES_DIR, PART, 'part.json'));
    const book = json(join(dir, 'pack.json'));
    const base = PART + '/base';
    const read = (file: string) => readFileSync(join(dir, file));
    expect(() => packedFloor(PACK, { ...source, pack: 'other' }, book, read)).toThrow();
    const missing = structuredClone(book);
    delete missing.frames[base];
    expect(() => packedFloor(PACK, source, missing, read)).toThrow(/frame set/);
    const moved = structuredClone(book);
    moved.frames[base].x = -1;
    expect(() => packedFloor(PACK, source, moved, read)).toThrow(/bounds/);
    const conditional = structuredClone(book);
    conditional.sheets[conditional.frames[base].sheet].group = 'one-level-only';
    expect(() => packedFloor(PACK, source, conditional, read)).toThrow(/conditional floor sheet/);
    expect(() => packedFloor(PACK, source, book, (f: string) => {
      const copy = read(f);
      copy[0] = copy[0]! ^ 1;
      return copy;
    })).toThrow(/webp/);
  });
});
