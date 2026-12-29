import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from './run';

it('keeps the painted Pyre ring and its evolved hit when Collect moves it into Maelstrom', () => {
  const pyre = 'pyre_nova', maelstrom = 'frostfire_maelstrom';
  const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: [pyre, 'frost_horn'] }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies, chests } = ctx.modules;
  for (const id of ['frost_horn', pyre]) for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  const facts = factsOf(pyre)!;
  cards.grant(state, ctx, facts.relic);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(k => frames[k]).find(line => line.look === pyre)!.painter;
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const ring = () => state.shapes.find(s => s.weapon === pyre && s.phase === 'live');
  for (let i = 0; i < data.stepHz && !ring(); i++) step();
  const { id, until } = ring()!;
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: maelstrom }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[1]?.item).toBe(maelstrom);
  state.build.derived.critChancePct = 0;
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -2, y: 0 }, hpMult: 1, hp: 500, slot: -1 });
  foe.onScreenTick = foe.spawnTick = -100;
  foe.stunUntil = until;
  let contacts = 0;
  let visible = false;
  for (let n = 0; n < data.stepHz && state.clock.tick < until; n++) {
    const events = step();
    const items = scene.list(state, 1);
    const live = items.find(i => i.kind === 'shape' && i.look === pyre && i.id === id)!;
    expect(live).toMatchObject({ form: 'evolved', value: 1, until, state: 'live', shape: 'ring' });
    for (const hit of events) {
      if (hit.type !== 'enemyHit' || hit.weapon !== pyre || hit.id !== foe.id) continue;
      contacts++;
      const rec = recorder();
      paint(live, { ...rec.sink, now: state.clock.tick });
      expect(rec.pictures.some(p => p.alpha > 0)).toBe(true);
      visible = items.some(i => i.kind === 'number' && i.value === Math.round(hit.amount));
    }
  }
  expect(contacts).toBe(1);
  expect(visible).toBe(true);
});
