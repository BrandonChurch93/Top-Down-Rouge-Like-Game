// npm run art (pipeline/art/pack.mjs): the same sources give the same bytes, the check passes on what the
// pack made and names what is wrong when a source or a packed file moved, and the pack's pixels for 1 L are
// those of the sharpest judged window by the rule of src/core/window.ts.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { LIST, MAX_SIDE, PAD, ROOT, buildAll, checkAll, foreign, listText, mine, readPart, sharpest, writeAll, closeView } from '../../../pipeline/art/pack.mjs';
import { decodePng, encodePng } from '../../../pipeline/art/lib/png.mjs';
import { alphaBox, cleanAlpha, cutByAlpha, resize, shelves } from '../../../pipeline/art/lib/image.mjs';
import { webpEncoder } from '../../../pipeline/art/lib/webp.mjs';

/**
 * The time limit of every test of this file, a named number of its own (the lead's rule of
 * Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack, a carried file or
 * decodes pictures; none stands on vitest's own 5,000). It is a limit of the machine's
 * time, not an expect of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });


const TEST_PART = join(ROOT, 'pipeline/art/test-part');
const WORK = join(ROOT, 'out/work/pack-vitest');
// Lossless WebP where the machine can write it (python3 with Pillow, kit/PROGRESS.md, Pinned versions); PNG by Node alone where not.
const format: 'webp' | 'png' = webpEncoder().ok ? 'webp' : 'png';
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const hashes = (r: ReturnType<typeof buildAll>) => [...r.packs].flatMap(([pack, p]) => [...p.files].map(([name, bytes]) => `${pack}/${name} ${sha(bytes)}`));

afterAll(() => rmSync(WORK, { recursive: true, force: true }));

describe('npm run art', () => {
  const first = buildAll({ src: TEST_PART, format });
  const json = first.packs.get('test')!.json;

  it('packs the test part with no fault', () => {
    expect(first.faults).toEqual([]);
    expect(first.parts.map((p) => p!.name)).toEqual(['test-body', 'test-floor']);
    expect(Object.keys(json.frames)).toHaveLength(12);
  });

  it('gives the same bytes on a second run', () => {
    const second = buildAll({ src: TEST_PART, format });
    expect(hashes(second)).toEqual(hashes(first));
    expect(hashes(first).length).toBeGreaterThan(2);
  });

  it('gives the same pixels as PNG and as WebP: the JSON differs only in the files', () => {
    const png = buildAll({ src: TEST_PART, format: 'png' }).packs.get('test')!.json;
    expect(png.frames).toEqual(json.frames);
    expect(png.sources).toEqual(json.sources);
  });

  it('holds every source by its sha256', () => {
    for (const [file, hash] of Object.entries(json.sources)) expect(sha(readFileSync(join(ROOT, file))), file).toBe(hash);
    expect(Object.keys(json.sources)).toContain('pipeline/art/test-part/test-body/part.json');
    expect(Object.keys(json.sources)).toContain('pipeline/art/test-part/test-body/turn.png');
  });

  it('keeps every sheet at the largest side of the packer or under, every frame inside its sheet with its border', () => {
    for (const s of json.sheets) { expect(s.width).toBeLessThanOrEqual(MAX_SIDE); expect(s.height).toBeLessThanOrEqual(MAX_SIDE); }
    for (const [name, f] of Object.entries(json.frames) as [string, { sheet: number; x: number; y: number; w: number; h: number }][]) {
      const s = json.sheets[f.sheet];
      const pad = name.startsWith('test-floor/') ? 0 : PAD;
      expect(f.x >= pad && f.y >= pad && f.x + f.w + pad <= s.width && f.y + f.h + pad <= s.height, name).toBe(true);
    }
  });

  it('reads the size by name from src/data and scales to the sharpest window, never up', () => {
    const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8'));
    const radius = settings.enemy_light_body_radius_L.value;
    expect(json.parts['test-body'].unitL).toBe(radius);
    // the disc is drawn with the body's own radius: its frame stands for two radii (and the smooth rim's pixel)
    const disc = json.frames['test-body/disc'];
    expect(disc.wL).toBeGreaterThanOrEqual(2 * radius);
    expect(disc.wL).toBeLessThan(2 * radius + 0.01);
    expect(Math.abs(disc.w - disc.wL * json.pxPerL)).toBeLessThanOrEqual(0.5);
    expect(disc.ax).toBeCloseTo(0.5, 2);
    // feet: the lowest painted row, the middle of the paint across
    expect(json.frames['test-body/post'].ay).toBe(1);
    expect(json.frames['test-body/post'].ax).toBeCloseTo(0.5, 2);
    // an alone, opaque tile is one whole file and stands for its stated size
    expect(json.frames['test-floor/tile']).toMatchObject({ x: 0, y: 0, wL: 2, hL: 2 });
  });

  it('cuts a grid by alpha into its cells in reading order', () => {
    for (let i = 0; i < 8; i++) expect(json.frames[`test-body/turn_${i}`], `turn_${i}`).toBeDefined();
    const w = json.frames['test-body/turn_0'].w;
    for (let i = 1; i < 8; i++) expect(Math.abs(json.frames[`test-body/turn_${i}`].w - w)).toBeLessThanOrEqual(1);
  });

  it('takes its pixels for 1 L from the windows of the config by the rule of src/core/window.ts', () => {
    const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8'));
    const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8'));
    const rule = { areaL2: settings.view_area_L2.value, minAspect: settings.view_min_aspect.value, maxAspect: settings.view_max_aspect.value };
    const all = Object.entries(cfg.windows as Record<string, { width?: number; height?: number }>).filter(([, w]) => typeof w === 'object' && w.width).map(([name, w]) => [name, visibleArea(w.width!, w.height!, rule).pxPerL] as const);
    expect(all).toHaveLength(4);
    const s = sharpest();
    for (const [name, px] of all) expect((s.windows as Record<string, number>)[name]).toBeCloseTo(px, 9);
    expect(s.pxPerL).toBeCloseTo(Math.max(...all.map(([, px]) => px)), 9);
    expect(json.pxPerL).toBeCloseTo(s.pxPerL, 5);
  });

  it("says what the field's closest view asks of the pack, by field_zoom_start read by name (addendum 031, rule 15)", () => {
    const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8'));
    const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8'));
    const rule = { areaL2: settings.view_area_L2.value, minAspect: settings.view_min_aspect.value, maxAspect: settings.view_max_aspect.value };
    const start = settings.field_zoom_start.value as number;
    const whole = Math.max(...(settings.field_zoom_start_choices.value as number[])); // the view of today, where the rule is off
    expect(start).toBeGreaterThan(0);
    expect(start).toBeLessThanOrEqual(whole);
    const cut = sharpest();
    // the data's own start: every window shows its pixels for 1 L divided by it, and the sharpest one is drawn
    // larger than cut by the view's own share and no more
    const now = closeView();
    expect(now.start).toBe(start);
    expect(now.cut).toBe(cut.pxPerL);
    for (const [name, w] of Object.entries(cfg.windows as Record<string, { width?: number; height?: number }>)) {
      if (typeof w !== 'object' || !w.width) continue;
      const px = visibleArea(w.width!, w.height!, rule).pxPerL / start;
      expect(now.windows[name].pxPerL, name).toBeCloseTo(px, 9);
      expect(now.windows[name].times, name).toBeCloseTo(px / cut.pxPerL, 9);
    }
    expect(now.most.name).toBe(cut.name);
    expect(now.most.times).toBeCloseTo(whole / start, 9);
    // PACK.md's table: each choice it names is this sum at that choice, to the two places it prints
    const doc = readFileSync(join(ROOT, 'pipeline/art/PACK.md'), 'utf8');
    const from = doc.indexOf('### The closer view');
    expect(from).toBeGreaterThan(0);
    const lines = doc.slice(from).split('\n');
    const head = lines.findIndex((l) => l.startsWith('| Window | px a L at '));
    expect(head).toBeGreaterThan(0);
    const choices = [...lines[head].matchAll(/px a L at ([0-9.]+)/g)].map((m) => Number(m[1]));
    expect(choices.length).toBeGreaterThanOrEqual(2);
    const rows = [];
    for (let i = head + 2; lines[i]?.startsWith('|'); i++) rows.push(lines[i].split('|').slice(1, -1).map((c) => c.trim()));
    const names = Object.keys(cut.windows);
    expect(rows).toHaveLength(names.length);
    for (const row of rows) {
      const name = names.find((n) => row[0].startsWith(`${n} `));
      expect(name, row[0]).toBeDefined();
      choices.forEach((c, k) => {
        const at = closeView(ROOT, c).windows[name!];
        expect(row[1 + 2 * k], `${name} at ${c}`).toBe(at.pxPerL.toFixed(2));
        expect(row[2 + 2 * k], `${name} at ${c}`).toBe(at.times.toFixed(2));
      });
    }
  });
});

describe('npm run art -- --check', () => {
  const src = join(WORK, 'src');
  const out = join(WORK, 'out');
  rmSync(WORK, { recursive: true, force: true });
  mkdirSync(WORK, { recursive: true });
  cpSync(TEST_PART, src, { recursive: true });
  const pack = () => writeAll(out, buildAll({ src, format }).packs);
  pack();

  it('passes on what the pack made', () => {
    const r = checkAll({ src, out });
    expect(r.faults).toEqual([]);
    expect(r).toMatchObject({ parts: 2, packs: 1, frames: 12 });
  });

  it('names a source that changed since the pack', () => {
    const file = join(src, 'test-body', 'disc.png');
    const img = decodePng(readFileSync(file));
    img.data[0] ^= 1;
    writeFileSync(file, encodePng(img));
    expect(checkAll({ src, out }).faults.join('\n')).toMatch(/disc\.png has changed since the pack/);
    pack();
    expect(checkAll({ src, out }).faults).toEqual([]);
  });

  it('names a packed file that is not the one the JSON names, and a file laid there by hand', () => {
    const sheet = readdirSync(join(out, 'test')).find((n) => n !== 'pack.json')!;
    const bytes = readFileSync(join(out, 'test', sheet));
    writeFileSync(join(out, 'test', sheet), Buffer.concat([bytes, Buffer.from([0])]));
    writeFileSync(join(out, 'test', 'by-hand.png'), bytes);
    const faults = checkAll({ src, out }).faults.join('\n');
    expect(faults).toMatch(/sha256 differs/);
    expect(faults).toMatch(/by-hand\.png is not named by pack\.json/);
    pack();
    expect(checkAll({ src, out }).faults).toEqual([]);
  });

  it('leaves another script\'s folder alone, and lets no pack take its name', () => {
    mkdirSync(join(out, 'ui', 'kit'), { recursive: true });
    writeFileSync(join(out, 'ui', 'kit', 'register.json'), '{}');
    const r = checkAll({ src, out });
    expect(r.faults).toEqual([]);
    expect(r.notes.join('\n')).toMatch(/ui: it holds no pack\.json of this packer/);
    pack();
    expect(readFileSync(join(out, 'ui', 'kit', 'register.json'), 'utf8')).toBe('{}');
    // with a pack.json of its own maker (the interface kit's, for the marks' check): the same
    writeFileSync(join(out, 'ui', 'pack.json'), JSON.stringify({ packer: 'ui_kit', sheets: [], frames: {}, originals: {} }));
    expect(checkAll({ src, out }).faults).toEqual([]);
    pack();
    expect(JSON.parse(readFileSync(join(out, 'ui', 'pack.json'), 'utf8')).packer).toBe('ui_kit');
    expect(foreign(out, ['ui', 'test'])).toHaveLength(1);
    expect(foreign(out, ['ui'])[0]).toMatch(/no part may name the pack "ui"/);
    expect(mine(join(out, 'ui'))).toBe(false);
    expect(mine(join(out, 'test'))).toBe(true);
    rmSync(join(out, 'ui'), { recursive: true });
  });

  it('holds the list of the packs the game reads to the packs on disk', () => {
    const list = join(WORK, 'packs.json');
    expect(checkAll({ src, out, list }).faults.join('\n')).toMatch(/packs\.json does not name the packs/);
    writeFileSync(list, listText(['test']));
    expect(checkAll({ src, out, list }).faults).toEqual([]);
    writeFileSync(list, listText(['test', 'other']));
    expect(checkAll({ src, out, list }).faults.join('\n')).toMatch(/packs\.json does not name the packs/);
    // the game's own list is the one the game's own check holds
    expect(readFileSync(join(ROOT, LIST), 'utf8')).toBe(listText(JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')).packs));
  });

  it('names a frame whose file is not there, and packs nothing then', () => {
    const manifest = join(src, 'test-body', 'part.json');
    const text = readFileSync(manifest, 'utf8');
    writeFileSync(manifest, text.replace('"post.png"', '"gone.png"'));
    expect(checkAll({ src, out }).faults.join('\n')).toMatch(/there is no file .*gone\.png/);
    const r = buildAll({ src, format });
    expect(r.faults.join('\n')).toMatch(/gone\.png/);
    expect(r.packs.size).toBe(0);
    writeFileSync(manifest, text);
  });

  it('refuses a size typed by hand with no pick, and a setting that is no length', () => {
    const manifest = join(src, 'test-floor', 'part.json');
    const text = readFileSync(manifest, 'utf8');
    const m = JSON.parse(text);
    writeFileSync(manifest, JSON.stringify({ ...m, size: { px: 640, L: 2 } }));
    expect(readPart(join(src, 'test-floor')).faults.join('\n')).toMatch(/"size\.pick" must say why/);
    writeFileSync(manifest, JSON.stringify({ ...m, size: { px: 640, setting: 'view_area_L2' } }));
    expect(readPart(join(src, 'test-floor')).faults.join('\n')).toMatch(/is no length in L/);
    writeFileSync(manifest, text);
  });

  it('writes the mark: the original a frame was made from, by path and sha256, and holds the original to it', () => {
    const manifest = join(src, 'test-floor', 'part.json');
    const text = readFileSync(manifest, 'utf8');
    const { made: _made, ...m } = JSON.parse(text);
    // a part that is not made by code and names no original is not packed
    writeFileSync(manifest, JSON.stringify(m));
    expect(readPart(join(src, 'test-floor')).faults.join('\n')).toMatch(/names no "from"/);
    // a file standing for the tool's (here the tile itself, made by code), named by the part
    const original = join(src, 'test-floor', 'original', 'take.png');
    mkdirSync(join(src, 'test-floor', 'original'), { recursive: true });
    const bytes = readFileSync(join(src, 'test-floor', 'tile.png'));
    writeFileSync(original, bytes);
    writeFileSync(manifest, JSON.stringify({ ...m, from: 'original/take.png' }));
    pack();
    expect(checkAll({ src, out }).faults).toEqual([]);
    const json = JSON.parse(readFileSync(join(out, 'test', 'pack.json'), 'utf8'));
    const [path, ...more] = Object.keys(json.originals);
    expect(more).toEqual([]);
    expect(path).toMatch(/test-floor\/original\/take\.png$/);
    expect(json.originals[path!]).toBe(createHash('sha256').update(bytes).digest('hex'));
    expect(json.frames['test-floor/tile'].from).toEqual([path]);
    expect(json.frames['test-body/disc'].from).toBeUndefined();
    // the pack left the original as it was; an original that changes is named
    expect(readFileSync(original).equals(bytes)).toBe(true);
    writeFileSync(original, Buffer.concat([bytes, Buffer.from([0])]));
    expect(checkAll({ src, out }).faults.join('\n')).toMatch(/take\.png is not the file the pack was made from/);
    rmSync(join(src, 'test-floor', 'original'), { recursive: true });
    writeFileSync(manifest, text);
    pack();
    expect(checkAll({ src, out }).faults).toEqual([]);
  });
});

describe('the pack\'s pixels', () => {
  it('reads back the PNG it writes', () => {
    const img = { width: 3, height: 2, data: new Uint8Array([255, 0, 0, 255, 0, 255, 0, 128, 0, 0, 255, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) };
    expect([...decodePng(encodePng(img)).data]).toEqual([...img.data]);
    expect(sha(encodePng(img))).toBe(sha(encodePng(img)));
  });

  it('stretches the picture tool\'s alpha to its ends (slice.py: 12 and 236)', () => {
    const img = { width: 4, height: 1, data: new Uint8Array([9, 9, 9, 12, 9, 9, 9, 236, 9, 9, 9, 124, 9, 9, 9, 250]) };
    const a = cleanAlpha(img).data;
    expect([a[3], a[7], a[11], a[15]]).toEqual([0, 255, 128, 255]);
  });

  it('cuts two blobs of a 2x1 grid apart and scales without a rim', () => {
    const img = { width: 40, height: 20, data: new Uint8Array(40 * 20 * 4) };
    const dot = (cx: number) => { for (let y = 5; y < 15; y++) for (let x = cx - 5; x < cx + 5; x++) img.data.set([200, 100, 50, 255], (y * 40 + x) * 4); };
    dot(10); dot(30);
    const cuts = cutByAlpha(img, 2, 1);
    expect(cuts.map((c: { img: { width: number; height: number }; x: number } | null) => [c!.img.width, c!.img.height, c!.x])).toEqual([[10, 10, 5], [10, 10, 25]]);
    const small = resize(cuts[0]!.img, 5, 5);
    // premultiplied scaling: a painted pixel keeps the paint's colour whatever its alpha
    for (let p = 0; p < 25; p++) if (small.data[p * 4 + 3] > 0) expect([small.data[p * 4], small.data[p * 4 + 1], small.data[p * 4 + 2]]).toEqual([200, 100, 50]);
    expect(alphaBox(small)).toEqual([0, 0, 5, 5]);
  });

  it('lays frames into as many sheets as it takes, none over the limit', () => {
    const items = Array.from({ length: 40 }, (_, i) => ({ key: `f${String(i).padStart(2, '0')}`, w: 100, h: 90 + (i % 5) }));
    const sheets = shelves(items, 4, 512);
    expect(sheets.length).toBeGreaterThan(1);
    expect(sheets.reduce((n: number, s: { at: Map<string, number[]> }) => n + s.at.size, 0)).toBe(40);
    for (const s of sheets) { expect(s.width).toBeLessThanOrEqual(512); expect(s.height).toBeLessThanOrEqual(512); }
    expect(() => shelves([{ key: 'big', w: 600, h: 10 }], 4, 512)).toThrow(/over 512 a side/);
  });
});
