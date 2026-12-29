import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { fightOf } from '../../sim/boss/role-helpers';

it('clears each Frostbow fan line behind its own swept hit without shifting its wall end', () => {
  const { level, fight } = fightOf('Marksman', false, 5);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  state.fightsDone = Array.from({ length: fight }, (_, i) => i);
  state.clock.wave = ctx.ticks(ctx.data.level(level).fights[fight]!.atS) - 1;
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, sim.step([]).events);
    const fan = state.hazards.filter(h => h.card === 'M1' && h.phase === 'live' && (h.flown ?? 0) > 1);
    if (!fan.length) continue;
    const rows = scene.list(state, 0);
    expect(rows.some(r => r.look === 'enemy_la5_frostbow_draugr')).toBe(true);
    expect(fan.length).toBeGreaterThan(1);
    for (const h of fan) {
      const line = h.mark?.shape;
      if (line?.kind !== 'capsule' || h.shape.kind !== 'capsule') throw Error('Missing fan capsule');
      const edge = rows.find(r => r.kind === 'hazard' && r.edges && r.id === h.id)!;
      expect(edge.x).toBeCloseTo(h.shape.x0);
      expect(edge.y).toBeCloseTo(h.shape.y0);
      expect(edge.x2).toBeCloseTo(line.x1);
      expect(edge.y2).toBeCloseTo(line.y1);
    }
    return;
  }
  throw Error('No live Frostbow fan');
});
