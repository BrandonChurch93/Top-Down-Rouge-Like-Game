import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, resumeSim } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';
import { register, unregister } from '../../../src/world';
import { MAELSTROM_LOOK } from '../../../src/world/effects/maelstrom';

it('restores the Frostpeak ice front, fire and shatter while the Horn sheet is missing', () => {
  const start = firstRideStart();
  let sim = createSim({ ...start, level: 'LA5.3', firstRun: false, poolUnlocks: ['pyre_nova'],
    loadout: { ...start.loadout, starter: 'frost_horn' } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (const id of ['pyre_nova', 'frost_horn'])
    for (let i = Number(id === 'frost_horn'); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === MAELSTROM_LOOK)!);
  enemies.spawn(state, ctx, { body: 'enemy_la5_frost_draugr', form: 'regular', hpMult: 1, hp: 500,
    slot: -1, pos: { x: 2, y: 0 } });
  sim.step([]);
  sim.step([{ type: 'pause' }]);
  sim = resumeSim(JSON.parse(JSON.stringify(sim.saved())), buildModules());
  sim.step([{ type: 'resume' }]);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false;
  const paint = weaponLines(k => !ready && k.startsWith('fx-horn/') ? null : frames[k])
    .find(l => l.look === MAELSTROM_LOOK)!.painter;
  register('shape', MAELSTROM_LOOK, 'fusion', paint);
  onTestFinished(() => { unregister('shape', MAELSTROM_LOOK, 'fusion'); });
  const seen = new Set<string>();
  for (let n = 0; n < ctx.ticks(1.5); n++) {
    const { events } = sim.step([]);
    scene.tick(sim.state, events);
    for (const item of scene.list(sim.state, 1)) {
      if (item.look !== MAELSTROM_LOOK || item.kind !== 'shape') continue;
      const draw = () => {
        const names = new Set<string>();
        paint(item, { now: sim.state.clock.tick, flashing: 'off', add() {},
          picture(key, _x, _y, _w, _h, _rot, _tint, alpha) { if (alpha > 0) names.add(key); } });
        return [...names];
      };
      const keys = draw();
      if (item.what === 'fire' && keys.includes('fx-trail/front')) seen.add('fire');
      if (keys.some(k => k.startsWith('body-ice/'))) {
        seen.add(item.state === 'shatter' ? 'shatter' : item.what!);
        ready = true;
        expect(draw().sort()).toEqual(['fx-horn/front-a', 'fx-horn/front-b']);
        ready = false;
      }
    }
    if (seen.size === 3) break;
  }
  expect(seen).toEqual(new Set(['ice', 'fire', 'shatter']));
});
