import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID, ticksOf } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { MOUNT, riderPainter } from '../../../src/world/rider/index';

it('lights only the LA8 Gryphon’s own feathers through a real sweep and Eye of Dawn', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = riderPainter(name => frames[name] ?? null);
  const start = firstRideStart();
  const mount = 'mount_gryphon';
  const sim = createSim({ ...start, firstRun: false, level: 'LA8.1', loadout: { ...start.loadout, mount },
    poolUnlocks: ['saints_ray'] }, 16897, 'computer', buildModules());
  const { modules, state, ctx } = sim;
  const model = new SceneModel();
  const step = (x: number) => {
    model.tick(state, sim.step([{ type: 'steer', x, y: 0 }]).events);
  };
  const draw = (x: number) => {
    step(x);
    const rider = asWorldItem(model.list(state, 1).find(isKnight)!);
    const calls: Parameters<WorldSink['picture']>[] = [];
    paint(rider, { now: state.clock.tick, picture: (...args) => calls.push(args), add() {} });
    const layers = calls.map(c => c[0]);
    expect(layers.some(name => /^mount-destrier\/(?:horse-|wing-|far-wing|raised-wing)/.test(name))).toBe(false);
    const beast = calls.find(c => c[0].startsWith('ride-' + mount + '/'))!;
    const light = calls.find(c => c[0] === 'gryphon-light/' + beast[0].split('/')[1])!;
    const cape = layers.findIndex(name => name.startsWith('rider/cape-'));
    expect(cape).toBeGreaterThan(-1);
    expect(calls.indexOf(light)).toBeGreaterThan(cape);
    expect(calls.indexOf(light)).toBeLessThan(layers.indexOf('rider/knight-greatsword'));
    expect(light.slice(1, 6)).toEqual(beast.slice(1, 6));
    expect(light.slice(8, 10)).toEqual(beast.slice(8, 10));
    return { layers, strength: light[7], sweep: rider.sweepAt };
  };
  const ray = 'saints_ray';
  const { relic, evolvedId } = factsOf(ray)!;
  for (let i = 0; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, ray);
  const rest = draw(0);
  expect(rest.layers).toContain(MOUNT + '/bright-halo');
  expect(rest.strength).toBeGreaterThan(0);
  const period = ticksOf(settingNumbers('mutation_holy_wings_of_light')[0]!);
  for (let i = 0; i < period + 1; i++) step(STEER_GRID);
  const swept = draw(STEER_GRID);
  expect(swept.sweep).toBeDefined();
  expect(swept.strength).toBeGreaterThan(rest.strength);
  modules.cards.grant(state, ctx, relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!);
  const evolved = draw(STEER_GRID);
  expect(evolved.layers).toContain(MOUNT + '/rayed-ring');
  expect(evolved.strength).toBeGreaterThan(rest.strength);
});
