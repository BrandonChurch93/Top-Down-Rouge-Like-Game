import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bossFallLA4 } from '../../../src/world/bodies/boss-fall-la4';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;

it('folds each retained regular and Dread boss cut above the foot without re-folding the landing', () => {
  for (const name of ['giant_dune_scorpion', 'jackal_sun_archer', 'cinder_dung_roller',
    'great_roc', 'sand_khan_of_the_jackals', 'gold_thief_on_a_sand_strider']) {
    const look = 'enemy_la4_' + name;
    const body = item('enemy', { look, form: 'boss', deadAt: 0 });
    for (const tier of ['field-la4/', 'field-la4-dread/']) {
      const base = tier + look;
      const fallen = pack.frames[base + '_fall']!;
      expect(fallen.ay).toBe(1);
      expect(bossFallLA4(body, base + '_fall', fallen.w, fallen.h, 0, 1)).toBeUndefined();
      for (const suffix of ['', '_tell', '_strike', '_open']) {
        const key = base + suffix;
        const { w, h, ay } = pack.frames[key]!;
        expect(ay).toBe(fallen.ay);
        const pose = (p: number, width = w, rot = 0) => bossFallLA4(body, key, width, h, rot, p)!;
        expect(Math.hypot(pose(0).dx, pose(0).dy)).toBe(0);
        const end = pose(1);
        expect(end.from).toBeLessThan(0);
        expect(end.to + end.dy).toBeLessThan(end.from);
        expect(end.dy).toBeGreaterThan(pose(.44).dy);
        expect(pose(1, -w)).toEqual({ ...end, dx: -end.dx });
        expect(pose(1, w, Math.PI / 2).dx).toBeCloseTo(-end.dy);
        if (suffix === '_open') expect(end.dy).toBeLessThan(bossFallLA4(body, base, w, h, 0, 1)!.dy);
      }
    }
  }
});

it('leaves the drum planted while wings stall, curls the raised sting and excludes giants and lord', () => {
  const pose = (name: string, p: number, suffix = '') => {
    const look = 'enemy_la4_' + name;
    return bossFallLA4(item('enemy', { look, form: 'boss', deadAt: 1 }), 'field-la4/' + look + suffix, 1, 1, 0, p);
  };
  expect(pose('great_roc', .25)!.dy).toBe(0);
  expect(pose('great_roc', 1, '_strike')!.dy).toBeLessThan(pose('great_roc', 1, '_tell')!.dy);
  expect(pose('giant_dune_scorpion', .28)!.dx).toBeGreaterThan(0);
  expect(pose('giant_dune_scorpion', 1)!.dx).toBeLessThan(0);
  expect(pose('sandstone_golem', .5)).toBeUndefined();
  expect(pose('pharaoh_of_dust', .5)).toBeUndefined();
});
