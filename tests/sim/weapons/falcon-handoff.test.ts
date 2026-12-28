import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { bound, run, still, weaponFixture } from './helper';

it('lands a committed Storm Falcon once without granting a Wild Hunt mark', () => {
  function cast() {
    const rank = settingNumber('rank_cap');
    const fx = weaponFixture('storm_falcons', rank);
    fx.state.build.weapons.push({ item: 'longbow', form: 'base', rank, since: 0, own: {} });
    still(fx, 4, 0);
    const bird = () => fx.state.shapes?.find(s => s.weapon === 'storm_falcons' && s.flight);
    const more = bound(fx);
    while (!bird() && more()) run(fx, 1);
    const id = bird()!.id;
    return { fx, dive: () => fx.state.shapes?.find(s => s.id === id),
      hits: () => fx.hits.filter(h => h.weapon === 'storm_falcons') };
  }
  const control = cast(), fused = cast();
  const { state, ctx, modules } = fused.fx;
  const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === 'the_wild_hunt')!;
  modules.weapons.applyRecipe(state, ctx, recipe);
  state.build.derived.critChancePct = 0;
  const more = bound(control.fx);
  while (control.dive() && more()) {
    run(control.fx, 1);
    run(fused.fx, 1);
    expect(fused.dive()).toEqual(control.dive());
    expect(state.build.weapons[0]!.own['marks']).toEqual([]);
  }
  expect(control.hits()).toHaveLength(1);
  expect(fused.hits()).toEqual(control.hits());
  expect(state.shapes?.some(s => s.weapon === 'storm_falcons')).toBe(false);
});
