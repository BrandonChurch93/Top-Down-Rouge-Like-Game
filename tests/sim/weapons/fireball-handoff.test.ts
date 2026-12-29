import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { run, still, weaponFixture } from './helper';

it.each(['evolved_hellfire_barrage', 'comet_flail'])('lands the original airborne Fireball once after Collect grants %s', (into) => {
  const rank = settingNumber('rank_cap');
  function cast() {
    const fx = weaponFixture(into === 'comet_flail' ? 'spiked_flail' : 'fireball', rank);
    if (into === 'comet_flail') fx.state.build.weapons.push({ item: 'fireball', form: 'base', rank, since: 0, own: {} });
    else fx.state.build.relics.push({ item: 'relic_grimoire', form: 'base', rank: 1, since: 0, own: {} });
    fx.modules.weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    still(fx, 4, 0);
    run(fx, fx.ctx.ticks(settingNumber('w_fireball_windup_s')) + 2);
    return fx;
  }
  const control = cast(), fused = cast();
  const { state, ctx, modules } = fused;
  const ball = () => state.shapes?.find(s => s.weapon === 'fireball');
  const before = ball()!;
  expect(before.phase).toBe('tell');
  const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === into)!;
  modules.weapons.applyRecipe(state, ctx, recipe);
  state.build.derived.critChancePct = 0;
  while (state.clock.tick <= before.until) {
    run(control, 1);
    run(fused, 1);
    expect(ball()).toMatchObject({ id: before.id, weapon: 'fireball', form: 'base', shape: before.shape,
      from: before.from, until: before.until, slot: 0 });
    if (into === 'comet_flail') expect(state.shapes?.some(s => s.weapon === 'comet_flail')).toBe(true);
  }
  run(fused, 1);
  expect(ball()).toBeUndefined();
  const hits = (fx: typeof fused) => fx.hits.filter(h => h.weapon === 'fireball');
  expect(hits(control)).toHaveLength(1);
  expect(hits(fused)).toEqual(hits(control));
  expect(ctx.takeEvents().filter(e => e.type === 'weaponFired' && e.weapon === 'fireball' && e.beat === 'land'))
    .toMatchObject([{ form: 'base' }]);
  expect(state.enemies[0]!.status['burn']).toMatchObject({ shots: [{ weapon: 'fireball', basis: hits(control)[0]!.amount }] });
});
