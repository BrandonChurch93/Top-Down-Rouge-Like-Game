import { expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { SLAB_SHARD } from '../../src/sim/boss/skylord-la6';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { recorder } from './marks/raster';
import { register, unregister } from '../../src/world/index';
import { paintRaised } from '../../src/world/floors/raised';

it('counts hits on the landed basalt even while its four shard warnings are up', ({ onTestFinished }) => {
  register('solid', 'barrier', 'hot-slab', paintRaised);
  onTestFinished(() => unregister('solid', 'barrier', 'hot-slab'));
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA6.4', firstRun: false }, 20261204, 'computer', buildModules());
  const s = sim.state, model = new SceneModel();
  s.fightsDone = [0];
  s.clock.tick = s.clock.wave = sim.ctx.ticks(data.level('LA6.4').fights[1]!.atS) - 1;
  for (let i = 0; i < 600; i++) {
    model.tick(s, sim.step([]).events);
    if (s.hazards.filter(h => h.attack === SLAB_SHARD && h.phase === 'tell').length !== 4) continue;
    const block = skylordOwn(s.boss!).blocks[0]!;
    const rock = model.list(s, 0).find(r => r.kind === 'solid' && r.id === block.solid && r.form === 'hot-slab')!;
    const { sink, parts } = recorder(0, s.clock.tick);
    sink.picture = () => {};
    layItem(rock, sink, undefined, false, s);
    expect(parts.filter(p => p.shape === 'disc' && p.colour === 0xff943c)).toHaveLength(3);
    return;
  }
  throw new Error('The slab never landed');
});
