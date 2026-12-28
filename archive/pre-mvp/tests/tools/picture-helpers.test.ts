// The helper commands crops, sheet, seq and pack (kit/05-ARCHITECTURE.md, the helper commands; kit/07-QUALITY-BAR.md,
// Packs) and the PNG reader and writer under them. Every picture here is made in the test, pixel by pixel.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { blank, crc32, crop, decodePng, encodePng, fit, isPng, paste, pixelsSha256 } from '../../tools/lib/png.mjs';
import { drawText, fitText, glyph, GLYPH, textWidth } from '../../tools/lib/png-text.mjs';
import { boxOf, many, sizeOf, stem } from '../../tools/lib/picture-files.mjs';
import { pngChunks } from '../../tools/lib/c2pa.mjs';
import { boxesAsked, cropName, gridBoxes, tileBoxes } from '../../tools/crops.mjs';
import { colsFor, laySheet, SHEET } from '../../tools/sheet.mjs';
import { cellFor, framesOf, SEQ } from '../../tools/seq.mjs';
import { cropAsked, inside, neutralOrder, PACK, packName, tells } from '../../tools/pack.mjs';
import { at } from '../../tools/lib.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type Picture = { width: number; height: number; data: Uint8Array };
type Colour = [number, number, number, number];

/** A picture whose every pixel differs: red is the column, green the row, blue their sum. */
const ramp = (width: number, height: number): Picture => {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) data.set([x * 3, y * 5, (x + y) * 7, 255], (y * width + x) * 4);
  return { width, height, data };
};
const pixel = (p: Picture, x: number, y: number): number[] => [...p.data.subarray((y * p.width + x) * 4, (y * p.width + x) * 4 + 4)];

// A PNG built by hand, so the reader is held against the format and not against this repo's own writer.
const u32 = (n: number) => Buffer.from([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const chunk = (type: string, data: Uint8Array) => {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), Buffer.from(data)]);
  return Buffer.concat([u32(data.length), body, u32(crc32(body))]);
};
const SIGN = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
/** Rows of raw bytes written with one filter for every row. */
function filtered(rows: number[][], bpp: number, filter: number): Buffer {
  const out: number[] = [];
  rows.forEach((row, y) => {
    out.push(filter);
    row.forEach((v, x) => {
      const left = x >= bpp ? row[x - bpp] : 0;
      const up = y > 0 ? rows[y - 1][x] : 0;
      const corner = x >= bpp && y > 0 ? rows[y - 1][x - bpp] : 0;
      const p = left + up - corner;
      const paeth = Math.abs(p - left) <= Math.abs(p - up) && Math.abs(p - left) <= Math.abs(p - corner) ? left : Math.abs(p - up) <= Math.abs(p - corner) ? up : corner;
      out.push((v - [0, left, up, (left + up) >> 1, paeth][filter]) & 255);
    });
  });
  return Buffer.from(out);
}
function handPng(width: number, height: number, depth: number, kind: number, rows: number[][], bpp: number, { filter = 0, extra = [] as Buffer[], interlace = 0 } = {}): Buffer {
  const head = Buffer.concat([u32(width), u32(height), Buffer.from([depth, kind, 0, 0, interlace])]);
  return Buffer.concat([SIGN, chunk('IHDR', head), ...extra, chunk('IDAT', deflateSync(filtered(rows, bpp, filter))), chunk('IEND', new Uint8Array(0))]);
}

const work = mkdtempSync(join(tmpdir(), 'dk-picture-helpers-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));
const run = (tool: string, ...argv: string[]) => spawnSync(process.execPath, [at('tools', tool), ...argv], { cwd: at('.'), encoding: 'utf8' });
/**
 * The limit of a test that runs a tool as a process of its own (`run`), in ms: a loaded machine's, no number of the
 * game. Each start of node costs its own time and the tests here start a tool two to five times. Alone the pack's
 * test of the key apart takes 1,163 ms; in a whole npm test that was not alone it ran 7,566 ms against vitest's own
 * 5,000 ms (the lead's mail of Dec 3, 2026, 4:18 PM MT, of the mapper's whole run on trial/t34). The limit is a
 * minute, a time no run came near: it only keeps a tool that hangs from holding the whole run, and what the tests
 * prove is in their expects.
 */
const SCRIPT_LIMIT_MS = 60 * 1000;

describe('the PNG reader and writer', () => {
  it('gives a chunk the check sum the format names', () => {
    // The check sum of the empty last chunk of every PNG, as the format's own files carry it.
    expect(crc32(Buffer.from('IEND', 'latin1'))).toBe(0xae426082);
  });
  it('writes a picture and reads the same pixels back', () => {
    const p = ramp(13, 7);
    p.data.set([1, 2, 3, 0], 0);
    const bytes = encodePng(p);
    expect(isPng(bytes)).toBe(true);
    const back = decodePng(bytes);
    expect(back.width).toBe(13);
    expect(back.height).toBe(7);
    expect(pixelsSha256(back)).toBe(pixelsSha256(p));
    expect(encodePng(back).equals(bytes)).toBe(true);
  });
  it('writes the picture and nothing else: head, pixels, end', () => {
    expect(pngChunks(encodePng(ramp(4, 4))).map((c: { type: string }) => c.type)).toEqual(['IHDR', 'IDAT', 'IEND']);
  });
  it('reads every row filter of the format', () => {
    const p = ramp(6, 5);
    const rows = Array.from({ length: 5 }, (_, y) => [...p.data.subarray(y * 24, (y + 1) * 24)]);
    for (const filter of [0, 1, 2, 3, 4]) expect(pixelsSha256(decodePng(handPng(6, 5, 8, 6, rows, 4, { filter }))), `filter ${filter}`).toBe(pixelsSha256(p));
  });
  it('reads grey, grey with alpha, colour, a palette and sixteen bits', () => {
    expect(pixel(decodePng(handPng(2, 1, 8, 0, [[0, 200]], 1)), 1, 0)).toEqual([200, 200, 200, 255]);
    expect(pixel(decodePng(handPng(2, 1, 8, 4, [[9, 255, 80, 40]], 2)), 1, 0)).toEqual([80, 80, 80, 40]);
    expect(pixel(decodePng(handPng(2, 1, 8, 2, [[1, 2, 3, 10, 20, 30]], 3, { filter: 1 })), 1, 0)).toEqual([10, 20, 30, 255]);
    const palette = handPng(3, 1, 8, 3, [[0, 1, 2]], 1, { extra: [chunk('PLTE', Uint8Array.from([255, 0, 0, 0, 255, 0, 0, 0, 255])), chunk('tRNS', Uint8Array.from([255, 128]))] });
    const read = decodePng(palette);
    expect([pixel(read, 0, 0), pixel(read, 1, 0), pixel(read, 2, 0)]).toEqual([[255, 0, 0, 255], [0, 255, 0, 128], [0, 0, 255, 255]]);
    // Sixteen bits keep their high byte.
    expect(pixel(decodePng(handPng(1, 1, 16, 6, [[0x12, 0x34, 0x56, 0x78, 0x9a, 0xbc, 0xde, 0xf0]], 8)), 0, 0)).toEqual([0x12, 0x56, 0x9a, 0xde]);
  });
  it('reads the one colour a picture names as clear', () => {
    const p = decodePng(handPng(2, 1, 8, 2, [[5, 6, 7, 8, 9, 10]], 3, { extra: [chunk('tRNS', Uint8Array.from([0, 5, 0, 6, 0, 7]))] }));
    expect([pixel(p, 0, 0), pixel(p, 1, 0)]).toEqual([[5, 6, 7, 0], [8, 9, 10, 255]]);
  });
  it('refuses by name what it does not read', () => {
    expect(() => decodePng(Buffer.from('not a picture'))).toThrow(/not a PNG/);
    expect(() => decodePng(handPng(1, 1, 8, 6, [[1, 2, 3, 4]], 4, { interlace: 1 }))).toThrow(/interlaced/);
    expect(() => decodePng(handPng(1, 1, 8, 3, [[0]], 1))).toThrow(/palette/);
    expect(() => decodePng(handPng(2, 2, 8, 0, [[1, 2]], 1))).toThrow(/fewer rows/);
    expect(() => encodePng({ width: 2, height: 2, data: new Uint8Array(3) })).toThrow(/four bytes/);
  });
  it('cuts a part pixel for pixel and refuses a box that lies outside', () => {
    const p = ramp(10, 8);
    const part = crop(p, { x: 3, y: 2, w: 4, h: 5 });
    expect([part.width, part.height]).toEqual([4, 5]);
    for (const [x, y] of [[0, 0], [3, 4], [2, 1]]) expect(pixel(part, x, y)).toEqual(pixel(p, x + 3, y + 2));
    expect(pixelsSha256(crop(p, { x: 0, y: 0, w: 10, h: 8 }))).toBe(pixelsSha256(p));
    for (const box of [{ x: 7, y: 0, w: 4, h: 1 }, { x: 0, y: 0, w: 0, h: 1 }, { x: -1, y: 0, w: 2, h: 2 }, { x: 0, y: 4, w: 1, h: 5 }]) expect(() => crop(p, box)).toThrow(/does not lie in the picture/);
  });
  it('lays a picture on another and leaves off what falls outside', () => {
    const red: Colour = [255, 0, 0, 255];
    const onto = blank(4, 4, [0, 0, 0, 255]);
    paste(onto, blank(3, 3, red), 2, -1);
    expect(pixel(onto, 2, 0)).toEqual(red);
    expect(pixel(onto, 3, 1)).toEqual(red);
    expect(pixel(onto, 1, 0)).toEqual([0, 0, 0, 255]);
    expect(pixel(onto, 2, 2)).toEqual([0, 0, 0, 255]);
    paste(onto, blank(2, 2, red), 9, 9);
    paste(onto, blank(2, 2, red), -5, 0);
  });
  it('makes a picture smaller to fit a box, keeps its shape, and never makes one larger', () => {
    const p = blank(8, 4, [0, 0, 0, 255]);
    for (let y = 0; y < 4; y += 1) for (let x = 4; x < 8; x += 1) p.data.set([255, 255, 255, 255], (y * 8 + x) * 4);
    const small = fit(p, 4, 4);
    expect([small.width, small.height]).toEqual([4, 2]);
    expect(pixel(small, 0, 0)).toEqual([0, 0, 0, 255]);
    expect(pixel(small, 3, 1)).toEqual([255, 255, 255, 255]);
    expect(fit(p, 100, 100)).toBe(p);
    // A clear pixel gives no colour to the mean.
    const half = blank(2, 1, [200, 100, 50, 255]);
    half.data.set([0, 0, 0, 0], 4);
    expect(pixel(fit(half, 1, 1), 0, 0)).toEqual([200, 100, 50, 128]);
  });
});

describe('the tools\' own letters', () => {
  it('holds every sign as seven rows of five', () => {
    for (const sign of '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ .-_/:,()+=#') {
      const rows = glyph(sign);
      expect(rows.length, sign).toBe(GLYPH.height);
      for (const row of rows) expect(row, sign).toMatch(new RegExp(`^[#.]{${GLYPH.width}}$`));
    }
    const signs = [...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    expect(new Set(signs.map((s) => glyph(s).join(''))).size).toBe(signs.length);
  });
  it('draws a small letter as its capital and a sign it does not hold as a box', () => {
    expect(glyph('a')).toEqual(glyph('A'));
    expect(glyph('~')).not.toEqual(glyph(' '));
    expect(glyph('~')[0]).toBe('#'.repeat(GLYPH.width));
  });
  it('paints only where a sign has paint, at the scale asked', () => {
    const p = blank(textWidth('I', 2), GLYPH.height * 2, [0, 0, 0, 255]);
    drawText(p, 'I', 0, 0, { scale: 2, colour: [9, 9, 9, 255] });
    const rows = glyph('I');
    for (let y = 0; y < GLYPH.height; y += 1) for (let x = 0; x < GLYPH.width; x += 1) expect(pixel(p, x * 2 + 1, y * 2 + 1)[0], `${x},${y}`).toBe(rows[y][x] === '#' ? 9 : 0);
    expect(() => drawText(p, 'I', 0, 0, { scale: 1.5 })).toThrow(/whole steps/);
  });
  it('cuts a name that is too long and says so with two dots', () => {
    expect(fitText('AB', textWidth('AB'))).toBe('AB');
    const cut = fitText('ABCDEFGH', textWidth('ABCDE'));
    expect(cut).toBe('ABC..');
    expect(textWidth(cut)).toBeLessThanOrEqual(textWidth('ABCDE'));
    expect(fitText('ABC', 1)).toBe('');
  });
});

describe('the words of a command line', () => {
  it('reads a size, a box and a flag given more than once', () => {
    expect(sizeOf('1920x1080')).toEqual({ w: 1920, h: 1080 });
    for (const bad of ['1920', '0x4', 'ax4', '4x4x4']) expect(sizeOf(bad), bad).toBeNull();
    expect(boxOf('1,2,30,40')).toEqual({ x: 1, y: 2, w: 30, h: 40 });
    for (const bad of ['1,2,3', '1,2,3,-4', 'a,b,c,d']) expect(boxOf(bad), bad).toBeNull();
    expect(many(['a.png', '--box', '1,2,3,4', '--grid', '2x2', '--box', '5,6,7,8', '--box'], 'box')).toEqual(['1,2,3,4', '5,6,7,8']);
    expect(stem('some folder/A picture (2).png')).toBe('A-picture-2-');
  });
});

describe('crops', () => {
  it('cuts a grid that covers the picture once, the last column and row taking what is left', () => {
    const boxes = gridBoxes(10, 7, 3, 2);
    expect(boxes.length).toBe(6);
    expect(boxes[2]).toEqual({ x: 6, y: 0, w: 4, h: 3 });
    expect(boxes[5]).toEqual({ x: 6, y: 3, w: 4, h: 4 });
    expect(boxes.reduce((n, b) => n + b.w * b.h, 0)).toBe(10 * 7);
    expect(() => gridBoxes(2, 2, 3, 1)).toThrow(/cannot be cut/);
  });
  it('cuts tiles of one size, the edge tiles as small as what is left', () => {
    const boxes = tileBoxes(10, 7, 4, 4);
    expect(boxes.map((b) => [b.x, b.y, b.w, b.h])).toEqual([[0, 0, 4, 4], [4, 0, 4, 4], [8, 0, 2, 4], [0, 4, 4, 3], [4, 4, 4, 3], [8, 4, 2, 3]]);
    expect(boxes.reduce((n, b) => n + b.w * b.h, 0)).toBe(10 * 7);
  });
  it('takes the named boxes first, then the grid, then the tiles, and names a bad word', () => {
    const asked = boxesAsked({ width: 8, height: 8 }, { boxes: ['1,1,2,2'], grid: '2x1', tile: '8x8' });
    expect(asked).toEqual([{ x: 1, y: 1, w: 2, h: 2 }, { x: 0, y: 0, w: 4, h: 8 }, { x: 4, y: 0, w: 4, h: 8 }, { x: 0, y: 0, w: 8, h: 8 }]);
    expect(() => boxesAsked({ width: 8, height: 8 }, { boxes: ['1,1,2'] })).toThrow(/--box is x,y,w,h/);
    expect(() => boxesAsked({ width: 8, height: 8 }, { grid: 'two' })).toThrow(/--grid/);
    expect(() => boxesAsked({ width: 8, height: 8 }, { tile: '8' })).toThrow(/--tile/);
    expect(cropName('a/b/still one.png', { x: 1, y: 2, w: 3, h: 4 }, 'F7')).toBe('F7__still-one__1_2_3_4.png');
  });
  it('writes each crop at full size with one record, and nothing when a box lies outside', () => {
    const source = join(work, 'frame.png');
    const p = ramp(40, 30);
    writeFileSync(source, encodePng(p));
    const out = join(work, 'crops');
    const r = run('crops.mjs', source, '--box', '5,6,10,12', '--grid', '2x1', '--out', out);
    expect(r.status, r.stderr).toBe(0);
    const record = JSON.parse(readFileSync(join(out, 'crops.json'), 'utf8'));
    expect(record).toMatchObject({ command: 'crops', scale: 1, picture: { width: 40, height: 30, format: 'png' } });
    expect(record.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(record.crops.length).toBe(3);
    const first = decodePng(readFileSync(join(out, 'frame__5_6_10_12.png')));
    expect(pixelsSha256(first)).toBe(pixelsSha256(crop(p, { x: 5, y: 6, w: 10, h: 12 })));
    expect(readdirSync(out).sort()).toEqual(['crops.json', 'frame__0_0_20_30.png', 'frame__20_0_20_30.png', 'frame__5_6_10_12.png']);
    const outside = join(work, 'crops-outside');
    const bad = run('crops.mjs', source, '--box', '0,0,5,5', '--box', '38,0,5,5', '--out', outside);
    expect(bad.status).toBe(1);
    expect(bad.stderr).toMatch(/does not lie in the picture of 40 x 30/);
    expect(existsSync(outside)).toBe(false);
    expect(run('crops.mjs', source).status).toBe(1);
  }, SCRIPT_LIMIT_MS);
});

describe('sheet and seq', () => {
  it('lays the pictures in their order, each fitted into its cell and never made larger', () => {
    const laid = laySheet([{ ...ramp(SHEET.cell.w * 2, SHEET.cell.h), label: 'wide' }, { ...ramp(10, 10), label: 'small' }, ramp(20, 20)], { cols: 2 });
    expect([laid.cols, laid.rows]).toEqual([2, 2]);
    expect(laid.cells.map((c) => c.n)).toEqual([1, 2, 3]);
    expect(laid.cells[0]).toMatchObject({ w: SHEET.cell.w, h: SHEET.cell.h / 2, scale: 0.5, label: '1 wide' });
    expect(laid.cells[1]).toMatchObject({ w: 10, h: 10, scale: 1, label: '2 small' });
    expect(laid.cells[2].label).toBe('3');
    expect(laid.cells[1].x).toBeGreaterThan(laid.cells[0].x + laid.cells[0].w);
    expect(laid.cells[2].y).toBeGreaterThan(laid.cells[0].y + laid.cells[0].h);
    // The small picture stands on the sheet pixel for pixel.
    const { x, y } = laid.cells[1];
    expect(pixelsSha256(crop(laid.sheet, { x, y, w: 10, h: 10 }))).toBe(pixelsSha256(ramp(10, 10)));
  });
  it('names the pictures by number alone or not at all when asked', () => {
    const pictures = [{ ...ramp(8, 8), label: 'a' }, { ...ramp(8, 8), label: 'b' }];
    expect(laySheet(pictures, { names: 'number' }).cells.map((c) => c.label)).toEqual(['1', '2']);
    const none = laySheet(pictures, { names: 'none' });
    expect(none.cells.map((c) => c.label)).toEqual(['', '']);
    expect(none.sheet.height).toBeLessThan(laySheet(pictures, { names: 'number' }).sheet.height);
    expect(() => laySheet([])).toThrow(/no pictures/);
    expect(() => laySheet(pictures, { cols: 0 })).toThrow(/--cols/);
    expect(() => laySheet(pictures, { names: 'path' as 'file' })).toThrow(/--names/);
    expect([colsFor(1), colsFor(4), colsFor(5), colsFor(9)]).toEqual([1, 2, 3, 3]);
  });
  it('reads a run of frames with both ends in when the step lands on them', () => {
    expect(framesOf(0, 120, 40)).toEqual([0, 40, 80, 120]);
    expect(framesOf(5, 12, 5)).toEqual([5, 10]);
    expect(framesOf(7, 7, 1)).toEqual([7]);
    for (const bad of [[-1, 4, 1], [4, 3, 1], [0, 4, 0], [0, 4.5, 1]]) expect(() => framesOf(bad[0], bad[1], bad[2]), String(bad)).toThrow(/--from and --to/);
    expect(cellFor([ramp(30, 10), ramp(20, 50)], { full: true })).toEqual({ w: 30, h: 50 });
    expect(cellFor([ramp(30, 10)], { cell: { w: 5, h: 6 } })).toEqual({ w: 5, h: 6 });
    expect(cellFor([ramp(30, 10)])).toEqual(SEQ.cell);
  });
  it('writes a sheet and a strip of frames that are files, each with its record', () => {
    const files = [1, 2, 3].map((n) => { const f = join(work, `f${n}.png`); writeFileSync(f, encodePng(ramp(20 + n, 12))); return f; });
    const sheet = join(work, 'sheet.png');
    const s = run('sheet.mjs', ...files, '--cols', '3', '--cell', '16x16', '--out', sheet);
    expect(s.status, s.stderr).toBe(0);
    const record = JSON.parse(readFileSync(`${sheet}.json`, 'utf8'));
    expect(record).toMatchObject({ command: 'sheet', cols: 3, rows: 1, cell: { w: 16, h: 16 } });
    expect(record.cells.map((c: { picture: { width: number } }) => c.picture.width)).toEqual([21, 22, 23]);
    expect(decodePng(readFileSync(sheet)).width).toBe(record.sheet.width);
    const strip = join(work, 'strip.png');
    const q = run('seq.mjs', ...files, '--full', '--out', strip);
    expect(q.status, q.stderr).toBe(0);
    const seq = JSON.parse(readFileSync(`${strip}.json`, 'utf8'));
    expect(seq).toMatchObject({ command: 'seq', scene: null, rows: 1, cols: 3, cell: { w: 23, h: 12 } });
    expect(seq.frames.every((f: { scale: number }) => f.scale === 1)).toBe(true);
    expect(run('sheet.mjs').status).toBe(1);
    expect(run('seq.mjs').status).toBe(1);
    expect(run('seq.mjs', files[0], '--to', '4').status).toBe(1);
  }, SCRIPT_LIMIT_MS);
});

describe('pack: the reviewers\' pack', () => {
  it('orders by the pixels and never by the order or the names given', () => {
    const items = ['aa', 'bb', 'cc', 'dd'].map((pixels, i) => ({ pixels, from: `builder-${i}` }));
    const one = neutralOrder(items);
    const two = neutralOrder([...items].reverse());
    expect(one.map((o) => o.pixels)).toEqual(two.map((o) => o.pixels));
    expect(one.map((o) => o.name)).toEqual(['01.png', '02.png', '03.png', '04.png']);
    expect(new Set(one.map((o) => o.pixels)).size).toBe(items.length);
    const salted = ['x', 'y', 'z', 'w'].map((salt) => neutralOrder(items, salt).map((o) => o.pixels).join());
    expect(new Set([one.map((o) => o.pixels).join(), ...salted]).size).toBeGreaterThan(1);
    expect(neutralOrder(Array.from({ length: 100 }, (_, i) => ({ pixels: String(i) })))[0].name).toBe('001.png');
  });
  it('reads a crop, a pack name and whether the key would lie in the pack', () => {
    expect(cropAsked('a/b.png:1,2,3,4')).toEqual({ file: 'a/b.png', box: { x: 1, y: 2, w: 3, h: 4 } });
    expect(cropAsked('C:/a/b.png:1,2,3,4').file).toBe('C:/a/b.png');
    for (const bad of ['a.png', 'a.png:1,2,3', ':1,2,3,4']) expect(() => cropAsked(bad), bad).toThrow(/--crop is/);
    expect(packName('round-1_scene.3')).toBe('round-1_scene.3');
    for (const bad of ['../x', 'a/b', '', '.hidden', true]) expect(packName(bad as string), String(bad)).toBeNull();
    expect(inside(`${PACK.folder}/p/key.json`, `${PACK.folder}/p`)).toBe(true);
    expect(inside(`${PACK.folder}/p`, `${PACK.folder}/p`)).toBe(true);
    expect(inside(`${PACK.keys}/p.json`, `${PACK.folder}/p`)).toBe(false);
    expect(inside(`${PACK.folder}/p2/key.json`, `${PACK.folder}/p`)).toBe(false);
  });
  it('says what a reviewer could tell the files apart by', () => {
    const f = (name: string, width: number, pixels: string) => ({ name, width, height: 4, pixels });
    expect(tells([f('01.png', 4, 'a'), f('02.png', 4, 'b')])).toEqual([]);
    expect(tells([f('01.png', 4, 'a'), f('02.png', 5, 'b')])[0]).toMatch(/2 sizes.*--fit/);
    expect(tells([f('01.png', 4, 'a'), f('02.png', 5, 'b')], true)[0]).not.toMatch(/--fit/);
    expect(tells([f('01.png', 4, 'a'), f('02.png', 4, 'a')])).toEqual(['01.png and 02.png show the same pixels']);
  });
  it('writes files that carry nothing of where they came from, and the key apart', () => {
    // A source that names itself inside the file, as a maker's text would.
    const maker = 'dusk-knight-builder-take';
    const named = join(work, `${maker}.png`);
    const p = ramp(24, 16);
    const rows = Array.from({ length: 16 }, (_, y) => [...p.data.subarray(y * 96, (y + 1) * 96)]);
    writeFileSync(named, handPng(24, 16, 8, 6, rows, 4, { extra: [chunk('tEXt', Buffer.from(`Source\0${maker}`, 'latin1'))] }));
    const other = join(work, 'anchor.png');
    writeFileSync(other, encodePng(ramp(16, 24)));
    const folder = join(work, 'sent');
    const key = join(work, 'kept', 'key.json');
    const r = run('pack.mjs', '--name', 'trial', named, other, '--crop', `${named}:2,3,8,8`, '--out', folder, '--key', key);
    expect(r.status, r.stderr).toBe(0);
    expect(readdirSync(folder).sort()).toEqual(['01.png', '02.png', '03.png']);
    for (const f of readdirSync(folder)) {
      const bytes = readFileSync(join(folder, f));
      expect(pngChunks(bytes).map((c: { type: string }) => c.type), f).toEqual(['IHDR', 'IDAT', 'IEND']);
      expect(bytes.includes(Buffer.from(maker)), f).toBe(false);
    }
    expect(r.stdout).toMatch(/to know: the pictures are of 3 sizes/);
    const record = JSON.parse(readFileSync(key, 'utf8'));
    expect(record).toMatchObject({ command: 'pack', pack: 'trial', format: 'png' });
    expect(record.files.map((f: { name: string }) => f.name)).toEqual(['01.png', '02.png', '03.png']);
    const cropped = record.files.find((f: { box: unknown }) => f.box !== null);
    expect(cropped).toMatchObject({ box: { x: 2, y: 3, w: 8, h: 8 }, width: 8, height: 8, scale: 1 });
    expect(cropped.from.file).toContain(maker);
    expect(pixelsSha256(decodePng(readFileSync(join(folder, cropped.name))))).toBe(pixelsSha256(crop(p, { x: 2, y: 3, w: 8, h: 8 })));
    // The same pictures in another order give the same pack; a second run leaves no file of the first.
    const again = run('pack.mjs', '--name', 'trial', other, named, '--out', folder, '--key', key);
    expect(again.status, again.stderr).toBe(0);
    expect(readdirSync(folder).sort()).toEqual(['01.png', '02.png']);
  }, SCRIPT_LIMIT_MS);
  it('fits every picture into one box when asked, and never makes one larger', () => {
    const files = [[40, 20], [10, 10]].map(([w, h], i) => { const f = join(work, `fit${i}.png`); writeFileSync(f, encodePng(ramp(w, h))); return f; });
    const folder = join(work, 'fitted');
    const key = join(work, 'kept', 'fitted.json');
    expect(run('pack.mjs', '--name', 'fitted', ...files, '--fit', '20x20', '--out', folder, '--key', key).status).toBe(0);
    const sizes = JSON.parse(readFileSync(key, 'utf8')).files.map((f: { width: number; height: number; scale: number }) => [f.width, f.height, f.scale]);
    expect(sizes.sort((a: number[], b: number[]) => a[0] - b[0])).toEqual([[10, 10, 1], [20, 10, 0.5]]);
  }, SCRIPT_LIMIT_MS);
  it('refuses a key inside the pack, a folder that holds other files, and a pack with no name', () => {
    const source = join(work, 'frame.png');
    if (!existsSync(source)) writeFileSync(source, encodePng(ramp(8, 8)));
    const folder = join(work, 'refused');
    const inPack = run('pack.mjs', '--name', 'x', source, '--out', folder, '--key', join(folder, 'key.json'));
    expect(inPack.status).toBe(1);
    expect(inPack.stderr).toMatch(/kept apart/);
    expect(existsSync(folder)).toBe(false);
    mkdirSync(folder);
    writeFileSync(join(folder, 'notes.txt'), 'mine');
    const held = run('pack.mjs', '--name', 'x', source, '--out', folder, '--key', join(work, 'kept', 'x.json'));
    expect(held.status).toBe(1);
    expect(held.stderr).toMatch(/holds what a pack does not write \(notes\.txt\)/);
    expect(readFileSync(join(folder, 'notes.txt'), 'utf8')).toBe('mine');
    expect(run('pack.mjs', source).status).toBe(1);
    expect(run('pack.mjs', '--name', '../x', source).status).toBe(1);
    expect(run('pack.mjs', '--name', 'x').status).toBe(1);
  }, SCRIPT_LIMIT_MS);
});
