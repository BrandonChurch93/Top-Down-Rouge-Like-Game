import { expect, it } from 'vitest';
import { run, weaponFixture } from './helper';

it('Collect after the Lance jab closes transfers the remaining cooldown in whole ticks', () => {
  const fx = weaponFixture('knight_lance', 5);
  const { state, ctx, modules, slot } = fx;
  state.build.weapons.push({ item: 'iron_bulwark', form: 'base', rank: 5, since: 0, own: {} });
  run(fx, 31);
  expect(state.shapes.some(s => s.weapon === 'knight_lance')).toBe(false);
  const now = state.clock.tick, next = Number(slot.own['nextAt']), start = Number(slot.own['startAt']);
  const after = ctx.ticks(ctx.data.number('f_unbroken_cooldown_s') / state.build.derived.attackRateMult);
  const remaining = (next - now) * after / (next - start);
  expect(remaining).toBeGreaterThan(1);
  expect(remaining).not.toBe(Math.floor(remaining));
  const due = now + Math.ceil(remaining);
  const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === 'unbroken_charge')!;
  modules.weapons.applyRecipe(state, ctx, recipe);
  run(fx, due - now);
  expect(ctx.takeEvents().some(e => e.type === 'weaponFired' && e.weapon === recipe.into)).toBe(false);
  expect(state.build.weapons[0]!.own['nextAt']).toBe(due);
  run(fx, 1);
  expect(ctx.takeEvents().filter(e => e.type === 'weaponFired' && e.weapon === recipe.into))
    .toMatchObject([{ tick: due, beat: 'fire' }]);
});
