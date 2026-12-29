import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules } from '../../../src/sim/index';
import { makeFixture } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { data, level } from '../integration/bed';
import { checkRows, rowSetting } from './helper';
import { SceneModel } from '../../../src/scenes/level/model';

it('keeps the last painted Pyre contact at its original radius and damage after evolution and fusion', () => {
  const { state, ctx, modules: { weapons, enemies } } = makeFixture({ modules: buildModules() });
  const rank = settingNumber('rank_cap');
  const base = checkRows('pyre_nova').find(r => r.rank === rank && r.form === 'base')!;
  const radius = rowSetting('w_pyre_radius_L', base);
  state.build.weapons = [
    { item: 'pyre_nova', rank, form: 'base', since: 0, own: {} },
    { item: 'frost_horn', rank, form: 'base', since: 0, own: {} },
  ];
  state.build.relics = [{ item: 'relic_hourglass', rank: 1, form: 'base', since: 0, own: {} }];
  weapons.rebuild(state, ctx);
  const damage = rowSetting('w_pyre_damage', base) * state.build.derived.damageMult;
  const fire = () => { state.clock.tick++; weapons.fire(state, ctx); };
  const ring = () => state.shapes.find(s => s.weapon === 'pyre_nova' && s.shape.kind === 'ring');
  for (let i = 0; i < ctx.ticks(1) && !ring(); i++) fire();
  const { id, until } = ring()!;
  const take = (kind: 'evolve' | 'fuse') => weapons.applyRecipe(state, ctx,
    weapons.readyRecipes(state, ctx).find(r => r.kind === kind && r.from.includes('pyre_nova'))!);
  take('evolve');
  fire();
  take('fuse');
  const edge = enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: -radius, y: 0 }, hpMult: 1, hp: 500, slot: -1,
  });
  edge.pos.x -= edge.hurtRadius - 0.01;
  const contacts = () => ctx.events.flatMap(e => e.type === 'enemyHit' && e.weapon === 'pyre_nova' ? [e] : []);
  while (state.clock.tick < until - 1) fire();
  expect(contacts()).toHaveLength(0);
  fire();
  expect(ring()).toMatchObject({ id, until, form: 'base', shape: { rOuter: radius } });
  const scene = new SceneModel();
  scene.tick(state, []);
  expect(scene.list(state, 0)).toContainEqual(expect.objectContaining({ look: 'pyre_nova', size: radius }));
  const landed = contacts();
  expect(landed).toHaveLength(1);
  expect(landed[0]!.id).toBe(edge.id);
  expect(landed[0]!.amount).toBeCloseTo(damage * (landed[0]!.crit ? settingNumber('crit_damage_mult') : 1));
});

it('keeps the live Pyre band and Horn cone through the Frostfire chest choice without repeating contacts', () => {
  const pyre = 'pyre_nova', horn = 'frost_horn', fusion = 'frostfire_maelstrom';
  const { state, ctx, modules: { weapons, enemies } } = makeFixture({ modules: buildModules() });
  const rank = settingNumber('rank_cap');
  state.build.weapons = [
    { item: pyre, rank, form: 'base', since: 0, own: {} },
    { item: horn, rank, form: 'evolved', since: 0, own: {} },
  ];
  weapons.rebuild(state, ctx);
  const target = (x: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x, y: 0 }, hpMult: 1, hp: 500, slot: -1,
  });
  const near = target(-0.5), far = target(-2), ahead = target(2);
  const fire = () => { state.clock.tick++; weapons.fire(state, ctx); };
  const hits = (weapon: string) => ctx.events.flatMap(e => e.type === 'enemyHit' && e.weapon === weapon ? [e.id] : []);
  for (let i = 0; i < ctx.ticks(1) && !hits(pyre).length; i++) fire();
  expect(hits(pyre)).toEqual([near.id]);
  expect(hits(horn)).toEqual([ahead.id]);
  const live = state.shapes.filter(s => s.phase === 'live' && (s.weapon === pyre || s.weapon === horn));
  expect(live).toHaveLength(2);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === fusion)!);
  const entering = target(2.8);
  fire();
  expect(hits(horn)).toEqual([ahead.id, entering.id]);
  for (const { id, weapon, form, from, until } of live) {
    expect(state.shapes).toContainEqual(expect.objectContaining({ id, weapon, form, from, until, slot: 0 }));
  }
  expect(state.shapes.filter(s => s.weapon === fusion && s.what === 'ice')).toHaveLength(1);
  for (let i = 0; i < ctx.ticks(1); i++) fire();
  expect(hits(pyre).sort()).toEqual([near.id, far.id, ahead.id, entering.id].sort());
  expect(hits(horn)).toEqual([ahead.id, entering.id]);
  expect(state.shapes.some(s => s.weapon === pyre || s.weapon === horn)).toBe(false);
});
