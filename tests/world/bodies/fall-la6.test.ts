import { expect, it } from 'vitest';
import { fallLA6 } from '../../../src/world/bodies/fall-la6';
import { item } from '../marks/raster';

it('folds retained Citadel poses above their supports without inverting rows or bending the landing', () => {
  for (const name of ['ash_thrall', 'hellhound', 'obsidian_knight', 'cinder_acolyte', 'magma_imp',
    'iron_juggernaut', 'ember_husk', 'dread_herald', 'banner_of_ruin', 'ash_drake',
    'dread_champion', 'brimstone_warlock']) {
    const look = 'enemy_la6_' + name;
    const named = name === 'dread_champion' || name === 'brimstone_warlock';
    const row = item('enemy', { look, deadAt: 0, form: named ? 'namedElite' : 'regular' });
    const key = 'field-la6/' + look;
    const tier = (named ? 'field-la6-veteran/' : 'field-la6-tough/') + look;
    const first = fallLA6(row, key, 1, 1, 0, 0)!;
    expect(Math.hypot(first.dx, first.dy)).toBe(0);
    for (const suffix of ['', '_tell', '_strike']) {
      const mid = fallLA6(row, key + suffix, 1, 1, 0, .5)!;
      const end = fallLA6(row, key + suffix, 1, 1, 0, 1)!;
      const other = fallLA6(row, tier + suffix, -1, 1, 0, 1)!;
      expect(mid.dy).toBeGreaterThan(0);
      expect(end.dy).toBeGreaterThan(mid.dy);
      expect(end.from).toBeLessThan(0);
      expect(end.to + end.dy).toBeLessThan(end.from);
      expect(other.dx).toBeCloseTo(-end.dx);
      expect(other.dy).toBeCloseTo(end.dy);
    }
    expect(fallLA6(row, key + '_fall', 1, 1, 0, 1)).toBeUndefined();
    expect(fallLA6({ ...row, form: 'boss' }, key, 1, 1, 0, .5)).toBeUndefined();
  }
});
