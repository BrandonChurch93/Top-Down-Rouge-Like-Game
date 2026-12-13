// THE ROADS OF THE BUILD (pipeline/art/pack.mjs: anchorOf, buildPart, buildAll, writeAll).
// The game's parts walk the build by its plain roads: a frame's anchor by a word, no empty picture, no two
// packs with a sheet of one size, no source that is no PNG, no frame over the side. Here each other road is
// walked on parts THE TEST MAKES (pictures of its own, written by the packer's own PNG writer), cut one
// source pixel a packed pixel, so that every place and size read back is the test's own picture's.
// No number of the game is typed: the side and the pad are the packer's, read by name.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { MAX_SIDE, PACKER, PAD, ROOT, buildAll, checkAll, sharpest, writeAll } from '../../../pipeline/art/pack.mjs';
import { blank } from '../../../pipeline/art/lib/image.mjs';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';
import { webpEncoder } from '../../../pipeline/art/lib/webp.mjs';

/** The time limit of every test of this file and of its making, now a hook's work (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Sheet = { file: string; width: number; height: number; bytes: number; sha256: string; lossy?: number; repeat?: unknown; group?: string };
type Frame = { sheet: number; x: number; y: number; w: number; h: number; wL: number; hL: number; ax: number; ay: number; lies?: string; top?: number[] };
type PackJson = { pack: string; packer: number; format: string; sheets: Sheet[]; frames: Record<string, Frame>; looks: { look: string }[]; held?: unknown[]; groups?: Record<string, { parts: string[]; sheets: number[]; memoryBytes: number }> };
type Built = { packs: Map<string, { files: Map<string, Uint8Array>; json: PackJson }>; faults: string[]; warnings: string[]; parts: { name: string }[] };
type Box = [number, number, number, number];
type Part = [name: string, manifest: Record<string, unknown>, files: Record<string, string | Uint8Array>];

/** The made root, made as `beforeAll` begins and not as the file is read (why: tiles-words.test.ts, WORK). */
let root = '';
afterAll(() => { if (root !== '') rmSync(root, { recursive: true, force: true }); });
const put = (file: string, data: string | Uint8Array): void => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, data); };
/** One source pixel a packed pixel: the part's px a L is the pack's own. Read from the made root, once it is made. */
let PX_PER_L = Number.NaN;
beforeAll(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'build-words-')));
  put(join(root, 'config/showcase.json'), readFileSync(join(ROOT, 'config/showcase.json')));
  put(join(root, 'src/data/settings.json'), readFileSync(join(ROOT, 'src/data/settings.json')));
  PX_PER_L = (sharpest(root) as { pxPerL: number }).pxPerL;
});

/** A picture of the test's: clear, with the boxes painted whole. */
const pic = (width: number, height: number, boxes: Box[] = []): Uint8Array => {
  const img = blank(width, height) as { width: number; height: number; data: Uint8Array };
  for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) img.data.set([200, 100, 50, 255], (y * width + x) * 4);
  return encodePng(img) as Uint8Array;
};
// the test's picture: W by H, its paint a box of BW by BH inside it
const W = 40;
const H = 30;
const BOX: Box = [10, 5, 30, 25];
const BW = BOX[2] - BOX[0];
const BH = BOX[3] - BOX[1];
const PAINTED = pic(W, H, [BOX]);
const FULL = pic(W, H, [[0, 0, W, H]]);
const CLEAR = pic(W, H);

let trees = 0;
/** A folder of sources of the test's, each part with its manifest and its files; the folder's path from the root. */
const tree = (parts: Part[]): { src: string; rel: string } => {
  const rel = `tree-${trees++}/assets-src`;
  const src = join(root, rel);
  for (const [name, manifest, files] of parts) {
    put(join(src, name, 'part.json'), JSON.stringify({ part: name, pack: 't', made: 'code', size: { px: PX_PER_L, L: 1, pick: 'the test\'s: one source pixel a packed pixel' }, alpha: 'asis', ...manifest }));
    for (const [file, bytes] of Object.entries(files)) put(join(src, name, file), bytes);
  }
  return { src, rel };
};
const build = (parts: Part[], format = 'png'): Built & { rel: string; src: string } => {
  const t = tree(parts);
  return { ...(buildAll({ src: t.src, format, root }) as Built), ...t };
};
const jsonOf = (r: Built, pack = 't'): PackJson => r.packs.get(pack)!.json;
const one = (pack: string, frame: Record<string, unknown> = {}): Record<string, unknown> => ({ pack, frames: [{ name: 'p', file: 'p.png', ...frame }] });
const sizes = (r: Built, pack: string): [number, number][] => jsonOf(r, pack).sheets.map((s) => [s.width, s.height]);

describe('a frame\'s anchor', () => {
  // the anchor asked, in pixels of the source: a quarter across the paint and three quarters down it
  const AT = [BOX[0] + BW / 4, BOX[1] + (BH * 3) / 4];

  it('a pair is in pixels of the source file: on a trimmed frame it is told from the paint\'s own corner, on a frame alone from the file\'s', () => {
    const r = build([['a', { frames: [{ name: 'cut', file: 'p.png', anchor: AT }, { name: 'whole', file: 'p.png', alone: true, anchor: AT }] }, { 'p.png': PAINTED }]]);
    expect([r.faults, r.warnings]).toEqual([[], []]);
    const f = jsonOf(r).frames;
    expect([f['a/cut']!.w, f['a/cut']!.h, f['a/cut']!.ax, f['a/cut']!.ay]).toEqual([BW, BH, 0.25, 0.75]);
    expect([f['a/whole']!.w, f['a/whole']!.h]).toEqual([W, H]);
    expect(f['a/whole']!.ax).toBeCloseTo(AT[0]! / W, 6);
    expect(f['a/whole']!.ay).toBeCloseTo(AT[1]! / H, 6);
  });

  it('a pair on a sheet of cells is in pixels of the CELL: every cell\'s frame is told the same place', () => {
    const second: Box = [BOX[0] + W, BOX[1], BOX[2] + W, BOX[3]];
    const r = build([['a', { anchor: AT, frames: [{ name: 'w', sheet: 'w.png', grid: '2x1' }] }, { 'w.png': pic(W * 2, H, [BOX, second]) }]]);
    expect([r.faults, r.warnings]).toEqual([[], []]);
    const f = jsonOf(r).frames;
    for (const key of ['a/w_0', 'a/w_1']) expect([key, f[key]!.w, f[key]!.h, f[key]!.ax, f[key]!.ay]).toEqual([key, BW, BH, 0.25, 0.75]);
  });

  it('the part\'s anchor is a frame\'s where the frame says none, and the frame\'s own stands before it', () => {
    const r = build([['a', { anchor: AT, frames: [{ name: 'parts', file: 'p.png' }, { name: 'own', file: 'p.png', anchor: 'centre' }] }, { 'p.png': PAINTED }]]);
    const f = jsonOf(r).frames;
    expect([f['a/parts']!.ax, f['a/parts']!.ay, f['a/own']!.ax, f['a/own']!.ay]).toEqual([0.25, 0.75, 0.5, 0.5]);
  });

  it('a wholly clear picture that stands alone is packed whole: its centre is the file\'s, its feet the middle of the file\'s foot', () => {
    const r = build([['a', { frames: [{ name: 'c', file: 'c.png', alone: true }, { name: 'f', file: 'c.png', alone: true, anchor: 'feet' }] }, { 'c.png': CLEAR }]]);
    expect([r.faults, r.warnings]).toEqual([[], []]);
    const j = jsonOf(r);
    expect(j.sheets.map((s) => [s.width, s.height])).toEqual([[W, H], [W, H]]);
    expect(Object.entries(j.frames).map(([k, f]) => [k, f.sheet, f.x, f.y, f.w, f.h, f.ax, f.ay])).toEqual([['a/c', 0, 0, 0, W, H, 0.5, 0.5], ['a/f', 1, 0, 0, W, H, 0.5, 1]]);
  });
});

describe('an empty picture (PACK.md l.73: a warning at the pack and a fault at the check)', () => {
  it('a wholly clear file that is trimmed is left out with a warning that names it; the check then names the frame the pack lacks', () => {
    const r = build([['a', { frames: [{ name: 'c', file: 'c.png' }, { name: 'p', file: 'p.png' }] }, { 'c.png': CLEAR, 'p.png': PAINTED }]]);
    expect(r.faults).toEqual([]);
    expect(r.warnings).toEqual([`${r.rel}/a/c.png: the frame c is empty and is left out`]);
    expect(Object.keys(jsonOf(r).frames)).toEqual(['a/p']);
    const out = join(root, 'out-empty');
    writeAll(out, r.packs);
    expect((checkAll({ src: r.src, out, root, list: null }) as { faults: string[] }).faults).toEqual(['out-empty/t: the frame a/c is named by the manifest and is not in the pack']);
  });

  it('an empty cell of a sheet is left out by its own name, and the cells beside it keep their numbers', () => {
    const third: Box = [BOX[0] + W * 2, BOX[1], BOX[2] + W * 2, BOX[3]];
    const r = build([['a', { frames: [{ name: 'w', sheet: 'w.png', grid: '3x1' }] }, { 'w.png': pic(W * 3, H, [BOX, third]) }]]);
    expect(r.faults).toEqual([]);
    expect(r.warnings).toEqual([`${r.rel}/a/w.png: the frame w_1 is empty and is left out`]);
    expect(Object.keys(jsonOf(r).frames)).toEqual(['a/w_0', 'a/w_2']);
  });

  it('what the cutter of a sheet warns of is said with the sheet\'s file', () => {
    const atEdge: Box = [0, BOX[1], BW, BOX[3]];
    const r = build([['a', { frames: [{ name: 'e', sheet: 'e.png', grid: '1x1' }] }, { 'e.png': pic(W, H, [atEdge]) }]]);
    expect(r.faults).toEqual([]);
    expect(r.warnings).toEqual([`${r.rel}/a/e.png: artwork touches the left edge of the sheet (something may be cut off)`]);
    expect(Object.keys(jsonOf(r).frames)).toEqual(['a/e_0']);
  });
});

describe('a sheet is told by its size: none takes the size of a sheet of a pack made before it', () => {
  it('a laid sheet is made a clear row taller for every pack before it that holds its size; its frames stay where they lay', () => {
    const r = build([['a', one('a'), { 'p.png': PAINTED }], ['b', one('b'), { 'p.png': PAINTED }], ['c', one('c'), { 'p.png': PAINTED }]]);
    expect([r.faults, r.warnings]).toEqual([[], []]);
    const [[w, h]] = sizes(r, 'a') as [[number, number]];
    expect(sizes(r, 'b')).toEqual([[w, h + 1]]);
    expect(sizes(r, 'c')).toEqual([[w, h + 2]]);
    const at = (pack: string): number[] => { const f = jsonOf(r, pack).frames[`${pack}/p`]!; return [f.sheet, f.x, f.y, f.w, f.h]; };
    expect(at('b')).toEqual(at('a'));
    expect(at('c')).toEqual(at('a'));
    // the row is clear and is counted in what the sheet takes loaded
    expect(r.packs.get('b')!.files.get('b-0.png')!.length).toBe(jsonOf(r, 'b').sheets[0]!.bytes);
  });

  it('a file that stands alone cannot be made taller: each sheet of the size of another pack\'s is a warning that names both packs; two of ONE pack may share a size', () => {
    const two = { pack: 'b', frames: [{ name: 'p', file: 'p.png', alone: true }, { name: 'q', file: 'p.png', alone: true }] };
    const r = build([['a', one('a', { alone: true }), { 'p.png': PAINTED }], ['b', two, { 'p.png': PAINTED }]]);
    expect(r.faults).toEqual([]);
    const word = `b: a sheet of ${W} by ${H} has the size of a sheet of a; the played check cannot tell the two by size`;
    expect(r.warnings).toEqual([word, word]);
    expect([sizes(r, 'a'), sizes(r, 'b')]).toEqual([[[W, H]], [[W, H], [W, H]]]);
    // the same two in one pack: no word
    const same = build([['b', { ...two, pack: 'a' }, { 'p.png': PAINTED }]]);
    expect([same.faults, same.warnings, sizes(same, 'a')]).toEqual([[], [], [[W, H], [W, H]]]);
  });

  it('a laid sheet at the full side cannot be made taller either: a warning, and the size kept', () => {
    const tall = MAX_SIDE - 2 * PAD;
    const picture = pic(4, tall, [[0, 0, 4, tall]]);
    const r = build([['a', one('a'), { 'p.png': picture }], ['b', one('b'), { 'p.png': picture }]]);
    expect(r.faults).toEqual([]);
    const [[w, h]] = sizes(r, 'a') as [[number, number]];
    expect(h).toBe(MAX_SIDE);
    expect(sizes(r, 'b')).toEqual([[w, MAX_SIDE]]);
    expect(r.warnings).toEqual([`b: a sheet of ${w} by ${MAX_SIDE} has the size of a sheet of a; the played check cannot tell the two by size`]);
  });
});

describe('what the build refuses', () => {
  it('a source that is no PNG is a fault by its part\'s folder and the file\'s word; the other parts are still read', () => {
    const r = build([['a', one('t'), { 'p.png': 'no picture' }], ['b', one('t'), { 'p.png': PAINTED }]]);
    expect(r.faults).toEqual([`${r.rel}/a: ${r.rel}/a/p.png is not a PNG file`]);
    expect(Object.keys(jsonOf(r).frames)).toEqual(['b/p']);
  });

  it('a frame alone that is over the packer\'s side is a fault of its pack, which is not made; one at the side is packed', () => {
    const line = (n: number): Uint8Array => pic(n, 1, [[0, 0, n, 1]]);
    const over = build([['a', one('t', { alone: true, opaque: true }), { 'p.png': line(MAX_SIDE + 1) }], ['b', one('u'), { 'p.png': PAINTED }]]);
    expect(over.faults).toEqual([`t: the frame a/p is ${MAX_SIDE + 1} by 1, over ${MAX_SIDE} a side`]);
    expect([...over.packs.keys()]).toEqual(['u']);
    const down = build([['a', one('t', { alone: true, opaque: true }), { 'p.png': pic(1, MAX_SIDE + 1, [[0, 0, 1, MAX_SIDE + 1]]) }]]);
    expect(down.faults).toEqual([`t: the frame a/p is 1 by ${MAX_SIDE + 1}, over ${MAX_SIDE} a side`]);
    const at = build([['a', one('t', { alone: true, opaque: true }), { 'p.png': line(MAX_SIDE) }]]);
    expect([at.faults, sizes(at, 't')]).toEqual([[], [[MAX_SIDE, 1]]]);
  });

  it('a laid frame that with its border is over the side is a fault of its pack by the layer\'s word', () => {
    const r = build([['a', one('t'), { 'p.png': pic(MAX_SIDE + 1, 1, [[0, 0, MAX_SIDE + 1, 1]]) }]]);
    expect(r.faults).toEqual([`t: the frame a/p is ${MAX_SIDE + 1} by 1: with its border it is over ${MAX_SIDE} a side`]);
    expect(r.packs.size).toBe(0);
  });

  it('a part with a fault of its own: the fault is the build\'s, and no pack is made of the others', () => {
    const r = build([['a', { pack: 't', frames: [] }, {}], ['b', one('t'), { 'p.png': PAINTED }]]);
    expect(r.faults).toEqual([`${r.rel}/a/part.json: "frames" must name at least one frame`]);
    expect([r.packs.size, r.parts.map((p) => p.name)]).toEqual([0, ['b']]);
  });

  it('a tree whose config names no window of a width and a height: the pack has no size to cut at, said once, and nothing is cut', () => {
    const word = 'config/showcase.json names no window of a width and a height: the pack has no size to cut at';
    const { src } = tree([['a', one('t'), { 'p.png': PAINTED }], ['b', one('t'), { 'p.png': PAINTED }]]);
    for (const config of [{ windows: {} }, { windows: { narrow: { width: W } } }, { repo: {} }]) {
      const bare = realpathSync(mkdtempSync(join(tmpdir(), 'build-words-bare-')));
      try {
        put(join(bare, 'config/showcase.json'), JSON.stringify(config));
        put(join(bare, 'src/data/settings.json'), readFileSync(join(ROOT, 'src/data/settings.json')));
        const r = buildAll({ src, format: 'png', root: bare }) as Built;
        expect([r.faults, r.packs.size], JSON.stringify(config)).toEqual([[word], 0]);
      } finally { rmSync(bare, { recursive: true, force: true }); }
    }
  });

  it('no folder of sources, and a folder with no part.json in it: no part, no pack, no fault', () => {
    const none = buildAll({ src: join(root, 'not-there'), format: 'png', root }) as Built;
    expect([none.faults, none.warnings, none.packs.size, none.parts.length]).toEqual([[], [], 0, 0]);
    const bare = join(root, 'bare/assets-src');
    put(join(bare, 'a/p.png'), PAINTED);
    put(join(bare, 'file.txt'), 'no folder');
    const r = buildAll({ src: bare, format: 'png', root }) as Built;
    expect([r.faults, r.warnings, r.packs.size, r.parts.length]).toEqual([[], [], 0, 0]);
  });
});

describe('what a frame and a look carry into the pack', () => {
  it('"lies" and "top" are carried as the manifest says them, and a frame that says neither holds neither', () => {
    const top = [0.25, 0.5];
    const r = build([['a', { frames: [{ name: 's', file: 'p.png', lies: 'stands', top }, { name: 'f', file: 'p.png', lies: 'flat' }, { name: 'n', file: 'p.png' }] }, { 'p.png': PAINTED }]]);
    expect([r.faults, r.warnings]).toEqual([[], []]);
    const f = jsonOf(r).frames;
    expect([f['a/s']!.lies, f['a/s']!.top]).toEqual(['stands', top]);
    expect([f['a/f']!.lies, 'top' in f['a/f']!]).toEqual(['flat', false]);
    expect(['lies' in f['a/n']!, 'top' in f['a/n']!]).toEqual([false, false]);
  });

  it('a look held back is in the pack\'s "held" with its why and out of its looks, its frame is not packed, and the body is still a group of its own', () => {
    const file = join(root, 'pipeline/art/held.json');
    const why = 'the test holds it back';
    put(file, JSON.stringify({ held: [{ part: 'a', frames: ['q'], why }, { part: 'c', frames: ['q'], why }] }));
    try {
      const looks = [{ kind: 'enemy', look: 'one', form: '*', sets: { still: ['p'] } }, { kind: 'enemy', look: 'two', form: '*', sets: { still: ['q'] } }];
      // `c` is a body whose ONLY look is held back: it shows no look now, and is a body all the same
      const r = build([['a', { frames: [{ name: 'p', file: 'p.png' }, { name: 'q', file: 'p.png' }], looks }, { 'p.png': PAINTED }], ['b', one('t'), { 'p.png': PAINTED }], ['c', { frames: [{ name: 'p', file: 'p.png' }, { name: 'q', file: 'p.png' }], looks: looks.slice(1) }, { 'p.png': PAINTED }]]);
      expect([r.faults, r.warnings]).toEqual([[], []]);
      const j = jsonOf(r);
      expect(j.held).toEqual([{ kind: 'enemy', look: 'two', form: '*', part: 'a', why }, { kind: 'enemy', look: 'two', form: '*', part: 'c', why }]);
      expect(j.looks.map((l) => l.look)).toEqual(['one']);
      expect(Object.keys(j.frames)).toEqual(['a/p', 'b/p', 'c/p']);
      expect(Object.keys(j.groups ?? {})).toEqual(['a', 'c']);
      expect(j.sheets.map((s) => s.group)).toEqual([undefined, 'a', 'c']);
      // with nothing held back the pack says no "held" at all
      rmSync(file);
      const free = build([['a', { frames: [{ name: 'p', file: 'p.png' }, { name: 'q', file: 'p.png' }], looks }, { 'p.png': PAINTED }]]);
      expect('held' in jsonOf(free)).toBe(false);
      expect(jsonOf(free).looks.map((l) => l.look)).toEqual(['one', 'two']);
    } finally { rmSync(file, { force: true }); }
  });

  /** The kind of a file by its head: a PNG, or a WebP of one of its kinds. */
  const kindOf = (bytes: Uint8Array): string => { const b = Buffer.from(bytes); return b.toString('latin1', 1, 4) === 'PNG' ? 'PNG' : b.toString('latin1', 8, 16); };
  const QUALITY = 80;
  const marked: Part[] = [['a', { frames: [
    { name: 'l', file: 'o.png', alone: true, opaque: true, lossy: QUALITY },
    { name: 'r', file: 'o.png', alone: true, opaque: true, repeat: true },
    { name: 'x', file: 'p.png', alone: true, repeat: 'x' },
    { name: 'p', file: 'p.png' },
  ] }, { 'o.png': FULL, 'p.png': PAINTED }]];

  it('as PNG no sheet is lossy: the word "lossy" is not said, and "repeat" is said as the manifest says it', () => {
    const r = build(marked);
    expect([r.faults, r.warnings]).toEqual([[], []]);
    const j = jsonOf(r);
    expect(j.format).toBe('png');
    expect(j.sheets.map((s) => [s.file, 'lossy' in s, s.repeat])).toEqual([['t-0.png', false, undefined], ['t-1.png', false, undefined], ['t-2.png', false, true], ['t-3.png', false, 'x']]);
    expect(j.sheets.map((s) => kindOf(r.packs.get('t')!.files.get(s.file)!))).toEqual(['PNG', 'PNG', 'PNG', 'PNG']);
    expect(['a/p', 'a/l', 'a/r', 'a/x'].map((k) => j.frames[k]!.sheet)).toEqual([0, 1, 2, 3]);
  });

  it('as WebP the frame that asks a quality is a lossy sheet that says it, and every other is lossless (asked where the WebP writer is on hand, as pack-command.test.ts asks)', () => {
    if (!(webpEncoder() as { ok: boolean }).ok) return;
    const r = build(marked, 'webp');
    expect([r.faults, r.warnings]).toEqual([[], []]);
    const j = jsonOf(r);
    expect(j.format).toBe('webp');
    expect(j.sheets.map((s) => [s.file, s.lossy, s.repeat])).toEqual([['t-0.webp', undefined, undefined], ['t-1.webp', QUALITY, undefined], ['t-2.webp', undefined, true], ['t-3.webp', undefined, 'x']]);
    expect(j.sheets.map((s) => kindOf(r.packs.get('t')!.files.get(s.file)!))).toEqual(['WEBPVP8L', 'WEBPVP8 ', 'WEBPVP8L', 'WEBPVP8L']);
    for (const s of j.sheets) expect(r.packs.get('t')!.files.get(s.file)!.length, s.file).toBe(s.bytes);
  });
});

describe('the writing of the packs', () => {
  it('with no pack and no folder, no folder is made', () => {
    const out = join(root, 'out-never');
    writeAll(out, new Map());
    expect(existsSync(out)).toBe(false);
  });

  it('a pack\'s folder holds what the run made and nothing else; an old pack of this packer is taken away; another script\'s folder and a file beside are left', () => {
    const out = join(root, 'out-write');
    put(join(out, 'old/pack.json'), JSON.stringify({ packer: PACKER }));
    put(join(out, 'old/old-0.png'), PAINTED);
    put(join(out, 'ui/pack.json'), JSON.stringify({ packer: 'ui_kit' }));
    put(join(out, 'bare/x.txt'), 'another script\'s');
    put(join(out, 'file.txt'), 'a file');
    put(join(out, 'a/stray.txt'), 'laid by hand');
    const r = build([['a', one('a'), { 'p.png': PAINTED }]]);
    writeAll(out, r.packs);
    expect(readdirSync(out).sort()).toEqual(['a', 'bare', 'file.txt', 'ui']);
    expect(readdirSync(join(out, 'a')).sort()).toEqual(['a-0.png', 'pack.json']);
    for (const [file, bytes] of r.packs.get('a')!.files) expect(Buffer.from(bytes).equals(readFileSync(join(out, 'a', file))), file).toBe(true);
    expect((checkAll({ src: r.src, out, root, list: null }) as { faults: string[] }).faults).toEqual([]);
    // a run that makes no pack takes the last pack of this packer away and leaves the rest
    writeAll(out, new Map());
    expect(readdirSync(out).sort()).toEqual(['bare', 'file.txt', 'ui']);
    expect(readFileSync(join(out, 'ui/pack.json'), 'utf8')).toBe(JSON.stringify({ packer: 'ui_kit' }));
  });
});
