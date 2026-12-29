import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { freeze } from '../../../src/sim/weapons/frame';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { deathPainter } from '../../../src/world/effects/index';
import { recorder } from './run';

it('shows one Fire death on a frozen Wildfire victim and keeps the glaive returning from the wall', () => {
  const fan = 'cinder_hatchets', blade = 'rime_glaive', start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, level: 'LA1.3', poolUnlocks: [fan],
    loadout: { ...start.loadout, starter: blade } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const { cards, weapons, enemies } = ctx.modules;
  for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, fan);
  const facts = factsOf(fan)!;
  cards.grant(state, ctx, facts.relic);
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === facts.evolvedId)!);
  state.build.derived.critChancePct = 0;
  const x = state.field.bounds!.x1! - 3.7;
  state.rider.pos = { x, y: 0 };
  state.rider.prev = { ...state.rider.pos };
  const spawn = (dx: number, hp: number) => {
    const e = enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
      pos: { x: x + dx, y: 0 }, hpMult: 1, hp, slot: -1 });
    e.onScreenTick = e.spawnTick = -100;
    freeze({ state, ctx, now: state.clock.tick }, e);
    return e.id;
  };
  // Six Wildfire blades (84), the glaive (8) and Quiver (4) leave the first Burn tick lethal.
  const victim = spawn(1.2, 96.1);
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = deathPainter(key => frames[key]);
  let next = -1, returns = 0, caught = false, fire = false;
  for (let n = 0; n < data.stepHz * 2 && !caught; n++) {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    const items = scene.list(state, 1);
    for (const e of events) {
      if (e.type === 'enemyHit' && e.id === victim) expect(next).toBe(-1);
      if (e.type === 'enemyKilled' && e.id === victim) {
        expect(e.burning).toBe(true);
        expect(events.some(h => h.type === 'enemyHit' && h.id === victim && h.kind === 'status')).toBe(true);
        const death = items.find(i => i.kind === 'burst' && i.x === e.pos.x && i.y === e.pos.y)!;
        const rec = recorder();
        paint(death, { ...rec.sink, now: state.clock.tick });
        fire = rec.pictures.some(p => p.frame === 'fx-fireball/blast' && p.alpha > 0);
        expect(rec.pictures.some(p => p.frame === 'fx-fireball/embers')).toBe(false);
        next = spawn(2.6, 500);
      }
      if (e.type === 'enemyHit' && e.id === next && e.weapon === blade && Math.cos(e.arrowWay!) < 0) {
        expect(items.some(i => i.kind === 'shape' && i.look === blade && i.state === 'live')).toBe(true);
        returns++;
      }
      if (e.type === 'weaponFired' && e.weapon === blade && e.beat === 'catch') caught = true;
    }
  }
  expect(caught).toBe(true);
  expect(returns).toBe(1);
  expect(fire).toBe(true);
});
