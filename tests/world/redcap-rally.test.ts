import { expect, it } from 'vitest';
import { ENTRY_MARK_LOOK } from '../../src/scenes/level/kinds';
import { SceneModel } from '../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { warning } from '../../src/world/marks/paint';
import { AwayRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('shows the six toadstool rings before the Giant Redcap calls its helpers', () => {
  const data = buildData(), level = 'LA7.1';
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  state.clock.wave = ctx.ticks(data.level(level).fights[0]!.atS) - 1;
  const scene = new SceneModel(), rider = new AwayRider(1, 'far');
  for (let i = 0; i < ctx.ticks(40); i++) {
    state.rider.hp = state.rider.maxHp;
    const { events } = sim.step(rider.inputs(state));
    scene.tick(state, events);
    const call = state.boss?.entryMarks;
    if (!call || state.clock.tick >= call.liveAt) continue;
    const marks = scene.list(state, 0).filter(it => it.kind === 'warning' && it.look === ENTRY_MARK_LOOK);
    expect(marks).toHaveLength(6);
    for (const mark of marks) {
      const { parts, sink } = recorder(.01, state.clock.tick);
      warning(mark, sink);
      const caps = parts.filter(p => p.shape === 'half');
      expect(new Set(caps.map(p => p.rot)).size).toBe(3);
    }
    return;
  }
  throw Error('No Warcry tell');
});
