// A LOT OF THE PAVING SHOWS NO STRAIGHT END THAT NEITHER OF ITS PIECES SHOWS ALONE (row O2869 of work/OWED.md, the
// keeper's LOT TH part 1 of Dec 12, 2026, 2:10 AM MT: "decide it by a measure, not a look: is the line in the
// slab's own cut (the picture's pixels) or made where two cuts meet (the drawing)? A test that holds the answer,
// red first if it is a fault").
//
// WHAT WAS HELD BEFORE: tests/world/floors/paving-cut-end.test.ts and paving-cut-end-pack.test.ts read each piece
// ALONE: no piece ends straighter than its group. That holds the slab's own cut (the picture's px).
//
// WHAT IS HELD HERE: the floor does not lay a piece alone: it lays a LOT, some of one group's pieces each at its
// place (src/world/floors/frames.json, `lots.row`, a lot's `parts`), paint over paint. A piece holds a little of
// its neighbour's px besides its own (assets-src/floor-la1/pieces.py, `cut`: grown, then thinned over the fade),
// so where two pieces of a lot lie side by side some px are painted TWICE. Where the group paints such a px whole
// that changes nothing; where the group paints it soft (its own rim, at the end of a joint) twice is deeper than
// the group paints it, and px that lie under the half line in each piece lie over it in the lot. So the same two
// things are asked of every lot as the floor lays it, of the pieces' files cleaned as the packer cleans them
// (pipeline/art/lib/image.mjs, cleanAlpha: a piece's packed frame is its file, pieces.py l.14):
//   (1) it shows no straight upright end and no straight level end longer than the longest its own group shows;
//   (2) it lays no px deeper than its group paints it.
// (2) is the cause and (1) what the eye is given of it; the measure of an end is the one of
// paving-cut-end.test.ts, word for word, and the group is the measure: no length is typed here.
//
// PAINT OVER PAINT, as this file sums it (the test's own words, none a number of the game): of two paints laid one
// over the other the bare share left is the product of the two bare shares. What a window makes of the pack at
// its own px a L, and what the screen's filter makes of a px between two, is not read here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cleanAlpha } from '../../../pipeline/art/lib/image.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import meta from '../../../src/world/floors/frames.json';
import { READ_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SRC = join(ROOT, 'assets-src', meta.part);
/** The most a byte of alpha says. */
const FULL = 0xff;
/** A px counts as laid at half or more of full paint. */
const LAID = FULL / 2;
/** Its neighbour counts as bare under this share of the px's own paint. */
const BARE = 1 / 4;
/** The bytes of one px of a decoded picture (red, green, blue, alpha). */
const BYTES = 4;
/** Where alpha lies among them. */
const ALPHA = BYTES - 1;
/** A piece lies on a whole px of its lot when its corner is no farther from one than this share of a px. */
const WHOLE = 1 / 100;
/** A px is laid deeper than its group paints it from one step of a byte on. */
const DEEPER = 1;

type Picture = { width: number; height: number; data: Uint8Array };
/** The paint of a picture or of a lot: a share of FULL a px. */
type Paint = { width: number; height: number; alpha: Float64Array };
type Part = { frame: string; wL: number; hL: number; xL: number; yL: number };
type Lot = { group: string; pieces: number[]; parts: Part[] };

const pictures = new Map<string, Picture>();
/** A frame's file as the packer cleans it. */
const picture = (frame: string): Picture => {
  let p = pictures.get(frame);
  if (!p) pictures.set(frame, (p = cleanAlpha(decodePng(readFileSync(join(SRC, `${frame}.png`)), frame)) as Picture));
  return p;
};
const paintOf = (img: Picture): Paint => {
  const alpha = new Float64Array(img.width * img.height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = img.data[i * BYTES + ALPHA]!;
  return { width: img.width, height: img.height, alpha };
};

/** The longest straight end of a paint: upright (bare to the left or right) and level (bare above or below), in px. */
function ends(img: Paint): { upright: number; level: number } {
  const alpha = (x: number, y: number): number => (x < 0 || y < 0 || x >= img.width || y >= img.height ? 0 : img.alpha[y * img.width + x]!);
  const end = (x: number, y: number, dx: number, dy: number): boolean => {
    const a = alpha(x, y);
    return a >= LAID && alpha(x + dx, y + dy) < a * BARE;
  };
  let upright = 0;
  let level = 0;
  for (const side of [-1, 1]) {
    for (let x = 0; x < img.width; x++) {
      let run = 0;
      for (let y = 0; y < img.height; y++) {
        run = end(x, y, side, 0) ? run + 1 : 0;
        if (run > upright) upright = run;
      }
    }
    for (let y = 0; y < img.height; y++) {
      let run = 0;
      for (let x = 0; x < img.width; x++) {
        run = end(x, y, 0, side) ? run + 1 : 0;
        if (run > level) level = run;
      }
    }
  }
  return { upright, level };
}

/** Where a part's corner lies from its lot's middle, in px of the file. */
const corner = (p: Part): { x: number; y: number } => ({ x: (p.xL - p.wL / 2) * meta.pxPerL, y: (p.yL - p.hL / 2) * meta.pxPerL });

/** A lot as the floor lays it: each piece at its place, paint over paint; and the farthest a piece lies from a whole px. */
function laid(lot: Lot): { paint: Paint; at: { frame: string; x: number; y: number }[]; off: number } {
  const corners = lot.parts.map(corner);
  const x0 = Math.min(...corners.map((c) => c.x));
  const y0 = Math.min(...corners.map((c) => c.y));
  let off = 0;
  const at = lot.parts.map((p, i) => {
    const x = Math.round(corners[i]!.x - x0);
    const y = Math.round(corners[i]!.y - y0);
    off = Math.max(off, Math.abs(corners[i]!.x - x0 - x), Math.abs(corners[i]!.y - y0 - y));
    return { frame: p.frame, x, y };
  });
  const width = Math.max(...at.map((a) => a.x + picture(a.frame).width));
  const height = Math.max(...at.map((a) => a.y + picture(a.frame).height));
  const alpha = new Float64Array(width * height);
  for (const a of at) {
    const img = picture(a.frame);
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        const i = (a.y + y) * width + a.x + x;
        alpha[i] = FULL * (1 - (1 - alpha[i]! / FULL) * (1 - img.data[(y * img.width + x) * BYTES + ALPHA]! / FULL));
      }
    }
  }
  return { paint: { width, height, alpha }, at, off };
}

const places = new Map<string, { x: number; y: number }[]>();
/**
 * Where a piece lies in its group's file: every place where each px the piece lays whole is the group's own px, whole
 * and of the same colour. (frames.json tells a piece's place from its lot's middle, not from its group's corner.)
 */
function placesIn(group: string, frame: string): { x: number; y: number }[] {
  let found = places.get(frame);
  if (found) return found;
  found = [];
  const g = picture(group);
  const p = picture(frame);
  const whole: number[] = [];
  for (let i = 0; i < p.width * p.height; i++) if (p.data[i * BYTES + ALPHA] === FULL) whole.push(i);
  for (let oy = 0; oy + p.height <= g.height; oy++) {
    place: for (let ox = 0; ox + p.width <= g.width; ox++) {
      for (const i of whole) {
        const gi = ((oy + Math.floor(i / p.width)) * g.width + ox + (i % p.width)) * BYTES;
        for (let b = 0; b < BYTES; b++) if (g.data[gi + b] !== p.data[i * BYTES + b]) continue place;
      }
      found.push({ x: ox, y: oy });
    }
  }
  places.set(frame, found);
  return found;
}

describe('a lot of the paving as the floor lays it, its pieces paint over paint (row O2869, where two cuts meet)', () => {
  const row = meta.lots.row as Lot[];
  /** The lots that are laid of pieces: the whole group is its own picture, one part, and no two cuts meet in it. */
  const ofPieces = row.filter((lot) => !(lot.parts.length === 1 && lot.parts[0]!.frame === lot.group));

  it('reads every lot of the row, and each piece of a lot lies on a whole px of its lot', { timeout: READ_MS }, () => {
    expect(ofPieces.length).toBeGreaterThan(0);
    expect(row.length - ofPieces.length, 'the lots that are a whole group').toBe(Object.keys(meta.lots.groups).length);
    let off = 0;
    for (const lot of ofPieces) off = Math.max(off, laid(lot).off);
    expect(off, 'the farthest a piece lies from a whole px of its lot, in px').toBeLessThan(WHOLE);
  });

  it('shows no straight upright end and no straight level end longer than the longest its own group shows', { timeout: READ_MS }, () => {
    const longer: string[] = [];
    for (const [n, lot] of row.entries()) {
      if (!ofPieces.includes(lot)) continue;
      const own = ends(paintOf(picture(lot.group)));
      const e = ends(laid(lot).paint);
      const name = `lot ${n} (${lot.parts.map((p) => p.frame).join(', ')})`;
      if (e.upright > own.upright) longer.push(`${name}: an upright end of ${e.upright} px, its group's longest ${own.upright}`);
      if (e.level > own.level) longer.push(`${name}: a level end of ${e.level} px, its group's longest ${own.level}`);
    }
    console.log(`MEASURE paving-lot-end: ${ofPieces.length} lots of pieces of ${row.length} lots laid paint over paint; ${longer.length} end straighter than their group${longer.length ? `: ${longer.join('; ')}` : ''}`);
    expect(longer, 'the lots that end straighter than their group').toEqual([]);
  });

  it('lays no px deeper than its group paints it', { timeout: READ_MS }, () => {
    const deeper: string[] = [];
    let px = 0;
    let most = 0;
    for (const [n, lot] of row.entries()) {
      if (!ofPieces.includes(lot)) continue;
      const l = laid(lot);
      const first = l.at[0]!;
      const found = placesIn(lot.group, first.frame);
      expect(found.length, `the places of ${first.frame} in ${lot.group}`).toBe(1);
      const g = picture(lot.group);
      // the lot's corner in the group's file
      const gx = found[0]!.x - first.x;
      const gy = found[0]!.y - first.y;
      let count = 0;
      let worst = 0;
      for (let y = 0; y < l.paint.height; y++) {
        for (let x = 0; x < l.paint.width; x++) {
          const X = gx + x;
          const Y = gy + y;
          const own = X < 0 || Y < 0 || X >= g.width || Y >= g.height ? 0 : g.data[(Y * g.width + X) * BYTES + ALPHA]!;
          const over = l.paint.alpha[y * l.paint.width + x]! - own;
          if (over >= DEEPER) {
            count++;
            worst = Math.max(worst, over);
          }
        }
      }
      if (count > 0) deeper.push(`lot ${n} (${lot.parts.map((p) => p.frame).join(', ')}): ${count} px, the deepest ${Math.round(worst)} of ${FULL} over its group's`);
      px += count;
      most = Math.max(most, worst);
    }
    console.log(`MEASURE paving-lot-end: ${deeper.length} of ${ofPieces.length} lots of pieces lay ${px} px deeper than their group paints them, the deepest ${Math.round(most)} of ${FULL} over`);
    expect(deeper, 'the lots that lay a px deeper than their group paints it').toEqual([]);
  });
});
