import { expect, it } from 'vitest';
import { makeFixture, sharedStatus } from '../../../src/sim/contract/index';
import { buildModules } from '../../../src/sim/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { data, level } from '../integration/bed';

it('carries the original block wave through rank-ups, Aegis and Charge until it reaches the flank', () => {
  const { state, ctx, modules: { weapons, cards, rider, enemies } } = makeFixture({ modules: buildModules() });
  const item = 'iron_bulwark';
  state.build.weapons = [
    { item, rank: 2, form: 'base', since: 0, own: {} },
    { item: 'knight_lance', rank: 5, form: 'base', since: 0, own: {} },
  ];
  cards.grant(state, ctx, 'relic_barding');
  const step = () => { state.clock.tick++; weapons.fire(state, ctx); };
  while (state.clock.tick < 30) step();
  expect(rider.hurt(state, ctx, { class: 'Hit', raw: 10, attack: 'strike', from: -1, contact: false }).blocked).toBe(true);
  const spawn = (y: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: 0, y }, hpMult: 1, hp: 500, slot: -1,
  });
  const inside = spawn(2.1), outside = spawn(-2.3 - inside.hurtRadius);
  while (state.clock.tick < 38) step();
  for (let i = 0; i < 3; i++) cards.grant(state, ctx, item);
  cards.grant(state, ctx, 'relic_whetstone');
  cards.grant(state, ctx, 'relic_grimoire');
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  step();
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === 'unbroken_charge')!);
  while (state.clock.tick < 53) step();
  const wave = state.shapes.find(s => s.weapon === item)!;
  expect(wave.form).toBe('base');
  expect(wave.shape).toMatchObject({ kind: 'circle', r: 2.2 });
  const hits = ctx.events.filter(e => e.type === 'enemyHit').filter(e => e.weapon === item);
  expect(hits.map(h => h.id)).toEqual([inside.id]);
  expect(hits[0]!.amount).toBe(hits[0]!.crit ? 28.5 : 19);
  expect(sharedStatus(inside).push?.y).toBeCloseTo(1.2);
  expect(inside.shown ?? []).not.toContain('bleed');
  expect(outside.hp).toBe(500);
});
