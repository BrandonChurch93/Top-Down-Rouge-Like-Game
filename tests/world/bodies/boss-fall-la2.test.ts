import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bossFallLA2 } from '../../../src/world/bodies/boss-fall-la2';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('folds retained normal and Dread boss cuts above the sole, spending less travel on an open pose', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  for (const tier of ['field-la2/', 'field-la2-dread/']) {
    for (const name of ['rotcap_sporemother', 'wolfmother_thane', 'briar_huntmistress',
      'hollow_sentinel', 'reliquary_hart', 'hollowmoon_owl']) {
      const look = 'enemy_la2_' + name;
      const row = item('enemy', { form: 'boss', look, deadAt: 12 });
      const base = tier + look;
      function pose(suffix: string, p = 1, side = 1, rot = 0) {
        const key = base + suffix;
        const { w, h } = frames[key]!;
        return bossFallLA2(row, key, side*w, h, rot, p);
      }
      for (const cut of ['', '_tell', '_strike', '_open']) {
        const start = pose(cut, 0)!, end = pose(cut)!;
        expect(Math.hypot(start.dx, start.dy)).toBe(0);
        expect(bendWeight(end, -15)).toBe(0);
        expect(end.dy).toBeGreaterThan(0);
        expect(end.to + end.dy).toBeLessThan(end.from);
        const turned = pose(cut, 1, -1, Math.PI/2)!;
        expect(turned.dx).toBeCloseTo(-end.dy);
        expect(turned.dy).toBeCloseTo(-end.dx);
      }
      expect(pose('_open')!.dy).toBeLessThan(pose('_strike')!.dy);
      expect(pose('_open')!.dy).toBeLessThan(pose('_tell')!.dy);
      expect(pose('_fall')).toBeUndefined();
      if (name === 'hollow_sentinel') expect(pose('', .25)!.dy).toBe(0);
      if (name === 'hollowmoon_owl') expect(pose('', .25)!.dy).toBeGreaterThan(0);
    }
  }
});
