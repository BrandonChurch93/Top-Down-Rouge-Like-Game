import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { ringPainter } from '../../../src/world/effects/index';
import pack from '../../../public/assets/common/pack.json';

it('paints the capped gain from the barrel meal, not the value of a whole haunch', () => {
  const sim = createSim(firstRideStart(), 20261202, 'computer', buildModules());
  const { state } = sim;
  const scene = new SceneModel();
  state.rider.hp = state.rider.maxHp - 4.75;
  state.field.pickups.push({ id: 1, kind: 'food', pos: { ...state.rider.pos }, amount: sim.data.number('food_heal') });
  const { events } = sim.step([]);
  expect(state.rider.hp).toBe(state.rider.maxHp);
  expect(state.field.pickups).toHaveLength(0);
  scene.tick(state, events);
  const gains = scene.list(state, 0).filter(i => i.kind === 'ring' && i.look === 'heal');
  expect(gains).toHaveLength(1);
  const frames = pack.frames as Record<string, { wL: number; hL: number; ax: number; ay: number }>;
  const digits: string[] = [];
  ringPainter('heal', name => frames[name] ?? null)(gains[0]!, {
    add() {},
    picture(name) { if (name.startsWith('ui-kit/digit_')) digits.push(name); },
  });
  expect(digits).toEqual(['ui-kit/digit_5']);
});
