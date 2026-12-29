import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { deathPainter } from '../../../src/world/effects/index';
import { recorder } from './run';

it('shatters each Winter Crown victim once on the lethal Horn gust without another hit', () => {
  const horn = 'frost_horn';
  const sim = createSim({ ...firstRideStart(), firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let n = 0; n < data.number('rank_cap'); n++) cards.grant(state, ctx, horn);
  const facts = factsOf(horn)!;
  cards.grant(state, ctx, facts.relic);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  state.build.own['mutation_frost'] = { breathAt: state.clock.tick + 1 };
  const pack = [-.6, .6].map(y => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: 2.7, y }, hp: 1, hpMult: 1, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    return foe.id;
  });
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = deathPainter(key => frames[key]);
  const frozen = new Set<number>(), hits: number[] = [], deaths: number[] = [];
  for (let n = 0; n < ctx.ticks(.5); n++) {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    const items = scene.list(state, 1);
    for (const item of items) if (item.kind === 'status' && item.look === 'frozen') frozen.add(item.id);
    for (const e of events) {
      if (e.type === 'enemyHit' && pack.includes(e.id)) hits.push(e.id);
      if (e.type !== 'enemyKilled' || !pack.includes(e.id)) continue;
      expect(frozen.has(e.id)).toBe(true);
      expect(e.weapon).toBe(horn);
      deaths.push(e.id);
      const bursts = items.filter(i => i.kind === 'burst' && i.x === e.pos.x && i.y === e.pos.y);
      expect(bursts).toHaveLength(1);
      const rec = recorder();
      paint(bursts[0]!, { ...rec.sink, now: state.clock.tick });
      const art = new Set(rec.pictures.filter(p => p.alpha > 0).map(p => p.frame));
      expect(art).toEqual(new Set(['fx-horn/front-a', 'fx-horn/front-b']));
    }
  }
  expect(hits).toEqual(pack);
  expect(deaths).toEqual(pack);
});
