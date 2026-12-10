// LAND 3, HELD (no difference): THE LAND'S FIND IN THE REAL LOOP.
// The plan: game-plan/GAME-PLAN-systems.md l.188 ("level 3 of lands 2 to 7: Iron Snares (LA2), Plague Mire
// (LA3) ...") and l.189 ("In every run of that level, until the weapon is bought, it is in that run's pool on
// loan, and the first hand offers it with a FOUND badge"); game-plan/GAME-PLAN-exact-rules.md l.67 (E1) and
// l.69 (E2: "On opening the first hand the scheduled unbought loan is a guaranteed legal new-weapon choice
// ... before other draws"); game-plan/GAME-PLAN-catalogue.md l.24 (the Store's "Reveal in LA3 level 3").
// Which weapon a level lends is held by tests/sim/cards/loan.test.ts and what the cards do with a loan by
// the cards' own tests. This file holds the land's own case in THE REAL LOOP, with the start laid as the app
// lays it at Ride (src/app/core.ts: `start.loan = loanAt(start.level, start.poolUnlocks)`). It was written
// when no ride of the bots laid a loan; since the round B2 (main 817cc4b7) the riders' start lays it by the
// same function (bots/riders.ts, `riderStart`), and this file stays the land's own hold of the first hand.
// The bed is laid at a view of 1 by name. Every number of the game is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { DataId, LevelId } from '../../../src/sim/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { HandCard } from '../../../src/sim/contract/index';
import { levels, unlockOf } from '../../../src/data/index';
import { REVEAL_SCHEDULE, loanAt } from '../../../src/sim/cards/index';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the plan): the least
 * the rule names. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = buildData();
const LAND = 'LA3';
const SEED = 20261209;
/** The land's levels, by the data. */
const LEVELS: LevelId[] = levels.filter((land) => land.code === LAND).flatMap((land) => land.levels.map((l) => `${land.code}.${l.level}` as LevelId));
/** What the reveal schedule finds in the land: the weapon and the level that lends it. */
const FINDS = REVEAL_SCHEDULE.filter((f) => LEVELS.includes(f.level));

/** The first hand of a ride of the level, laid with the loan given: the knight stands and his health is made whole each step. */
function firstHand(level: LevelId, loan: DataId | null): HandCard[] | null {
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false, fieldZoomStart: ZOOM_NONE, loan }, SEED, 'computer', buildModules());
  const { state, ctx } = sim;
  // PICK (no line of the plan; a length of the test's own): the ride is watched as long as the level's first
  // fight is away, by the data's own clock of it; a first hand comes long before (the tables of the rides).
  const span = ctx.ticks(data.level(level).fights[0]!.atS);
  for (let i = 0; i < span; i++) {
    state.rider.hp = state.rider.maxHp;
    for (const e of sim.step([]).events) if (e.type === 'handOpened') return e.cards;
  }
  return null;
}

describe(`Land 3: the land's find is lent on its level and offered first (GAME-PLAN-systems.md l.188, l.189; exact-rules E1, E2)`, () => {
  it('the schedule finds one weapon in the land, on the level the Store names for it', () => {
    expect(FINDS.length).toBe(1);
    const find = FINDS[0]!;
    const opens = unlockOf(find.weapon);
    expect(opens.kind).toBe('found');
    expect(`${opens.land}.${opens.level}`).toBe(find.level);
  });

  it('no other level of the land lends a weapon, and the find is lent no more once it is bought', () => {
    const find = FINDS[0]!;
    for (const level of LEVELS) expect(loanAt(level, []), level).toBe(level === find.level ? find.weapon : null);
    expect(loanAt(find.level, [find.weapon])).toBeNull();
  });

  it('in the real loop, with the start laid as the app lays it, the first hand offers the find as a guaranteed new weapon before the other draws', () => {
    const find = FINDS[0]!;
    const cards = firstHand(find.level, loanAt(find.level, []));
    expect(cards, 'a first hand opened before the first fight').not.toBeNull();
    const first = cards![0]!;
    expect(first.kind).toBe('weapon');
    expect(first.item).toBe(find.weapon);
    expect(first.isNew).toBe(true);
    expect(first.guaranteed).toBe(true);
    expect(cards!.filter((c) => c.item === find.weapon).length).toBe(1);
  });

  it('in the real loop with no loan in the start (a start as the bots lay it), the first hand does not hold the find', () => {
    const find = FINDS[0]!;
    const cards = firstHand(find.level, null);
    expect(cards, 'a first hand opened before the first fight').not.toBeNull();
    expect(cards!.some((c) => c.item === find.weapon)).toBe(false);
  });
});
