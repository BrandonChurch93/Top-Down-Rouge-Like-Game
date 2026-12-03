// The Blight Curse inside the real loop with the real enemies, director, rider, field and boss: a ride of the
// first level through createSim in which the weapon is owned from the start (once at rank 1, once at its
// evolved form), to the first fight and one checkpoint's time into it. What is asked: no throw; the damage the
// stats count for it stands within an order of size of its check row; the replay plays again equal.
// The ride is tests/sim/weapons/real_ride.ts. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { data, level } from '../integration/bed';
import { ORDER, RANK_CAP, ride } from './real_ride';
import type { Ride } from './real_ride';

const ID = 'blight_curse';
/** A ride and its replay take seconds of the machine, not of the game: the test's own time limit, in milliseconds. */
const LIMIT = (level.lengthS + level.lengthS) * data.stepHz;

function whole(r: Ride): void {
  expect(r.threw).toBeNull();
  // It came to the first fight, at or after the fight's time on the wave clock, and rode a checkpoint's time into it.
  expect(r.route).toBeNull();
  expect(r.fightAt).toBeGreaterThanOrEqual(level.fights[0]!.atS * data.stepHz);
  expect(r.endTick).toBe(r.fightAt + settingNumber('run_checkpoint_s') * data.stepHz);
  // The damage the stats count for it is the damage the events told of it.
  expect(r.dealt).toBeGreaterThan(0);
  expect(r.dealt).toBeCloseTo(r.told);
  // In the fight the knight rides at the boss, and the weapon strikes the boss's own body.
  expect(r.dealtInFight).toBeGreaterThan(0);
  expect(r.toBoss).toBeGreaterThan(0);
  // Over the seconds in which it dealt any, its damage a second stands within an order of size of its check
  // rows: no less than the One target of the row it began at over ORDER, no more than the Crowd of the row it
  // ended at times ORDER.
  expect(r.perActiveSecond).toBeGreaterThanOrEqual(r.startRow.one / ORDER);
  expect(r.perActiveSecond).toBeLessThanOrEqual(r.endRow.crowd * ORDER);
  // The replay plays again equal, checkpoint by checkpoint.
  expect(r.replay).not.toBeNull();
  expect(r.replay!.checkpoints).toBeGreaterThan(0);
  expect(r.replay!.difference).toBeNull();
  expect(r.replay!.equal).toBe(true);
}

describe('the Blight Curse in the real loop: the first level to the first fight and into it', () => {
  it('owned at rank 1 from the start', () => {
    const r = ride(ID, 1, 'base');
    whole(r);
    // Below its evolved form the Curse bursts into nothing.
    expect(r.curse.bursts).toBe(0);
  }, LIMIT);

  it('owned at its evolved form from the start', () => {
    const r = ride(ID, RANK_CAP, 'evolved');
    whole(r);
    expect(r.rank).toBe(RANK_CAP);
    expect(r.endRow.label).toBe('Evolved');
    // (b) The Blight Curse at a boss warning: the field clearing is not read as deaths of cursed bodies.
    // Every Pestilence burst of the ride was born of a body the events told killed (enemyKilled) or of a boss;
    // the clearing took cursed bodies off the field, and not one of them burst.
    expect(r.curse.clearings).toBeGreaterThan(0);
    expect(r.curse.cleared).toBeGreaterThan(0);
    expect(r.curse.clearedCursed).toBeGreaterThan(0);
    expect(r.curse.bursts).toBeGreaterThan(0);
    expect(r.curse.ofNeither).toBe(0);
    expect(r.curse.ofKilled + r.curse.ofBoss).toBe(r.curse.bursts);
  }, LIMIT);
});
