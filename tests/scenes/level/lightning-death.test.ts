import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { deathPainter } from '../../../src/world/effects/index';
import { recorder } from './run';

it('paints a single Storm impact for the lethal Bell and its jump, never a second bolt', () => {
  const bell = 'thunder_bell';
  const sim = createSim({ ...firstRideStart(), firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, bell);
  const facts = factsOf(bell)!;
  cards.grant(state, ctx, facts.relic);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  const spawn = (x: number) => {
    const foe = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x, y: 0 }, hp: 1, hpMult: 1, slot: -1 });
    foe.spawnTick = foe.onScreenTick = -100;
    foe.stunUntil = data.stepHz;
    return foe.id;
  };
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = deathPainter(key => frames[key]);
  const first = spawn(-3);
  let second = -1;
  const impacts: string[][] = [];
  for (let n = 0; n < data.stepHz && impacts.length < 2; n++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    for (const e of events) {
      if (e.type !== 'enemyKilled' || e.weapon !== bell) continue;
      expect(e.id).toBe(impacts.length ? second : first);
      if (e.id === first) second = spawn(-4.6);
      else expect(events.some(b => b.type === 'weaponFired' && b.weapon === bell && b.beat === 'jump')).toBe(true);
      const bursts = scene.list(state, 1).filter(i => i.kind === 'burst' && i.x === e.pos.x && i.y === e.pos.y);
      expect(bursts).toHaveLength(1);
      const rec = recorder();
      paint(bursts[0]!, { ...rec.sink, now: state.clock.tick });
      impacts.push(rec.pictures.filter(p => p.alpha > 0 && !p.add).map(p => p.frame));
    }
  }
  expect(impacts).toEqual([['fx-bell/strike'], ['fx-bell/strike']]);
});
