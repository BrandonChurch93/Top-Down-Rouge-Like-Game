import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';

it.each([false, true])('throws edge sparks from the planted pool while riding away (Drowned Fen: %s)', evolved => {
  const look = 'plague_mire', start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3', poolUnlocks: [look],
    loadout: { ...start.loadout, starter: 'longbow' } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 0; i < (evolved ? data.number('rank_cap') : 1); i++) cards.grant(state, ctx, look);
  if (evolved) {
    const facts = factsOf(look)!;
    cards.grant(state, ctx, facts.relic);
    weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  }
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: state.rider.pos.x + 3, y: state.rider.pos.y }, hpMult: 1, hp: 10000, slot: -1 });
  foe.onScreenTick = foe.spawnTick = -100;
  foe.stunUntil = data.stepHz;
  const scene = new SceneModel();
  let placed = false;
  for (let i = 0; i < data.stepHz; i++) {
    const { events } = sim.step([{ type: 'steer', x: -1000, y: 0 }]);
    scene.tick(state, events);
    const pool = state.shapes.find(s => s.weapon === look && s.phase === 'tell');
    if (!placed && pool?.shape.kind === 'circle') {
      const { x, y, r } = pool.shape;
      foe.pos = { x, y: y + r };
      foe.prev = { ...foe.pos };
      placed = true;
    }
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.id !== foe.id || e.weapon !== look) continue;
      expect(placed).toBe(true);
      expect(e.pos.x - state.rider.pos.x).toBeGreaterThan(3);
      const sparks = scene.list(state, 1).filter(r => r.kind === 'spark' && r.x === e.pos.x && r.y === e.pos.y);
      expect(sparks.length).toBeGreaterThan(0);
      for (const spark of sparks) expect(spark.angle).toBeCloseTo(Math.PI / 2, 6);
      return;
    }
  }
  throw Error('No pool edge hit');
});
