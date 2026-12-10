// The Marble Acolytes two fights of Land 8 call, in a ride of the land: they come in files under the land's
// rule, as their cards say (game-plan/boss-cards/LA8-dawnreach-terrace.md l.117, the Smoke-Chain Bearer:
// "the kit calls up to 3 Marble Acolytes each loop. On this fight they use the land rule, Geometric Formation,
// exactly as the behaviours file sets it: ... its 0.40 s neutral file cue before the file moves, ... files of up
// to three bodies 0.80 L apart, and release into their normal chase at `ColumnRelease`"; l.219, the Giant
// Marble Acolyte's Warcry Rally: "Called Acolytes: they carry the land rule as their regular does: the six
// arrive in files of up to three, 0.80 L apart; in a file they cannot attack"; l.220: "Its file counts in
// `LandRule.GeometricFormationCap`, as do the files of the Acolytes it calls"; and
// game-plan/ENEMIES-behaviours.md l.517: "arena helpers keep the plain attack unless the fight explicitly
// calls for the land variant": these two fights call for it; l.606: "Columns give a neutral broken ivory file
// bracket for their full visible `arrival_grace_s`").
//
// MEASURED Dec 9, 2026, BEFORE THE CURES, in rides of LA8.4, LA8.6, LA8.8 and LA8.10 by the test rider
// (tests/lands/la8/ride.ts, the riders' first seed): 54, 21, 15 and 15 Marble Acolytes were born as helpers,
// and every tell of the rule (the file's cue: the beat `tell` of the attack "Geometric Formation") was said
// of a regular: none of a helper. A file's word is written in a body's bag at its birth by the director for the waves alone
// (src/sim/director/file.ts, FILE_KEY); the rule reads it (src/sim/enemies/formation.ts, the land's own).
//
// No number of the game is typed here: the level is the land's first that holds a fight of both cards, by the
// data.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { FORMATION_CARRIERS, FORMATION_RULE } from '../../../src/sim/enemies/formation';
import { rideWatched } from './ride';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the
 * real loop"). PICK (no line of the plan): twice the least the rule names, as the riders' TWO_RIDES_MS
 * (tests/bots/limits.ts): the test rides a whole level of a late land.
 */
const RIDE_MS = 480_000;
vi.setConfig({ testTimeout: RIDE_MS });

/** The land of this folder, by its code in the plan's tables. */
const LAND = 'LA8';
/** The two fights whose cards call for the land's rule on their helpers (the card's headings, l.92 and l.209). */
const CALLERS = ['Smoke-Chain Bearer', 'Giant Marble Acolyte'] as const;

const { data } = makeFixture();
const mine: LevelData[] = levels
  .flatMap((land) => land.levels.map((l) => data.level(levelId({ land: land.number, level: l.level }))))
  .filter((l) => l.landCode === LAND);
/** The land's first level with a fight of each of the two. */
const level = mine
  .filter((l) => CALLERS.every((card) => l.fights.some((f) => f.card === card)))
  .reduce((a, b) => (b.level < a.level ? b : a));
/** The carrier of the file, as the data's id words it (src/sim/enemies/formation.ts, FORMATION_CARRIERS.file). */
const ACOLYTE = FORMATION_CARRIERS.file.toLowerCase().split(' ').join('_');

describe('Land 8: the Acolytes a fight calls come in files, in a ride of the land\'s first level with both such fights', () => {
  /** By the fight's card: the helpers of the carrier's body born in it, and those of them the file's cue was said of. */
  const born = new Map<string, Set<number>>(CALLERS.map((card) => [card, new Set<number>()]));
  const cued = new Map<string, Set<number>>(CALLERS.map((card) => [card, new Set<number>()]));
  let thrown: unknown = undefined;

  it('the level is ridden to its end, and each of the two fights calls Acolytes in it', () => {
    const ride = rideWatched(level.id, (events, state) => {
      const fight = state.boss;
      if (!fight) return;
      const mineBorn = born.get(fight.card);
      const mineCued = cued.get(fight.card);
      if (!mineBorn || !mineCued) return;
      for (const e of events) {
        if (e.type === 'enemySpawned' && e.form === 'helper' && e.body.endsWith(ACOLYTE)) mineBorn.add(e.id);
        if (e.type === 'attackBeat' && e.attack === FORMATION_RULE && e.beat === 'tell' && mineBorn.has(e.id)) mineCued.add(e.id);
      }
    });
    thrown = ride.thrown;
    expect(thrown).toBeNull();
    for (const card of CALLERS) expect(born.get(card)!.size, card).toBeGreaterThan(0);
  });

  /** The file's cue is said of an Acolyte a fight of this card called. */
  const cuedOf = (card: (typeof CALLERS)[number]): void => {
    expect(thrown).toBeNull();
    expect(born.get(card)!.size).toBeGreaterThan(0);
    expect(cued.get(card)!.size, `${born.get(card)!.size} Acolytes were called and the file's cue was said of none`).toBeGreaterThan(0);
  };

  // One place a caller, each under its own title: the two cures stand on two seams of two owners.
  // The Bearer's: cured Dec 9, 2026 (src/sim/boss/bombardier-la8.ts, `calls` and `called`, on the seam of
  // boss_roles_builder's e48cc4a8; src/sim/enemies/formation.ts, THE FILE A FIGHT CALLS): a plain test.
  it('the file\'s cue is said of the Acolytes the Smoke-Chain Bearer calls (a tell of the rule for a helper of the fight; game-plan/boss-cards/LA8-dawnreach-terrace.md l.117, game-plan/ENEMIES-behaviours.md l.517)', () => cuedOf(CALLERS[0]));
  it.fails('EXPECTED FAIL D6 (game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, l.220, game-plan/ENEMIES-behaviours.md l.517; the cure is the land\'s team\'s, in src/sim/enemies/formation.ts, on a seam of boss_builder\'s that is not built yet): the file\'s cue is said of the Acolytes the Giant Marble Acolyte calls (a tell of the rule for a helper of the fight)', () => cuedOf(CALLERS[1]));
});
