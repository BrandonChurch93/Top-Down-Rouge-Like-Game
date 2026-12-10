// A sheet is never let go while its pack stands (SHEETS 26, cure (a) of the lead's ruling of Dec 4, 4:56 PM MT).
// PixiJS lets the card's copy of a picture go when nothing drew it for a minute of the machine's clock
// (GCSystem, gcMaxUnusedTime; TextureSource.autoGarbageCollect), and sends it anew at its next use: with a
// land's pack on eight sheets a sheet no body used for a minute came back in mid play, a picture seconds long.
// A picture made from an image answers `true` whatever `data` asked (ImageSource writes it after its options),
// so the loader sets the word on the source it was given, and that is what is held here.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SHARED, install, leave } from '../../../src/world/index';
import { holdSide, loadPack } from '../../../src/world/sheets/load';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). A limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

interface Source { of: string; asked: unknown; autoGarbageCollect: boolean }
const made: Source[] = [];
const unloaded: string[] = [];
vi.mock('pixi.js', () => ({
  Assets: {
    // As the engine's own picture of an image: let go when idle, whatever `data` says.
    load: (ask: { alias: string; src: string; data: Record<string, unknown> }) => {
      const source: Source = { of: ask.src, asked: ask.data.autoGarbageCollect, autoGarbageCollect: true };
      made.push(source);
      return Promise.resolve({ source });
    },
    unload: (name: string) => { unloaded.push(name); return Promise.resolve(); },
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly made: { source: Source }) {} destroy(): void {} },
}));

afterEach(() => { leave('la1'); leave(SHARED); holdSide(null); vi.unstubAllGlobals(); made.length = 0; unloaded.length = 0; });

const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
const sheet = (file: string, more: object = {}) => ({ file, width: 8, height: 8, bytes: 1, sha256: '', ...more });
const json = {
  packer: 1, pack: 'land', sheets: [sheet('land-0.webp'), sheet('land-1.webp', { repeat: true }), sheet('land-2.webp', { lossy: 80 })],
  frames: { 'a/one': frame(0), 'floor/base': frame(1), 'b/two': frame(2) }, looks: [],
};
function page(): void {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(json) }));
  holdSide(json.sheets[0]!.width);
}

describe('a sheet of a pack that stands', () => {
  it('is never let go by the engine\'s idle sweep: every sheet, the repeating one and the lossy one too', async () => {
    page();
    await loadPack('land', '/keep/');
    expect(made.map((s) => s.of)).toEqual(['/keep/land/land-0.webp', '/keep/land/land-1.webp', '/keep/land/land-2.webp']);
    expect(made.map((s) => s.autoGarbageCollect)).toEqual([false, false, false]);
  });

  it('is kept on the very source its frames draw from', async () => {
    page();
    const pack = await loadPack('land', '/keep/');
    for (const [name, f] of Object.entries(json.frames)) {
      const t = pack.textures.get(name) as unknown as { made: { source: Source } };
      expect(t.made.source, name).toBe(made[f.sheet]);
      expect(t.made.source.autoGarbageCollect, name).toBe(false);
    }
  });

  it('is let go when its pack is: release unloads every sheet by its name (control)', async () => {
    page();
    // an address of this clause's own: the loader counts who holds a sheet by its address (`holders` of
    // src/world/sheets/load.ts), and the packs the clauses above loaded at /keep/ were never let go
    const pack = await loadPack('land', '/keep-control/');
    expect(unloaded).toEqual([]);
    pack.release();
    expect(unloaded).toEqual(['/keep-control/land/land-0.webp', '/keep-control/land/land-1.webp', '/keep-control/land/land-2.webp']);
  });
});

// (b) of the same ruling: each sheet of a pack is sent to the card before the land's first step. The loader
// holds no renderer; the door names the sheets that stand, and the one who holds the renderer sends them
// (the app, after `enter(level)` and before the scene's first step). `missing` is the app's word for a
// level whose pictures do not all stand (kit/REQUESTS.md R119, the screens' builder's pick of Dec 4, 5:12 PM MT).
describe('the door\'s words for the one who holds the renderer', () => {
  const LEVEL = 'LA1.1';
  const of = (list: readonly unknown[]) => list.map((t) => (t as { source: Source }).source.of);

  it('names every sheet of a level that stands, the shared pack\'s first, and none before', async () => {
    page();
    const door = install('/door/', [SHARED, 'la1']);
    expect(door.sheets(LEVEL)).toEqual([]);
    await door.ready;
    expect(of(door.sheets(LEVEL))).toEqual(['/door/common/land-0.webp', '/door/common/land-1.webp', '/door/common/land-2.webp']);
    await expect(door.enter(LEVEL)).resolves.toBe(true);
    expect(of(door.sheets(LEVEL))).toEqual([
      '/door/common/land-0.webp', '/door/common/land-1.webp', '/door/common/land-2.webp',
      '/door/la1/land-0.webp', '/door/la1/land-1.webp', '/door/la1/land-2.webp',
    ]);
    for (const t of door.sheets(LEVEL)) expect((t as unknown as { source: Source }).source.autoGarbageCollect).toBe(false);
    door.leave(LEVEL);
    expect(of(door.sheets(LEVEL))).toEqual(['/door/common/land-0.webp', '/door/common/land-1.webp', '/door/common/land-2.webp']);
  });

  it('names the packs of a level that are on its list and do not stand', async () => {
    page();
    const door = install('/door/', [SHARED, 'la1']);
    expect(door.missing(LEVEL)).toEqual([SHARED, 'la1']);
    await door.ready;
    expect(door.missing(LEVEL)).toEqual(['la1']);
    await door.enter(LEVEL);
    expect(door.missing(LEVEL)).toEqual([]);
    // a land that has no pack is not missing: its level plays on the stand-ins by the list's own word
    expect(door.missing('LA2.1')).toEqual([]);
    door.leave(LEVEL);
    expect(door.missing(LEVEL)).toEqual(['la1']);
  });

  it('under Node names no sheet, and every pack of the list as missing', async () => {
    const door = install('/door/', [SHARED, 'la1']);
    await expect(door.ready).resolves.toBe(false);
    expect(door.sheets(LEVEL)).toEqual([]);
    expect(door.missing(LEVEL)).toEqual([SHARED, 'la1']);
    expect(door.missing(SHARED)).toEqual([SHARED]);
  });
});
