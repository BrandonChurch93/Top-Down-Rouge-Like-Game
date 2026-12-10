// THE BORDER AND ITS REASON (the lead's ruling of Dec 5, 2026, 1:50 PM MT, bound (b), and his GO of Dec 8,
// 2026, 11:41 AM MT, on the border of what a draw reads; PACK.md, The border).
// Every frame of a sheet has `PAD` pixels of its own edge around it (pipeline/art/pack.mjs), so that a draw
// that reads past the frame's edge reads the frame and never its neighbour. The border is what a draw reads
// ONLY because the game draws its sheets with linear filtering and with no mipmaps: a linear read takes
// the pixels on either side of its point and no further. With mipmaps a read of a smaller level takes pixels
// two, four, eight apart, and the border would have to grow with them.
// So this file is red the day the game's load asks for mipmaps, or another filter, or the border is laid
// under the reach: the two are held TOGETHER, by the door the game itself enters a level through.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FILTER_REACH, PAD } from '../../../pipeline/art/pack.mjs';
import { SHARED, enter, install, leave } from '../../../src/world/index';
import { holdSide } from '../../../src/world/sheets/load';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of Dec 4, 1:22 AM MT:
 * at least 60,000 ms for a test that reads a pack). A limit of the machine's time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** What the loader asked of the engine for a sheet. */
interface Asked { of: string; scaleMode: unknown; mipmaps: unknown }
const asked: Asked[] = [];
vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { alias: string; src: string; data: Record<string, unknown> }) => {
      asked.push({ of: ask.src, scaleMode: ask.data.scaleMode, mipmaps: ask.data.autoGenerateMipmaps });
      return Promise.resolve({ source: { autoGarbageCollect: true } });
    },
    unload: () => Promise.resolve(),
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly made: unknown) {} destroy(): void {} },
}));

/** A land and a level of it, as the app names them to the door. */
const LAND = 'la1';
const LEVEL = 'LA1.1';
/** The filter of a sheet whose read takes the pixels beside its point and no further. */
const LINEAR = 'linear';

afterEach(() => { leave(LAND); leave(SHARED); holdSide(null); vi.unstubAllGlobals(); asked.length = 0; });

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

describe('the border around a frame and the load it rests on', () => {
  it('is what a draw reads past a frame\'s edge, or more, and a draw reads a pixel: two frames lie twice the reach apart or more', () => {
    expect(Number.isInteger(FILTER_REACH)).toBe(true);
    expect(FILTER_REACH).toBeGreaterThan(0);
    expect(Number.isInteger(PAD)).toBe(true);
    expect(PAD).toBeGreaterThanOrEqual(FILTER_REACH);
    // between two frames: the border of the one and the border of the other
    expect(PAD + PAD).toBeGreaterThanOrEqual(FILTER_REACH + FILTER_REACH);
  });

  it('holds only while the game loads every sheet with linear filtering and no mipmaps: the door\'s own load, the shared pack and a level\'s land', async () => {
    page();
    const door = install('/border/', [SHARED, LAND]);
    await expect(door.ready).resolves.toBe(true);
    await expect(door.enter(LEVEL)).resolves.toBe(true);
    // the three sheets of each pack: the plain one, the repeating one and the lossy one
    expect(asked.map((a) => a.of)).toEqual([SHARED, LAND].flatMap((p) => json.sheets.map((s) => `/border/${p}/${s.file}`)));
    expect(asked.map((a) => a.scaleMode)).toEqual(asked.map(() => LINEAR));
    expect(asked.map((a) => a.mipmaps)).toEqual(asked.map(() => false));
  });

  it('the red control: a load that asks for mipmaps (the measure of PACK.md alone) is told from the game\'s', async () => {
    page();
    await expect(enter(LAND, '/border/', true)).resolves.toBe(true);
    expect(asked.length).toBe(json.sheets.length);
    expect(asked.map((a) => a.mipmaps)).toEqual(asked.map(() => true));
  });
});
