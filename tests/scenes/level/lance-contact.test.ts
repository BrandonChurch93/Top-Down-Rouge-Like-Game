import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';

it('credits a late Lance jab to its old painted lane, then launches Sunderlance on the new aim', () => {
  const item = 'knight_lance';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: item } },
    BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const recipe = factsOf(item)!;
  for (let i = 1; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, recipe.relic);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(k => frames[k]).find(l => l.look === item)!.painter;
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const lane = () => state.shapes.find(s => s.weapon === item && s.phase === 'live' && s.shape.kind === 'capsule');
  const tip = () => {
    const cut = scene.list(state, 1).find(q => q.kind === 'shape' && q.id === lane()!.id && q.state === 'live')!;
    const xs: number[] = [];
    paint(cut, { now: state.clock.tick, add() {}, picture(key, x) {
      if (key === 'fx-lance/thrust-tip') xs.push(x);
    } });
    return xs[0]!;
  };
  for (let i = 0; i < data.stepHz && !lane(); i++) step();
  const old = lane()!;
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let i = 0; i < ctx.ticks(5); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: recipe.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[0]!.form).toBe('evolved');
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 1.7, y: .1 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const events = step();
  expect(lane()).toMatchObject({ id: old.id, form: 'base', shape: old.shape });
  expect(tip()).toBeGreaterThan(0);
  expect(events.find(e => e.type === 'enemyHit' && e.id === foe.id)).toMatchObject({ weapon: item, crit: false });
  expect(scene.list(state, 1).some(q => q.kind === 'number')).toBe(false);
  for (let i = 0; i < ctx.ticks(2) && lane()?.form !== 'evolved'; i++) {
    step([{ type: 'face', side: -1, x: -1000, y: 0 }]);
  }
  expect(lane()!.form).toBe('evolved');
  expect(tip()).toBeLessThan(0);
});
