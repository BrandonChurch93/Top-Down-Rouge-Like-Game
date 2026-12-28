import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules } from '../../../src/sim/index';
import { makeFixture } from '../../../src/sim/contract/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { data, level } from '../integration/bed';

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
