import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, type InputBody } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { fightOf } from '../../sim/boss/role-helpers';

it('credits each old Iron Snare once when a rider springs one and Maw displaces the rest', () => {
  const item = 'iron_snares', start = firstRideStart();
  const { level, fight } = fightOf('Runner', false, 1);
  const sim = createSim({ ...start, level, poolUnlocks: [item], firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const recipe = factsOf(item)!;
  for (const id of [item, recipe.relic, 'relic_hourglass']) {
    for (let i = 0; i < ctx.data.number('rank_cap'); i++) modules.cards.grant(state, ctx, id);
  }
  const scene = new SceneModel();
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const armed = () => state.shapes.filter(s => s.weapon === item && s.phase === 'armed' && s.form === 'base');
  for (let i = 0; i < ctx.ticks(1) && !armed().length; i++) step();
  const traps = armed();
  expect(traps).toHaveLength(3);
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let i = 0; i < ctx.ticks(4) && state.run.overlay; i++) {
    const o = state.run.overlay;
    if (o.kind !== 'chest') throw Error('expected chest');
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: recipe.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons.find(s => s.item === item)?.form).toBe('evolved');
  expect(armed()).toEqual(traps);
  const trap = traps[2]!;
  if (trap.shape.kind !== 'circle') throw Error('expected iron circle');
  state.due.bossWarning = fight;
  modules.boss.warning(state, ctx);
  for (let i = 0; i < ctx.ticks(6) && state.boss?.stage !== 'fight'; i++) step();
  const rider = state.enemies.find(e => e.id === state.boss?.enemyId)!;
  expect(rider.body).toBe('enemy_la1_fox_plunder_rider');
  const away = Math.sign(trap.shape.x - state.rider.pos.x);
  rider.pos = { x: trap.shape.x + away * rider.hurtRadius, y: trap.shape.y };
  const events = step();
  const snap = state.clock.tick;
  const live = ctx.ticks(ctx.data.number('w_snares_hit_s'));
  expect(scene.list(state, 1).find(s => s.kind === 'shape' && s.id === trap.id))
    .toMatchObject({ look: item, form: 'base', state: 'live', until: snap + live - 1 });
  for (let i = 0; i < live; i++) events.push(...step());
  expect(state.shapes.some(s => s.id === trap.id)).toBe(false);
  expect(events.filter(e => e.type === 'enemyHit' && e.id === rider.id && e.weapon === item))
    .toMatchObject([{ amount: 17 }]);
  expect(events.filter(e => e.type === 'weaponFired' && e.weapon === item && e.beat === 'snap'))
    .toMatchObject([{ form: 'base' }]);
  for (let i = 0; i < ctx.ticks(8) && armed().length; i++) events.push(...step());
  expect(state.clock.tick).toBeLessThan(trap.until);
  expect(events.filter(e => e.type === 'weaponFired' && e.weapon === item && e.beat === 'end'))
    .toMatchObject(traps.slice(0, 2).map(({ shape }) => ({ form: 'base', last: false,
      pos: shape.kind === 'circle' ? { x: shape.x, y: shape.y } : undefined })));
});
