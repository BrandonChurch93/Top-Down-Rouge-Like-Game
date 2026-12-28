import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bossFallLA3 } from '../../../src/world/bodies/boss-fall-la3';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('folds retained Mire boss poses above planted bases without crushing the lower open cuts', () => {
  const { frames }: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const bases = Object.keys(frames).filter(k => k.startsWith('field-la3-dread/') && k.endsWith('_fall'));
  expect(bases).toHaveLength(6);
  for (const fallen of bases) {
    const look = fallen.slice('field-la3-dread/'.length, -'_fall'.length);
    const boss = item('enemy', { look, form: 'boss', deadAt: 10 });
    for (const tier of ['field-la3/', 'field-la3-dread/']) {
      const base = tier + look;
      const draw = (pose: string, progress = 1, side = 1, rot = 0) => {
        const key = base + pose;
        const { w, h } = frames[key]!;
        return bossFallLA3(boss, key, side*w, h, rot, progress)!;
      };
      expect(draw('_fall')).toBeUndefined();
      const start = draw('_strike', 0);
      expect(Math.hypot(start.dx, start.dy)).toBe(0);
      const open = draw('_open');
      expect(open.dy).toBeGreaterThan(0);
      for (const pose of ['', '_tell', '_strike']) {
        const end = draw(pose);
        expect(end.dy).toBeGreaterThan(open.dy);
        expect(end.dy).toBeLessThan(end.from - end.to);
        expect(bendWeight(end, -.1*frames[base]!.h)).toBe(0);
      }
      const mid = draw('_strike', .5), mirrored = draw('_strike', .5, -1, Math.PI/2);
      expect(mirrored.dx).toBeCloseTo(-mid.dy);
      expect(mirrored.dy).toBeCloseTo(-mid.dx);
      if (look.endsWith('_queen')) {
        expect(bendWeight(mid, -88)).toBe(0);
        expect(mid.dy).toBeGreaterThan(draw('_strike').dy / 2);
      }
      if (look.endsWith('_colossus')) {
        expect(draw('_tell', .35).dx).toBeGreaterThan(0);
        expect(draw('_tell').dx).toBeLessThan(0);
      }
    }
  }
});
