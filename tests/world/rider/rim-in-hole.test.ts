// THE GOLD FLECK IN A HOLE NARROWER THAN THE RIM'S TWO SIDES, COUNTED ON THE KNIGHT'S PAINTER'S PICTURES
// (O3373 of work/OWED.md, the keeper's row of Dec 12, 2026, 11:46 AM MT; the cause is the bodies' builder's row
// O3370: the elite rim is the body's own shape laid round it in the rim's dark and then in its gold,
// src/world/bodies/regular.ts, RIM_ROUND, so its two lines stand in every hole of the body too, and a hole they
// fill wholly reads as a flat gold fleck). Mine is THE COUNT ALONE, over the pictures as they are committed.
//
// WHAT IS COUNTED, in two halves, since my folders hold two kinds of thing:
// (1) THE RIM LAID BY CODE. It is laid only round a body whose row of the binder says `elite: true` (regular.ts,
//     `body.elite`), and the lord's painter, the Fox's and the rider's own lay none. So the count of my bodies that
//     wear it is asked of the binder itself and of those three painters: while it is none, no key of mine can hold
//     such a hole. The day a part of mine is bound as an elite this clause turns red, and the count is then made
//     by the bodies' builder's own measure (tests/world/bodies/rim-gaps.test.ts), not by a second one.
// (2) THE RIM THAT IS A MADE PICTURE: `rim/<key>.png` of the rider and of the Destrier, the gold after a rise as a
//     light with a side (assets-src/rider/build-rig.py, `rim_of`; laid over its layer, src/world/rider/index.ts).
//     PICK (the measure of a made rim, as the giants' painter worded it for his and the bodies' builder agreed on
//     Dec 12, 2026: gold in a place the key does not cover; taken here at its strictest): no pixel of a rim
//     picture holds more paint than its key holds there. So none stands where the key is clear, in a hole or
//     outside the body, and where a key's paint thins toward a hole the light thins with it.
// No number of the game is typed here. Nothing is cured here: a red is a count, and the cure is its owner's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { PAINTED } from '../../../src/world/bodies/index';
import { readPng, type Picture } from '../bodies/png';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own; at least 60,000
// for a test that decodes pictures. This file reads pictures and rides no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');

/** The folders of painted bodies that are the knight's painter's (assets-src/<name>/). */
const MINE = [
  'body-la1-brigand-crossbowman', 'body-la1-brigand-crossbowman-tougher',
  'body-la1-warhorn-herald', 'body-la1-warhorn-herald-tougher',
  'body-la1-fox-plunder-rider', 'body-la1-castellan-vane', 'body-la1-castellan-vane-pikes',
];
/** The painters that lay my pictures and are not the binder's regular one: the lord's, the Fox's, the rider's. */
const OTHER_PAINTERS = ['src/world/bodies/lord.ts', 'src/world/bodies/big/fox.ts', 'src/world/rider/index.ts'];
/** How a painter would lay the rim by code: the three names of it in src/world/bodies/ (plan.ts, regular.ts). */
const RIM_BY_CODE = ['eliteRim(', 'eliteLines(', 'RIM_ROUND'];
/** The parts whose rim is a made picture: a folder under assets-src/ with keys/ and rim/. */
const WITH_MADE_RIM = ['rider', 'mount-destrier'];

interface Frame { name: string; file: string }
const framesOf = (part: string): Frame[] => (JSON.parse(readFileSync(join(ROOT, 'assets-src', part, 'part.json'), 'utf8')) as { frames: Frame[] }).frames;

/** The pixels of a rim picture that hold more paint than its key holds there (the two are of one size). */
function overItsKey(rim: Picture, key: Picture): number {
  let n = 0;
  for (let i = 3; i < rim.rgba.length; i += 4) if (rim.rgba[i]! > key.rgba[i]!) n++;
  return n;
}

describe('the gold fleck in a hole narrower than the rim\'s two sides, counted on the knight\'s painter\'s pictures (O3373)', () => {
  it('no body of mine wears the rim that is laid by code: no row of the binder that names a folder of mine says it is an elite, and the three other painters of my pictures lay none', () => {
    const rows = PAINTED.filter((b) => MINE.includes(b.part) || (b.further ?? []).some((f) => MINE.includes(f.part)));
    // the clause is of something: the binder does name folders of mine, their tougher forms among them
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.flatMap((b) => (b.further ?? []).map((f) => f.part)).filter((p) => MINE.includes(p)).length).toBeGreaterThan(0);
    expect(rows.filter((b) => b.elite).map((b) => b.part)).toEqual([]);
    for (const file of OTHER_PAINTERS) {
      const text = readFileSync(join(ROOT, file), 'utf8');
      expect(RIM_BY_CODE.filter((word) => text.includes(word)), file).toEqual([]);
    }
  });

  it('no rim that is a made picture, of the rider or of the Destrier, holds paint at a pixel above its key\'s own: none stands in a hole of the key or outside it', () => {
    const faults: string[] = [];
    for (const part of WITH_MADE_RIM) {
      const frames = framesOf(part);
      const rims = frames.filter((f) => f.file.startsWith('rim/'));
      expect(rims.length, part).toBeGreaterThan(0);
      for (const r of rims) {
        const keyFile = r.file.replace('rim/', 'keys/');
        expect(frames.some((f) => f.file === keyFile), `${part}: ${r.file} has no key beside it`).toBe(true);
        const rim = readPng(join(ROOT, 'assets-src', part, r.file)), key = readPng(join(ROOT, 'assets-src', part, keyFile));
        expect([rim.width, rim.height], `${part}/${r.file}`).toEqual([key.width, key.height]);
        const over = overItsKey(rim, key);
        if (over) faults.push(`${part}/${r.file}: ${over} px`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('the reader is no blind one: rim paint on a clear pixel of the key is counted, and so is rim paint above the key\'s where the key is thin; a rim under its key is not', () => {
    const SOLID = 0xff, thin = SOLID >> 2;
    const picture = (alphas: number[]): Picture => ({ width: alphas.length, height: 1, rgba: Uint8Array.from(alphas.flatMap((a) => [SOLID, SOLID, SOLID, a])) });
    const key = picture([SOLID, 0, thin]);
    expect(overItsKey(picture([SOLID, 1, thin]), key)).toBe(1);
    expect(overItsKey(picture([SOLID, 0, thin + 1]), key)).toBe(1);
    expect(overItsKey(picture([SOLID, SOLID, SOLID]), key)).toBe(2);
    expect(overItsKey(picture([thin, 0, thin]), key)).toBe(0);
  });
});
