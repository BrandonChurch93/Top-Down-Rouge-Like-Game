// THE GROUND OF LAND 1, SHARPENED BY SCRIPT (row O1842 of work/OWED.md, the floor soft at the closer start; the lead's
// word of Dec 9, 2026, 4:37 PM MT: "YOUR PICK STANDS: THE MILD STEP (blur 1.2 px, 0.9 times), a working look under the
// guard ... the step cut into make.py with a failing test first on the reading of the tile, the readings run again";
// and of the worn earth: "the same mild step tried by script on the five pieces of wear, their colour alone, the edge
// of their see-through part untouched ... keep it if it reads as one ground with the grass").
//
// WHAT THIS FILE HOLDS, each read from the FILES the game's pack is cut from (assets-src/floor-la1/), not from a word
// of the script that made them:
//   - the tile is READ finer than it was: its fine step (the mean step of lightness from a px to its neighbour, both
//     ways, the tile wrapped as it lies) is the one make.py wrote down after the step, and that is finer than before
//     the step by at least FINER; its mean colour did not move;
//   - the tile costs no byte of picture memory: the sides it had, three colours of eight bits, no see-through part;
//   - each of the five pieces of wear is finer too, on its colour alone: its see-through part is, to the byte, the one
//     it had before the step (./sharp-before.json, written before the cut);
//   - the files are the very ones of the sheet that was looked at (the sha256 the sheet of the step with its dark side
//     bounded wrote down, proof/dark-sheet.json; until Dec 10, 2026 the sheet of the worn earth's, which holds the mild ones);
//   - nothing else was sharpened: the step is named on the tile and the five pieces, and on no other frame;
//   - the readings (floor_pixels.py: SEAM, JOIN, REPEAT) were run again ON THIS TILE and pass.
// A working look, not approved: what Brandon has not seen is not approved.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import meta from '../../../src/world/floors/frames.json';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { READ_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const HERE = import.meta.dirname;
const SRC = join(ROOT, 'assets-src', 'floor-la1');
const sha = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');
const WEAR = ['wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e'] as const;
/** PICK of this test alone (no number of the game): a picture is "finer" when its fine step is at least this many times what it was. */
const FINER = 1.25;
/**
 * PICK of this test alone: the mean of each colour of the tile may move by no more than this, of 255. It was 0.5 while
 * the step added the fine detail both ways and the mean stood (MEASURED then: 0.01 at the most). Since the dark side of
 * the step is bounded (row O2763, Dec 10, 2026; sharpen.py, dark_bound; ./sharp-dark-side.test.ts) the step lifts the px
 * it would have dug and digs none, so the mean rises by what is lifted: MEASURED 0.78 on each colour alike (frames.json,
 * sharp.read.base.mean_rgb). 1 holds that and still tells a cast of the colour; the three must move alike (MEAN_ALIKE).
 */
const MEAN_HOLDS = 1;
/** PICK of this test alone: the three colours' means move by the same amount to within this, of 255 (the hue does not turn). */
const MEAN_ALIKE = 0.05;
/** The lightness of a px by the shares of its red, green and blue (assets-src/floor-la1/sharpen.py, LIGHT). */
const LIGHT = [0.2126, 0.7152, 0.0722] as const;

interface Read { fine_step: { before: number; after: number }; mean_rgb?: { before: number[]; after: number[] }; see_through_part_equal_to_the_byte?: boolean }
interface Sharp { by: string; step: string; blur_px: number; times: number; on: string[]; read: Record<string, Read> }
const sharp = (meta as unknown as { sharp?: Sharp }).sharp;
const before = JSON.parse(readFileSync(join(HERE, 'sharp-before.json'), 'utf8')) as {
  base: { px: number[]; file_sha256_before_the_step: string };
  wear: Record<string, { px: number[]; see_through_sha256: string; file_sha256_before_the_step: string }>;
};

/** A picture's file, decoded: its sides and its px, four bytes each. */
function picture(name: string): { width: number; height: number; data: Uint8Array } {
  return decodePng(readFileSync(join(SRC, `${name}.png`)), name) as { width: number; height: number; data: Uint8Array };
}

/** The fine step of a picture, as sharpen.py reads it: the mean step of lightness from a px to its neighbour, both ways, wrapped. */
function fineStep(p: { width: number; height: number; data: Uint8Array }): number {
  const { width: w, height: h, data } = p;
  const light = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) light[i] = LIGHT[0] * data[4 * i]! + LIGHT[1] * data[4 * i + 1]! + LIGHT[2] * data[4 * i + 2]!;
  let down = 0, across = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const here = light[y * w + x]!;
    down += Math.abs(here - light[((y + h - 1) % h) * w + x]!);
    across += Math.abs(here - light[y * w + ((x + w - 1) % w)]!);
  }
  return (down + across) / (2 * w * h);
}

describe('the ground of land 1 sharpened by script: the mild step on the tile and on the colour of the five pieces of wear (the lead, Dec 9, 2026, 4:37 PM MT)', () => {
  it('frames.json names the step, the script that makes it, and what it lies on: the tile and the five pieces of wear, no other frame', { timeout: READ_MS }, () => {
    expect(sharp, 'frames.json holds no "sharp": the step is not cut into make.py').toBeDefined();
    expect(sharp!.by).toBe('assets-src/floor-la1/sharpen.py');
    expect(sharp!.step).toBe('mild');
    expect(sharp!.blur_px).toBeGreaterThan(0);
    expect(sharp!.times).toBeGreaterThan(0);
    expect([...sharp!.on].sort()).toEqual(['base', ...WEAR].sort());
    expect(Object.keys(sharp!.read).sort()).toEqual(['base', ...WEAR].sort());
    for (const name of sharp!.on) expect(Object.keys(meta.frames), name).toContain(name);
  });

  it('THE READING OF THE TILE: the tile in the folder is read finer than before the step by at least FINER, its fine step is the one make.py wrote down, its mean colour did not move', { timeout: READ_MS }, () => {
    expect(sharp).toBeDefined();
    const file = readFileSync(join(SRC, 'base.png'));
    // not the file of before the step, and the file frames.json names
    expect(sha(file)).not.toBe(before.base.file_sha256_before_the_step);
    expect(sha(file)).toBe((meta.files as Record<string, string>)['base.png']);
    const p = picture('base');
    const read = fineStep(p);
    const said = sharp!.read.base!;
    expect(read).toBeCloseTo(said.fine_step.after, 2);
    expect(read).toBeGreaterThanOrEqual(FINER * said.fine_step.before);
    const mean = [0, 1, 2].map((c) => { let s = 0; for (let i = c; i < p.data.length; i += 4) s += p.data[i]!; return s / (p.width * p.height); });
    for (const c of [0, 1, 2]) {
      expect(mean[c]!).toBeCloseTo(said.mean_rgb!.after[c]!, 1);
      expect(Math.abs(mean[c]! - said.mean_rgb!.before[c]!), `colour ${c}`).toBeLessThanOrEqual(MEAN_HOLDS);
      expect(Math.abs((mean[c]! - said.mean_rgb!.before[c]!) - (mean[0]! - said.mean_rgb!.before[0]!)), `colour ${c} against colour 0`).toBeLessThanOrEqual(MEAN_ALIKE);
    }
  });

  it('THE FILES ARE THE ONES THAT WERE LOOKED AT: the tile and the five pieces in the folder are, to the byte, those of the sheet of the step with its dark side bounded (proof/dark-sheet.json), and not the mild ones of the sheet of the worn earth', { timeout: READ_MS }, () => {
    // Since the dark side of the step is bounded (row O2763, Dec 10, 2026) the six files were made again and shown again:
    // assets-src/floor-la1/proof_dark.py lays the game's own files beside the mild ones and writes down the sha256 of each.
    const sheet = JSON.parse(readFileSync(join(SRC, 'proof', 'dark-sheet.json'), 'utf8')) as { the_tile_in_use_sha256: string; the_five_pieces_of_wear_in_use_sha256: Record<string, string> };
    const mild = JSON.parse(readFileSync(join(SRC, 'proof', 'wear-sheet.json'), 'utf8')) as { the_tile_offered_sha256: string; the_five_pieces_of_wear: Record<string, { sha256_offered: string }> };
    expect(sha(readFileSync(join(SRC, 'base.png')))).toBe(sheet.the_tile_in_use_sha256);
    expect(sha(readFileSync(join(SRC, 'base.png')))).not.toBe(mild.the_tile_offered_sha256);
    for (const name of WEAR) {
      expect(sha(readFileSync(join(SRC, `${name}.png`))), name).toBe(sheet.the_five_pieces_of_wear_in_use_sha256[name]);
      expect(sha(readFileSync(join(SRC, `${name}.png`))), name).not.toBe(mild.the_five_pieces_of_wear[name]!.sha256_offered);
    }
  });

  it('the tile costs no byte of picture memory more: the sides it had, three colours of eight bits, every px solid', { timeout: READ_MS }, () => {
    const file = readFileSync(join(SRC, 'base.png'));
    // a PNG's first chunk: the sides, the depth, the kind of colour (2: red, green, blue; no see-through part)
    expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual(before.base.px);
    expect([file.readUInt8(24), file.readUInt8(25)]).toEqual([8, 2]);
    expect((meta.frames as unknown as Record<string, { px: number[] }>).base!.px).toEqual(before.base.px);
  });

  it('each of the five pieces of wear is finer on its colour alone: its see-through part is, to the byte, the one it had before the step', { timeout: READ_MS }, () => {
    expect(sharp).toBeDefined();
    for (const name of WEAR) {
      const file = readFileSync(join(SRC, `${name}.png`));
      const was = before.wear[name]!;
      expect(sha(file), name).not.toBe(was.file_sha256_before_the_step);
      expect(sha(file), name).toBe((meta.files as Record<string, string>)[`${name}.png`]);
      const p = picture(name);
      expect([p.width, p.height], name).toEqual(was.px);
      const alpha = new Uint8Array(p.width * p.height);
      for (let i = 0; i < alpha.length; i++) alpha[i] = p.data[4 * i + 3]!;
      expect(sha(alpha), `${name}: the see-through part`).toBe(was.see_through_sha256);
      const said = sharp!.read[name]!;
      expect(said.see_through_part_equal_to_the_byte, name).toBe(true);
      expect(fineStep(p), name).toBeCloseTo(said.fine_step.after, 2);
      expect(fineStep(p), name).toBeGreaterThanOrEqual(FINER * said.fine_step.before);
    }
  });

  it('the readings were run again on this tile and these pieces, and they pass: SEAM, JOIN and REPEAT (floor_pixels.py)', { timeout: READ_MS }, () => {
    const r = JSON.parse(readFileSync(join(HERE, 'readings.json'), 'utf8')) as {
      pass: boolean; frames_sha256: Record<string, string>;
      tile: { join: { pass: boolean }; repeat: { pass: boolean }; fine_step?: number };
    };
    for (const name of ['base', ...WEAR]) {
      expect(r.frames_sha256[`${name}.png`], name).toBe(sha(readFileSync(join(SRC, `${name}.png`))));
      expect(r.frames_sha256[`${name}.png`], name).not.toBe(name === 'base' ? before.base.file_sha256_before_the_step : before.wear[name]!.file_sha256_before_the_step);
    }
    expect(r.pass).toBe(true);
    expect(r.tile.join.pass).toBe(true);
    expect(r.tile.repeat.pass).toBe(true);
    // floor_pixels.py's own reading of the tile's fine step, from the file: the one read here
    expect(r.tile.fine_step, 'readings.json holds no reading of the tile\'s fine step').toBeDefined();
    expect(r.tile.fine_step!).toBeCloseTo(fineStep(picture('base')), 2);
  });
});
