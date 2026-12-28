import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { MOUNT, riderPainter } from '../../../src/world/rider/index';

it('dresses the earned Gryphon in the current Greatsword plates instead of stacking diamond marks', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = riderPainter(name => frames[name] ?? null);
  const starter = 'greatsword', mount = 'mount_gryphon';
  const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA8.1', loadout: { starter, mount } },
    16897, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const model = new SceneModel();
  function check(stage: number, x: number) {
    const step = sim.step([{ type: 'steer', x, y: 0 }]);
    model.tick(state, step.events);
    const rider = asWorldItem(model.list(state, 1).find(isKnight)!);
    const layers: string[] = [], marks: string[] = [];
    paint(rider, { now: state.clock.tick, picture: name => layers.push(name), add: shape => marks.push(shape) });
    const body = layers.findIndex(name => name.startsWith('ride-' + mount + '/'));
    expect(body).toBeGreaterThan(-1);
    const key = layers[body]!.split('/')[1];
    const plate = MOUNT + '/steel-' + stage + '-horse-' + key;
    expect(layers.filter(name => name.startsWith(MOUNT + '/steel-'))).toEqual([plate]);
    expect(layers[body + 1]).toBe(plate);
    expect(marks).not.toContain('diamond');
  }
  check(1, 0);
  for (let rank = 1; rank < settingNumber('rank_cap'); rank++) modules.cards.grant(state, ctx, starter);
  check(2, STEER_GRID);
  const { relic, evolvedId } = factsOf(starter)!;
  modules.cards.grant(state, ctx, relic);
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === evolvedId)!);
  check(3, STEER_GRID);
});
