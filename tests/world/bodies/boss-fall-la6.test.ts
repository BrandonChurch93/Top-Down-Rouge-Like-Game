import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bossFallLA6 } from '../../../src/world/bodies/boss-fall-la6';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('folds the seven Citadel boss silhouettes from both packed tiers without folding their landings', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  for (const tier of ['field-la6/', 'field-la6-dread/']) {
    const profiles = new Set<string>();
    for (const name of ['basalt_behemoth', 'marshal_of_ruin', 'ashen_tithe_rider', 'ruin_arbalester',
      'twin_forge_wardens_hammer', 'twin_forge_wardens_cannon', 'ember_wyrm']) {
      const look = 'enemy_la6_' + name.replace(/_(hammer|cannon)$/, '');
      const form = name.endsWith('_hammer') ? 'part' : 'boss';
      const row = item('enemy', { look, form, deadAt: 0, picture: tier.includes('dread') ? 2 : 1 });
      const base = tier + 'enemy_la6_' + name;
      const landing = pack.frames[base + '_fall']!;
      expect(landing).toMatchObject({ ax: .5, ay: 1 });
      const drops: number[] = [];
      for (const suffix of ['', '_tell', '_strike', '_open']) {
        const key = base + suffix;
        const { w, h, ax, ay } = pack.frames[key]!;
        expect([w, h, ax, ay]).toEqual([landing.w, landing.h, landing.ax, landing.ay]);
        const start = bossFallLA6(row, key, w, h, 0, 0)!;
        const end = bossFallLA6(row, key, w, h, 0, 1)!;
        const mirror = bossFallLA6(row, key, -w, h, 0, 1)!;
        expect(Math.hypot(start.dx, start.dy)).toBe(0);
        expect(end.from).toBeLessThan(0);
        expect(end.to + end.dy).toBeLessThan(end.from);
        expect(end.dy).toBeGreaterThan(0);
        expect(mirror.dx).toBeCloseTo(-end.dx);
        expect(mirror.dy).toBeCloseTo(end.dy);
        drops.push(end.dy/h);
      }
      expect(drops[3]!).toBeLessThan(drops[0]!);
      profiles.add(drops.join(','));
      expect(bossFallLA6(row, base + '_fall', 1, 1, 0, 1)).toBeUndefined();
      expect(bossFallLA6({ ...row, form: 'giant' }, base, 1, 1, 0, .5)).toBeUndefined();
      if (form === 'part') expect(bossFallLA6({ ...row, form: 'boss' }, base, 1, 1, 0, .5)).toBeUndefined();
    }
    expect(profiles.size).toBe(7);
  }
});
