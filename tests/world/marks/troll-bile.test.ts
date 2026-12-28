import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim';
import { bodyId } from '../../../src/sim/enemies';
import { hazard } from '../../../src/world/marks/paint';
import { recorder } from './raster';

it('both Bridge trail pools show their double acid rim from lock, not just after the first Graze', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  const troll = ctx.modules.enemies.spawn(state, ctx, {
    body: bodyId(data, 'LA3', 'Bile-Belly Troll'), form: 'namedElite', slot: 1,
    pos: { x: 0, y: -3.25 }, hp: null, hpMult: 1,
  });
  const model = new SceneModel();
  const warned = new Set<number>();
  const live = new Set<number>();
  for (let i = 0; i < ctx.ticks(4) && live.size < 2; i++) {
    model.tick(state, sim.step([]).events);
    const rows = model.list(state, 0);
    for (const h of state.hazards) {
      if (h.ownerId !== troll.id || h.attack !== 'Acid Stampede' || h.mark?.kind !== 'patch' || h.shape.kind !== 'circle') continue;
      const row = rows.find(r => r.id === h.id && r.kind === 'hazard' && !r.line && !r.edges)!;
      const { x, y, r } = h.shape;
      expect(row).toMatchObject({ x, y, size: r, form: h.phase });
      if (h.phase === 'live') { live.add(h.id); continue; }
      const { sink, parts } = recorder(1 / 64, state.clock.tick);
      hazard(row, sink);
      const rims = parts.filter(p => p.shape === 'annulus' && (p.colour === 0xc32642 || p.colour === 0xeb4353));
      expect(rims).toHaveLength(2);
      expect(rims[0]!.sx).toBeLessThan(r);
      expect(rims[0]!.sx * rims[0]!.p0).toBeGreaterThan(rims[1]!.sx);
      warned.add(h.id);
    }
  }
  expect(warned.size).toBe(2);
  expect(live).toEqual(warned);
});
