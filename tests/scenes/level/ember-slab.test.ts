import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { SLAB_SHARD } from '../../../src/sim/boss/skylord-la6';
import { SceneModel } from '../../../src/scenes/level/model';

it('keeps the whole damaging slab cross visible under the four moving coals', () => {
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(), level: 'LA6.4', firstRun: false }, 1, 'computer', modules);
  const { state, ctx } = sim, scene = new SceneModel();
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = [0];
  state.clock.wave = ctx.ticks(420) - 1;
  let live = false;
  const warned = new Set<number>();
  for (let i = 0; i < 1000; i++) {
    state.rider.hp = state.rider.maxHp;
    scene.tick(state, sim.step([]).events);
    const rays = state.hazards.filter(h => h.attack === SLAB_SHARD && h.phase !== 'spent');
    if (!rays.length) {
      if (!live) continue;
      expect(scene.list(state, .5).some(q => warned.has(q.id) &&
        (q.kind === 'shot' || (q.kind === 'hazard' && q.form === 'live' && !q.seen)))).toBe(false);
      return;
    }
    const rows = scene.list(state, .5);
    expect(rays).toHaveLength(4);
    for (const ray of rays) {
      const s = ray.shape;
      if (s.kind !== 'capsule') throw Error('missing shard path');
      const ground = rows.find(q => q.id === ray.id && q.kind === 'hazard' && q.form === ray.phase && !q.line);
      expect(ground).toMatchObject({ mark: 'boltLine', x: s.x0, y: s.y0, x2: s.x1, y2: s.y1, size: s.r });
      const shots = rows.filter(q => q.id === ray.id && q.kind === 'shot');
      if (ray.phase === 'tell') {
        warned.add(ray.id);
        expect(shots).toHaveLength(0);
      } else {
        live = true;
        expect(warned.has(ray.id)).toBe(true);
        expect(shots).toHaveLength(1);
      }
    }
  }
  throw Error('No Slab Shards');
});
