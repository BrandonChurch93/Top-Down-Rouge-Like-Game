// A tile that joins itself (the floors' ask of Dec 3, 2026, 8:25 PM MT; the manager's BUILD-36B: the floor's
// base as one repeating picture). A frame's "repeat": true in part.json, good only for an "alone", "opaque"
// file, goes to its sheet in pack.json, and the loader gives that sheet, and no other, the address mode
// `repeat`. The word moves no byte of a picture.
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { ROOT, buildAll } from '../../../pipeline/art/pack.mjs';
import { webpEncoder } from '../../../pipeline/art/lib/webp.mjs';
import { holdSide, loadPack } from '../../../src/world/sheets/load';
import type { PackJson } from '../../../src/world/sheets/pack';

const TEST_PART = join(ROOT, 'pipeline/art/test-part');
const WORK = join(ROOT, 'out/work/repeat-vitest');
const format: 'webp' | 'png' = webpEncoder().ok ? 'webp' : 'png';
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');

/** What the loader gave PixiJS for each picture it asked for. */
const loaded: { src: string; data: Record<string, unknown> }[] = [];
vi.mock('pixi.js', () => ({
  Assets: {
    load: (ask: { src: string; data: Record<string, unknown> }) => { loaded.push({ src: ask.src, data: ask.data }); return Promise.resolve({ source: { of: ask.src } }); },
    unload: () => Promise.resolve(),
  },
  Rectangle: class { constructor(readonly x: number, readonly y: number, readonly width: number, readonly height: number) {} },
  Texture: class { constructor(readonly made: unknown) {} destroy(): void {} },
}));

afterAll(() => rmSync(WORK, { recursive: true, force: true }));
afterEach(() => { holdSide(null); vi.unstubAllGlobals(); loaded.length = 0; });

/** The test part copied to a scratch folder, its floor's and its body's manifests changed by `floor` and `body`. */
function scratch(name: string, floor: (frame: Record<string, unknown>) => void, body: (frames: Record<string, unknown>[]) => void = () => undefined) {
  const src = join(WORK, name);
  rmSync(src, { recursive: true, force: true });
  cpSync(TEST_PART, src, { recursive: true });
  const change = (part: string, f: (frames: Record<string, unknown>[]) => void) => {
    const path = join(src, part, 'part.json');
    const m = JSON.parse(readFileSync(path, 'utf8')) as { frames: Record<string, unknown>[] };
    f(m.frames);
    writeFileSync(path, JSON.stringify(m));
  };
  change('test-floor', (frames) => floor(frames[0]));
  change('test-body', body);
  return buildAll({ src, format });
}

describe('a tile that joins itself: the pack', () => {
  const plain = buildAll({ src: TEST_PART, format });
  const said = scratch('said', (f) => { f.repeat = true; });

  it('carries "repeat": true of an alone, opaque frame to its sheet, and to no other sheet', () => {
    expect(said.faults).toEqual([]);
    const json = said.packs.get('test')!.json as PackJson;
    const tile = json.frames['test-floor/tile'];
    expect(json.sheets.length).toBeGreaterThan(1);
    expect(json.sheets[tile.sheet].repeat).toBe(true);
    expect(json.sheets.filter((s, n) => n !== tile.sheet && 'repeat' in s)).toEqual([]);
    // the sheet is the tile and nothing more: no border, so its right edge meets its left
    expect([tile.x, tile.y, tile.w, tile.h]).toEqual([0, 0, json.sheets[tile.sheet].width, json.sheets[tile.sheet].height]);
  });

  it('says nothing of a sheet whose frame does not say the word (the packs as before)', () => {
    expect(plain.faults).toEqual([]);
    expect((plain.packs.get('test')!.json as PackJson).sheets.filter((s) => 'repeat' in s)).toEqual([]);
  });

  it('moves no byte of a picture by the word', () => {
    const a = [...plain.packs.get('test')!.files].filter(([n]) => n !== 'pack.json').map(([n, b]) => `${n} ${sha(b)}`);
    const b = [...said.packs.get('test')!.files].filter(([n]) => n !== 'pack.json').map(([n, b2]) => `${n} ${sha(b2)}`);
    expect(b).toEqual(a);
    expect(a.length).toBeGreaterThan(1);
  });

  it('refuses the word on a frame that is not an alone, opaque file, and any value but true', () => {
    const words = /"repeat" is true, for an "alone", "opaque" file only/;
    expect(scratch('not-opaque', (f) => { f.repeat = true; delete f.opaque; }).faults.join('\n')).toMatch(words);
    expect(scratch('not-alone', (f) => { f.repeat = true; delete f.alone; }).faults.join('\n')).toMatch(words);
    expect(scratch('packed', () => undefined, (frames) => { frames[0].repeat = true; }).faults.join('\n')).toMatch(words);
    expect(scratch('false', (f) => { f.repeat = false; }).faults.join('\n')).toMatch(words);
    expect(scratch('a-word', (f) => { f.repeat = 'yes'; }).faults.join('\n')).toMatch(words);
  });
});

describe('a tile that joins itself: the loader', () => {
  const frame = (sheet: number) => ({ sheet, x: 0, y: 0, w: 8, h: 8, wL: 1, hL: 1, ax: 0.5, ay: 0.5 });
  const sheet = (file: string, more: object = {}) => ({ file, width: 8, height: 8, bytes: 1, sha256: '', ...more });
  const json = {
    packer: 1, pack: 'tiles', sheets: [sheet('tiles-0.webp'), sheet('tiles-1.webp', { repeat: true }), sheet('tiles-2.webp', { lossy: 80 })],
    frames: { 'a/one': frame(0), 'floor/base': frame(1), 'floor/far': frame(2) }, looks: [],
  };
  const page = (pack: object) => {
    vi.stubGlobal('document', {});
    vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(pack) }));
    holdSide(json.sheets[0].width);
  };
  const AS_BEFORE = { scaleMode: 'linear', autoGenerateMipmaps: false };

  it('loads a sheet named repeat with the address mode repeat', async () => {
    page(json);
    await loadPack('tiles', '/here/');
    expect(loaded.map((l) => l.src)).toEqual(['/here/tiles/tiles-0.webp', '/here/tiles/tiles-1.webp', '/here/tiles/tiles-2.webp']);
    expect(loaded[1].data).toEqual({ ...AS_BEFORE, addressMode: 'repeat' });
  });

  it('loads every other sheet as before: linear, no mipmaps, and no word of an address mode', async () => {
    page(json);
    await loadPack('tiles', '/here/');
    expect(loaded[0].data).toEqual(AS_BEFORE);
    expect(loaded[2].data).toEqual(AS_BEFORE);
    // a pack that says the word nowhere, and one that says it false
    loaded.length = 0;
    page({ ...json, sheets: [sheet('tiles-0.webp'), sheet('tiles-1.webp'), sheet('tiles-2.webp', { repeat: false })] });
    await loadPack('tiles', '/there/');
    expect(loaded.map((l) => l.data)).toEqual([AS_BEFORE, AS_BEFORE, AS_BEFORE]);
  });
});
