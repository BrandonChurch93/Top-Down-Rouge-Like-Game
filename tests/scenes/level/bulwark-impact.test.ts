import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { ANY, register, unregister } from '../../../src/world/index';
import { bulwarkPainter } from '../../../src/world/effects/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, type InputBody } from '../../../src/sim/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';

it('keeps the spent Bulwark wave out of Big Hits across Collect, then credits the next Aegis block', () => {
  const item = 'iron_bulwark';
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = bulwarkPainter(k => frames[k]);
  register('shape', item, ANY, paint);
  onTestFinished(() => { unregister('shape', item, ANY); });
  const sim = createSim({ ...start, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const recipe = factsOf(item)!;
  const shield = { item, rank: data.number('rank_cap'), form: 'base' as const, since: 0, own: {} };
  state.build.weapons = [shield];
  modules.cards.grant(state, ctx, recipe.relic);
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const step = (inputs: InputBody[] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const strike = () => modules.rider.hurt(state, ctx, {
    class: 'Hit', raw: 10, attack: 'strike', from: -1, contact: false,
  });
  const ride = () => step([{ type: 'steer', x: 1000, y: 0 }]);
  for (let i = 0; i < data.stepHz; i++) ride();
  expect(strike().blocked).toBe(true);
  const blocked = state.clock.tick;
  modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  ride();
  for (let i = 0; i < ctx.ticks(5); i++) {
    const o = state.run.overlay;
    if (o?.kind !== 'chest') break;
    if (state.run.gateTick < o.inputFrom) step();
    else if (o.stage === 'reveal') step([{ type: 'skip' }]);
    else if (o.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: recipe.evolvedId }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(shield.form).toBe('evolved');
  expect(strike().blocked).not.toBe(true);
  expect(shield.own).toMatchObject({ blocks: 1 });
  const ready = () => scene.list(state, 1).find(q => q.look === item && q.state === 'ready');
  const flank = (side: number, form: 'base' | 'evolved') => {
    const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: state.rider.pos.x + 1, y: state.rider.pos.y + side * 2 }, hpMult: 1, hp: 500, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = state.clock.tick + data.stepHz;
    for (let i = 0; i < data.stepHz; i++) {
      const hit = ride().find(e => e.type === 'enemyHit' && e.weapon === item && e.id === foe.id);
      if (!hit) continue;
      expect(hit).toMatchObject({ crit: false });
      expect(sharedStatus(foe).push!.y * side).toBeGreaterThan(0);
      const picture = scene.list(state, 1);
      expect(picture.find(q => q.look === item && q.state === 'live')?.form).toBe(form);
      expect(picture.some(q => q.kind === 'number')).toBe(form === 'evolved');
      return;
    }
    throw new Error('wave missed the flank');
  };
  flank(1, 'base');
  const gap = ctx.ticks(data.number('w_bulwark_block_gap_s'));
  while (state.clock.tick < blocked + gap) {
    expect(ready()).toBeUndefined();
    ride();
  }
  const mark = ready()!;
  expect(mark.x2).toBeCloseTo(state.rider.pos.x);
  let visible = false;
  paint(mark, { now: state.clock.tick, add() {}, picture(key, x, y, w, h, rot, tint, alpha) {
    if (key.endsWith('/crescent-1') && alpha > 0) visible = true;
  } });
  expect(visible).toBe(true);
  expect(strike().blocked).toBe(true);
  flank(-1, 'evolved');
  expect(ready()).toBeUndefined();
});
