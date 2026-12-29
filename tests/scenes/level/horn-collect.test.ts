import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, type InputBody } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { checkRows, rowSetting } from '../../sim/weapons/helper';

it('turns the live base gust after Collect without counting it as a Long Winter hit', () => {
  const item = 'frost_horn', recipe = factsOf(item)!;
  const sim = createSim({ ...firstRideStart(), firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx, modules, data } = sim;
  state.build.weapons = [{ item, rank: data.number('rank_cap'), form: 'base', since: 0, own: {} }];
  modules.cards.grant(state, ctx, recipe.relic);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const gust = () => state.shapes.find(s => s.weapon === item && s.phase === 'live');
  for (let i = 0; i < data.stepHz && !gust(); i++) step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
  const { id, until, shape } = gust()!;
  const base = checkRows(item).find(r => r.form === 'base' && r.rank === data.number('rank_cap'))!;
  const damage = rowSetting('w_horn_damage', base) * state.build.derived.damageMult;
  if (shape.kind !== 'sector') throw new Error('Expected a Horn sector');
  expect(shape.dir).toBe(0);
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let i = 0; i < ctx.ticks(5); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: recipe.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[0]?.form).toBe('evolved');
  state.build.derived.critChancePct = 0;
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: state.rider.pos.x - 2.5, y: state.rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = until + ctx.ticks(3);
  const turn = () => step([{ type: 'face', side: -1, x: -1000, y: 0 }])
    .find(e => e.type === 'enemyHit' && e.weapon === item && e.id === foe.id);
  expect(turn()).toMatchObject({ crit: false, amount: damage });
  expect(foe.status['chill']).toHaveLength(rowSetting('w_horn_chill_stacks', base));
  const rows = scene.list(state, 1);
  expect(rows.find(r => r.kind === 'shape' && r.id === id)).toMatchObject({
    form: 'base', angle: Math.PI, arc: shape.halfAngle, until });
  expect(rows.find(r => r.kind === 'rider')?.hornBlast).toEqual({ winter: false, angle: Math.PI });
  expect(rows.some(r => r.kind === 'number')).toBe(false);
  for (let i = 0; i < ctx.ticks(3); i++) {
    if (!turn()) continue;
    expect(gust()?.form).toBe('evolved');
    expect(scene.list(state, 1).some(r => r.kind === 'number')).toBe(true);
    return;
  }
  throw new Error('No Long Winter contact');
});
