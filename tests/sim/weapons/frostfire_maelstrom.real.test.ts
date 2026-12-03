// The Frostfire Maelstrom inside the real loop with the real enemies, director, rider, field and boss: a ride of the
// first level through createSim in which the fusion is owned from the start (at the rank cap, in the form
// 'fusion'), to the first fight and one checkpoint's time into it. What is asked: no throw; the damage the
// stats count for it stands within an order of size of its check row; the replay plays again equal.
// The ride is tests/sim/weapons/real_ride.ts. No number of the game is typed here.
// Each ride and its replay are a test apiece (the ride is asked for `SPLIT`), each within the same limit: a
// ride among a crowd and its replay each take the machine about as long. Every ask stands as it was.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { data, level } from '../integration/bed';
import { fusionRow } from './helper';
import { ORDER, RANK_CAP, SPLIT, replayed, ride } from './real_ride';
import type { Ride } from './real_ride';

const ID = 'frostfire_maelstrom';
/** A ride and its replay take seconds of the machine, not of the game: the test's own time limit, in milliseconds. */
const LIMIT = (level.lengthS + level.lengthS) * data.stepHz;

describe('The Frostfire Maelstrom in the real loop: the first level to the first fight and into it', () => {
  describe('owned as a fusion from the start', () => {
    let r: Ride | null = null;

    it('the ride', () => {
      r = ride(ID, RANK_CAP, 'fusion', SPLIT);
      expect(r.threw).toBeNull();
      // It came to the first fight, at or after the fight's time on the wave clock, and rode a checkpoint's time into it.
      expect(r.route).toBeNull();
      expect(r.fightAt).toBeGreaterThanOrEqual(level.fights[0]!.atS * data.stepHz);
      expect(r.endTick).toBe(r.fightAt + settingNumber('run_checkpoint_s') * data.stepHz);
      // The damage the stats count for it is the damage the events told of it.
      expect(r.dealt).toBeGreaterThan(0);
      expect(r.dealt).toBeCloseTo(r.told);
      // In the fight the knight rides at the boss, and the fusion strikes the boss's own body.
      expect(r.dealtInFight).toBeGreaterThan(0);
      expect(r.toBoss).toBeGreaterThan(0);
      // The row it began and ended at is the fusion's one row of the check.
      expect(r.rank).toBe(RANK_CAP);
      expect(r.startRow).toEqual(fusionRow(ID));
      expect(r.endRow).toEqual(fusionRow(ID));
      // Over the seconds in which it dealt any, its damage a second stands within an order of size of its row:
      // no less than its One target over ORDER, no more than its Crowd times ORDER.
      expect(r.perActiveSecond).toBeGreaterThanOrEqual(r.startRow.one / ORDER);
      expect(r.perActiveSecond).toBeLessThanOrEqual(r.endRow.crowd * ORDER);
    }, LIMIT);

    it('its replay', () => {
      replayed(r);
    }, LIMIT);
  });
});
