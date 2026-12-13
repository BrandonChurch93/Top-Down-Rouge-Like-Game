// THE FRAMES OF ONE PART, cut, cleaned, scaled and anchored (pipeline/art/pack.mjs, buildPart), and three words of
// the pack's own file (buildAll): asked of parts the test makes, in no time.
//
// WHY THIS FILE: the sweep of pack.mjs of Dec 11, 2026 (work/reports/sheets_builder.md) found changes of these
// lines that no test turned red, the slow ones that read the packs as they ship among them: the alpha of a part
// that says "clean" left as painted, an opaque frame's alpha not made full, the cell of a sheet's second row,
// a side rounded down, a frame alone of the packer's side refused, pack.json's sources and originals out of
// their order and its lines indented otherwise. No fault was found: the code did each of these right.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { MAX_SIDE, ROOT, buildAll, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { blank, cleanAlpha } from '../../../pipeline/art/lib/image.mjs';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';

/** The time limit of every test of this file and of its making, now a hook's work (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Picture = { width: number; height: number; data: Uint8Array };
type Packed = { key: string; img: Picture; wL: number; hL: number; ax: number; ay: number };
type Built = { frames: Packed[]; pxPerL: number; warnings: string[] };
type Read = { part: Record<string, unknown> | null; faults: string[] };
type Sheet = { file: string; width: number; height: number };
type PackJson = { sheets: Sheet[]; frames: Record<string, { sheet: number; w: number; h: number }>; sources: Record<string, string>; originals: Record<string, string> };

const CHANNELS = ['red', 'green', 'blue', 'alpha'];
const ALPHA = CHANNELS.indexOf('alpha');
const FULL = 255;
/** The made root, made as `beforeAll` begins and not as the file is read (why: tiles-words.test.ts, WORK). */
let root = '';
afterAll(() => { if (root !== '') rmSync(root, { recursive: true, force: true }); });
const put = (file: string, data: string | Uint8Array): void => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, data); };

/** The pixels for 1 L the pack cuts at: every made part holds as many, so a frame is packed pixel for pixel. Read from the made root, once it is made. */
let TARGET = Number.NaN;
const size = (): { px: number; L: number; pick: string } => ({ px: TARGET, L: 1, pick: 'the test\'s: one source pixel a packed pixel' });
let SRC = '';
beforeAll(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'build-part-')));
  put(join(root, 'config/showcase.json'), readFileSync(join(ROOT, 'config/showcase.json')));
  put(join(root, 'src/data/settings.json'), readFileSync(join(ROOT, 'src/data/settings.json')));
  TARGET = (sharpest(root) as { pxPerL: number }).pxPerL;
  SRC = join(root, 'assets-src');
});
const PACK = 't';

// the test's own colour and its own alpha, between the two ends of the cleaning
const COLOUR = [200, 100, 50];
const FAINT = 128;
/** A picture w by h, clear, with the box [x0, y0, x1, y1) painted in the test's colour at the alpha. */
const picture = (w: number, h: number, boxes: [number, number, number, number][], alpha: number): Picture => {
  const img = blank(w, h) as Picture;
  for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) img.data.set([...COLOUR, alpha], (y * w + x) * CHANNELS.length);
  return img;
};
const png = (img: Picture): Uint8Array => encodePng(img) as Uint8Array;
const alphas = (img: Picture): number[] => Array.from({ length: img.width * img.height }, (_, p) => img.data[p * CHANNELS.length + ALPHA]!);
const colours = (img: Picture): number[][] => Array.from({ length: img.width * img.height }, (_, p) => [...img.data.slice(p * CHANNELS.length, p * CHANNELS.length + ALPHA)]);
const part = (folder: string, manifest: Record<string, unknown>): Read => {
  put(join(SRC, folder, 'part.json'), JSON.stringify({ part: folder, pack: PACK, size: size(), ...manifest }));
  return readPart(join(SRC, folder), root) as Read;
};
const build = (read: Read, target: number = TARGET): Built => (buildPart as (part: unknown, target: number, root: string) => Built)(read.part, target, root);

// A PART THAT SAYS NOTHING OF ITS ALPHA (it is cleaned) and one that says "asis": one frame, painted whole, faint
const W = 40;
const H = 30;
let faintClean: Read;
let faintAsis: Read;
beforeAll(() => {
  put(join(SRC, 'faint-clean', 'p.png'), png(picture(W, H, [[0, 0, W, H]], FAINT)));
  put(join(SRC, 'faint-asis', 'p.png'), png(picture(W, H, [[0, 0, W, H]], FAINT)));
  faintClean = part('faint-clean', { made: 'code', frames: [{ name: 'p', file: 'p.png' }] });
  faintAsis = part('faint-asis', { made: 'code', alpha: 'asis', frames: [{ name: 'p', file: 'p.png' }] });
});
/** What the cleaning makes of the faint alpha, by the packer's own cleaning of one pixel. */
const CLEANED = (cleanAlpha(picture(1, 1, [[0, 0, 1, 1]], FAINT)) as Picture).data[ALPHA]!;

// AN OPAQUE FRAME, alone, of a part that cleans: its file is as faint
let opaque: Read;
beforeAll(() => {
  put(join(SRC, 'opaque-part', 'tile.png'), png(picture(W, H, [[0, 0, W, H]], FAINT)));
  opaque = part('opaque-part', { made: 'code', frames: [{ name: 'tile', file: 'tile.png', alone: true, opaque: true }] });
});

// A SHEET OF CELLS, two columns by two rows, the same box in every cell, the anchor a point of the cell
const CELL = 20;
const BOX: [number, number, number, number] = [5, 4, 15, 12];
const GRID = { cols: 2, rows: 2 };
const cells = Array.from({ length: GRID.cols * GRID.rows }, (_, i) => [i % GRID.cols, Math.floor(i / GRID.cols)] as const);
// the anchor: the middle of the box, in the pixels of a cell
const ANCHOR = [(BOX[0] + BOX[2]) / 2, (BOX[1] + BOX[3]) / 2];
let sheet: Read;
beforeAll(() => {
  put(join(SRC, 'sheet-part', 'turn.png'), png(picture(GRID.cols * CELL, GRID.rows * CELL, cells.map(([cx, cy]) => [BOX[0] + cx * CELL, BOX[1] + cy * CELL, BOX[2] + cx * CELL, BOX[3] + cy * CELL]), FULL)));
  sheet = part('sheet-part', { made: 'code', alpha: 'asis', anchor: ANCHOR, frames: [{ name: 'turn', sheet: 'turn.png', grid: `${GRID.cols}x${GRID.rows}` }] });
});

// A FRAME ALONE OF THE PACKER'S SIDE: as high as a sheet may be and a pixel wide, and as wide and a pixel high
let side: Read;
beforeAll(() => {
  put(join(SRC, 'side-part', 'high.png'), png(picture(1, MAX_SIDE as number, [[0, 0, 1, MAX_SIDE as number]], FULL)));
  put(join(SRC, 'side-part', 'wide.png'), png(picture(MAX_SIDE as number, 1, [[0, 0, MAX_SIDE as number, 1]], FULL)));
  side = part('side-part', { made: 'code', frames: [{ name: 'high', file: 'high.png', alone: true, opaque: true }, { name: 'wide', file: 'wide.png', alone: true, opaque: true }] });
});

// A PART WITH REFERENCES, its frames and their references written against the order of their names
let refs: Read;
beforeAll(() => {
  for (const file of ['z.png', 'a.png', 'original/z-take.png', 'original/a-take.png']) put(join(SRC, 'ref-part', file), png(picture(W, H, [[0, 0, W, H]], FULL)));
  refs = part('ref-part', { frames: [{ name: 'z', file: 'z.png', from: 'original/z-take.png' }, { name: 'a', file: 'a.png', from: 'original/a-take.png' }] });
});

describe('the frames of one part', () => {
  it('the made parts read whole', () => {
    for (const read of [faintClean, faintAsis, opaque, sheet, side, refs]) {
      expect(read.faults).toEqual([]);
      expect(read.part).not.toBeNull();
    }
    // the faint alpha is one the cleaning moves, and neither none nor full
    expect(CLEANED).not.toBe(FAINT);
    expect(CLEANED).toBeGreaterThan(0);
    expect(CLEANED).toBeLessThan(FULL);
  });

  it('a part cleans the alpha of its frames unless it says "asis": the faint alpha is the cleaned one, and as painted under "asis"', () => {
    const clean = build(faintClean).frames[0]!;
    expect([clean.img.width, clean.img.height]).toEqual([W, H]);
    expect(new Set(alphas(clean.img))).toEqual(new Set([CLEANED]));
    const asis = build(faintAsis).frames[0]!;
    expect(new Set(alphas(asis.img))).toEqual(new Set([FAINT]));
    for (const f of [clean, asis]) expect(new Set(colours(f.img).map(String))).toEqual(new Set([String(COLOUR)]));
  });

  it('an opaque frame is full at every pixel, whatever its file\'s alpha, and keeps its colours', () => {
    const f = build(opaque).frames[0]!;
    expect([f.img.width, f.img.height]).toEqual([W, H]);
    expect(f.img.data.length).toBe(W * H * CHANNELS.length);
    expect(new Set(alphas(f.img))).toEqual(new Set([FULL]));
    expect(new Set(colours(f.img).map(String))).toEqual(new Set([String(COLOUR)]));
  });

  it('a sheet of cells: every cell\'s frame is its box, and an anchor in pixels is a point of the CELL, in the second row as in the first', () => {
    const built = build(sheet);
    expect(built.warnings).toEqual([]);
    expect(built.frames.map((f) => f.key)).toEqual(cells.map((_, i) => `sheet-part/turn_${i}`));
    for (const f of built.frames) {
      expect([f.img.width, f.img.height], f.key).toEqual([BOX[2] - BOX[0], BOX[3] - BOX[1]]);
      // the middle of the box: half the frame, by both sides
      expect([f.ax, f.ay], f.key).toEqual([(ANCHOR[0]! - BOX[0]) / (BOX[2] - BOX[0]), (ANCHOR[1]! - BOX[1]) / (BOX[3] - BOX[1])]);
      expect([f.wL, f.hL], f.key).toEqual([(BOX[2] - BOX[0]) / TARGET, (BOX[3] - BOX[1]) / TARGET]);
    }
  });

  it('a side is scaled to the NEAREST pixel: a scale that leaves both sides past the half rounds both up', () => {
    // the test's own scale: both sides of the faint picture fall past a half pixel under it
    const SCALE = 0.49;
    const past = (v: number): boolean => v * SCALE - Math.floor(v * SCALE) > 0.5;
    expect(past(W) && past(H)).toBe(true);
    const f = build(faintClean, TARGET * SCALE).frames[0]!;
    expect([f.img.width, f.img.height]).toEqual([Math.ceil(W * SCALE), Math.ceil(H * SCALE)]);
    // the size in L is the source's, not the rounded picture's
    expect([f.wL, f.hL]).toEqual([W / TARGET, H / TARGET]);
  });
});

describe('the pack of the made parts', () => {
  /** The pack of the made parts, built as the hook runs: the parts are made by the hooks above. */
  let built: { faults: string[]; packs: Map<string, { files: Map<string, Uint8Array>; json: PackJson }> };
  beforeAll(() => { built = buildAll({ src: SRC, format: 'png', root }) as { faults: string[]; packs: Map<string, { files: Map<string, Uint8Array>; json: PackJson }> }; });

  it('builds with no fault; a frame alone of the packer\'s side, by its height or by its width, is a sheet of its own', () => {
    expect(built.faults).toEqual([]);
    const json = built.packs.get(PACK)!.json;
    const sizeOf = (key: string): number[] => { const s = json.sheets[json.frames[key]!.sheet]!; return [s.width, s.height]; };
    expect(sizeOf('side-part/high')).toEqual([1, MAX_SIDE]);
    expect(sizeOf('side-part/wide')).toEqual([MAX_SIDE, 1]);
  });

  it('pack.json: the sources and the originals stand by their names, whatever order the manifests name them in', () => {
    const json = built.packs.get(PACK)!.json;
    const byName = (names: string[]): string[] => [...names].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const sources = Object.keys(json.sources);
    expect(sources).toEqual(byName(sources));
    expect(sources).toContain('assets-src/ref-part/z.png');
    expect(sources.indexOf('assets-src/ref-part/a.png')).toBeLessThan(sources.indexOf('assets-src/ref-part/z.png'));
    expect(Object.keys(json.originals)).toEqual(['assets-src/ref-part/original/a-take.png', 'assets-src/ref-part/original/z-take.png']);
  });

  it('pack.json is written a space a level, with a line\'s end at its end', () => {
    const text = Buffer.from(built.packs.get(PACK)!.files.get('pack.json')!).toString('utf8');
    expect(text).toBe(`${JSON.stringify(JSON.parse(text), null, 1)}\n`);
  });
});
