import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { deathPainter } from '../../../src/world/effects/index';
import { recorder } from './run';

it.each([
  ['knight_lance', 'fx-rings/burst'],
  ['pyre_nova', 'fx-fireball/blast'],
  ['plague_mire', 'fx-rot/splash-'],
] as const)('paints the direct %s kill without a status tick or another attack', (weapon, frame) => {
  const start = firstRideStart();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [weapon],
    loadout: { ...start.loadout, starter: 'knight_lance' } }, 1, 'computer', buildModules());
  const { state, ctx, data } = sim;
  const lance = weapon === 'knight_lance';
  if (!lance) ctx.modules.cards.grant(state, ctx, weapon);
  const foe = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: lance ? 1.8 : -2, y: 0 }, hp: 1, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = data.stepHz * 2;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = deathPainter(key => frames[key]);
  const art = new Set<string>();
  let hits = 0, kills = 0;
  for (let n = 0; n < data.stepHz; n++) {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    for (const e of events) {
      if (e.type === 'enemyHit' && e.id === foe.id) hits++;
      if (e.type !== 'enemyKilled' || e.id !== foe.id) continue;
      expect(e.weapon).toBe(weapon);
      expect(e.burning).not.toBe(true);
      kills++;
    }
    const bursts = scene.list(state, 1).filter(i => i.kind === 'burst' && i.look === foe.body);
    expect(bursts.length).toBeLessThanOrEqual(1);
    for (const item of bursts) {
      const rec = recorder();
      paint(item, { ...rec.sink, now: state.clock.tick });
      for (const p of rec.pictures) if (p.alpha > 0) art.add(p.frame);
    }
  }
  expect([hits, kills]).toEqual([1, 1]);
  expect([...art]).toContainEqual(expect.stringContaining(frame));
  expect([...art].some(k => k.startsWith('fx-steel/'))).toBe(false);
});
