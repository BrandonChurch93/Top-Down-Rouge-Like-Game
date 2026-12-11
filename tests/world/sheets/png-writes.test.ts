// THE PACKER'S PNG WRITER (pipeline/art/lib/png.mjs, encodePng), held by the PNG rule written here a second time.
//
// tests/world/sheets/png-kinds.test.ts holds the READER against every kind it says it reads, and that what the
// packer writes it reads again the same. That is the writer held by its own reader: a fault the two share would
// pass. Here the writer's bytes are taken apart by this file's own hand (the chunks, the checksum, the row
// filters undone, the rule of the least sum worked anew): the file's frame, its header, its rows, the filter
// chosen a row, and that the same pixels give the same bytes.
// The pictures are made by rule from a seed (no clock, no Math.random). No number of the game is typed.
import { deflateSync, inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';

type Picture = { width: number; height: number; data: Uint8Array };

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
/** The checksum of a chunk, by the PNG rule's own table. */
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function checksum(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

type Chunk = { type: string; body: Buffer; sumSaid: number; sumIs: number };
/** A PNG file taken apart: its first eight bytes, its chunks one after another, and what is left over. */
function apart(file: Buffer): { signature: Buffer; chunks: Chunk[]; left: number } {
  const chunks: Chunk[] = [];
  let at = 8;
  while (at + 12 <= file.length) {
    const length = file.readUInt32BE(at);
    const body = file.subarray(at + 8, at + 8 + length);
    chunks.push({ type: file.toString('latin1', at + 4, at + 8), body, sumSaid: file.readUInt32BE(at + 8 + length), sumIs: checksum(file.subarray(at + 4, at + 8 + length)) });
    at += 12 + length;
  }
  return { signature: file.subarray(0, 8), chunks, left: file.length - at };
}
const write = (p: Picture): Buffer => Buffer.from(encodePng(p) as Uint8Array);
const header = (file: Buffer): number[] => { const b = apart(file).chunks[0]!.body; return [b.readUInt32BE(0), b.readUInt32BE(4), b[8]!, b[9]!, b[10]!, b[11]!, b[12]!]; };
/** The rows as stored: a filter's number, then the row's filtered bytes. */
const stored = (file: Buffer): Buffer => inflateSync(apart(file).chunks[1]!.body);

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}
/** What a byte of a row is foretold to be by a filter: from the byte one pixel left, the one above, the one above left. */
const foretold = (filter: number, a: number, b: number, c: number): number => (filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b : filter === 3 ? (a + b) >> 1 : paeth(a, b, c));
/** The stored rows with their filters undone: the bytes of the picture, `channels` a pixel. */
function unfiltered(rows: Buffer, width: number, height: number, channels: number): { bytes: Uint8Array; filters: number[] } {
  const stride = width * channels;
  const bytes = new Uint8Array(stride * height);
  const filters: number[] = [];
  for (let y = 0; y < height; y += 1) {
    const filter = rows[y * (stride + 1)]!;
    filters.push(filter);
    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? bytes[y * stride + x - channels]! : 0;
      const b = y > 0 ? bytes[(y - 1) * stride + x]! : 0;
      const c = x >= channels && y > 0 ? bytes[(y - 1) * stride + x - channels]! : 0;
      bytes[y * stride + x] = (rows[y * (stride + 1) + 1 + x]! + foretold(filter, a, b, c)) & 0xff;
    }
  }
  return { bytes, filters };
}
/** The rule of the writer, worked anew: of the five filters the one whose filtered row sums least, each byte counted by its distance from 0 round the ring of 256; of two that sum the same, the lower number. */
function leastSums(bytes: Uint8Array, width: number, height: number, channels: number): number[] {
  const stride = width * channels;
  const picks: number[] = [];
  for (let y = 0; y < height; y += 1) {
    let best = -1, least = Infinity;
    for (let filter = 0; filter < 5; filter += 1) {
      let sum = 0;
      for (let x = 0; x < stride; x += 1) {
        const a = x >= channels ? bytes[y * stride + x - channels]! : 0;
        const b = y > 0 ? bytes[(y - 1) * stride + x]! : 0;
        const c = x >= channels && y > 0 ? bytes[(y - 1) * stride + x - channels]! : 0;
        const d = (bytes[y * stride + x]! - foretold(filter, a, b, c)) & 0xff;
        sum += Math.min(d, 256 - d);
      }
      if (sum < least) { least = sum; best = filter; }
    }
    picks.push(best);
  }
  return picks;
}

/** Numbers by rule from a seed (the game's seed of the day; a plain linear step, no clock). */
function numbers(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s >>> 24; };
}
const SEED = 20261202;
const W = 9;
const CHANNELS = 4;
const STRIDE = W * CHANNELS;

/**
 * A picture with alpha whose rows are made so that each of the five filters is the least of some row:
 * a clear row (all five sum 0: the lowest number), a rough row, a row that steps evenly from the left, the row
 * above again, a row of the mean of left and above, a row of the Paeth guess, and a rough row to end.
 */
function fiveFilters(): Picture {
  const next = numbers(SEED);
  const rows: Uint8Array[] = [];
  const rough = (): Uint8Array => Uint8Array.from({ length: STRIDE }, () => next());
  const from = (rule: (a: number, b: number, c: number, x: number) => number): Uint8Array => {
    const above = rows[rows.length - 1]!;
    const row = new Uint8Array(STRIDE);
    for (let x = 0; x < STRIDE; x += 1) row[x] = rule(x >= CHANNELS ? row[x - CHANNELS]! : 0, above[x]!, x >= CHANNELS ? above[x - CHANNELS]! : 0, x) & 0xff;
    return row;
  };
  rows.push(new Uint8Array(STRIDE));
  rows.push(rough());
  rows.push(from((a, _b, _c, x) => (x < CHANNELS ? 3 : a + 3)));
  rows.push(rough());
  rows.push(from((_a, b) => b));
  rows.push(rough());
  rows.push(from((a, b) => (a + b) >> 1));
  rows.push(rough());
  // its first pixel stands off the row above, or the whole row would be the row above again
  rows.push(from((a, b, c, x) => (x < CHANNELS ? b + 40 : paeth(a, b, c))));
  rows.push(rough());
  const data = new Uint8Array(STRIDE * rows.length);
  rows.forEach((r, y) => data.set(r, y * STRIDE));
  return { width: W, height: rows.length, data };
}
/** A rough picture, every pixel opaque. */
function opaque(width: number, height: number): Picture {
  const next = numbers(SEED + 1);
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < data.length; i += 1) data[i] = i % 4 === 3 ? 255 : next();
  return { width, height, data };
}
const rgbOf = (p: Picture): Uint8Array => Uint8Array.from({ length: p.width * p.height * 3 }, (_, i) => p.data[Math.floor(i / 3) * 4 + (i % 3)]!);

describe('the frame of the file', () => {
  for (const [what, picture] of [['with alpha', fiveFilters()], ['every pixel opaque', opaque(7, 5)]] as [string, Picture][]) {
    it(`a picture ${what}: the PNG's first eight bytes, then a header, the rows and the end, each with its own checksum, and nothing after`, () => {
      const file = write(picture);
      const { signature, chunks, left } = apart(file);
      expect(signature.equals(SIGNATURE)).toBe(true);
      expect(chunks.map((c) => c.type)).toEqual(['IHDR', 'IDAT', 'IEND']);
      for (const c of chunks) expect([c.type, c.sumSaid]).toEqual([c.type, c.sumIs]);
      expect([chunks[0]!.body.length, chunks[2]!.body.length, left]).toEqual([13, 0, 0]);
    });
  }
});

describe('the header', () => {
  it('a picture with alpha: its width and height, 8 bit, colour with alpha, not interlaced', () => {
    const p = fiveFilters();
    expect(header(write(p))).toEqual([p.width, p.height, 8, 6, 0, 0, 0]);
  });

  it('a picture whose every pixel is opaque is written as colour without alpha', () => {
    const p = opaque(7, 5);
    expect(header(write(p))).toEqual([7, 5, 8, 2, 0, 0, 0]);
  });

  it('one pixel that is not opaque, be it the first or the last, by one step of 255: the alpha is written', () => {
    for (const at of ['first', 'last'] as const) {
      const p = opaque(7, 5);
      p.data[at === 'first' ? 3 : p.data.length - 1] = 254;
      expect(header(write(p)), at).toEqual([7, 5, 8, 6, 0, 0, 0]);
      const { bytes } = unfiltered(stored(write(p)), 7, 5, 4);
      expect(Buffer.from(bytes).equals(Buffer.from(p.data)), at).toBe(true);
    }
  });

  it('a picture wider than it is tall and one of a single pixel say their own sizes', () => {
    expect(header(write(opaque(11, 2))).slice(0, 2)).toEqual([11, 2]);
    expect(header(write(opaque(2, 11))).slice(0, 2)).toEqual([2, 11]);
    const dot = opaque(1, 1);
    expect(header(write(dot))).toEqual([1, 1, 8, 2, 0, 0, 0]);
    expect([...unfiltered(stored(write(dot)), 1, 1, 3).bytes]).toEqual([...rgbOf(dot)]);
  });
});

describe('the rows', () => {
  it('with alpha: a filter\'s number and four bytes a pixel a row; the filters undone give the picture\'s bytes', () => {
    const p = fiveFilters();
    const rows = stored(write(p));
    expect(rows.length).toBe((p.width * 4 + 1) * p.height);
    expect(Buffer.from(unfiltered(rows, p.width, p.height, 4).bytes).equals(Buffer.from(p.data))).toBe(true);
  });

  it('opaque: three bytes a pixel a row; the filters undone give the picture\'s colours, the alpha left out', () => {
    const p = opaque(7, 5);
    const rows = stored(write(p));
    expect(rows.length).toBe((7 * 3 + 1) * 5);
    expect(Buffer.from(unfiltered(rows, 7, 5, 3).bytes).equals(Buffer.from(rgbOf(p)))).toBe(true);
  });

  it('the filter of a row is the one whose filtered row sums least, the lower number of two that sum the same; each of the five is some row\'s', () => {
    const p = fiveFilters();
    const { filters } = unfiltered(stored(write(p)), p.width, p.height, 4);
    expect(filters).toEqual(leastSums(p.data, p.width, p.height, 4));
    expect([...new Set(filters)].sort()).toEqual([0, 1, 2, 3, 4]);
    // the clear first row: all five sum nothing, and the lowest number is taken
    expect(filters[0]).toBe(0);
  });

  it('the same rule on an opaque picture, three bytes a pixel', () => {
    const p = opaque(7, 5);
    // its second row is the first again (so the row above the second is read, the first of all), its third the
    // second again, its fourth steps evenly from the left
    const stride = 7 * 4;
    p.data.copyWithin(stride, 0, stride);
    p.data.copyWithin(2 * stride, stride, 2 * stride);
    for (let x = 0; x < stride; x += 1) if (x % 4 !== 3) p.data[3 * stride + x] = (Math.floor(x / 4) * 5 + (x % 4)) & 0xff;
    const { filters } = unfiltered(stored(write(p)), 7, 5, 3);
    expect(filters).toEqual(leastSums(rgbOf(p), 7, 5, 3));
    expect([filters[1], filters[2], filters[3]]).toEqual([2, 2, 1]);
    expect(Buffer.from(unfiltered(stored(write(p)), 7, 5, 3).bytes).equals(Buffer.from(rgbOf(p)))).toBe(true);
  });

  it('the Paeth guess where the byte above and the byte above left are equally near: the byte above is taken, as the PNG rule says', () => {
    // three pixels a row, every channel the same. Second row, third pixel: left is `c + d`, above is `c - 2d`,
    // above left is `c`; the guess `left + above - above left` is `c - d`, as far from above as from above left,
    // and farther from left. The rule takes the byte above. With it the Paeth row sums `d` a channel and is the
    // least; a writer that took the byte above left would sum `3d` and write the row by the byte above instead.
    const c = 100, d = 10;
    const row = (values: number[]): number[] => values.flatMap((v) => [v, v, v, v]);
    const p: Picture = { width: 3, height: 2, data: Uint8Array.from([...row([c, c, c - 2 * d]), ...row([c + d, c + d, c - 2 * d])]) };
    expect(paeth(c + d, c - 2 * d, c)).toBe(c - 2 * d);
    const { bytes, filters } = unfiltered(stored(write(p)), 3, 2, 4);
    expect(filters).toEqual(leastSums(p.data, 3, 2, 4));
    expect(filters[1]).toBe(4);
    expect(Buffer.from(bytes).equals(Buffer.from(p.data))).toBe(true);
  });
});

describe('the rows at the edges of the rule', () => {
  it('the Paeth guess at the picture\'s left edge: the byte above left that is not there counts as nothing', () => {
    // three pixels a row, every channel the same (found Dec 11, 2026 by the sweep of png.mjs: no picture of this
    // file had 1 above its first pixel on a row written by Paeth). Second row: its first pixel is 1 under 1; with
    // nothing on the left and nothing above left the guess is the byte above, and the filtered byte is 0. A
    // writer that counted the lacking byte above left as 1 would guess 0 and write 1, and a reader would read 2.
    // The row is Paeth's: 57 a channel, against 60 by the left, 88 by the mean, 114 by the row above.
    const row = (values: number[]): number[] => values.flatMap((v) => [v, v, v, v]);
    const p: Picture = { width: 3, height: 2, data: Uint8Array.from([...row([1, 3, 3]), ...row([1, 60, 60])]) };
    expect(paeth(0, 1, 0)).toBe(1);
    const { bytes, filters } = unfiltered(stored(write(p)), 3, 2, 4);
    expect(filters).toEqual(leastSums(p.data, 3, 2, 4));
    expect(filters[1]).toBe(4);
    expect(Buffer.from(bytes).equals(Buffer.from(p.data))).toBe(true);
  });

  it('a filtered byte counts by its distance from 0 round the ring of 256, the far side no farther than it is', () => {
    // one row of two pixels. Written plain it sums 673 (three channels 112 + 56, the fourth 113 + 56), by the
    // left 674 (the fourth channel's step is 57): plain is the least, by one. Eight of the plain row's bytes lie
    // on the far side of the ring (144, 143 and 200) and four of the other's; a writer that counted a far byte
    // one too far would sum 681 against 678 and write the row by the left.
    const p: Picture = { width: 2, height: 1, data: Uint8Array.from([144, 144, 144, 143, 200, 200, 200, 200]) };
    const { bytes, filters } = unfiltered(stored(write(p)), 2, 1, 4);
    expect(filters).toEqual(leastSums(p.data, 2, 1, 4));
    expect(filters).toEqual([0]);
    expect(Buffer.from(bytes).equals(Buffer.from(p.data))).toBe(true);
  });
});

describe('the same pixels give the same bytes', () => {
  it('written twice, and from a copy of the pixels: byte for byte the same file', () => {
    const p = fiveFilters();
    const first = write(p);
    expect(write(p).equals(first)).toBe(true);
    expect(write({ width: p.width, height: p.height, data: Uint8Array.from(p.data) }).equals(first)).toBe(true);
  });

  it('the rows are packed by zlib at its ninth level: packed anew at that level they are the file\'s own bytes, and at the eighth and the first they are not', () => {
    // A picture made so that the ninth level alone finds its way (zlib's eighth takes a match of 128 bytes or more
    // as it stands; the ninth looks one byte on for a longer one). Rows of small rough steps from the left, so
    // each is written by its steps. The LAST BUT ONE row ends on a long run of pixels; a row before it holds the
    // first half of that run, and the first row holds the whole run but for the red of its first pixel: a match
    // of half the run begins one byte before a match of the whole.
    const next = numbers(SEED + 2);
    const PRE = 3, LONG = 100, SHORT = 50, width = PRE + LONG;
    type Px = [number, number, number];
    const walk = (n: number): Px[] => { const out: Px[] = []; let at: Px = [next(), next(), next()]; for (let i = 0; i < n; i += 1) { at = at.map((v) => (v + (next() & 63) - 32) & 0xff) as Px; out.push(at); } return out; };
    const rowOf = (pixels: Px[]): Uint8Array => { const r = new Uint8Array(width * 4); pixels.forEach((px, i) => r.set([px[0], px[1], px[2], 255], i * 4)); return r; };
    const run = walk(LONG);
    const otherRed = [...run]; otherRed[0] = [run[0]![0] ^ 0x40, run[0]![1], run[0]![2]];
    const whole = rowOf([...walk(PRE), ...otherRed]);
    const half = rowOf([...walk(PRE), ...run.slice(0, SHORT + 1), ...walk(LONG - SHORT - 1)]);
    const again = rowOf([...walk(PRE), ...run]);
    const rows = [whole, rowOf(walk(width)), half, rowOf(walk(width)), again, rowOf(walk(width))];
    const data = new Uint8Array(width * 4 * rows.length);
    rows.forEach((r, y) => data.set(r, y * width * 4));
    const packed = apart(write({ width, height: rows.length, data })).chunks[1]!.body;
    const raw = inflateSync(packed);
    expect(deflateSync(raw, { level: 9 }).equals(packed)).toBe(true);
    expect(deflateSync(raw, { level: 8 }).equals(packed)).toBe(false);
    expect(deflateSync(raw, { level: 1 }).equals(packed)).toBe(false);
    expect(deflateSync(raw).equals(packed)).toBe(false);
  });

  it('the writer leaves the picture it was given as it was', () => {
    const p = fiveFilters();
    const before = Uint8Array.from(p.data);
    write(p);
    expect(Buffer.from(p.data).equals(Buffer.from(before))).toBe(true);
  });
});
