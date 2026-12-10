// THE STAND-IN RIDER'S FLASH AT A HIT IS THE DATA'S COLOUR (the mapper's row O2515, laid under the scene by the
// lead's word of Dec 9, 2026, 10:23 PM MT as the knight's painter gives it: the scene's stand-in of the rider,
// seen where no pack loads, follows the colour of the painted knight's flash at a hit, the data's
// `HitFlash_rgb`, as the knight's painter's c38f9402 lays it; a working pick, it falls if Brandon refuses it).
// kit/addenda/047-a-hits-pulse-is-warm-white.md, rule 4: "The knight is not ruled here. His own flash at a
// hit stays as it is built until a sheet of his shows it in this colour"; rule 2: "Read, not typed".
// Before this the stand-in laid the flash in a white typed in standin-style.ts.
// No number of the game is typed: the colour is read from the data, the sizes are the test's own.
import { describe, expect, it } from 'vitest';
import { FLAG, blankItem, hitFlashColour, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { COLOUR } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { recorder } from './run';
import type { Part } from './run';

const R = riderRadius();
/** The colours of his body the flash takes the place of. */
const BODY: readonly number[] = [COLOUR.horse, COLOUR.horseDark, COLOUR.knight, COLOUR.cape];
const riderItem = (flags: number, facing: DrawItem['facing']): DrawItem => ({ ...blankItem(), kind: 'rider', size: R, size2: R * 2, x: R * 3, y: R * 2, facing, flags });
const partsOf = (it: DrawItem): Part[] => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };

describe('the stand-in rider\'s flash at a hit: the data\'s colour of a hit\'s pulse (O2515)', () => {
  it('lays every part of his body in HitFlash_rgb while the flash stands, and no other part moves', () => {
    const pulse = hitFlashColour();
    for (const facing of [1, -1] as const) {
      const plain = partsOf(riderItem(0, facing));
      const flashed = partsOf(riderItem(FLAG.flash, facing));
      expect(flashed.length).toBe(plain.length);
      let body = 0;
      for (const [i, p] of plain.entries()) {
        const f = flashed[i]!;
        if (BODY.includes(p.colour)) {
          body++;
          expect(f.colour, `part ${i} (${p.shape})`).toBe(pulse);
        } else expect(f.colour, `part ${i} (${p.shape})`).toBe(p.colour);
        expect([f.shape, f.x, f.y, f.sx, f.sy, f.rot, f.alpha]).toEqual([p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.alpha]);
      }
      expect(body).toBeGreaterThan(0);
    }
  });

  it('the stand-ins\' colours hold no flash of the knight\'s own: the one colour is the data\'s', () => {
    expect(Object.keys(COLOUR)).not.toContain('riderFlash');
  });
});
