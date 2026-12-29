import { expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { stubModules } from '../../../src/sim/contract';
import { SceneModel } from '../../../src/scenes/level/model';

it('breaks the dodged LA5.8 javelin at its clipped last step, not at full range', () => {
  const sim = createSim({ ...firstRideStart(buildData()), level: 'LA5.8', firstRun: false },
    1, 'computer', { ...buildModules(), director: stubModules().director });
  const { state, ctx, modules } = sim;
  const model = new SceneModel();
  state.build.weapons = [];
  const step = (x: number) => {
    const { events } = sim.step([{ type: 'steer', x, y: 0 }]);
    model.tick(state, events);
    return model.list(state, 1);
  };
  step(0);
  const wall = state.field.bounds!.y1!;
  state.rider.pos.y = state.rider.prev.y = state.view.y = wall - 1;
  step(0);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la5_rime_javelineer',
    form: 'regular', pos: { x: 0, y: wall - 4.4 }, hpMult: 1, hp: null, slot: -1 });
  const hp = state.rider.hp;
  let dodge = false;
  for (let i = 0; i < ctx.ticks(4); i++) {
    const items = step(dodge ? 1000 : 0);
    if (foe.act?.state === 'tell') dodge = true;
    const shot = state.hazards.find(h => h.ownerId === foe.id && h.attack === 'Single Bolt');
    if (shot?.shape.kind !== 'capsule') continue;
    const { x1, y1, r } = shot.shape;
    expect(y1 + r).toBeLessThanOrEqual(wall + 1e-7);
    if (!shot.own['stopped']) continue;
    expect(y1 + r).toBeCloseTo(wall);
    expect(items.find(item => item.kind === 'shot' && item.id === shot.id)?.lineEnd).toEqual({ x: x1, y: y1 });
    const after = step(0);
    expect(after.find(item => item.look === 'shardDust' && item.state === 'javelin')).toMatchObject({ x: x1, y: y1 });
    expect(state.hazards.some(h => h.id === shot.id)).toBe(false);
    expect(state.rider.hp).toBe(hp);
    return;
  }
  throw Error('No wall impact');
});
