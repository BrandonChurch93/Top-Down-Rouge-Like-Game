// The game's own registry (src/sim/index.ts, buildModules) hands a lord's fight to the lords' frame: level 10
// of each land, played through the modules as the game composes them and no hand of a test between, comes
// to its lord, and the fight that stands is a lord's. Before the registry named `lords` (main 7fcf9876) the
// boss module threw here on all eight ("is no fight the boss module holds"); the rides of this folder pass
// `boss: lords` by hand and could not see it. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../../src/sim/index';
import type { LevelId } from '../../../../src/sim/index';
import { hasLord } from '../../../../src/sim/boss/lords/frame';
import { isLordFight, lords } from '../../../../src/sim/boss/lords/index';
import { AwayRider } from '../../integration/bed';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = buildData();
const LANDS = [1, 2, 3, 4, 5, 6, 7, 8];

describe('the registry hands a lord\'s fight to the lords\' frame', () => {
  it('the boss module of buildModules() is `lords`, and every land has its lord', () => {
    expect(buildModules().boss).toBe(lords);
    for (const land of LANDS) expect(hasLord(land), `land ${land}`).toBe(true);
  });

  for (const land of LANDS) {
    it(`LA${land}.10 through buildModules(): the lord's warning runs out, the ring locks, the fight is a lord's`, () => {
      const id = `LA${land}.10` as LevelId;
      const level = data.level(id);
      const lordAt = level.fights.findIndex((x) => x.row.lord === true);
      expect(lordAt).toBeGreaterThanOrEqual(0);
      const sim = createSim({ ...firstRideStart(data), level: id, firstRun: false }, land, 'computer', buildModules());
      const state = sim.state;
      // The fights before his are done and the level's clock stands one tick before his: the test's one hand.
      state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < lordAt);
      state.clock.wave = sim.ctx.ticks(level.fights[lordAt]!.atS) - 1;
      const rider = new AwayRider(land, 'far');
      const cap = 2 * sim.ctx.ticks(data.number('lord_entry_warning_s'));
      let locked = false;
      for (let i = 0; i < cap && !locked; i += 1) {
        // The rider is kept alive: what is asked is the hand-over, not his ride.
        state.rider.hp = state.rider.maxHp;
        locked = sim.step(rider.inputs(state)).events.some((e) => e.type === 'ringLocked');
      }
      expect(locked).toBe(true);
      expect(state.boss !== null && isLordFight(state.boss)).toBe(true);
    });
  }
});
