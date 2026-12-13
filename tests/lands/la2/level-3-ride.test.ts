// The fighter's ride of the third level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
//
// THE PLAN AGAINST THIS RIDE (the land team's reading; the ride is the one above, ridden once a process):
// - THE LAND'S FIND IS LENT ON ITS THIRD LEVEL (game-plan/GAME-PLAN-exact-rules.md l.67, E1: "Iron Snares,
//   Plague Mire, ... at the third level of LA2 through LA7, in that order ... If not bought at Ride, add only
//   that level's loan"; l.69, E2: "On opening the first hand the scheduled unbought loan is a guaranteed
//   legal new-weapon choice ... before other draws"; game-plan/GAME-PLAN-catalogue.md l.23, the weapon's
//   row: "Reveal in LA2 level 3"). The ride's start carries the loan as the app lays it at Ride (ride.ts,
//   startOf: the cards' own loanAt, for a save that bought none). Held on what the ride shows: the reveal
//   schedule of the data lends one weapon on this level and on no other level of the land; the ride's start
//   names it; the first hand the ride opened holds it; and it is the weapon whose row of the catalogue
//   names this level.
import { describe, expect, it } from 'vitest';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/index';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel, rideOf } from './level';
import { brambleCutoff } from './signs';
import { land, levelAt, startOf } from './ride';

rideLimit();

/** The level's place in the second land's list, counted from nought: the third. No number of the game. */
const THIRD = 2;
const NONE = 0;
const ONE = 1;

landLevel(THIRD);

describe('the plan against the ride of the third level: the land\'s found weapon is lent here, and the first hand holds it', () => {
  it('the schedule lends one weapon on this level and on no other of the land; the start names it and the first hand offers it', () => {
    const { level, seen } = rideOf(THIRD);
    const ofLand = REVEAL_SCHEDULE.filter((r) => land.levels.some((_, place) => levelAt(place).id === r.level));
    expect(ofLand.map((r) => r.level)).toEqual([level.id]);
    const lent = ofLand[NONE]!.weapon;
    expect(startOf(level).loan).toBe(lent);
    for (let place = NONE; place < land.levels.length; place += ONE) {
      if (place !== THIRD) expect(startOf(levelAt(place)).loan, `${levelAt(place).id} lends nothing`).toBeNull();
    }
    const first = seen.hands[NONE];
    console.log(`  ${level.id}: the schedule lends ${String(lent)}; ${seen.hands.length} hands seen, the first on tick ${first?.tick ?? 'none'} holding ${first?.items.map(String).join(', ') ?? 'nothing'}; hands that held the loan: ${seen.hands.filter((h) => h.items.includes(lent)).length}`);
    expect(first, 'the ride opened a hand').toBeDefined();
    expect(first!.items).toContain(lent);
  }, BED_MS);
});

/**
 * The Reliquary Hart's signature on this ride: every R1 it plays here is the linked wall or the plain spill
 * (signs.ts says what is held of each and what is not; the log says how many of each this ride drew). The
 * case asks no wall of the ride (signs.ts, the PICK of boss-cards/LA2-blackwood-weald.md l.168), so it
 * stands on this level whichever the ride draws.
 */
brambleCutoff(THIRD);
