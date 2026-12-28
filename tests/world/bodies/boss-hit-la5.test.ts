import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem } from '../../../src/scenes/level/kinds';
import { bossHitLA5 } from '../../../src/world/bodies/boss-hit-la5';

const { frames } = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));

it.each(['avalanche_ettin', 'frostbow_draugr', 'icebound_mortarman', 'mammoth_bull',
  'draugr_sled_robber', 'crag_wyvern_matriarch'])('%s catches the hit above its anchor without cancelling the attack', body => {
  for (const picture of [1, 2]) {
    const row = { ...blankItem(), kind: 'enemy' as const, form: 'boss', picture, look: 'enemy_la5_' + body };
    const base = (picture === 2 ? 'field-la5-dread/' : 'field-la5/') + row.look;
    for (const state of ['', 'tell', 'strike', 'open']) {
      const key = state ? base + '_' + state : base;
      const { w, h, ay } = frames[key];
      const draw = (p: number, face = 1) => bossHitLA5({ ...row, state }, key, face*w, h, 0, p)!;
      const kick = draw(0), brace = draw(1/3);
      expect(kick.dx).toBeLessThan(0);
      expect(brace.dx).toBeGreaterThan(0);
      expect(draw(2/3).dx).toBeGreaterThan(0);
      expect(draw(2/3).dx).toBeLessThan(brace.dx);
      expect(draw(0, -1).dx).toBeCloseTo(-kick.dx);
      expect(bendWeight(kick, (.9 - ay)*h)).toBe(0);
      expect(kick.to + Math.max(kick.dy, brace.dy)).toBeLessThan(kick.from);
      expect(Math.hypot(draw(1).dx, draw(1).dy)).toBe(0);
    }
    expect(bossHitLA5(row, base + '_fall', 1, 1, 0, 0)).toBeUndefined();
    expect(bossHitLA5({ ...row, form: 'giant' }, base, 1, 1, 0, 0)).toBeUndefined();
  }
});
