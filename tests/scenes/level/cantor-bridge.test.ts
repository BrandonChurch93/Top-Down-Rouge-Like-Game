import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';

it('finishes the Cantor bolt at the rider hit beside the Highdawn bridge rail for one tick', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA8.5', firstRun: false }, 20261202, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel();
  const rail = state.field.bounds!.y1!;
  state.rider.pos.y = rail - .5;
  const cantor = modules.enemies.spawn(state, ctx, { body: 'enemy_la8_choir_cantor', form: 'regular',
    pos: { x: 4, y: rail - .4 }, hp: 100, hpMult: 1, slot: -1 });
  let id = -1;
  for (let i = 0; i < ctx.ticks(5); i++) {
    // Ride along the rail into the locked cardinal ray after release.
    const { events } = sim.step([{ type: 'steer', x: id < 0 ? 0 : state.rider.pos.x < .24 ? STEER_GRID : 0,
      y: id < 0 ? STEER_GRID : 0 }]);
    scene.tick(state, events);
    const items = scene.list(state, .5);
    const bolt = items.find(o => o.kind === 'shot' && o.by === cantor.body);
    if (bolt && id < 0) id = bolt.id;
    const hit = events.find(e => e.type === 'riderHit' && e.from === cantor.id && e.attack === 'Single Bolt');
    if (hit?.type !== 'riderHit' || !hit.pos) continue;
    expect(bolt).toMatchObject({ id, x: hit.pos.x, y: hit.pos.y });
    expect(bolt?.from).toBeDefined();
    scene.tick(state, sim.step().events);
    expect(scene.list(state, .5).some(o => o.kind === 'shot' && o.id === id)).toBe(false);
    return;
  }
  throw Error('No Cantor hit at the rail');
});
