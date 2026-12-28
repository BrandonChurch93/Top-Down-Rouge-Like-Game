import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { bulwarkBlock } from '../../../src/sim/weapons/iron_bulwark';
import { ridden, run, still, weaponFixture } from './helper';

it('finishes a launched Lance and a blocked-hit wave once when they become Unbroken Charge', () => {
  const rank = settingNumber('rank_cap');
  function cast() {
    const fx = weaponFixture('knight_lance', rank);
    const { state, ctx } = fx;
    state.build.weapons.push({ item: 'iron_bulwark', form: 'base', rank, since: 0, own: {} });
    ridden(fx, 1, 0);
    still(fx, 1.5, 0, 'boss');
    still(fx, 0, 1.5, 'boss');
    expect(bulwarkBlock(state, ctx)).toBe(true);
    run(fx, ctx.ticks(settingNumber('w_lance_windup_s')) + 1);
    expect(fx.hits.filter(h => h.weapon === 'knight_lance')).toHaveLength(1);
    ridden(fx, 0, 1);
    return fx;
  }
  const control = cast(), fused = cast();
  const { state, ctx, modules } = fused;
  const live = state.shapes.filter(q => q.phase === 'live');
  expect(live.map(q => q.weapon)).toEqual(['knight_lance', 'iron_bulwark']);
  const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === 'unbroken_charge')!;
  modules.weapons.applyRecipe(state, ctx, recipe);
  state.build.derived.critChancePct = 0;
  while (state.clock.tick <= Math.max(...live.map(q => q.until))) {
    run(control, 1);
    run(fused, 1);
    for (const shape of control.state.shapes.filter(q => live.some(s => s.id === q.id))) {
      expect(state.shapes.find(s => s.id === shape.id)).toEqual({ ...shape, slot: 0 });
    }
  }
  expect(fused.hits.filter(h => h.weapon === 'knight_lance')).toHaveLength(2);
  expect(fused.hits.filter(h => h.weapon === 'iron_bulwark')).toHaveLength(2);
  expect(fused.hits).toEqual(control.hits);
  const beats = ctx.takeEvents().filter(e => e.type === 'weaponFired');
  expect(beats.filter(e => e.beat === 'block')).toHaveLength(1);
  expect(beats.some(e => e.weapon === 'unbroken_charge' && e.beat === 'fire')).toBe(false);
  run(fused, ctx.ticks(1));
  expect(state.shapes.some(s => s.weapon === 'iron_bulwark' || s.weapon === 'knight_lance')).toBe(false);
  expect(ctx.takeEvents().some(e => e.type === 'weaponFired' && e.weapon === 'unbroken_charge' && e.beat === 'fire')).toBe(true);
});
