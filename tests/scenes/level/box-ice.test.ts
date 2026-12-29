import { it, expect } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { boxInOwn } from '../../../src/sim/boss/bombardier-la5';
import { register, unregister } from '../../../src/world/index';
import { iceCluster } from '../../../src/world/floors/raised';

it('keeps the offset Box-In stack faint until escape and removes it at death', () => {
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA5.6' }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const clusters = () => scene.list(state, 1).filter(it => it.what === 'cluster');
  const ride = (y: number) => scene.tick(state, sim.step([{ type: 'steer', x: 0, y }]).events);
  state.due.bossWarning = 0;
  register('solid', 'barrier', 'cluster', iceCluster);
  try {
    let staged = false, nudge = -1;
    for (let i = 0; i < 600; i++) {
      ride(nudge > 0 ? 8 : 0);
      if (nudge > 0) nudge--;
      const fight = state.boss;
      if (fight?.stage !== 'fight' || !fight.ring) continue;
      const body = state.enemies.find(e => e.id === fight.enemyId)!;
      if (!staged) {
        const { x, y } = fight.ring;
        body.pos = { x, y };
        body.prev = { ...body.pos };
        state.rider.pos = { x: x + 2.4, y };
        state.rider.prev = { ...state.rider.pos };
        staged = true;
      }
      const own = bombardierOwn(fight);
      if (nudge < 0 && own.phase === 'tell' && own.attack === 'lob') nudge = 4;
      if (boxInOwn(fight).spikes.length !== 3) continue;
      const stack = clusters();
      expect(fight.open).toBe(true);
      expect(new Set(stack.map(it => it.y)).size).toBe(2);
      expect(stack.map(it => [it.value, it.state, it.passingClusters])).toEqual(Array(3).fill([1, 'passing', 3]));
      const { hp, pos: { y } } = state.rider;
      for (let t = 0; t < 24; t++) ride(1000);
      expect(state.rider.pos.y).toBeGreaterThan(y + 1);
      expect(clusters().map(it => it.state)).toEqual([undefined, undefined, undefined]);
      for (let t = 0; t < 24; t++) ride(-1000);
      expect(state.rider.pos.y).toBeGreaterThan(y + 0.5);
      expect(state.rider.hp).toBe(hp);
      ctx.modules.boss.damage(state, ctx, body, { enemyId: body.id, amount: 1e8, weapon: null, crit: false });
      scene.tick(state, []);
      expect(fight.stage).toBe('dead');
      expect(state.field.barriers?.some(b => b.what === 'cluster')).toBeFalsy();
      expect(clusters()).toHaveLength(0);
      return;
    }
    throw new Error('Mortarman did not box himself in');
  } finally {
    unregister('solid', 'barrier', 'cluster');
  }
});
