import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { bound, run, still, weaponFixture } from './helper';

it('keeps a released Longbow arrow on its original path through Wild Hunt fusion', () => {
  function cast() {
    const rank = settingNumber('rank_cap');
    const fx = weaponFixture('longbow', rank);
    fx.state.build.weapons.push({ item: 'storm_falcons', form: 'base', rank, since: 0, own: {} });
    still(fx, 4, 0);
    const arrow = () => fx.state.shapes?.find(s => s.weapon === 'longbow');
    const more = bound(fx);
    while (!arrow() && more()) run(fx, 1);
    return { fx, arrow, hits: () => fx.hits.filter(h => h.weapon === 'longbow') };
  }
  const control = cast(), fused = cast();
  const { state, ctx, modules } = fused.fx;
  expect(fused.hits()).toHaveLength(0);
  const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === 'the_wild_hunt')!;
  modules.weapons.applyRecipe(state, ctx, recipe);
  state.build.derived.critChancePct = 0;
  const more = bound(control.fx);
  while (control.arrow() && more()) {
    run(control.fx, 1);
    run(fused.fx, 1);
    expect(fused.arrow()).toEqual(control.arrow());
  }
  expect(control.hits()).toHaveLength(1);
  expect(fused.hits()).toEqual(control.hits());
  expect(state.build.weapons[0]!.own['pendingLongbow']).toBeUndefined();
});
