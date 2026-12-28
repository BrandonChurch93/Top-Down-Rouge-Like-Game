import { expect, it } from 'vitest';
import { fallLA7 } from '../../../src/world/bodies/fall-la7';
import { item } from '../marks/raster';

function fold(cut: string, p: number, form = 'regular', w = 1, rot = 0, tier = '') {
  const key = 'field-la7' + tier + '/enemy_la7_' + cut;
  return fallLA7(item('enemy', { form, deadAt: 0 }), key, w, 1, rot, p);
}

it('keeps the leaping Hound and vaulting Huntsman low without inverting their legs', () => {
  for (const [body, form, tier] of [
    ['gloam_hound', 'regular', '-tough'], ['huntsman_of_the_glade', 'namedElite', '-veteran'],
  ] as const) {
    const low = fold(body + '_strike', 1, form, 1, 0, tier)!;
    expect(low.dy).toBeGreaterThan(0);
    expect(low.dy).toBeLessThan(fold(body, 1, form)!.dy / 2);
    expect(low.to + low.dy).toBeLessThan(low.from);
    expect(fold(body + '_strike', 1, form, -1, Math.PI / 2, tier)!.dy).toBeCloseTo(-low.dx);
  }
});

it('stalls then closes both Moth wings and tips the plate before the shoulder lands', () => {
  expect(fold('gorget_moth_stride', .2)!.dy).toBe(0);
  const high = fold('gorget_moth_stride', .85)!, broad = fold('gorget_moth', .85)!;
  expect(high.dx * broad.dx).toBeLessThan(0);
  expect(high.dy).toBeGreaterThan(broad.dy);
  expect(fold('blackthorn_knight_tell', .12)!.dy).toBe(0);
  expect(fold('blackthorn_knight_tell', .6)!.dx).toBeGreaterThan(0);
});

it('leaves the settled painting, bosses and unsupported silhouettes alone', () => {
  expect(fold('redcap_cutthroat_fall', .5)).toBeUndefined();
  expect(fold('redcap_cutthroat', .5, 'boss')).toBeUndefined();
  expect(fold('the_gloaming_queen', .5, 'lord')).toBeUndefined();
  expect(fold('deaths_head_moth', .5)).toBeUndefined();
});
