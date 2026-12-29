import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim';
import { register, unregister } from '../../../src/world';
import { made, put } from '../../sim/weapons/made_loop';

it('keeps the falling Cantor between the frost spray and the incoming longbow glint', () => {
  const run = made('LA8.10', { id: 'longbow', rank: 1, form: 'base' });
  const body = put(run, 'enemy_la8_choir_cantor', { x: 4, y: -2 });
  body.hp = 1;
  const scene = new SceneModel();
  const { sim } = run;
  register('enemy', body.body, 'regular', () => {});
  register('burst', body.body, 'regular', () => {});
  try {
    for (let t = 0; t < sim.data.stepHz; t++) {
      const { events } = sim.step([{ type: 'steer', x: 0, y: STEER_GRID }]);
      scene.tick(sim.state, events);
      if (!events.some(e => e.type === 'enemyKilled' && e.id === body.id)) continue;
      const items = scene.list(sim.state, 1);
      const arrow = items.find(i => i.kind === 'shape' && i.look === 'longbow')!;
      const spark = items.find(i => i.kind === 'spark')!;
      const fall = items.find(i => i.kind === 'enemy' && i.id === body.id)!;
      const spray = items.filter(i => i.kind === 'burst' && i.look === body.body);
      expect(spray).toHaveLength(1);
      expect(fall.deadAt).toBe(sim.state.clock.tick);
      expect(items.indexOf(spray[0]!)).toBeLessThan(items.indexOf(fall));
      expect(items.indexOf(spark)).toBeGreaterThan(items.indexOf(fall));
      expect(spark.angle).toBeCloseTo(arrow.angle);
      expect(spark.x).toBeLessThan(fall.x);
      expect(spark.y).toBeGreaterThan(fall.y);
      return;
    }
    throw new Error('The longbow never reached the Cantor');
  } finally {
    unregister('enemy', body.body, 'regular');
    unregister('burst', body.body, 'regular');
  }
});
