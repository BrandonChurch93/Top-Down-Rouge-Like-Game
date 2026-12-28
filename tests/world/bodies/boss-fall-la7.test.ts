import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bossFallLA7 } from '../../../src/world/bodies/boss-fall-la7';
import type { PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('folds retained Glade boss cuts above the packed feet without crushing the open poses twice', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  for (const name of ['briar_boggart', 'lantern_courtier', 'spore_duchess', 'deaths_head_moth',
    'hollow_herald', 'hob_horse_thief']) {
    const look = 'enemy_la7_' + name;
    const boss = item('enemy', { look, form: 'boss', deadAt: 0 });
    for (const prefix of ['field-la7/', 'field-la7-dread/']) {
      const base = prefix + look;
      const fallen = pack.frames[base + '_fall']!;
      const draw = (suffix: string, p: number, face = 1, rot = 0) => {
        const f = pack.frames[base + suffix]!;
        expect([f.ax, f.ay]).toEqual([fallen.ax, fallen.ay]);
        return bossFallLA7(boss, base + suffix, face * f.wL, f.hL, rot, p);
      };
      expect(draw('_fall', 1)).toBeUndefined();
      for (const suffix of ['', '_tell', '_strike', '_open']) {
        const start = draw(suffix, 0)!, end = draw(suffix, 1)!;
        expect(Math.hypot(start.dx, start.dy)).toBe(0);
        expect(end.from).toBeLessThan(0);
        expect(end.dy).toBeGreaterThan(0);
        expect(end.to + end.dy).toBeLessThan(end.from);
        expect(draw(suffix, 1, -1, Math.PI / 2)!.dy).toBeCloseTo(-end.dx);
      }
      expect(draw('_open', 1)!.dy).toBeLessThan(draw('', 1)!.dy);
      if (name === 'hob_horse_thief') expect(draw('_strike', 1)!.dy).toBeLessThan(draw('_tell', 1)!.dy);
      if (name === 'deaths_head_moth') expect(draw('_strike', .2)!.dy).toBe(0);
    }
  }
  for (const [form, look] of [['boss', 'enemy_la7_the_gloaming_queen'], ['giant', 'enemy_la7_briar_boggart']] as const) {
    expect(bossFallLA7(item('enemy', { look, form }), 'field-la7/' + look, 1, 1, 0, 1)).toBeUndefined();
  }
});
