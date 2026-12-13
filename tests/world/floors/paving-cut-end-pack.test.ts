// A PIECE OF THE PAVING SHOWS NO STRAIGHT END OF ITS CUT IN THE PACK EITHER (row O2869 of work/OWED.md, the
// keeper's LOT JX part 1 of Dec 11, 2026, 7:06 PM MT: "settle by a measure whether it is the slab's own cut; a
// fault gets the failing test first"; the row stood open because "the pack the row names is NOT READ").
//
// WHAT IS HELD: tests/world/floors/paving-cut-end.test.ts reads the pieces' own files under assets-src. A player
// sees the pack, not those files: the packer trims a picture and lays it on a sheet by its own steps, and a px of
// paint is not the same byte there. So the same rule is held here on the px of the pack as it ships: a piece
// shows no straight upright end and no straight level end longer than the longest its own group shows IN THE SAME
// PACK. The measure is the group's, read from the pack; no length is typed here.
//
// AN END, as both files measure it (the test's own words, none a number of the game): a px laid at half or more
// of full paint whose neighbour on one side is laid at less than a quarter of it (or lies off the picture); a
// straight end is such px one after the other in one column or in one row. What a window makes of the pack at
// its own px a L is not read here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import meta from '../../../src/world/floors/frames.json';
import { READ_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const PACK_DIR = join(ROOT, 'public', 'assets', meta.pack);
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

type Picture = { width: number; height: number; data: Uint8Array };
type Frame = { sheet: number; x: number; y: number; w: number; h: number };
type Pack = { sheets: { file: string }[]; frames: Record<string, Frame>; sources: Record<string, string> };

const pack = JSON.parse(readFileSync(join(PACK_DIR, 'pack.json'), 'utf8')) as Pack;
const sheets = new Map<number, Picture>();
const sheet = (n: number): Picture => {
  let s = sheets.get(n);
  if (!s) sheets.set(n, (s = decodeWebp(readFileSync(join(PACK_DIR, pack.sheets[n]!.file))) as Picture));
  return s;
};

/** The alpha of a frame of the pack, a byte a px, at the pack's own px. */
function paint(frame: string): { width: number; height: number; alpha: Uint8Array } {
  const f = pack.frames[`${meta.part}/${frame}`];
  if (!f) throw new Error(`the pack holds no frame ${meta.part}/${frame}`);
  const s = sheet(f.sheet);
  const alpha = new Uint8Array(f.w * f.h);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) alpha[y * f.w + x] = s.data[((f.y + y) * s.width + f.x + x) * BYTES + ALPHA]!;
  return { width: f.w, height: f.h, alpha };
}

/** The longest straight end of a frame: upright (bare to the left or right) and level (bare above or below), in px. */
function ends(frame: string): { upright: number; level: number } {
  const img = paint(frame);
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

describe('a piece of the paving in the pack as it ships, laid without its neighbour (row O2869)', () => {
  const groups = Object.entries(meta.lots.groups) as [string, { pieces: { frame: string }[] }][];

  it('the pack holds every group and every piece of the paving', { timeout: READ_MS }, () => {
    expect(groups.length).toBeGreaterThan(0);
    for (const [name, g] of groups) {
      expect(paint(name).width, name).toBeGreaterThan(0);
      for (const p of g.pieces) expect(paint(p.frame).width, p.frame).toBeGreaterThan(0);
    }
  });

  it('shows no straight upright end and no straight level end longer than the longest its own group shows in the same pack', { timeout: READ_MS }, () => {
    const longer: string[] = [];
    let pieces = 0;
    for (const [name, g] of groups) {
      const own = ends(name);
      for (const p of g.pieces) {
        pieces++;
        const e = ends(p.frame);
        if (e.upright > own.upright) longer.push(`${p.frame}: an upright end of ${e.upright} px, its group's longest ${own.upright}`);
        if (e.level > own.level) longer.push(`${p.frame}: a level end of ${e.level} px, its group's longest ${own.level}`);
      }
    }
    console.log(`MEASURE paving-cut-end-pack: ${pieces} pieces of ${groups.length} groups read in the pack ${meta.pack}; ${longer.length} end straighter than their group${longer.length ? `: ${longer.join('; ')}` : ''}`);
    expect(longer, 'the pieces that end straighter than their group in the pack').toEqual([]);
  });
});
