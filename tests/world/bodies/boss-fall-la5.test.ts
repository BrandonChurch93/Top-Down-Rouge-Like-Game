import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { blankItem } from '../../../src/scenes/level/kinds';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bossFallLA5 } from '../../../src/world/bodies/boss-fall-la5';

const { frames } = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));

it.each(['avalanche_ettin', 'frostbow_draugr', 'icebound_mortarman', 'mammoth_bull',
  'draugr_sled_robber', 'crag_wyvern_matriarch'])('%s folds from the retained pose without crushing the open cut', body => {
  for (const picture of [1, 2]) {
    const row = { ...blankItem(), kind: 'enemy' as const, form: 'boss', deadAt: 0, picture, look: 'enemy_la5_' + body };
    const base = (picture === 2 ? 'field-la5-dread/' : 'field-la5/') + row.look;
    const { w, h } = frames[base + '_fall'];
    const drop = (suffix: string) => {
      const key = base + suffix;
      expect(frames[key]).toMatchObject({ w, h, ax: .5, ay: 1 });
      const draw = (face: number, p: number) => bossFallLA5(row, key, face*w, h, 0, p)!;
      expect(Math.hypot(draw(1, 0).dx, draw(1, 0).dy)).toBe(0);
      const end = draw(1, 1);
      expect(bendWeight(end, -.1*h)).toBe(0);
      expect(end.to + end.dy).toBeLessThan(end.from);
      expect(end.dy).toBeGreaterThan(0);
      expect(draw(-1, 1).dx).toBeCloseTo(-end.dx);
      return end.dy;
    };
    expect(drop('_open')).toBeLessThan(Math.min(drop(''), drop('_tell'), drop('_strike')));
    expect(bossFallLA5(row, base + '_fall', w, h, 0, 1)).toBeUndefined();
    expect(bossFallLA5({ ...row, form: 'giant' }, base, w, h, 0, .5)).toBeUndefined();
  }
});
