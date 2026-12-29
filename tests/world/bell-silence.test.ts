import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { clapperOwn } from '../../src/sim/boss/warlord-la3';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { StandRider } from '../sim/integration/bed';

it('ends an empty return march when the War Wolf rider clears the last guard, then releases the field', () => {
  const start = firstRideStart(), level = 'LA3.4';
  const sim = createSim({ ...start, level, firstRun: false, loadout: { ...start.loadout, mount: 'mount_war_wolf' } },
    20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const row = ctx.data.level(level), index = row.fights.findIndex(f => f.row.role === 'Warlord');
  state.fightsDone = row.fights.slice(0, index).map((_, i) => i);
  state.clock.wave = ctx.ticks(row.fights[index]!.atS) - 1;
  const scene = new SceneModel(), rider = new StandRider();
  const bells = () => scene.list(state, .5).filter(q => q.look === 'bank-bell').map(q => q.form);
  const kill = (enemyId: number) => modules.enemies.damage(state, ctx, {
    enemyId, amount: 100000, weapon: start.loadout.starter, crit: false,
  }).killed;
  const advance = (x: number) => {
    const events = sim.step(state.run.overlay ? rider.inputs(state) : [{ type: 'steer', x, y: 0 }]).events;
    scene.tick(state, events);
    return events;
  };
  for (let i = 0; i < ctx.ticks(30); i++) {
    advance(i % 96 < 48 ? STEER_GRID : -STEER_GRID);
    const f = state.boss;
    if (f?.stage !== 'fight' || clapperOwn(f).tolls !== 2) continue;
    const order = warlordOwn(f);
    if (order.inter?.part !== 'recovery') continue;
    const guards = state.enemies.filter(e => !e.gone && order.guards.some(g => g.id === e.id));
    expect(guards.length).toBeGreaterThan(0);
    for (const guard of guards) {
      expect(bells()).toEqual(['transfer', 'idle']);
      expect(guard.goTo).toEqual(order.guardsTo);
      expect(kill(guard.id)).toBe(true);
    }
    expect(bells()).toEqual(['idle', 'idle']);
    advance(-STEER_GRID);
    // The command ends without a bonus stand; the next step resumes the loop.
    expect(order.until).toBe(state.clock.tick);
    expect(f.open).toBe(false);
    advance(-STEER_GRID);
    expect(order.guardsTo).toBeNull();
    expect(order.inter).toBeNull();
    expect(f.open).toBe(false);
    expect(kill(f.enemyId)).toBe(true);
    const wave = state.clock.wave;
    for (let j = 0; j < ctx.ticks(2); j++) {
      expect(advance(STEER_GRID).some(e => e.type === 'riderHit')).toBe(false);
      expect(bells()).toHaveLength(0);
    }
    expect(state.fightsDone).toContain(index);
    expect(state.clock.wave).toBeGreaterThan(wave);
    return;
  }
  expect.fail('no return march');
});
