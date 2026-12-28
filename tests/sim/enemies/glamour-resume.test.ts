import { expect, it } from 'vitest';
import { stubModules } from '../../../src/sim/contract/index';
import { director } from '../../../src/sim/director/index';
import { copyOf, glamourStage } from '../../../src/sim/enemies/glamour';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { resumeRide } from '../../../src/sim/loop/index';
import { makeBed, VIEW_OF_ONE } from './driver';

it.each(['crossing', 'popped'])('a %s Wisp leaves its only double behind on resume', when => {
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA7.6');
  const { state, data } = bed;
  director.init(state, bed.ctx);
  const wisp = bed.put(bodyId(data, 'LA7', "Will-o'-Wisp"), 'regular',
    { x: state.rider.pos.x + 8.5, y: state.rider.pos.y });
  for (let i = 0; i < 300 && glamourStage(wisp) !== 'step'; i++) bed.step();
  expect(glamourStage(wisp)).toBe('step');
  bed.step(3);
  const copy = copyOf(state, wisp)!;
  if (copy.shape.kind !== 'circle') throw Error('Missing Wisp circle');
  if (when === 'popped') {
    const { x, y, r } = copy.shape;
    const tick = state.clock.tick;
    state.shapes = [{ id: 1, slot: 0, weapon: state.meta.start.loadout.starter, form: 'base',
      from: tick, until: tick, phase: 'live', shape: { kind: 'circle', x, y, r: r / 2 } }];
    bed.step();
    expect(copy.own['out']).toBe('pop');
    state.shapes = [];
  }
  const mods = stubModules();
  const sim = resumeRide(JSON.parse(JSON.stringify(state)), { ...mods, enemies,
    director: { ...mods.director, resumed: director.resumed! } });
  const back = sim.state.enemies.find(e => e.id === wisp.id)!;
  expect(back.act).toBeUndefined();
  expect(sim.state.hazards).toHaveLength(0);
  expect(back.hp).toBe(wisp.hp);
  for (let i = 0; i < 300 && !back.act; i++) {
    sim.step([]);
    expect(copyOf(sim.state, back)).toBeUndefined();
  }
  expect(back.act).toMatchObject({ state: 'tell', card: 'Single Bolt, Skirmisher' });
  expect(glamourStage(back)).toBe('over');
});
