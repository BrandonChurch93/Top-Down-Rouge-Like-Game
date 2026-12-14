// THE STEP OF SHARPENING DIGS NO DARK DARKER (row O2763 of work/OWED.md; the lead's fb33 of Dec 10, 2026, 12:15 PM MT).
//
// THE FIND: the bodies' outline judge on the round under test read the Carrion Crow-Swarm under its gate at one place
// of the computer's whole floor, plain grass. MEASURED Dec 10, 2026 (work/reports/floors_builder.md, 12:40 PM MT): the
// grass there was moved by the floors' own step of sharpening (6dbb2287, the mild step of Dec 9), by nothing else: the
// judge's still with the step taken out is, to the byte, the still of the judge's kept record. The step adds the fine
// detail of a px's lightness BOTH WAYS: a pale blade paler and a dark blade darker. A body's dark ink is read against
// the ground beside it, so the darker blades cost it.
//
// THE RULE HELD HERE (the lead's ruling of Dec 4, 2026, 2:47 PM MT, quoted in assets-src/body-common/outline-judge.py:
// "mended at that floor or that body"; mended at the floor): THE DARK SIDE OF THE STEP IS BOUNDED. No px of a sharpened
// picture is darker than the darkest px the picture had one px round it before the step. Read here:
//   - by make.py's own word in frames.json: the step says its dark side is bounded, and of the tile and of each of the
//     five pieces of wear it wrote down how many px lie darker than the plain picture round them: none;
//   - FROM THE FILES the pack is cut from: the darkest px of the tile and of each piece (of a piece, the px that are
//     not wholly see-through) is no darker than the darkest px the same picture had before the step (./sharp-before.json,
//     read from the files of before the step, each by its sha256).
// Whether the Crow-Swarm then holds its gate is the bodies' judge's to say (tests/world/bodies/outline-judge.test.ts).
// A working look, not approved: what Brandon has not seen is not approved.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import meta from '../../../src/world/floors/frames.json';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { READ_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SRC = join(ROOT, 'assets-src', 'floor-la1');
const WEAR = ['wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e'] as const;
/** The lightness of a px by the shares of its red, green and blue (assets-src/floor-la1/sharpen.py, LIGHT). */
const LIGHT = [0.2126, 0.7152, 0.0722] as const;
/** PICK of this test alone (no number of the game): a file holds whole levels of each colour, so a lightness read from it may lie under the sum's by the rounding of one level. */
const ROUNDING = 1;

interface DarkRead { px_darker_than_the_plain_round_them?: number }
interface Sharp { dark_side?: string; read: Record<string, DarkRead> }
const sharp = (meta as unknown as { sharp?: Sharp }).sharp;
const before = JSON.parse(readFileSync(join(import.meta.dirname, 'sharp-before.json'), 'utf8')) as {
  base: { darkest_lightness_before_the_step: number };
  wear: Record<string, { darkest_lightness_before_the_step: number }>;
};

/** The darkest lightness of a picture's file; of a picture with a see-through part, of the px that are not wholly see-through. */
function darkest(name: string): number {
  const p = decodePng(readFileSync(join(SRC, `${name}.png`)), name) as { width: number; height: number; data: Uint8Array };
  let least = Infinity;
  for (let i = 0; i < p.width * p.height; i++) {
    if (p.data[4 * i + 3]! === 0) continue;
    const light = LIGHT[0] * p.data[4 * i]! + LIGHT[1] * p.data[4 * i + 1]! + LIGHT[2] * p.data[4 * i + 2]!;
    if (light < least) least = light;
  }
  return least;
}

describe('the step of sharpening digs no dark darker: its dark side is bounded (O2763, the Crow-Swarm on the plain grass)', () => {
  it('frames.json says the dark side of the step is bounded, and of the tile and each of the five pieces of wear that no px lies darker than the plain picture one px round it', { timeout: READ_MS }, () => {
    expect(sharp, 'frames.json holds no "sharp"').toBeDefined();
    expect(sharp!.dark_side, 'frames.json, sharp: no word of the dark side').toBe('bounded');
    for (const name of ['base', ...WEAR]) {
      expect(sharp!.read[name], name).toBeDefined();
      expect(sharp!.read[name]!.px_darker_than_the_plain_round_them, `${name}: px darker than the plain picture round them`).toBe(0);
    }
  });

  it('FROM THE FILES: the darkest px of the tile and of each piece of wear is no darker than the darkest px the picture had before the step', { timeout: READ_MS }, () => {
    const under: string[] = [];
    const was = (name: string): number => (name === 'base' ? before.base : before.wear[name]!).darkest_lightness_before_the_step;
    for (const name of ['base', ...WEAR]) {
      expect(was(name), `${name}: sharp-before.json holds no darkest lightness`).toBeGreaterThan(0);
      const now = darkest(name);
      expect(Number.isFinite(now), `${name}: no px of its file was read`).toBe(true);
      if (now < was(name) - ROUNDING) under.push(`${name}: darkest ${now.toFixed(3)} today, ${was(name).toFixed(3)} before the step`);
    }
    expect(under, under.join('; ')).toEqual([]);
  });
});
