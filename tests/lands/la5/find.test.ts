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
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47 by his mail ld5a of Dec 9, 2026, 3:42 PM MT: "a land head
// rides a round only green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan
// lines; whose cure it is): what it holds ...; each place has its row in tests/tools/skips.list.ts in the
// same sha ... The owner of the cure takes mark and row out in the sha of the cure"). It fails for its own
// reason: it asserts what the plan asks. TO LIFT IT: write `it` for `it.fails`, take EXPECTED FAIL and its
// brackets out of the name, and take its row out of the kept list; once the cure holds, vitest reds the
// expected fail until that is done.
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

  it.fails.each(RIDER_NAMES)('EXPECTED FAIL D2 (game-plan/GAME-PLAN-exact-rules.md l.67, l.75; the cure is riders_builder\'s): the rider %s of the tables starts the level of the find with its loan, as a Ride of the app does', (rider) => {
    const level = lent[0]!.level as LevelId;
    const start = riderStart(rider, { level, view: firstRideStart(landData).view, modelWay: false, data: landData });
    expect(loanAt(level, start.poolUnlocks)).toBe(idOf(FIND));
    expect(start.loan).toBe(loanAt(level, start.poolUnlocks));
  });
});
