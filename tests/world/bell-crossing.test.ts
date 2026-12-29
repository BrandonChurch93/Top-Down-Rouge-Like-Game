import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { clapperOwn } from '../../src/sim/boss/warlord-la3';
import { harmlessAt, sentTo } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { paintBankBell } from '../../src/world/bank-bells';
import { fightOf } from '../sim/boss/role-helpers';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('lowers the destination bell on the last guard kill but keeps the open clapper until the Captain falls', () => {
  const { level, fight } = fightOf('Warlord', true, 3);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[fight]!.atS) - 1;
  const advance = () => scene.tick(state, sim.step(rider.inputs(state)).events);
  const bells = () => scene.list(state, 0).filter(q => q.look === 'bank-bell');
  const hit = (enemyId: number) => modules.enemies.damage(state, ctx, {
    enemyId, amount: 100000, weapon: 'fireball', crit: false,
  });
  for (let i = 0; i < 2000; i++) {
    advance();
    if (state.boss?.stage === 'fight' && clapperOwn(state.boss).window > state.clock.tick) break;
  }
  const f = state.boss!, bag = warlordOwn(f), part = bag.clapper;
  const guards = state.enemies.filter(e => bag.guards.some(g => g.id === e.id) && !e.gone && e.hp > 0);
  expect(guards.length).toBeGreaterThan(1);
  const hp = state.rider.hp;
  for (const g of guards) {
    expect(bells().map(q => q.form)).toEqual(['open', 'transfer']);
    expect(harmlessAt(g, state.clock.tick)).toBe(true);
    expect(sentTo(g)).toEqual(bag.inter!.guardsTo);
    expect(g.holdAttackUntil).toBeGreaterThan(state.clock.tick);
    expect(hit(g.id).killed).toBe(true);
    advance();
  }
  const remaining = bells();
  expect(remaining.map(q => q.form)).toEqual(['open', 'idle']);
  expect(state.enemies.find(e => e.id === part)?.targetable).toBe(true);
  const { parts, sink } = recorder();
  paintBankBell(remaining[0]!, sink);
  expect(parts.some(p => p.shape === 'sector')).toBe(true);
  expect(hit(f.enemyId).killed).toBe(true);
  for (let i = 0; i < 12; i++) {
    advance();
    expect(bells()).toHaveLength(0);
    expect(state.enemies.some(e => e.id === part && !e.gone && e.targetable)).toBe(false);
    expect(state.hazards.some(h => h.owner === 'boss' && h.phase !== 'spent')).toBe(false);
  }
  expect(state.rider.hp).toBe(hp);
});
