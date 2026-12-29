import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from './run';

it('keeps a live Sunderlance jab and Bulwark wave painted and credited through Charge Collect', () => {
  const lance = 'knight_lance', shield = 'iron_bulwark', charge = 'unbroken_charge';
  const sim = createSim({ ...firstRideStart(), firstRun: false, poolUnlocks: [lance, shield] }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies, chests } = ctx.modules;
  for (const id of [shield, lance]) for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  for (const id of [lance, shield]) {
    const facts = factsOf(id)!;
    cards.grant(state, ctx, facts.relic);
    weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  }
  const scene = new SceneModel();
  scene.setDamageNumbers('big_hits');
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const lines = weaponLines(k => frames[k]);
  const step = (inputs: Parameters<typeof sim.step>[0] = []) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  const live = (weapon: string) => state.shapes.find(s => s.weapon === weapon && s.phase === 'live');
  for (let i = 0; i < data.stepHz && !live(lance); i++) step();
  const parents = [live(lance)!, live(shield)!];
  const lane = parents[0]!.shape;
  if (lane.kind !== 'capsule') throw Error('Missing lance thrust');
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step();
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') break;
    if (state.run.gateTick < chest.inputFrom) step();
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: charge }]);
    else step([{ type: 'prompt', prompt: 'chestCollect' }]);
  }
  expect(state.build.weapons[1]?.item).toBe(charge);
  state.build.derived.critChancePct = 0;
  const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: lane.x1 * 0.75, y: lane.y1 * 0.75 }, hpMult: 1, hp: 500, slot: -1 });
  foe.onScreenTick = foe.spawnTick = -100;
  foe.stunUntil = data.stepHz;
  const hits: string[] = [];
  let total = 0;
  for (let n = 0; n < data.stepHz && state.clock.tick < parents[1]!.until; n++) {
    const events = step();
    const items = scene.list(state, 1);
    for (const hit of events) {
      if (hit.type !== 'enemyHit' || hit.id !== foe.id) continue;
      expect(hit.weapon).not.toBe(charge);
      const cast = parents.find(s => s.weapon === hit.weapon);
      if (!cast) continue;
      hits.push(cast.weapon);
      const item = items.find(i => i.kind === 'shape' && i.look === cast.weapon && i.id === cast.id && i.state === 'live')!;
      expect(item).toMatchObject({ form: 'evolved', value: 1, until: cast.until, state: 'live' });
      const rec = recorder();
      lines.find(line => line.look === cast.weapon)!.painter(item, { ...rec.sink, now: state.clock.tick });
      expect(rec.pictures.some(p => p.alpha > 0)).toBe(true);
      // Successive hits on the same enemy share one floating number.
      total += Math.round(hit.amount);
      expect(items.filter(i => i.kind === 'number').map(i => i.value)).toEqual([total]);
    }
  }
  expect(hits).toEqual([lance, shield]);
});
