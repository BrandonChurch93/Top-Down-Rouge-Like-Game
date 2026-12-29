import { expect, it } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { buildModules } from '../../../src/sim/index';
import { makeFixture, type Slot } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { data, level } from '../integration/bed';

it('carries the original moving Ray and its hit through a rank, Area and Cathedral change', () => {
  const { state, ctx, modules: { weapons, rider, enemies } } = makeFixture({ modules: buildModules() });
  const ray: Slot = { item: 'saints_ray', form: 'base', rank: 1, own: {}, since: 0 };
  const cap = settingNumber('rank_cap');
  state.build.weapons = [ray, { item: 'censer', form: 'base', rank: cap, own: {}, since: 0 }];
  weapons.rebuild(state, ctx);
  const reach = settingNumbers('w_ray_length_L')[0]! * state.build.derived.areaMult;
  const half = settingNumber('w_ray_width_L') * state.build.derived.areaMult / 2;
  const damage = settingNumbers('w_ray_damage')[0]! * state.build.derived.damageMult;
  const target = (y: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'elite', pos: { x: 0, y }, hpMult: 1, hp: 500, slot: -1,
  });
  const inside = target(reach - .5), outside = target(reach + inside.hurtRadius + .3);
  const fire = () => {
    state.clock.tick++;
    rider.move(state, ctx);
    weapons.fire(state, ctx);
    return state.shapes.find(s => s.weapon === ray.item && s.phase === 'live');
  };
  let beam = fire();
  while (!beam && state.clock.tick < ctx.ticks(1)) beam = fire();
  if (!beam) throw Error('Ray did not launch');
  const check = () => {
    const next = fire();
    expect(next?.id).toBe(beam.id);
    const box = next!.shape;
    if (box.kind !== 'box') throw Error('missing beam strip');
    expect(box.x - box.hx).toBeCloseTo(state.rider.pos.x);
    expect(box.y - box.hy).toBeCloseTo(state.rider.pos.y);
    expect(2 * Math.hypot(box.hx, box.hy)).toBeCloseTo(reach);
    expect(box.w).toBeCloseTo(half);
  };
  rider.steer(state, ctx, { type: 'steer', tick: state.clock.tick, x: 1000, y: 0 });
  ray.rank = cap;
  state.build.relics = ['relic_grimoire', 'relic_whetstone'].map(item => ({ item, form: 'base', rank: cap, own: {}, since: 0 }));
  weapons.rebuild(state, ctx);
  check();
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === 'cathedral_of_dawn')!);
  while (state.clock.tick < beam.until) check();
  expect(state.rider.pos.x).toBeGreaterThan(0);
  const hits = ctx.events.flatMap(e => e.type === 'enemyHit' && e.weapon === ray.item ? [e] : []);
  expect(hits.map(e => e.id)).toEqual([inside.id]);
  expect(hits[0]!.smite).not.toBe(true);
  expect(hits[0]!.amount).toBeCloseTo(damage * (hits[0]!.crit ? settingNumber('crit_damage_mult') : 1));
});
