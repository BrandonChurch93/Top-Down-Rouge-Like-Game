import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { riderPainter } from '../../../src/world/rider/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';

it('arms Ironclad only for new wounds after War Barding, never for a shield block', () => {
  const item = 'iron_bulwark', mount = 'mount_aurochs';
  const parts = buildModules();
  const sim = createSim({ ...start, firstRun: false, loadout: { starter: 'greatsword', mount } },
    BED_SEEDS[0], 'computer', { ...parts, rider: { ...parts.rider }, director: { ...parts.director, spawn() {} } });
  const { state, ctx, modules } = sim;
  const recipe = factsOf(item)!;
  for (let i = 0; i < data.number('rank_cap'); i++) modules.cards.grant(state, ctx, item);
  modules.cards.grant(state, ctx, recipe.relic);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = riderPainter(k => frames[k]);
  function plates(stage: number) {
    const rider = asWorldItem(scene.list(state, 1).find(isKnight)!);
    const layers: string[] = [];
    paint(rider, { now: state.clock.tick, add() {}, picture(key) { layers.push(key); } });
    const body = layers.findIndex(k => k.startsWith('ride-' + mount + '/'));
    expect(body).toBeGreaterThan(-1);
    expect(layers[body + 1]).toContain('/steel-' + stage + '-horse-');
  }
  const strike = () => modules.rider.hurt(state, ctx, {
    class: 'Hit', raw: 10, attack: 'strike', from: -1, contact: false,
  });
  let incoming = false;
  const take = modules.rider.takeHits;
  modules.rider.takeHits = (s, c) => {
    take(s, c);
    if (incoming) {
      incoming = false;
      expect(strike().taken).toBeGreaterThan(0);
    }
  };
  const step = (inputs: InputBody[] = []) => scene.tick(state, sim.step(inputs).events);
  const ride = (side: 1 | -1) => step([{ type: 'steer', x: 1000 * side, y: 0 },
    { type: 'face', side, x: 1000 * side, y: 0 }]);
  const pulse = () => state.shapes.find(q => q.weapon === 'mutation_steel' && q.shape.kind === 'circle');
  ride(1);
  expect(strike().blocked).toBe(true);
  for (let i = 0; i < data.stepHz; i++) ride(1);
  plates(2);
  // Incoming hits resolve after weapons and before the chest pauses play.
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  incoming = true;
  ride(1);
  for (let i = 0; i < ctx.ticks(5); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: recipe.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  plates(3);
  expect(pulse()).toBeUndefined();
  expect(state.build.own['mutation_steel']).not.toHaveProperty('pulseAt');
  ride(-1);
  expect(pulse()).toBeUndefined();
  for (let i = 0; i < data.stepHz; i++) ride(-1);
  plates(3);
  expect(strike().blocked).toBe(true);
  ride(-1);
  expect(pulse()).toBeUndefined();
  for (let i = 0; i < data.stepHz; i++) ride(-1);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: state.rider.pos.x, y: state.rider.pos.y + 1.15 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const cooldown = ctx.ticks(settingNumbers('mutation_steel_ironclad')[3]!);
  foe.stunUntil = state.clock.tick + cooldown + data.stepHz;
  expect(strike().taken).toBeGreaterThan(0);
  ride(1);
  expect(pulse()?.shape).toMatchObject(state.rider.pos);
  expect(state.shapes.some(q => q.weapon === 'mutation_steel' && q.shape.kind === 'capsule')).toBe(true);
  const due = state.clock.tick + cooldown;
  for (let i = 0; i < data.stepHz; i++) ride(1);
  expect(strike().taken).toBeGreaterThan(0);
  ride(1);
  expect(pulse()).toBeUndefined();
  for (let i = 0; i < cooldown && state.clock.tick < due - 1; i++) {
    if (state.clock.tick === due - data.stepHz * 2 || state.clock.tick === due - data.stepHz)
      expect(strike().blocked).toBe(true);
    ride(1);
  }
  expect(state.clock.tick).toBe(due - 1);
  expect(strike().taken).toBeGreaterThan(0);
  ride(-1);
  expect(pulse()).toBeDefined();
});
