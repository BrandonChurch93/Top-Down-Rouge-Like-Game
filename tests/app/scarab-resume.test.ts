import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { firstHit, solidsOf } from '../../src/sim/contract/index';
import { bodyId, enemies } from '../../src/sim/enemies/index';
import { register, unregister } from '../../src/world/index';
import { sandRidge } from '../../src/world/floors/sand-ridge';
import { windowOf } from './helpers';

it('removes the standing Lance-Charge ridge with its attack on a store reopen', async ({ onTestFinished }) => {
  register('solid', 'barrier', 'ridge', sandRidge);
  onTestFinished(() => unregister('solid', 'barrier', 'ridge'));
  const sim = createSim({ ...firstRideStart(), level: 'LA4.4', firstRun: false }, 20261202, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store) });
  await saves.open();
  await saves.beginRun(sim.saved());
  const beetle = enemies.spawn(state, ctx, { body: bodyId(data, 'LA4', 'Obsidian Scarab-Guard'), form: 'namedElite',
    pos: { x: state.rider.pos.x - 3, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: -1 });
  const ridge = () => state.field.barriers?.find(b => b.what === 'ridge' && b.ownerId === beetle.id);
  for (let i = 0; i < ctx.ticks(5) && !ridge(); i++) sim.step([]);
  const crest = ridge()!;
  const { x, y } = crest.shape;
  const across = (s: typeof state) => firstHit(solidsOf(s), x - 1, y, x + 1, y, data.number('rider_body_radius_L'));
  expect(across(state)?.solid.id).toBe(crest.id);
  const painted = (s: typeof state) => {
    const scene = new SceneModel();
    scene.tick(s, []);
    return scene.list(s, 0).filter(i => i.what === 'ridge' || (i.look === 'solid' && i.kind === 'warning'));
  };
  expect(painted(state).some(i => i.what === 'ridge' && i.id === crest.id)).toBe(true);
  sim.step([{ type: 'pause' }]);
  // Save and Leave writes the pause checkpoint, not an in-session resume.
  expect((await saves.checkpoint(sim.saved(), 'pause')).saved).toBe(true);
  const fresh = createSaves({ door: memoryDoor(new Map(store)) });
  await fresh.open();
  const core = createCore({ window: windowOf('wide'), seed: 1, saves: fresh });
  for (const action of ['menu.title.main_menu', 'resume_card', 'menu.resume.resume']) expect(core.act(action)).toBe('screen');
  const resumed = core.state()!;
  expect(resumed.rider.pos).toEqual(state.rider.pos);
  expect(resumed.clock.tick).toBe(state.clock.tick);
  expect(resumed.hazards.some(h => h.ownerId === beetle.id)).toBe(false);
  expect(across(resumed)).toBeNull();
  expect(painted(resumed)).toHaveLength(0);
});
