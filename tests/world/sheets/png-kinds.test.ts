// THE PACKER'S PNG READER AGAINST EVERY KIND OF PNG IT SAYS IT READS (pipeline/art/lib/png.mjs, decodePng).
//
// The counted pass of work/reports/sheets_builder.md (Dec 10, 2026) found that the pictures of the tree are of
// two kinds alone (colour with alpha and colour without, 8 bit), so the reader's other roads were reached by
// no test: grey, grey with alpha, a palette, 1, 2, 4 and 16 bit, the one transparent colour (tRNS), and the
// words it throws at a file it cannot read. A painter's tool may save any of these; a wrong road would put
// wrong colours on a sheet with no word said.
//
// The files are made HERE, by this test's own writer (the chunks, the checksum, the row filters and the bit
// packing written anew, not the packer's encodePng), each from a small table of samples made by rule. What
// the reader must answer is worked out from the same table by the PNG rule, written here a second time: a
// sample of fewer than 8 bits is scaled to 0..255 and rounded, a sample of 16 bits gives its high byte, a
// palette's index gives its entry, the one transparent colour is matched on the whole sample as stored.
// No number of the game is typed: every figure is this file's own.
import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodePng, encodePng } from '../../../pipeline/art/lib/png.mjs';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** The checksum of a chunk, by the PNG rule's own table. */
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function checksum(bytes: Buffer): number {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, body: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, 'latin1');
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(checksum(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, sum]);
}
function header(width: number, height: number, depth: number, colour: number, interlace = 0): Buffer {
  const body = Buffer.alloc(13);
  body.writeUInt32BE(width, 0); body.writeUInt32BE(height, 4);
  body[8] = depth; body[9] = colour; body[12] = interlace;
  return chunk('IHDR', body);
}

const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const W = 5;
const H = 3;

/** The samples of a picture as stored, row by row: `at(x, y, channel)` is a sample of `depth` bits. */
type At = (x: number, y: number, channel: number) => number;

/** A row of samples packed as the PNG rule says: the high bits first, a row ending on a whole byte. */
function packRow(colour: number, depth: number, y: number, at: At): Buffer {
  const n = CHANNELS[colour] ?? 1;
  const row = Buffer.alloc(Math.ceil((W * n * depth) / 8));
  for (let x = 0; x < W; x += 1) for (let c = 0; c < n; c += 1) {
    const v = at(x, y, c), i = x * n + c;
    if (depth === 16) row.writeUInt16BE(v, i * 2);
    else if (depth === 8) row[i] = v;
    else row[(i * depth) >> 3]! |= v << (8 - depth - ((i * depth) & 7));
  }
  return row;
}

/** The row filters of the PNG rule, written anew: what is stored for a row under filter `f`. */
function filtered(f: number, row: Buffer, above: Buffer | null, bpp: number): Buffer {
  const out = Buffer.alloc(row.length + 1);
  out[0] = f;
  for (let x = 0; x < row.length; x += 1) {
    const a = x >= bpp ? row[x - bpp]! : 0;
    const b = above ? above[x]! : 0;
    const c = x >= bpp && above ? above[x - bpp]! : 0;
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    const nearest = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
    const guess = [0, a, b, (a + b) >> 1, nearest][f]!;
    out[x + 1] = (row[x]! - guess) & 0xff;
  }
  return out;
}

interface Made { colour: number; depth: number; at: At; palette?: Buffer; trns?: Buffer; filter?: (y: number) => number; interlace?: number; rows?: number; short?: number; split?: boolean }

/** A PNG file of this test's own writing. `rows`: fewer rows than the header says (a file cut short). `short`: that many bytes lacking at the end of the last row. `split`: the data in two chunks. */
function png(m: Made): Buffer {
  const bpp = Math.max(1, (CHANNELS[m.colour] ?? 1) * m.depth >> 3);
  const lines: Buffer[] = [];
  let above: Buffer | null = null;
  for (let y = 0; y < (m.rows ?? H); y += 1) {
    const row = packRow(m.colour, m.depth, y, m.at);
    lines.push(filtered(m.filter ? m.filter(y) : 0, row, above, bpp));
    above = row;
  }
  const whole = Buffer.concat(lines);
  const data = deflateSync(whole.subarray(0, whole.length - (m.short ?? 0)));
  const cut = data.length >> 1;
  return Buffer.concat([
    SIGNATURE, header(W, H, m.depth, m.colour, m.interlace ?? 0),
    ...(m.palette ? [chunk('PLTE', m.palette)] : []),
    ...(m.trns ? [chunk('tRNS', m.trns)] : []),
    // a chunk the reader does not know lies between: it is passed over
    chunk('tEXt', Buffer.from('made by a test', 'latin1')),
    ...(m.split ? [chunk('IDAT', data.subarray(0, cut)), chunk('IDAT', data.subarray(cut))] : [chunk('IDAT', data)]),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** What a picture's four bytes a place must be, from a rule a place. */
function expected(rule: (x: number, y: number) => [number, number, number, number]): number[] {
  const out: number[] = [];
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) out.push(...rule(x, y));
  return out;
}
const read = (m: Made): number[] => {
  const got = decodePng(png(m), 'a picture of this test');
  expect([got.width, got.height]).toEqual([W, H]);
  return [...got.data];
};
/** A sample of `depth` bits brought to 8, by the PNG rule. */
const to8 = (v: number, depth: number): number => (depth === 16 ? v >> 8 : Math.round((v * 255) / ((1 << depth) - 1)));
/** Samples made by rule, different at every place and channel, inside `depth` bits. */
const ramp = (depth: number): At => (x, y, c) => (x * 7 + y * 13 + c * 29 + 3) % (1 << Math.min(depth, 8)) << (depth === 16 ? 8 : 0) | (depth === 16 ? (x * 5 + y * 3 + c + 1) & 0xff : 0);

describe('the packer\'s PNG reader, kind by kind', () => {
  it.each([1, 2, 4, 8, 16])('grey of %i bit: each sample scaled to a byte on the three colours, alpha whole', (depth) => {
    const at = ramp(depth);
    expect(read({ colour: 0, depth, at })).toEqual(expected((x, y) => { const g = to8(at(x, y, 0), depth); return [g, g, g, 255]; }));
  });

  it.each([8, 16])('grey with alpha of %i bit', (depth) => {
    const at = ramp(depth);
    expect(read({ colour: 4, depth, at })).toEqual(expected((x, y) => { const g = to8(at(x, y, 0), depth); return [g, g, g, to8(at(x, y, 1), depth)]; }));
  });

  it.each([8, 16])('colour of %i bit with no alpha: alpha whole', (depth) => {
    const at = ramp(depth);
    expect(read({ colour: 2, depth, at })).toEqual(expected((x, y) => [to8(at(x, y, 0), depth), to8(at(x, y, 1), depth), to8(at(x, y, 2), depth), 255]));
  });

  it.each([8, 16])('colour with alpha of %i bit', (depth) => {
    const at = ramp(depth);
    expect(read({ colour: 6, depth, at })).toEqual(expected((x, y) => [to8(at(x, y, 0), depth), to8(at(x, y, 1), depth), to8(at(x, y, 2), depth), to8(at(x, y, 3), depth)]));
  });

  it.each([1, 2, 4, 8])('a palette of %i bit: the entry of each index, its alpha from the list of alphas, whole where the list ends', (depth) => {
    const entries = 1 << Math.min(depth, 4);
    const palette = Buffer.from(Array.from({ length: entries * 3 }, (_, i) => (i * 37 + 11) & 0xff));
    // a list of alphas shorter than the palette: the entries after it are whole
    const alphas = Buffer.from(Array.from({ length: entries >> 1 }, (_, i) => (i * 61 + 5) & 0xff));
    const at: At = (x, y) => (x * 3 + y * 5 + 1) % entries;
    expect(read({ colour: 3, depth, at, palette, trns: alphas })).toEqual(expected((x, y) => {
      const i = at(x, y, 0);
      return [palette[i * 3]!, palette[i * 3 + 1]!, palette[i * 3 + 2]!, i < alphas.length ? alphas[i]! : 255];
    }));
    // and with no list of alphas every entry is whole
    expect(read({ colour: 3, depth, at, palette }).filter((_, i) => i % 4 === 3).every((a) => a === 255)).toBe(true);
  });

  // 1 and 4 bit beside 2 and 8 (Dec 11, 2026, the sweep of png.mjs): at 2 bit the fifth sample of a row of this
  // file's ramp is the first again, so a reader that looked for the stored grey in the wrong byte stood; at 4 bit
  // the third sample lies in the second byte and is the key itself
  it.each([1, 2, 4, 8])('grey of %i bit with ONE transparent grey: that grey alone is clear', (depth) => {
    const at = ramp(depth);
    const key = at(2, 1, 0);
    const trns = Buffer.alloc(2); trns.writeUInt16BE(key, 0);
    const want = expected((x, y) => { const g = to8(at(x, y, 0), depth); return [g, g, g, at(x, y, 0) === key ? 0 : 255]; });
    expect(read({ colour: 0, depth, at, trns })).toEqual(want);
    expect(want.filter((_, i) => i % 4 === 3).includes(0)).toBe(true);
    expect(want.filter((_, i) => i % 4 === 3).includes(255)).toBe(true);
  });

  it('grey of 16 bit with one transparent grey: matched on the whole sample, so a grey that shares one of its two bytes stays', () => {
    const key = 0x4a17;
    // beside the key: the same high byte with another low byte, and the same low byte with another high byte
    const at: At = (x, y) => (x === 1 && y === 1 ? key : x === 3 && y === 2 ? 0x4a18 : x === 0 && y === 0 ? 0x5b17 : 0x1000 + x * 0x0900 + y * 0x0301);
    const trns = Buffer.alloc(2); trns.writeUInt16BE(key, 0);
    expect(read({ colour: 0, depth: 16, at, trns })).toEqual(expected((x, y) => { const g = at(x, y, 0) >> 8; return [g, g, g, at(x, y, 0) === key ? 0 : 255]; }));
  });

  it('colour of 8 bit with ONE transparent colour: that colour alone is clear, a colour one channel away stays', () => {
    const KEY = [200, 30, 90];
    const at: At = (x, y, c) => (x === 0 && y === 0 ? KEY[c]! : x === 4 && y === 2 ? KEY[c]! + (c === 2 ? 1 : 0) : (x * 40 + y * 70 + c * 20) & 0xff);
    const trns = Buffer.alloc(6); KEY.forEach((v, c) => trns.writeUInt16BE(v, c * 2));
    const same = (x: number, y: number): boolean => KEY.every((v, c) => at(x, y, c) === v);
    expect(read({ colour: 2, depth: 8, at, trns })).toEqual(expected((x, y) => [at(x, y, 0), at(x, y, 1), at(x, y, 2), same(x, y) ? 0 : 255]));
  });

  it('colour of 16 bit with one transparent colour: matched on the whole samples', () => {
    const KEY = [0x1234, 0xabcd, 0x00ff];
    const at: At = (x, y, c) => (x === 2 && y === 0 ? KEY[c]! : x === 2 && y === 2 ? KEY[c]! ^ (c === 1 ? 1 : 0) : 0x0101 * ((x * 9 + y * 17 + c * 31) & 0xff));
    const trns = Buffer.alloc(6); KEY.forEach((v, c) => trns.writeUInt16BE(v, c * 2));
    const same = (x: number, y: number): boolean => KEY.every((v, c) => at(x, y, c) === v);
    expect(read({ colour: 2, depth: 16, at, trns })).toEqual(expected((x, y) => [at(x, y, 0) >> 8, at(x, y, 1) >> 8, at(x, y, 2) >> 8, same(x, y) ? 0 : 255]));
  });

  it.each([[6, 8], [2, 8], [6, 16], [0, 4]])('every row filter of the rule, colour type %i of %i bit: the same picture under each', (colour, depth) => {
    const at = ramp(depth);
    const plain = read({ colour, depth, at });
    for (let f = 1; f <= 4; f += 1) expect(read({ colour, depth, at, filter: () => f })).toEqual(plain);
    // a filter a row, as a painter's tool writes them, and the data in two chunks
    expect(read({ colour, depth, at, filter: (y) => (y * 3 + 1) % 5, split: true })).toEqual(plain);
  });

  it('the Paeth filter at the picture\'s edges and at a tie: a byte that is not there counts as nothing, and of two guesses equally near the left one is taken', () => {
    // grey of 8 bit, a byte a pixel, every row under the Paeth filter. The table holds the three places where a
    // reader's Paeth can go wrong with no word said (found Dec 11, 2026 by the sweep of png.mjs: the ramp of this
    // file reaches none of them):
    //  - the first row: no row above, so above and above left count 0; its second pixel has 1 on its left
    //  - the first pixel of the second row: nothing on its left, 1 above
    //  - the last pixel of the second row: left 4, above 13, above left 10; the guess 4 + 13 - 10 = 7 is as far
    //    from the left (3) as from above left (3) and farther from above (6): the left is taken
    const TABLE = [[1, 7, 2, 10, 13], [5, 1, 3, 4, 8], [2, 6, 1, 9, 3]];
    const at: At = (x, y) => TABLE[y]![x]!;
    const [a, b, c] = [TABLE[1]![3]!, TABLE[0]![4]!, TABLE[0]![3]!];
    expect([Math.abs(b - c), Math.abs(a - c), Math.abs(a + b - 2 * c)]).toEqual([3, 6, 3]);
    expect([TABLE[0]![0], TABLE[1]![1]]).toEqual([1, 1]);
    const want = expected((x, y) => { const g = at(x, y, 0); return [g, g, g, 255]; });
    expect(read({ colour: 0, depth: 8, at, filter: () => 4 })).toEqual(want);
    expect(read({ colour: 0, depth: 8, at })).toEqual(want);
  });

  it('what the packer writes, it reads again the same, whatever kind the picture came in', () => {
    for (const [colour, depth] of [[0, 2], [4, 16], [2, 8], [6, 8]] as const) {
      const first = decodePng(png({ colour, depth, at: ramp(depth) }));
      const again = decodePng(encodePng(first));
      expect([again.width, again.height, ...again.data]).toEqual([first.width, first.height, ...first.data]);
    }
  });
});

describe('the packer\'s PNG reader says what is wrong with a file it cannot read, by the file\'s name', () => {
  const good: Made = { colour: 6, depth: 8, at: ramp(8) };
  const NAME = 'a picture of this test';
  const fails = (bytes: Buffer): string => { try { decodePng(bytes, NAME); } catch (e) { return (e as Error).message; } return 'no word'; };

  it('a file that is no PNG, and a file too short to be one', () => {
    const bytes = png(good);
    bytes[1] = 0x51;
    expect(fails(bytes)).toBe(`${NAME} is not a PNG file`);
    expect(fails(SIGNATURE.subarray(0, 7))).toBe(`${NAME} is not a PNG file`);
    // and with no name handed, it still names something
    expect(() => decodePng(Buffer.alloc(0))).toThrow(/is not a PNG file$/);
  });

  it('a file with no header', () => {
    expect(fails(Buffer.concat([SIGNATURE, chunk('IEND', Buffer.alloc(0))]))).toBe(`${NAME} has no header`);
    // the eight first bytes alone are a PNG's, with nothing after them
    expect(fails(SIGNATURE)).toBe(`${NAME} has no header`);
    // a header that says no width, or no height, is no header
    expect(fails(Buffer.concat([SIGNATURE, header(0, H, 8, 6), chunk('IEND', Buffer.alloc(0))]))).toBe(`${NAME} has no header`);
    expect(fails(Buffer.concat([SIGNATURE, header(W, 0, 8, 6), chunk('IEND', Buffer.alloc(0))]))).toBe(`${NAME} has no header`);
  });

  it('an interlaced file: the word says how to save it', () => {
    expect(fails(png({ ...good, interlace: 1 }))).toBe(`${NAME} is an interlaced PNG; save it without interlace`);
  });

  it('a colour type the rule does not know, named', () => {
    expect(fails(png({ ...good, colour: 5 }))).toBe(`${NAME} has an unknown colour type 5`);
  });

  it('a file cut short of its rows', () => {
    expect(fails(png({ ...good, rows: H - 1 }))).toBe(`${NAME} is cut short`);
    // and one byte short of its last row
    expect(fails(png({ ...good, short: 1 }))).toBe(`${NAME} is cut short`);
    expect(fails(png({ ...good, short: 0 }))).toBe('no word');
  });

  it('a palette\'s picture with no palette', () => {
    expect(fails(png({ colour: 3, depth: 8, at: () => 0 }))).toBe(`${NAME} has a palette colour type and no palette`);
  });
});
