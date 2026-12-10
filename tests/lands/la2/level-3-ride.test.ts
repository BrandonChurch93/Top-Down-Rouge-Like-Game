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

// THE RELIQUARY HART'S BRAMBLE CUTOFF IS NOT HELD ON THIS RIDE (the lines of the enemies' builder, by the
// named yes of this file's owner, the Land 2 team, of Dec 10, 2026, 12:26 AM MT). The fighter's ride of
// this level drew the card until the lead's ruling en22 of Dec 9, 2026 (game-plan/ENEMIES-elites.md l.21,
// "Only an actual rider kill drops the elite's reward") and draws none since. MEASURED by the enemies'
// builder on bf076112: one elite of this ride (enemy_la2_briar_thrall) is felled by another body's blast
// and leaves no chest now, so the ride has 6 chests for 7 and moves from there; the Hart is killed with no
// wall linked. signs.ts holds the card "on a ride that draws it": a ride that draws none holds nothing of
// it. The card stays held on the fighter's rides of the fifth and the seventh level
// (level-5-ride.test.ts, level-7-ride.test.ts), and, by the Land 2 team's word, on the roles' own beds
// (tests/sim/boss).
