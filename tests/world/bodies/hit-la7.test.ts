import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { hitLA7 } from '../../../src/world/bodies/hit-la7';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('replants Glade hits on the packed support rows, including lagging armour and airborne hooks', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  for (const name of ['redcap_cutthroat', 'gloam_hound', 'blackthorn_knight', 'will_o_wisp', 'cap_blight_toadstool',
    'glamour_changeling', 'ring_weaver', 'gloom_piper', 'gilded_hob', 'gorget_moth', 'huntsman_of_the_glade', 'armillary_countess']) {
    const look = 'enemy_la7_' + name;
    const named = name === 'huntsman_of_the_glade' || name === 'armillary_countess';
    const enemy = item('enemy', { look, form: named ? 'namedElite' : 'regular', hitAt: 0 });
    for (const tier of ['', named ? '-veteran' : '-tough']) {
      const base = 'field-la7' + tier + '/' + look;
      for (const key of named ? [base] : [base, base + '_stride']) {
        const f = pack.frames[key]!;
        expect(f.ay).toBe(1);
        const draw = (p: number, face = 1, rot = 0) => hitLA7(enemy, key, face * f.wL, f.hL, rot, p)!;
        const hit = draw(0), mid = draw(.5);
        expect(draw(0, -1, Math.PI / 2).dy).toBeCloseTo(-hit.dx);
        expect(hit.from).toBeLessThan(0);
        expect(mid.to + mid.dy).toBeLessThan(mid.from);
        expect(Math.hypot(draw(1).dx, draw(1).dy)).toBe(0);
        if (name === 'gorget_moth') {
          expect(hit.from).toBeLessThan(-.33 * f.hL);
          expect(hit.dx).toBeGreaterThan(mid.dx);
        } else if (name === 'blackthorn_knight') {
          expect(mid.dy).toBeGreaterThan(hit.dy);
          expect(mid.dx).toBeLessThan(hit.dx);
        } else if (named) {
          expect(draw(1 / 3).dx).toBeLessThan(hit.dx);
          expect(draw(2 / 3).dx).toBeGreaterThan(0);
        } else {
          expect(hit.dx).toBeLessThan(0);
          expect(mid.dx).toBeGreaterThan(0);
        }
      }
      expect(hitLA7(enemy, base + '_tell', 1, 1, 0, .1)).toBeUndefined();
    }
  }
});
