import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { weaponLines } from '../../../src/world/effects/index';
import { SNARE_FRAME, SNARE_LOOK, SNARES } from '../../../src/world/effects/snares';
import { ridden, still, weaponFixture } from '../../sim/weapons/helper';
import { recorder } from './run';
import { buildModules, makeFixture } from '../../../src/sim/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { data, level } from '../../sim/integration/bed';

it('shows the evolved damage when a second foe steps into a Doom Bell strike after Stormward takes its slot', () => {
  const { state, ctx, modules: { weapons, enemies } } = makeFixture({ modules: buildModules() });
  const rank = settingNumber('rank_cap');
  state.build.weapons = [
    { item: SNARE_LOOK, rank, form: 'base', since: 0, own: {} },
    { item: 'thunder_bell', rank, form: 'evolved', since: 0, own: {} },
  ];
  weapons.rebuild(state, ctx);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = () => {
    state.clock.tick++;
    ctx.events.length = 0;
    weapons.fire(state, ctx);
    scene.tick(state, ctx.events);
  };
  const spawn = (y: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', pos: { x: 3, y }, hpMult: 1, hp: 500, slot: -1,
  });
  spawn(0);
  const bolt = () => state.shapes.find(s => s.weapon === 'thunder_bell');
  for (let i = 0; i < ctx.ticks(1) && !bolt(); i++) step();
  const id = bolt()!.id;
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === 'stormward_snares')!);
  state.build.derived.critChancePct = 0;
  const late = spawn(settingNumber('w_bell_strike_radius_L') / 2);
  step();
  expect(bolt()).toMatchObject({ id, form: 'evolved', slot: 0 });
  const hits = ctx.events.filter(e => e.type === 'enemyHit' && e.weapon === 'thunder_bell');
  expect(hits).toHaveLength(settingNumber('w_bell_count_evolved'));
  for (const hit of hits) expect(hit).toMatchObject({ id: late.id, crit: false });
  expect(scene.list(state, 1).filter(i => i.kind === 'number')).toHaveLength(2);
});

it('closes the same armed Iron jaw under a living boss on the first tick of Stormward, only once', () => {
  const rank = settingNumber('rank_cap');
  const fx = weaponFixture('thunder_bell', rank);
  const { state, ctx, modules } = fx;
  state.build.weapons.push({ item: SNARE_LOOK, rank, form: 'base', since: 0, own: {} });
  ridden(fx, 1, 0);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(l => l.look === SNARE_LOOK)!.painter;
  const step = () => {
    state.clock.tick++;
    modules.weapons.fire(state, ctx);
    scene.tick(state, ctx.takeEvents());
  };
  const armed = () => state.shapes.filter(s => s.weapon === SNARE_LOOK && s.phase === 'armed').at(-1);
  for (let i = 0; i < ctx.ticks(1) && !armed(); i++) step();
  const trap = armed()!;
  if (trap.shape.kind !== 'circle') throw Error('Expected an armed trap');
  const { x, y } = trap.shape;
  const jaw = (phase: string) => {
    const rows = scene.list(state, 1).filter(r => r.kind === 'shape' && r.id === trap.id && r.look === SNARE_LOOK);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.state).toBe(phase);
    const rec = recorder();
    paint(rows[0]!, { ...rec.sink, now: state.clock.tick });
    const iron = rec.pictures.filter(p => p.frame === SNARE_FRAME && p.alpha > 0);
    expect(iron).toHaveLength(1);
    expect(iron[0]).toMatchObject({ x, y });
    return iron[0]!.sy;
  };
  const open = jaw('armed');
  const boss = still(fx, x - state.rider.pos.x, y - state.rider.pos.y, 'boss');
  boss.body = 'enemy_la1_ironclad_captain';
  const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === 'stormward_snares')!;
  modules.weapons.applyRecipe(state, ctx, recipe);
  const hits = () => fx.hits.filter(h => h.enemyId === boss.id && h.kind !== 'status');
  expect(hits()).toHaveLength(0);
  step();
  expect(hits()).toMatchObject([{ weapon: SNARE_LOOK, tick: state.clock.tick }]);
  expect(jaw('live')).toBeCloseTo(open * SNARES.shut);
  for (let i = 1; i < ctx.ticks(settingNumber('w_snares_hit_s')); i++) step();
  expect(hits()).toHaveLength(1);
});
