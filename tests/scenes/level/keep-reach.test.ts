import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim';
import { SceneModel } from '../../../src/scenes/level/model';
import { registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import { hold, drop } from '../../../src/world/sheets/pack';

it('shows a low hound behind Keep masonry when the first Greatsword connects', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  hold(pack);
  registerSolids();
  try {
    const sim = createSim(firstRideStart(), 1, 'computer', buildModules());
    const { modules, state, ctx } = sim;
    const scene = new SceneModel();
    const stone = state.field.solids!.find(s => s.id === 7)!;
    const { x, y } = stone.shape;
    state.rider.pos.x = x - 1;
    state.rider.pos.y = y - .55;
    const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_gargoyle_hound', form: 'regular',
      pos: { x: x + .45, y: y - .68 }, hp: 500, hpMult: 1, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.pos.x = x + .45;
    foe.pos.y = y - .68;
    for (let i = 0; i < ctx.ticks(2); i++) {
      const { events } = sim.step([{ type: 'face', side: 1, x: STEER_GRID, y: 0 }]);
      scene.tick(state, events);
      const list = scene.list(state, 1);
      const solid = list.find(it => it.kind === 'solid' && it.look === 'small' && it.id === stone.id && it.form === '');
      if (!events.some(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === 'greatsword')) continue;
      expect(solid?.gives?.lossNow.some(v => v > 0)).toBe(true);
      return;
    }
    throw Error('No sword hit');
  } finally {
    unregisterSolids();
    drop(pack);
  }
});
