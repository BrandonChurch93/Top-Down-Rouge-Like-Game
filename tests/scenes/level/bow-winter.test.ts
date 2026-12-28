import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { data, level } from '../../sim/integration/bed';

it('keeps each Winter arrow’s impact direction and freeze on its target while the rider crosses the shot', () => {
  const bow = 'longbow', start = firstRideStart(), modules = buildModules();
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: bow } },
    1, 'computer', { ...modules, enemies: { ...modules.enemies, move() {} } });
  const { state, ctx } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, bow);
  cards.grant(state, ctx, partnerRelic(bow));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
  const scene = new SceneModel();
  const step = () => {
    const flying = state.shapes.some(q => q.weapon === bow && q.flight);
    const { events } = sim.step(flying ? [{ type: 'steer', x: 0, y: 1000 }] : []);
    scene.tick(state, events);
    return events;
  };
  const rider = state.rider;
  const y = rider.pos.y;
  const targets = [-0.45, 0, 0.45].map(angle => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', hpMult: 1, hp: 500, slot: -1,
    pos: { x: rider.pos.x + 4 * Math.cos(angle), y: y + 4 * Math.sin(angle) },
  }));
  for (let i = 0; i < ctx.ticks(data.number('w_longbow_cooldown_s_evolved')); i++) {
    const hits = step().filter(e => e.type === 'enemyHit' && e.weapon === bow);
    if (!hits.length) continue;
    expect(hits).toHaveLength(3);
    expect(rider.pos.y).toBeGreaterThan(y);
    const rows = scene.list(state, 1);
    for (const target of targets) {
      const ice = rows.find(q => q.kind === 'status' && q.id === target.id && q.look === 'frozen')!;
      const spark = rows.find(q => q.kind === 'spark' && q.x === target.pos.x && q.y === target.pos.y)!;
      expect([ice.x, ice.y, ice.stateSince, ice.until]).toEqual([target.pos.x, target.pos.y, state.clock.tick, target.stunUntil]);
      expect([spark.x, spark.y]).toEqual([ice.x, ice.y]);
      const arrow = rows.find(q => q.look === bow && q.shape === 'capsule' &&
        Math.hypot(q.x2 - target.pos.x, q.y2 - target.pos.y) <= q.size + target.hurtRadius)!;
      expect(spark.angle).toBeCloseTo(Math.atan2(arrow.y2 - arrow.y, arrow.x2 - arrow.x), 6);
    }
    return;
  }
  throw new Error('No Winter volley landed');
});
