import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bossHitLA4 } from '../../../src/world/bodies/boss-hit-la4';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;

it('recoils, loads and braces above the planted rows on every ordinary and Dread LA4 boss cut', () => {
  for (const name of ['giant_dune_scorpion', 'jackal_sun_archer', 'cinder_dung_roller',
    'great_roc', 'sand_khan_of_the_jackals', 'gold_thief_on_a_sand_strider']) {
    const look = 'enemy_la4_' + name;
    const body = item('enemy', { look, form: 'boss' });
    for (const tier of ['field-la4/', 'field-la4-dread/']) {
      const base = tier + look;
      for (const suffix of ['', '_tell', '_strike', '_open']) {
        const key = base + suffix;
        const { w, h, ay } = pack.frames[key]!;
        const pose = (p: number, width = w, rot = 0) => bossHitLA4(body, key, width, h, rot, p)!;
        const hit = pose(0), load = pose(1 / 3), brace = pose(2 / 3);
        expect(ay).toBe(1);
        expect(hit.from).toBeLessThan(-.2 * h);
        expect(load.to + load.dy).toBeLessThan(load.from);
        expect(Math.abs(hit.dx)).toBeLessThan(.05 * w);
        expect(hit.dy).toBeLessThan(0);
        expect(load.dy).toBeGreaterThan(brace.dy);
        expect(brace.dy).toBeGreaterThan(0);
        expect(hit.dx * brace.dx).toBeLessThan(0);
        expect(pose(0, -w)).toEqual({ ...hit, dx: -hit.dx });
        expect(pose(0, w, Math.PI / 2).dy).toBeCloseTo(hit.dx);
        expect(Math.hypot(pose(.999).dx, pose(.999).dy)).toBeLessThan(.001);
        expect(pose(1)).toBeUndefined();
      }
      expect(bossHitLA4(body, base + '_fall', 1, 1, 0, .2)).toBeUndefined();
    }
  }
});

it('keeps the bow line below the recoil and leaves lords and promoted giants alone', () => {
  const hit = (name: string) => {
    const look = 'enemy_la4_' + name;
    return bossHitLA4(item('enemy', { look, form: 'boss' }), 'field-la4/' + look + '_tell', 1, 1, 0, 0);
  };
  expect(hit('jackal_sun_archer')!.from).toBeLessThan(-.6);
  expect(hit('pharaoh_of_dust')).toBeUndefined();
  expect(hit('sandstone_golem')).toBeUndefined();
});
