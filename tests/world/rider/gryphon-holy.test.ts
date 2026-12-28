import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { MOUNT, riderPainter } from '../../../src/world/rider/index';

it('keeps the LA8 Gryphon under its folded wing and swaps to raised wings on Eye of Dawn', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = riderPainter(name => frames[name] ?? null);
  const start = firstRideStart();
  const mount = 'mount_gryphon';
  const sim = createSim({ ...start, firstRun: false, level: 'LA8.1', loadout: { ...start.loadout, mount },
    poolUnlocks: ['saints_ray'] }, 16897, 'computer', buildModules());
  const { modules, state, ctx } = sim;
  const model = new SceneModel();
  const draw = (x: number) => {
    model.tick(state, sim.step([{ type: 'steer', x, y: 0 }]).events);
    const rider = asWorldItem(model.list(state, 1).find(isKnight)!);
    const layers: string[] = [];
    paint(rider, { now: state.clock.tick, picture: name => layers.push(name), add() {} });
    const beast = layers.find(name => name.startsWith('ride-' + mount + '/'));
    expect(beast).toBeDefined();
    expect(layers.some(name => name.startsWith(MOUNT + '/horse-'))).toBe(false);
    return { layers, key: beast!.split('/')[1] };
  };
  const ray = 'saints_ray';
  const { relic, evolvedId } = factsOf(ray)!;
  for (let i = 0; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, ray);
  for (const x of [0, STEER_GRID]) {
    const { layers, key } = draw(x);
    expect(layers).toContain(MOUNT + '/wing-folded-horse-' + key);
    expect(layers).toContain(MOUNT + '/bright-halo');
  }
  modules.cards.grant(state, ctx, relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!);
  const { layers } = draw(STEER_GRID);
  expect(layers).toEqual(expect.arrayContaining([MOUNT + '/far-wing', MOUNT + '/raised-wing', MOUNT + '/rayed-ring']));
  expect(layers.some(name => name.startsWith(MOUNT + '/wing-folded-'))).toBe(false);
});
