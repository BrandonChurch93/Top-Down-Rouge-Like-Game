import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { taughtBodies } from '../../../src/sim/director/index';
import { BED_SEEDS, data, level, start } from '../integration/bed';

it('keeps the first dive airborne and the round progress when rank three speeds up the flock', () => {
  const item = 'storm_falcons';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: item } },
    BED_SEEDS[0], 'computer', buildModules());
  const { state, ctx, modules } = sim;
  modules.cards.grant(state, ctx, item);
  const foe = modules.enemies.spawn(state, ctx, { body: taughtBodies(data, level)[0]!.id, form: 'regular',
    pos: { x: state.rider.pos.x + 6, y: state.rider.pos.y }, hpMult: 1, hp: 500, slot: -1 });
  const periods = settingNumbers('w_falcons_dive_s');
  const old = ctx.ticks(periods[1]!), faster = ctx.ticks(periods[2]!);
  const change = state.clock.tick + 17;
  const fires: number[] = [], hits: number[] = [];
  for (let i = 0; i < old && fires.length < 3; i++) {
    if (state.clock.tick + 1 === change) modules.cards.grant(state, ctx, item);
    const { events } = sim.step([]);
    for (const e of events) {
      if (e.type === 'weaponFired' && e.weapon === item && e.beat === 'fire') fires.push(state.clock.tick);
      if (e.type === 'enemyHit' && e.weapon === item && e.id === foe.id) {
        hits.push(state.clock.tick);
        // Only the second bird launched with rank three's Shock.
        expect(foe.shown?.includes('shock') ?? false).toBe(hits.length === 2);
      }
    }
  }
  expect(hits).toHaveLength(2);
  expect(hits[0]!).toBeGreaterThan(change);
  expect(hits[0]!).toBeLessThan(fires[1]!);
  const nextRound = change + Math.ceil((fires[0]! + old - change) * faster / old);
  expect(fires).toEqual([fires[0], nextRound - faster + Math.floor(faster / 2), nextRound]);
});
