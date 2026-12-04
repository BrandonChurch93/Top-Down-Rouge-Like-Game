// A tile that joins itself (the floors' ask of Dec 3, 2026, 8:25 PM MT; the manager's BUILD-36B: the floor's
// base as one repeating picture). A frame's "repeat": true in part.json, good only for an "alone", "opaque"
// file, goes to its sheet in pack.json, and the loader gives that sheet, and no other, the address mode
// `repeat`. The word moves no byte of a picture.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { ROOT, buildAll } from '../../../pipeline/art/pack.mjs';
import { webpEncoder } from '../../../pipeline/art/lib/webp.mjs';
import { PACKS, holdSide, loadPack } from '../../../src/world/sheets/load';
import type { PackJson } from '../../../src/world/sheets/pack';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000). It is a limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });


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

// A run that repeats BY AXIS (the lead's ask of Dec 4, 2026, 1:06 AM MT, for the map walls' runs): "repeat":
// "x" or "y" beside true. The run repeats along that axis and is held at its other two sides, so that the
// colour of its far long side never mixes into its near one. The word goes to the sheet as it is written.
describe('a run that repeats by axis: the pack', () => {
  const plain = buildAll({ src: TEST_PART, format });
  const byAxis = (['x', 'y'] as const).map((axis) => ({ axis, built: scratch(`axis-${axis}`, (f) => { f.repeat = axis; }) }));

  it('carries "repeat": "x" and "y" of an alone, opaque frame to its sheet as written, and to no other sheet', () => {
    for (const { axis, built } of byAxis) {
      expect(built.faults, axis).toEqual([]);
      const json = built.packs.get('test')!.json as PackJson;
      const tile = json.frames['test-floor/tile'];
      expect(json.sheets[tile.sheet].repeat, axis).toBe(axis);
      expect(json.sheets.filter((s, n) => n !== tile.sheet && 'repeat' in s), axis).toEqual([]);
      expect([tile.x, tile.y, tile.w, tile.h], axis).toEqual([0, 0, json.sheets[tile.sheet].width, json.sheets[tile.sheet].height]);
    }
  });

  it('moves no byte of a picture by the axis', () => {
    const a = [...plain.packs.get('test')!.files].filter(([n]) => n !== 'pack.json').map(([n, b]) => `${n} ${sha(b)}`);
    for (const { axis, built } of byAxis) expect([...built.packs.get('test')!.files].filter(([n]) => n !== 'pack.json').map(([n, b]) => `${n} ${sha(b)}`), axis).toEqual(a);
  });

  it('refuses an axis on a frame that is not an alone, opaque file, and any other word (control: "z", "X", "xy", 1)', () => {
    const words = /"repeat" is true, for an "alone", "opaque" file only .*or "x" or "y"/;
    expect(scratch('axis-not-opaque', (f) => { f.repeat = 'x'; delete f.opaque; }).faults.join('\n')).toMatch(words);
    expect(scratch('axis-not-alone', (f) => { f.repeat = 'y'; delete f.alone; }).faults.join('\n')).toMatch(words);
    expect(scratch('axis-packed', () => undefined, (frames) => { frames[0].repeat = 'x'; }).faults.join('\n')).toMatch(words);
    for (const word of ['z', 'X', 'xy', 1]) expect(scratch('axis-word', (f) => { f.repeat = word; }).faults.join('\n'), String(word)).toMatch(words);
  });
});

describe('a see-through run that repeats by axis: the pack (the ask of the floors of Dec 4, 2026, 2:40 AM MT)', () => {
  // The test body's `soft` (a soft round with a clear margin about it, its alpha never whole; the part's
  // "alpha" is "asis") stands for a wall's run with gaps between its merlons and a shade at its foot.
  const soft = (frames: Record<string, unknown>[]) => frames.find((f) => f.name === 'soft')!;
  const plain = buildAll({ src: TEST_PART, format });
  const alone = scratch('glass-alone', () => undefined, (frames) => { soft(frames).alone = true; });
  const byAxis = (['x', 'y'] as const).map((axis) => ({ axis, built: scratch(`glass-${axis}`, () => undefined, (frames) => { soft(frames).alone = true; soft(frames).repeat = axis; }) }));

  it('carries "x" and "y" of an alone, see-through frame of an "asis" part to a sheet of its own, and to no other sheet', () => {
    for (const { axis, built } of byAxis) {
      expect(built.faults, axis).toEqual([]);
      const json = built.packs.get('test')!.json as PackJson;
      const run = json.frames['test-body/soft'];
      expect(json.sheets[run.sheet].repeat, axis).toBe(axis);
      expect(json.sheets.filter((s, n) => n !== run.sheet && 'repeat' in s), axis).toEqual([]);
      expect(Object.values(json.frames).filter((f) => f.sheet === run.sheet), axis).toEqual([run]);
      expect([run.x, run.y, run.w, run.h], axis).toEqual([0, 0, json.sheets[run.sheet].width, json.sheets[run.sheet].height]);
    }
  });

  it('trims no side of it and keeps its anchor (control: the same frame packed with the others is trimmed)', () => {
    const packed = (plain.packs.get('test')!.json as PackJson).frames['test-body/soft'];
    for (const { axis, built } of byAxis) {
      const run = (built.packs.get('test')!.json as PackJson).frames['test-body/soft'];
      // the source is 400 by 200 px and its paint 340 by 170 (pipeline/art/test-part/make.mjs): a ratio of 2 whole, of 2 trimmed too,
      // so the proof is the size itself: the whole picture is wider and taller than its paint by the margin
      expect(run.w / packed.w, axis).toBeCloseTo(400 / 340, 1);
      expect(run.h / packed.h, axis).toBeCloseTo(200 / 170, 1);
      expect(run.wL / packed.wL, axis).toBeCloseTo(400 / 340, 5);
      expect([run.ax, run.ay], axis).toEqual([0.5, 0.5]);
    }
  });

  it('moves no byte of the picture by the axis (control: the frame alone with no word; its alpha as the part says, "asis")', () => {
    const fileOf = (built: ReturnType<typeof buildAll>) => {
      const json = built.packs.get('test')!.json as PackJson;
      return sha(built.packs.get('test')!.files.get(json.sheets[json.frames['test-body/soft'].sheet].file)!);
    };
    expect(alone.faults).toEqual([]);
    expect('repeat' in (alone.packs.get('test')!.json as PackJson).sheets[(alone.packs.get('test')!.json as PackJson).frames['test-body/soft'].sheet]).toBe(false);
    for (const { axis, built } of byAxis) expect(fileOf(built), axis).toBe(fileOf(alone));
  });

  it('refuses it where the part does not say "asis", where the frame is not alone, and the word true on a see-through frame', () => {
    const words = /"repeat" is true, for an "alone", "opaque" file only .*or "x" or "y".*"asis"/;
    const noAsis = (name: string, alpha: unknown) => {
      const src = join(WORK, name);
      rmSync(src, { recursive: true, force: true });
      cpSync(TEST_PART, src, { recursive: true });
      const path = join(src, 'test-body', 'part.json');
      const m = JSON.parse(readFileSync(path, 'utf8')) as { alpha?: unknown; frames: Record<string, unknown>[] };
      if (alpha === undefined) delete m.alpha; else m.alpha = alpha;
      soft(m.frames).alone = true; soft(m.frames).repeat = 'x';
      writeFileSync(path, JSON.stringify(m));
      return buildAll({ src, format });
    };
    expect(noAsis('glass-clean', 'clean').faults.join('\n')).toMatch(words);
    expect(noAsis('glass-no-word', undefined).faults.join('\n')).toMatch(words);
    expect(scratch('glass-packed', () => undefined, (frames) => { soft(frames).repeat = 'y'; }).faults.join('\n')).toMatch(words);
    expect(scratch('glass-true', () => undefined, (frames) => { soft(frames).alone = true; soft(frames).repeat = true; }).faults.join('\n')).toMatch(words);
    for (const word of ['z', 'xy', 1]) expect(scratch('glass-word', () => undefined, (frames) => { soft(frames).alone = true; soft(frames).repeat = word; }).faults.join('\n'), String(word)).toMatch(words);
  });
});

describe('a tile that joins itself: the game\'s packs', () => {
  const said: string[] = [];
  for (const part of readdirSync(join(ROOT, 'assets-src'))) {
    const path = join(ROOT, 'assets-src', part, 'part.json');
    if (!existsSync(path)) continue;
    const m = JSON.parse(readFileSync(path, 'utf8')) as { part: string; pack: string; frames?: { name: string; repeat?: unknown }[] };
    for (const f of m.frames ?? []) if (f.repeat !== undefined) said.push(`${m.pack} ${m.part}/${f.name} ${String(f.repeat)}`);
  }

  it('name `repeat` on the sheet of each frame whose part says the word, and on no other sheet', () => {
    const got: string[] = [];
    for (const pack of PACKS) {
      const json = JSON.parse(readFileSync(join(ROOT, 'public/assets', pack, 'pack.json'), 'utf8')) as PackJson;
      json.sheets.forEach((sheet, n) => {
        if (!('repeat' in sheet)) return;
        // true, or an axis: and below, the very word its part wrote (was `toBe(true)` while true was the one word)
        expect([true, 'x', 'y'], `${pack} ${sheet.file}`).toContain(sheet.repeat);
        const on = Object.entries(json.frames).filter(([, f]) => f.sheet === n);
        // one frame, the whole sheet: a second frame on a repeating sheet would bleed over its edge
        expect(on.length, `${pack} ${sheet.file}`).toBe(1);
        expect([on[0][1].x, on[0][1].y, on[0][1].w, on[0][1].h], on[0][0]).toEqual([0, 0, sheet.width, sheet.height]);
        got.push(`${pack} ${on[0][0]} ${String(sheet.repeat)}`);
      });
    }
    expect(got.sort()).toEqual([...said].sort());
  });

  it('hold the floor\'s base of LA1 as such a tile (FLOOR 11: the base as one repeating picture)', () => {
    expect(said).toContain('la1 floor-la1/base true');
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

  it('loads a sheet named repeat "x" or "y" with that axis repeating and the other held at its edge', async () => {
    page({ ...json, sheets: [sheet('tiles-0.webp', { repeat: 'x' }), sheet('tiles-1.webp', { repeat: 'y' }), sheet('tiles-2.webp', { repeat: true })] });
    await loadPack('tiles', '/axes/');
    expect(loaded[0].data).toEqual({ ...AS_BEFORE, addressModeU: 'repeat', addressModeV: 'clamp-to-edge' });
    expect(loaded[1].data).toEqual({ ...AS_BEFORE, addressModeU: 'clamp-to-edge', addressModeV: 'repeat' });
    // true stays the word of both axes, as before the axes were
    expect(loaded[2].data).toEqual({ ...AS_BEFORE, addressMode: 'repeat' });
  });

  it('loads a sheet with a word the loader does not know as before (control: the pack refuses such a word; a carried file may hold one)', async () => {
    page({ ...json, sheets: [sheet('tiles-0.webp', { repeat: 'z' }), sheet('tiles-1.webp', { repeat: 'X' }), sheet('tiles-2.webp', { repeat: 1 })] });
    await loadPack('tiles', '/words/');
    expect(loaded.map((l) => l.data)).toEqual([AS_BEFORE, AS_BEFORE, AS_BEFORE]);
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
