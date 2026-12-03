// Stormward Snares inside the real loop with the real enemies, director, rider, field and boss: a ride of the
// first level through createSim in which the fusion is owned from the start (at the rank cap, in the form
// 'fusion'), to the first fight and one checkpoint's time into it. What is asked: no throw; the damage the
// stats count for it stands within an order of size of its check row; the replay plays again equal. The boss's
// own body is not asked of this ride (see the test).
// The ride is tests/sim/weapons/real_ride.ts. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { data, level } from '../integration/bed';
import { fusionRow } from './helper';
import { ORDER, RANK_CAP, ride } from './real_ride';

const ID = 'stormward_snares';
/** A ride and its replay take seconds of the machine, not of the game: the test's own time limit, in milliseconds. */
const LIMIT = (level.lengthS + level.lengthS) * data.stepHz;

describe('Stormward Snares in the real loop: the first level to the first fight and into it', () => {
  it('owned as a fusion from the start', () => {
    const r = ride(ID, RANK_CAP, 'fusion');
    expect(r.threw).toBeNull();
    // It came to the first fight, at or after the fight's time on the wave clock, and rode a checkpoint's time into it.
    expect(r.route).toBeNull();
    expect(r.fightAt).toBeGreaterThanOrEqual(level.fights[0]!.atS * data.stepHz);
    expect(r.endTick).toBe(r.fightAt + settingNumber('run_checkpoint_s') * data.stepHz);
    // The damage the stats count for it is the damage the events told of it.
    expect(r.dealt).toBeGreaterThan(0);
    expect(r.dealt).toBeCloseTo(r.told);
    // In the fight the knight rides at the boss and the snares fall in a line behind him (BALANCE-weapons.md
    // l.1106, l.1108, "Fixed pattern behind the knight"), away from the boss, which is alone on the field.
    // Whether a snare springs on it hangs on where the knight comes to stand: on main d396035 the nearest
    // snare lay just short of the boss's hurt circle and the fusion dealt nothing in the fight; on main
    // fa0ae7a1, with the rider's rules of t22, it struck the boss (work/reports/weapons_helper.md). So no
    // damage in the fight and none to the boss is asked of this ride, either way. That a boss on a snare
    // takes the snap, the bolt and its returns is held in stormward_snares.test.ts.
    // The row it began and ended at is the fusion's one row of the check.
    expect(r.rank).toBe(RANK_CAP);
    expect(r.startRow).toEqual(fusionRow(ID));
    expect(r.endRow).toEqual(fusionRow(ID));
    // Over the seconds in which it dealt any, its damage a second stands within an order of size of its row:
    // no less than its One target over ORDER, no more than its Crowd times ORDER.
    expect(r.perActiveSecond).toBeGreaterThanOrEqual(r.startRow.one / ORDER);
    expect(r.perActiveSecond).toBeLessThanOrEqual(r.endRow.crowd * ORDER);
    // The replay plays again equal, checkpoint by checkpoint.
    expect(r.replay).not.toBeNull();
    expect(r.replay!.checkpoints).toBeGreaterThan(0);
    expect(r.replay!.difference).toBeNull();
    expect(r.replay!.equal).toBe(true);
  }, LIMIT);
});
