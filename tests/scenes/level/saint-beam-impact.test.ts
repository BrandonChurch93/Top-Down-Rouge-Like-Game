import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';

it.each([false, true])('aims edge sparks and death along the contacting Ray (Eye of Dawn: %s)', evolved => {
  const look = 'saints_ray', start = firstRideStart();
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
  const scene = new SceneModel();
  let target: number | undefined;
  for (let i = 0; i < data.stepHz; i++) {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    const beam = state.shapes.find(s => s.weapon === look && s.shape.kind === 'box' &&
      (evolved ? s.shape.hx < 0 : s.shape.hx > 0));
    if (!beam || beam.shape.kind !== 'box') continue;
    const b = beam.shape;
    if (target === undefined && beam.phase === 'tell') {
      // Just behind the starting strip on the clockwise turn, opposite
      // the knight's facing for the second beam of Eye of Dawn.
      const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
        pos: { x: b.x, y: b.y - Math.sign(b.hx) * b.w }, hpMult: 1, hp: 1, slot: -1 });
      foe.onScreenTick = foe.spawnTick = -100;
      foe.stunUntil = data.stepHz;
      target = foe.id;
    }
    const rows = scene.list(state, 1);
    for (const e of events) {
      if (e.type !== 'enemyHit' || e.weapon !== look || e.id !== target) continue;
      for (const kind of ['spark', 'burst']) {
        const fx = rows.find(r => r.kind === kind && r.x === e.pos.x && r.y === e.pos.y);
        expect(Math.cos(fx!.angle)).toBeCloseTo(evolved ? -1 : 1, 8);
      }
      return;
    }
  }
  throw Error('No lethal beam edge hit');
});
