import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { viewOf } from '../../../src/sim/contract/fixture';
import { STEER_GRID } from '../../../src/sim/contract';
import { bossLaneEntry } from '../../../src/ui/lane-entry';
import { hudSafe } from '../../../src/ui/edge-marker';
import { CHEVRON } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { recorder } from './raster';

it('carries the Cinder Swoop heads toward the landing while the Wyrm is out of sight', () => {
  const level = 'LA6.4';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false, view: viewOf(390/844) },
    2376686181, 'computer', buildModules());
  const { state, ctx } = sim;
  const fights = ctx.data.level(level).fights;
  const index = fights.findIndex(f => f.row.role === 'Skylord');
  state.fightsDone = fights.slice(0, index).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[index]!.atS) - 1;
  const scene = new SceneModel();
  const step = () => {
    const x = state.boss?.ring && state.rider.pos.x > -4 ? -STEER_GRID : 0;
    scene.tick(state, sim.step([{ type: 'steer', x, y: 0 }]).events);
  };
  const swoop = () => state.hazards.find(h => h.card === 'S1' && h.phase === 'tell');
  for (let i = 0; !swoop() && i < ctx.ticks(12); i++) step();
  const h = swoop()!;
  expect(bossLaneEntry(h, state.view, hudSafe(state.view))?.side).toBe('right');
  const lane = h.mark!.shape;
  if (lane.kind !== 'box') throw Error('Expected a printed Swoop lane');
  const at = (when: number) => {
    while (state.clock.tick < when) step();
    const mark = scene.list(state, 1).find(m => m.kind === 'hazard' && m.id === h.id && !m.edges)!;
    const { parts, sink } = recorder(0, when);
    hazard(mark, sink);
    const heads = parts.filter(p => p.alpha === CHEVRON.fillOf);
    expect(heads.length).toBeGreaterThan(0);
    return heads.reduce((sum, p) => sum + p.x * lane.hx + p.y * lane.hy, 0) / heads.length;
  };
  const mid = at(Math.floor((h.liveAt + state.clock.tick) / 2));
  expect(at(h.liveAt - 1)).toBeGreaterThan(mid);
});
