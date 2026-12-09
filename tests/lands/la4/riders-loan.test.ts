// LAND 4, THE RIDERS' RIDE OF THE REVEAL LEVEL HOLDS NO LOAN (the team of Land 4; the cure is the riders'
// builder's, bots/).
// game-plan/GAME-PLAN-exact-rules.md l.67, E1: "Use the one reveal schedule ...: ... Iron Snares, Plague Mire,
// Cinder Hatchets, Rime Glaive, Saint's Ray and Storm Falcons at the third level of LA2 through LA7, in that
// order". l.69, E2: "On opening the first hand the scheduled unbought loan is a guaranteed legal new-weapon
// choice, with FOUND, before other draws." l.75, E5: "Before purchase, every later Ride on this reveal level
// lends it again; no other level lends it."
// THE CLAUSE HELD, one: the start the riders lay for a ride of this land's reveal level by a save that has
// bought nothing holds the level's loan, as the app lays it at Ride (src/app/core.ts: start.loan =
// loanAt(start.level, start.poolUnlocks)).
// WHY IT IS ASKED: the riders' table of that level (bots/run.mjs, bots/levels.mjs) is read as what a player
// of the plan's rider meets there; a probe of the same ride with and without the loan (tests/lands/la4/
// rides/read-LA4.3-none-loan.json against read-LA4.3.json, STATED) showed the first hand offer the lent
// weapon only with it: the riders' rides of the level are of a build no player of that level has.
// No number of the game is typed: the land is found by its code, the reveal level is the level of the land
// that the cards' own schedule (loanAt) lends on, and the weapon is that schedule's.
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47 of Dec 9, 2026, 3:41 PM MT: "a land head rides a round only
// green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan lines; whose cure it is):
// what it holds"; its row stands in tests/tools/skips.list.ts). The clause asserts what the plan asks and fails
// FOR ITS OWN REASON; no expect is loosened. THE OWNER OF THE CURE takes the mark and the row out in the sha of
// the cure: write `it` for `it.fails`; vitest reds the expected fail once the cure has made the clause hold.
import { describe, expect, it, vi } from 'vitest';
import { riderStart } from '../../../bots/riders';
import { loanAt } from '../../../src/sim/cards/index';
import { buildData, firstRideStart, levelId } from '../../../src/sim/index';
import type { DataId, LevelId } from '../../../src/sim/index';

/** The limit of one test of this file, of its own (the lead's rule (1) of Dec 4, 2026: a test that reads the data). */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

/** The land's code: a name of the data, no number of the game. */
const LAND = 'LA4';
const data = buildData();
const base = firstRideStart(data);

/** The level of the land the reveal schedule lends on to a save that has bought nothing, and what it lends. */
function reveal(): { level: LevelId; weapon: DataId } {
  const land = data.tables.levels.find((l) => (l.code ?? `LA${l.number}`) === LAND);
  if (!land) throw new Error(`The data holds no land ${LAND}`);
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const weapon = loanAt(level, base.poolUnlocks);
    if (weapon !== null) return { level, weapon };
  }
  throw new Error(`The reveal schedule lends on no level of ${LAND}`);
}

describe(`${LAND}: the riders' start of the reveal level lends the level's found weapon (GAME-PLAN-exact-rules.md l.67, l.69, l.75)`, () => {
  const { level, weapon } = reveal();

  it.fails('EXPECTED FAIL D2 (game-plan/GAME-PLAN-exact-rules.md l.67, l.69, l.75; the cure is of the riders builder, bots/riders.ts): the start of the rider with nothing bought on the reveal level of the land holds the loan of the weapon found there', () => {
    const start = riderStart('none', { level, view: base.view, modelWay: false, data });
    expect(loanAt(level, start.poolUnlocks)).toBe(weapon);
    expect(start.loan, `${level}: the riders' start holds the loan ${String(start.loan)}, the schedule lends ${String(weapon)}`).toBe(weapon);
  });
});
