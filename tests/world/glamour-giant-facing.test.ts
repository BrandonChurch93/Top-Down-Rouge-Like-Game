import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { copyOf, glamourStage } from '../../src/sim/enemies/glamour';

it('turns the Giant Gloam Hound to its locked outline on the planted key, before it moves', () => {
  const data = buildData();
  const modules = buildModules();
  const level = 'LA7.2';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261205, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.clock.wave = ctx.ticks(data.level(level).fights[0]!.atS) - 1;
  const scene = new SceneModel();
  let planted = false;
  for (let i = 0; i < ctx.ticks(60); i++) {
    state.rider.hp = state.rider.maxHp;
    sim.step([{ type: 'steer', x: 0, y: state.boss?.stage === 'fight' && state.rider.pos.y < 1.8 ? STEER_GRID : 0 }]);
    const e = state.enemies.find(b => b.id === state.boss?.enemyId);
    if (!e) continue;
    scene.tick(state, []);
    const item = scene.list(state, 1).find(v => v.kind === 'enemy' && v.id === e.id);
    if (glamourStage(e) !== 'step') {
      if (!planted) continue;
      expect(item?.state).toBe('tell');
      expect(item?.facing).toBe(-1);
      return;
    }
    const target = copyOf(state, e)?.shape;
    if (target?.kind !== 'circle' || !item) throw Error('missing giant or locked copy');
    const dx = target.x - e.pos.x, dy = target.y - e.pos.y;
    if (!planted) {
      expect(e.pos).toEqual(e.prev);
      planted = true;
      expect(dx).toBeGreaterThan(0);
      expect(state.rider.pos.x).toBeLessThan(e.pos.x);
    }
    expect(item.facing).toBe(Math.sign(dx));
    expect(item.angle).toBeCloseTo(Math.atan2(dy, dx));
  }
  throw Error('expected the step and its parent tell');
});
