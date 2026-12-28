import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bossHitLA2 } from '../../../src/world/bodies/boss-hit-la2';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('keeps the boss cut planted through catch, delayed weight and release on both Blackwood tiers', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  for (const tier of ['field-la2/', 'field-la2-dread/']) {
    for (const name of ['hollow_sentinel', 'briar_huntmistress', 'rotcap_sporemother',
      'wolfmother_thane', 'reliquary_hart', 'hollowmoon_owl']) {
      const look = 'enemy_la2_' + name;
      const row = item('enemy', { form: 'boss', look });
      function hit(cut: string, p: number, side = 1, rot = 0) {
        const key = tier + look + cut;
        const { w, h } = frames[key]!;
        return bossHitLA2(row, key, side*w, h, rot, p);
      }
      for (const cut of ['', '_tell', '_strike', '_open']) {
        const start = hit(cut, 0)!, catchPose = hit(cut, 1/3)!, load = hit(cut, 2/3)!, end = hit(cut, 1)!;
        expect(bendWeight(load, -24)).toBe(0);
        expect(Math.abs(catchPose.dx)).toBeGreaterThan(Math.abs(start.dx));
        expect(load.dy).toBeGreaterThan(catchPose.dy);
        expect(load.to + load.dy).toBeLessThan(load.from);
        expect(Math.hypot(end.dx, end.dy)).toBeCloseTo(0);
        const mirror = hit(cut, 1/3, -1, Math.PI/2)!;
        expect(mirror.dx).toBeCloseTo(-catchPose.dy);
        expect(mirror.dy).toBeCloseTo(-catchPose.dx);
      }
      expect(hit('_open', 2/3)!.dy).toBeLessThan(hit('', 2/3)!.dy);
      expect(hit('_fall', .5)).toBeUndefined();
    }
  }
});
