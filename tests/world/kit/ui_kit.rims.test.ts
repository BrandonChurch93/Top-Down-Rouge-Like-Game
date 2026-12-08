// THE RIMS (row O1446 of the list of what is owed; the lead's rulings of Dec 5, 2026, 7:36 AM MT, "make the rim
// picture in the same child", and of 7:48 AM MT: "bar.boss.dread stays as it is ... a test that holds your
// reckoning (0 of 255 off, bar full and bar empty, at the scales you named) so that the figure is MEASURED, not
// STATED").
//
// A fill laid over its track and shown inside the shape of the well leaves a dark row along its edge. For every
// track with the shape of a well that has room for it the kit ships two pictures more (pipeline/art/ui_kit.mjs,
// RIMS; made by assets-src/ui-kit/rims/make.py of the track and the shape as the kit ships them): the rim, the
// track with its well cut clear; and a shape, the well grown beneath the rim. The track stays where it is; in the
// fill's holder lie the fill, in a box grown toward the well's walls, and over it the rim, in the track's place
// and no farther along the run than the fill lies; and the holder shows only inside the shape.
//
// WHAT THE RECKONING IS, AND IS NOT. It is this file's own sampler: a picture laid at one scale and a part of a
// px, each px of the screen read between the four px of the picture about its centre, colour multiplied by its
// alpha, as a GPU reads a picture that carries no smaller copies of itself (no picture of the game does: no
// line of src/ asks for them, READ Dec 5, 2026). It is NOT the game's painter: no line of src/ui/ is run here,
// and what the painter draws of these pictures stands on the painter's own tests when its side swaps. What is
// held here is that the PICTURES are right: laid so, they give what the track gives with the fill painted into
// its well px for px.
//
// BAR EMPTY is no reckoning: where no fill lies nothing is in the holder, and the track stands alone as it does
// today. TWO OTHER WAYS were measured by this test before this one was picked. The rim laid over the track and
// NOT kept in the shape lays the track's soft outer edge twice (63.75 of 255 on a channel): it is reckoned
// below, as the reason the rim lies in the holder. A floor of the well laid in the track's place, the track's
// own picture gone, its edge colours carried outward beneath the rim, stood 5.9 to 15.9 of 255 off the track,
// bar empty, at the slanted ends of the six: it is made no more.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { MASK_BESIDE_RIM, RIMS, RIM_FILES, ROOT, SRC, build, picturesOf, sizeOf } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the pack or decodes pictures: the suite names a limit of its own, not the runner's
 * (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes
 * pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every suite of the kit's
 * tests names it. The reckoning, the longest, ran 3.5 s alone (MEASURED Dec 5, 2026). */
const READS_MS = 60_000;

type Row = { file: string; size: [number, number]; kind: string; caps?: [number, number]; turned?: boolean; hold?: string; well?: number[]; well_mask?: string; rim?: string; well_under?: string; under?: number; copy_of?: string };
type Made = { file: string; sha256: string; size: [number, number] };
type Rim = { of: string; of_sha256: string; mask: string; mask_sha256: string; size: [number, number]; room: number; under: number; middle: number; turned?: boolean; rim: Made; shape: Made };

/** The kit as it is cut (`lossless: false`): a picture let go at a land's load ships as the lossless WebP of the PNG read here, the same pixels (pipeline/art/ui_kit.mjs LOSSLESS; tests/world/kit/ui_kit.lossless.test.ts holds it px for px). */
const made = build(ROOT, { lossless: false });
const files = made.files as Map<string, Uint8Array>;
const parts = (made.register as { parts: Record<string, Row> }).parts;
const index = JSON.parse(readFileSync(join(ROOT, SRC, RIMS), 'utf8')) as { rows: Record<string, Rim>; none: Record<string, string> };
const pack = JSON.parse(Buffer.from(files.get('pack.json')!).toString('utf8')) as { sheets: { file: string; hold?: string }[]; frames: Record<string, { sheet: number; w?: number; h?: number; from?: string[] }> };
/** The two pictures of a rim: the word of the register's row, the word of the index's row, the file. */
const PICTURES = RIM_FILES as unknown as [string, 'rim' | 'shape', (name: string) => string][];
const sha256 = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
/**
 * The kit built with no rims: what the rims' own script reads (assets-src/ui-kit/rims/make.py). Every track says
 * the shape of its well there (`well_mask`), whether or not that shape still ships beside a rim (MASK_BESIDE_RIM).
 */
const rimless = build(ROOT, { rims: {} }) as { register: object; files: Map<string, Uint8Array>; faults: string[] };
const shapes = (rimless.register as { parts: Record<string, Row> }).parts;
/** The tracks: every row with the shape of a well, read from that register and not from the index. */
const tracks = Object.entries(shapes).filter(([, r]) => typeof r.well_mask === 'string' && r.copy_of === undefined).map(([name]) => name).sort();
const rimmed = tracks.filter((name) => typeof parts[name]!.rim === 'string');

const WHOLE = 255;
type Picture = { width: number; height: number; data: Uint8Array };
/** A picture read lying down: a `turned` file's top is its left end (src/ui/paint.ts l.1589 cuts it so). */
function lying(img: Picture, turned: boolean): Picture {
  if (!turned) return img;
  const out = new Uint8Array(img.data.length);
  for (let y = 0; y < img.height; y += 1) for (let x = 0; x < img.width; x += 1) out.set(img.data.subarray((y * img.width + x) * 4, (y * img.width + x) * 4 + 4), (x * img.height + y) * 4);
  return { width: img.height, height: img.width, data: out };
}
const png = (path: string, turned: boolean, from = files): Picture => lying(decodePng(Buffer.from(from.get(path)!), path) as Picture, turned);
/** Where a picture is whole (its alpha), as a grid of 0 and 1. */
const wholeOf = (img: Picture): Uint8Array => { const out = new Uint8Array(img.width * img.height); for (let i = 0; i < out.length; i += 1) out[i] = img.data[i * 4 + 3] === WHOLE ? 1 : 0; return out; };
/** A grid grown by one px, slanted neighbours with the straight ones; nothing grows past the picture. */
function grown(grid: Uint8Array, w: number, h: number, by: number): Uint8Array {
  let from = grid;
  for (let n = 0; n < by; n += 1) {
    const out = new Uint8Array(from.length);
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
      let on = 0;
      for (let dy = -1; dy <= 1 && !on; dy += 1) for (let dx = -1; dx <= 1 && !on; dx += 1) { const [nx, ny] = [x + dx, y + dy]; if (nx >= 0 && ny >= 0 && nx < w && ny < h && from[ny * w + nx]) on = 1; }
      out[y * w + x] = on;
    }
    from = out;
  }
  return from;
}
/** The narrow shape as wide as its track: its two ends where they lie, its middle's one column all along between them. */
function widened(shape: Picture, w: number, caps: [number, number]): Picture {
  const [left, right] = caps;
  const out = new Uint8Array(w * shape.height * 4);
  for (let y = 0; y < shape.height; y += 1) for (let x = 0; x < w; x += 1) {
    const from = x < left ? x : x >= w - right ? shape.width - (w - x) : left;
    out.set(shape.data.subarray((y * shape.width + from) * 4, (y * shape.width + from) * 4 + 4), (y * w + x) * 4);
  }
  return { width: w, height: shape.height, data: out };
}
/** The pictures of one track with a rim, each read lying down. */
function picturesFor(name: string) {
  const row = parts[name]!;
  const turned = row.turned === true;
  const rim = png(row.rim!, turned);
  const narrow = png(row.well_under!, turned);
  const mask = png(shapes[name]!.well_mask!, turned, rimless.files);
  const well = wholeOf(mask);
  return { row, turned, rim, narrow, mask, well, w: rim.width, h: rim.height, shape: widened(narrow, rim.width, row.caps!) };
}

describe('the rims: the two pictures of a track with the shape of a well', { timeout: READS_MS }, () => {
  it('every track with the shape of a well has its rim, its narrow shape and how far a fill may run under, or the index says by name why it has neither', () => {
    expect(made.faults).toEqual([]);
    expect(tracks.length).toBeGreaterThan(0);
    expect(rimmed.length).toBeGreaterThan(0);
    for (const name of tracks) {
      const row = parts[name]!;
      const mine = index.rows[name];
      if (mine === undefined) {
        expect(typeof index.none[name], `${name}: neither a rim nor a reason`).toBe('string');
        for (const [word] of PICTURES) expect((row as Record<string, unknown>)[word], `${name}: ${word}`).toBeUndefined();
        expect(row.under, name).toBeUndefined();
        continue;
      }
      expect(index.none[name], `${name}: a rim and a reason for none`).toBeUndefined();
      // Made of the track and of the shape the kit ships now, and of no other.
      expect(mine.of, name).toBe(row.file);
      expect(mine.of_sha256, name).toBe(sha256(files.get(row.file)!));
      expect(mine.mask, name).toBe(shapes[name]!.well_mask);
      expect(mine.mask_sha256, name).toBe(sha256(rimless.files.get(shapes[name]!.well_mask!)!));
      // The shape of today rides beside the rim while the painter's side reads it, and not after (MASK_BESIDE_RIM).
      expect(row.well_mask, name).toBe(MASK_BESIDE_RIM ? shapes[name]!.well_mask : undefined);
      expect(files.has(shapes[name]!.well_mask!), name).toBe(MASK_BESIDE_RIM);
      expect(row.under, name).toBe(mine.under);
      expect(mine.under, name).toBeGreaterThanOrEqual(1);
      expect(mine.under, name).toBeLessThanOrEqual(mine.room);
      for (const [word, key, pathOf] of PICTURES) {
        const path = pathOf(name);
        expect((row as Record<string, unknown>)[word], `${name}: ${word}`).toBe(path);
        const bytes = files.get(path);
        expect(bytes, `${path} ships`).toBeDefined();
        // A byte copy of the file kept beside the script, the one the index holds.
        expect(Buffer.from(bytes!).equals(readFileSync(join(ROOT, SRC, mine[key].file))), path).toBe(true);
        expect(sha256(bytes!), path).toBe(mine[key].sha256);
        expect(sizeOf(Buffer.from(bytes!), path), path).toEqual(mine[key].size);
      }
      // The rim is the track's size; the shape is its two ends and the middle's columns, as tall as the track.
      const [w, h] = sizeOf(Buffer.from(files.get(row.file)!), row.file) as [number, number];
      expect(mine.rim.size, name).toEqual([w, h]);
      const along = row.caps![0] + row.caps![1] + mine.middle;
      expect(mine.shape.size, name).toEqual(row.turned === true ? [w, along] : [along, h]);
      expect(mine.middle, name).toBeGreaterThanOrEqual(1);
    }
    // No row of the index stands for a track the register does not hold.
    expect(Object.keys(index.rows).sort()).toEqual(rimmed);
    expect([...Object.keys(index.rows), ...Object.keys(index.none)].sort()).toEqual(tracks);
  });

  it('a build given other pictures than the kit ships holds no rim and no fault of one: a rim is made of the track as shipped', () => {
    // The trim's and the redrawn's own measures build so (pipeline/art/ui_kit.trim.mjs, `planOfKit`).
    const bare = build(ROOT, { trim: {}, redrawn: {} }) as { register: object; files: Map<string, Uint8Array>; faults: string[] };
    expect(bare.faults).toEqual([]);
    const rows = (bare.register as { parts: Record<string, Row> }).parts;
    for (const name of rimmed) {
      for (const [word, , pathOf] of PICTURES) {
        expect((rows[name] as unknown as Record<string, unknown>)[word], `${name}: ${word}`).toBeUndefined();
        expect(bare.files.has(pathOf(name)), pathOf(name)).toBe(false);
      }
      expect(rows[name]!.under, name).toBeUndefined();
    }
  });

  it('once the painter has swapped, the shape of today leaves a row that has a rim, and its file the pack; a row without a rim keeps its own', () => {
    expect(rimless.faults).toEqual([]);
    const after = build(ROOT, { maskBeside: false }) as { register: object; files: Map<string, Uint8Array>; faults: string[] };
    const beside = build(ROOT, { maskBeside: true }) as { register: object; files: Map<string, Uint8Array>; faults: string[] };
    expect(after.faults).toEqual([]);
    expect(beside.faults).toEqual([]);
    const [rowsAfter, rowsBeside] = [(after.register as { parts: Record<string, Row> }).parts, (beside.register as { parts: Record<string, Row> }).parts];
    const gone: string[] = [];
    for (const name of tracks) {
      const shape = shapes[name]!.well_mask!;
      expect(rowsBeside[name]!.well_mask, name).toBe(shape);
      expect(beside.files.has(shape), shape).toBe(true);
      if (rimmed.includes(name)) {
        expect(rowsAfter[name]!.well_mask, name).toBeUndefined();
        expect(after.files.has(shape), shape).toBe(false);
        expect(rowsAfter[name]!.rim, name).toBe(rowsBeside[name]!.rim);
        expect(rowsAfter[name]!.well_under, name).toBe(rowsBeside[name]!.well_under);
        gone.push(shape);
      } else {
        expect(rowsAfter[name]!.well_mask, name).toBe(shape);
        expect(after.files.has(shape), shape).toBe(true);
      }
    }
    // Nothing else leaves, and no frame of the pack names a file that left.
    expect([...beside.files.keys()].filter((f) => !after.files.has(f)).sort()).toEqual(gone.sort());
    const frames = (JSON.parse(Buffer.from(after.files.get('pack.json')!).toString('utf8')) as { frames: Record<string, unknown> }).frames;
    for (const name of rimmed) expect(frames[`${name}.well/whole`], name).toBeUndefined();
  });

  it('a picture of a rim is held as its track is held, and the pack traces it to what its track is traced to', () => {
    const holdOf = new Map(pack.sheets.map((s) => [s.file, s.hold]));
    for (const name of rimmed) {
      const row = parts[name]!;
      const track = pack.frames[`${name}/whole`]!;
      for (const [word, , pathOf] of PICTURES) {
        const path = pathOf(name);
        expect(picturesOf(row), `${name}: ${word} among the row's pictures`).toContain(path);
        expect(holdOf.get(path), `${path}: held`).toBe(holdOf.get(row.file));
        const frame = pack.frames[`${path.slice('kit/'.length, path.lastIndexOf('.'))}/whole`];
        expect(frame, `${path}: a frame of the pack`).toBeDefined();
        expect(pack.sheets[frame!.sheet]!.file, path).toBe(path);
        expect(frame!.from, `${path}: traced as its track`).toEqual(track.from);
        expect([frame!.w, frame!.h], path).toEqual(sizeOf(Buffer.from(files.get(path)!), path));
      }
    }
  });

  it('the rim is clear over the whole well and whole a px beyond the shape; the shape holds the well grown by `under`, is white, and is whole or clear', () => {
    for (const name of rimmed) {
      const { row, rim, well, shape, narrow, w, h } = picturesFor(name);
      const under = row.under!;
      const rimWhole = wholeOf(rim);
      const shapeWhole = wholeOf(shape);
      const reach = grown(well, w, h, under);
      // The px the shape's own soft edge takes on the screen: one beyond it.
      const beyond = grown(shapeWhole, w, h, 1);
      let wellPx = 0;
      for (let i = 0; i < well.length; i += 1) {
        const at = `px ${i % w}, ${Math.floor(i / w)}`;
        if (well[i]) {
          wellPx += 1;
          // Over the well the rim is clear and holds no colour; the shape is whole.
          if (rim.data[i * 4 + 3] !== 0 || rim.data[i * 4] !== 0 || rim.data[i * 4 + 1] !== 0 || rim.data[i * 4 + 2] !== 0) throw new Error(`${name}: the rim is not clear over the well at ${at}`);
          if (!shapeWhole[i]) throw new Error(`${name}: the shape is not whole on the well at ${at}`);
          continue;
        }
        // Where the well grown by `under` lies, the shape is whole: a fill's box grown so far is filled to its walls.
        if (reach[i] && !shapeWhole[i]) throw new Error(`${name}: the shape does not hold the well grown by ${under} px at ${at}`);
        // Beside the well, as far as the shape runs and a px further, the rim is whole: nothing under it shows.
        if (beyond[i] && !rimWhole[i]) throw new Error(`${name}: the rim is not whole over the shape and a px beyond at ${at}`);
      }
      expect(wellPx, name).toBeGreaterThan(0);
      for (let i = 0; i < narrow.width * narrow.height; i += 1) {
        const a = narrow.data[i * 4 + 3]!;
        if (a !== 0 && a !== WHOLE) throw new Error(`${name}: the shape is neither whole nor clear at ${i}`);
        if (a === WHOLE && (narrow.data[i * 4] !== WHOLE || narrow.data[i * 4 + 1] !== WHOLE || narrow.data[i * 4 + 2] !== WHOLE)) throw new Error(`${name}: the shape is not white at ${i}`);
      }
    }
  });

  /** The tracks this test can read: a PNG. (A WebP track is held to its rim by the script's own check, the last test of this file.) */
  const readable = (name: string) => parts[name]!.file.endsWith('.png');

  it('the rim is the track outside its well, px for px, where the track is a PNG this test can read', () => {
    let read = 0;
    for (const name of rimmed.filter(readable)) {
      const { row, turned, rim, well, w, h } = picturesFor(name);
      read += 1;
      const track = png(row.file, turned);
      expect([track.width, track.height], name).toEqual([w, h]);
      for (let i = 0; i < w * h; i += 1) {
        if (well[i]) continue;
        for (let c = 0; c < 4; c += 1) if (rim.data[i * 4 + c] !== track.data[i * 4 + c]) throw new Error(`${name}: px ${i % w}, ${Math.floor(i / w)} of the rim is not the track's`);
      }
    }
    expect(read).toBeGreaterThan(0);
  });

  // THE RECKONING. The scales and the parts of a px are this test's own, from under a sixth of the picture's size
  // to its own size (a bar of the game is drawn smaller than its picture, never larger: pipeline/art/ui_kit.trim.mjs).
  const SCALES = [0.15, 0.2, 0.3, 0.367, 0.5, 0.75, 0.9, 1];
  const PARTS_OF_A_PX = [0, 0.25, 0.5, 0.75];
  /** A fill's colour, of this test alone: bright, so that a dark row beside it shows as far off as it can. */
  const FILL = [0.93, 0.74, 0.2];
  /** The most a channel may stand off, in 255ths: the sums of a float, and no step of a colour. */
  const OFF_MOST = 0.01;
  /** What the sums of a float may leave of a share that is none, or lack of one that is whole. */
  const SUMS = 1e-4;

  /** A picture as floats, colour multiplied by alpha. */
  const pre = (img: Picture): Float32Array => { const out = new Float32Array(img.data.length); for (let i = 0; i < img.data.length; i += 4) { const a = img.data[i + 3]! / WHOLE; out[i] = (img.data[i]! / WHOLE) * a; out[i + 1] = (img.data[i + 1]! / WHOLE) * a; out[i + 2] = (img.data[i + 2]! / WHOLE) * a; out[i + 3] = a; } return out; };
  /** One px of the screen of a picture laid at `s` and moved by `part` of a px: read between the four px about its centre; clear outside the picture. */
  function read(src: Float32Array, w: number, h: number, s: number, part: number, X: number, Y: number, out: Float32Array): void {
    const u = (X + 0.5 - part) / s - 0.5;
    const v = (Y + 0.5 - part) / s - 0.5;
    const x0 = Math.floor(u), y0 = Math.floor(v);
    const tx = u - x0, ty = v - y0;
    out[0] = 0; out[1] = 0; out[2] = 0; out[3] = 0;
    for (let j = 0; j < 2; j += 1) for (let i = 0; i < 2; i += 1) {
      const x = x0 + i, y = y0 + j;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const k = (i ? tx : 1 - tx) * (j ? ty : 1 - ty);
      const at = (y * w + x) * 4;
      out[0]! += src[at]! * k; out[1]! += src[at + 1]! * k; out[2]! += src[at + 2]! * k; out[3]! += src[at + 3]! * k;
    }
  }

  it('fill and rim inside the shape, over the track: a full bar is the track with the fill painted into its well px for px, at every scale; the way of today is off by more, and so is a rim not kept in the shape', () => {
    const lines: string[] = [];
    for (const name of rimmed) {
      const { row, turned, rim, well, shape, mask, w, h } = picturesFor(name);
      const under = row.under!;
      const paint = [Math.round(FILL[0]! * WHOLE), Math.round(FILL[1]! * WHOLE), Math.round(FILL[2]! * WHOLE), WHOLE];
      // The track with the fill painted into its well: the rim's px outside the well (the track's, held above), the fill's inside.
      const filled: Picture = { width: w, height: h, data: new Uint8Array(rim.data) };
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let i = 0; i < w * h; i += 1) if (well[i]) { filled.data.set(paint, i * 4); const [x, y] = [i % w, Math.floor(i / w)]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      // The track itself, where this file reads it (a PNG). Where it does not (a WebP), the rim stands for the
      // track wherever no px of the well is read, and `unread` counts the px where that would not do.
      const real = readable(name) ? png(row.file, turned) : null;
      const fill = paint.map((c) => c / WHOLE);
      const [R, S, M, I, T] = [pre(rim), pre(shape), pre(mask), pre(filled), real !== null ? pre(real) : null];
      const [r, sh, m, t, ideal] = [new Float32Array(4), new Float32Array(4), new Float32Array(4), new Float32Array(4), new Float32Array(4)];
      let full = 0, today = 0, over = 0, unread = 0;
      for (const s of SCALES) for (const part of PARTS_OF_A_PX) {
        const [W, H] = [Math.ceil(w * s) + 2, Math.ceil(h * s) + 2];
        // The fill's box: the well's box grown by `under` px of the track toward the walls; today's, the well's box itself.
        const inBox = (X: number, Y: number, by: number) => X + 0.5 >= (x0 - by) * s + part && X + 0.5 < (x1 + 1 + by) * s + part && Y + 0.5 >= (y0 - by) * s + part && Y + 0.5 < (y1 + 1 + by) * s + part;
        for (let Y = 0; Y < H; Y += 1) for (let X = 0; X < W; X += 1) {
          read(R, w, h, s, part, X, Y, r); read(S, w, h, s, part, X, Y, sh); read(M, w, h, s, part, X, Y, m); read(I, w, h, s, part, X, Y, ideal);
          if (T !== null) read(T, w, h, s, part, X, Y, t);
          // How much of the holder shows: the shape, inside the fill's box. How much of the well this px reads.
          const a = inBox(X, Y, under) ? sh[3]! : 0;
          const ofWell = ideal[3]! - r[3]!;
          if (T === null && a < 1 - SUMS && ofWell > SUMS) unread += 1;
          const was = inBox(X, Y, 0) ? m[3]! : 0;
          for (let c = 0; c < 4; c += 1) {
            const track = T !== null ? t[c]! : r[c]!;
            // In the holder the fill, whole in its box, and the rim over it; the holder inside the shape, over the track.
            full = Math.max(full, Math.abs(a * (r[c]! + (1 - r[3]!) * fill[c]!) + (1 - a) * track - ideal[c]!) * WHOLE);
            if (T === null) continue;
            // Today: the track, the fill over it inside the shape of the well.
            today = Math.max(today, Math.abs(fill[c]! * was + (1 - was) * t[c]! - ideal[c]!) * WHOLE);
            // The rim over the fill over the track, the rim NOT kept in the shape: the way that is not asked.
            over = Math.max(over, Math.abs(r[c]! + (1 - r[3]!) * (fill[c]! * a + (1 - a) * t[c]!) - ideal[c]!) * WHOLE);
          }
        }
      }
      lines.push(`${name}: bar full ${full.toFixed(4)} of 255 off${T !== null ? `; the way of today ${today.toFixed(1)}; a rim not kept in the shape ${over.toFixed(2)}` : `; a WebP track, its floor not read here: ${unread} px where that would matter; the two other ways not reckoned`}`);
      expect(full, `${name}: bar full, off the track with the fill painted in, of 255`).toBeLessThanOrEqual(OFF_MOST);
      expect(unread, `${name}: px where the shape is not whole and a px of the well is read, the track's floor not read by this file`).toBe(0);
      if (T !== null) {
        expect(today, `${name}: the way of today is off by more than a step of a colour`).toBeGreaterThan(1);
        expect(over, `${name}: a rim not kept in the shape is off by more than a step of a colour: it lies in the fill's holder`).toBeGreaterThan(1);
      }
    }
    // The figures, for the report: `RIMS_SAY=1 npx vitest run tests/world/kit/ui_kit.rims.test.ts`.
    if (process.env.RIMS_SAY) console.log(lines.join('\n'));
  });

  // The script's check makes the pixels and encodes nothing; it asks the kit's own build of node once.
  const pillow = spawnSync('python3', ['-c', 'import PIL, numpy'], { encoding: 'utf8' }).status === 0;
  it.skipIf(!pillow)('the kit\'s own script finds every rim and shape whole, pixel for pixel, where python3 with Pillow answers', () => {
    expect(existsSync(join(ROOT, SRC, 'rims/make.py'))).toBe(true);
    const ran = spawnSync('python3', [join(ROOT, SRC, 'rims/make.py'), '--check'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(ran.status, `${ran.stdout}${ran.stderr}`).toBe(0);
    expect(ran.stdout).toContain('whole');
  });
});
