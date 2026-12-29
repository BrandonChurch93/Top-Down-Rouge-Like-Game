import { expect, it } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { buildModules } from '../../../src/sim/index';
import { makeFixture } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { data, level } from '../integration/bed';

it('hits a circle touching a Cathedral tip, not one diagonally clear of it or entering after the flash', () => {
  const { state, ctx, modules: { weapons, enemies } } = makeFixture({ modules: buildModules() });
  const cathedral = 'cathedral_of_dawn';
  state.build.weapons = ['censer', 'saints_ray'].map(item => ({
    item, form: 'base', rank: settingNumber('rank_cap'), own: {}, since: 0,
  }));
  weapons.rebuild(state, ctx);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === cathedral)!);
  const length = settingNumber('f_cathedral_beam_length_L');
  const half = settingNumber('f_cathedral_beam_width_L') / 2;
  const nearTip = (side: number, share: number) => {
    const foe = enemies.spawn(state, ctx, {
      body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: side * length, y: half },
      hpMult: 1, hp: 500, slot: -1,
    });
    const gap = share * foe.hurtRadius;
    foe.pos.x += side * gap;
    foe.pos.y += gap;
    return foe;
  };
  // Both projections overlap, but only the second circle reaches a painted corner.
  const clear = nearTip(1, .85), touching = nearTip(-1, .5);
  state.clock.tick++;
  weapons.fire(state, ctx);
  clear.pos = { x: length, y: 0 };
  state.clock.tick++;
  weapons.fire(state, ctx);
  expect(ctx.events.flatMap(e => e.type === 'enemyHit' && e.weapon === cathedral ? [e.id] : []))
    .toEqual([touching.id]);
});

it('finishes the live Ray once in Cathedral without a second cast or a duplicated Thurible heal', () => {
  const ray = 'saints_ray', cathedral = 'cathedral_of_dawn';
  const { state, ctx, modules } = makeFixture({ modules: buildModules() });
  const rank = settingNumber('rank_cap');
  state.build.weapons = [
    { item: 'censer', form: 'evolved', rank, own: {}, since: 0 },
    { item: ray, form: 'base', rank, own: {}, since: 0 },
  ];
  const { weapons, enemies } = modules;
  weapons.rebuild(state, ctx);
  state.rider.hp -= 10;
  const target = (x: number, y: number, hp: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x, y }, hpMult: 1, hp, slot: -1,
  });
  // Keep the targets still. One kill pays both healing sources before the beam appears. The
  // first survivor sits on the facing, the second between two spokes and outside both smokes.
  target(0, 1, 1);
  const first = target(3.5, 0, 500);
  const later = target(0, 3.5, 35);
  const fire = () => { state.clock.tick++; weapons.fire(state, ctx); };
  const hits = () => ctx.events.flatMap(e => e.type === 'enemyHit' && e.weapon === ray ? [e.id] : []);
  const heals = () => ctx.events.flatMap(e => e.type === 'riderHealed' ? [[e.source, e.amount]] : []);
  for (let i = 0; i < ctx.ticks(1) && !hits().length; i++) fire();
  expect(hits()).toEqual([first.id]);
  const beam = state.shapes.find(s => s.weapon === ray && s.phase === 'live')!;
  const paid = heals();
  expect(paid.map(h => h[0])).toEqual(['mutation_holy', 'censer']);
  const recipe = weapons.readyRecipes(state, ctx).find(r => r.into === cathedral)!;
  weapons.applyRecipe(state, ctx, recipe);
  fire();
  const flash = state.clock.tick;
  expect(state.shapes).toContainEqual(expect.objectContaining({
    weapon: ray, id: beam.id, until: beam.until, form: 'base', slot: 0,
  }));
  for (let i = 0; i < ctx.ticks(settingNumbers('w_ray_cooldown_s').at(-1)!); i++) fire();
  expect(hits()).toEqual([first.id, later.id]);
  const period = ctx.ticks(settingNumber('f_cathedral_beam_cooldown_s'));
  expect(ctx.events.flatMap(e => e.type === 'enemyHit' && e.weapon === cathedral && e.id === first.id ? [e.tick] : []))
    .toEqual([flash, flash + period, flash + 2 * period]);
  expect(later.hp).toBe(0);
  expect(heals()).toEqual(paid);
  expect(ctx.events.flatMap(e => e.type === 'weaponFired' && e.weapon === ray ? [[e.beat, e.tick]] : []))
    .toEqual([['fire', 1], ['end', beam.until]]);
  expect(state.shapes.some(s => s.weapon === ray)).toBe(false);
});
