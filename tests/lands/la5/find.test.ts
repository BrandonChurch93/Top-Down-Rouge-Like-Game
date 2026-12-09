// LAND 5, a difference of the ride from the plan: THE FIND OF THE LAND IS NOT LENT TO THE RIDERS.
//
// The plan: game-plan/GAME-PLAN-systems.md, the weapons table: the Rime Glaive is "Found, LA5 level 3";
// game-plan/GAME-PLAN-exact-rules.md l.67 (E1): "If not bought at Ride, add only that level's loan"; l.75
// (E5): "Before purchase, every later Ride on this reveal level lends it again". The rules' one function for
// it is the cards' (src/sim/cards/pool.ts, loanAt), "Whoever lays the run's start calls this once at Ride";
// the app does (src/app/core.ts, "start.loan = loanAt(start.level, start.poolUnlocks)").
//
// The ride: a rider of the plan's tables (bots/riders.ts, riderStart) starts LA5.3 with no loan, so no table
// of the land (tests/lands/la5/rides/) rode the level as a player of the app meets it: with the glaive in the
// run's pool. THE CURE IS THE RIDERS' BUILDER'S (bots/riders.ts or the makers of a ride's start).
//
// CURED (Dec 9, 2026) by the riders' builder in bots/riders.ts (his RIDERS-BF, 6b83ebfc, merged under the
// Land 5 line): riderStart lends the level's find as the app does. The clause below is a plain test again
// and its row is out of the kept list (the lead's R47); the mark and the row are lifted here, in the Land 5
// team's own folder, over his sha. What stood before: the riders of the tables started LA5.3 with no loan
// (this file held it red at b9dffb18).
//
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { firstRideStart } from '../../../src/sim/contract/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { REVEAL_SCHEDULE, loanAt } from '../../../src/sim/cards/pool';
import { RIDER_NAMES } from '../../../bots/plan';
import { riderStart } from '../../../bots/riders';
import { landData } from './ride';

const LAND = 5;
const FIND = 'Rime Glaive';

/** The id of the catalogue's row that shows this name. */
function idOf(shown: string): string {
  for (const group of Object.values(landData.tables.catalogue)) {
    for (const [id, row] of Object.entries(group.items)) if (row['Shown name']?.raw === shown) return id;
  }
  throw new Error(`The catalogue shows no ${shown}`);
}

describe('Land 5: the find (GAME-PLAN-systems.md, "Found, LA5 level 3"; GAME-PLAN-exact-rules.md l.67, l.75)', () => {
  const lent = REVEAL_SCHEDULE.filter((r) => r.level.startsWith(`LA${LAND}.`));

  it('the reveal schedule lends one weapon in the land, the Rime Glaive, on its third level', () => {
    expect(lent.map((r) => r.weapon)).toEqual([idOf(FIND)]);
    const third = landData.tables.levels.find((l) => l.number === LAND)!.levels[2]!;
    expect(lent[0]!.level).toBe(`LA${LAND}.${third.level}`);
  });

  it.each(RIDER_NAMES)('the rider %s of the tables starts the level of the find with its loan, as a Ride of the app does', (rider) => {
    const level = lent[0]!.level as LevelId;
    const start = riderStart(rider, { level, view: firstRideStart(landData).view, modelWay: false, data: landData });
    expect(loanAt(level, start.poolUnlocks)).toBe(idOf(FIND));
    expect(start.loan).toBe(loanAt(level, start.poolUnlocks));
  });
});
