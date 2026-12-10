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
// THE FORM (the lead's ruling R60 of Dec 9, 2026, 5:23 PM MT: "the test is written anew so that it drives its
// own case and leans on no one ride"): each of the two fights itself is ridden on the real loop, on both bed
// seeds, by the test's hand of ./hand.ts (the fights before written down as done, the wave clock set one tick
// before the fight's mark, the knight's levels and health; all said there). The test rode a whole level
// before, and stood on what one ride of the minutes before the fights happened to bring.
//
// No number of the game is typed here: the level is the land's first that holds a fight of both cards, by the
// data.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId, makeFixture } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { FORMATION_CARRIERS, FORMATION_RULE } from '../../../src/sim/enemies/formation';
import { BED_SEEDS, HAND_MS, rideFight } from './hand';

vi.setConfig({ testTimeout: HAND_MS });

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

/** Each fight of the two cards in the level, on each seed of the bed. */
const cases = CALLERS.flatMap((card) => level.fights.map((f, i) => ({ card: f.card, fight: i })).filter((f) => f.card === card))
  .flatMap((f) => BED_SEEDS.map((seed) => ({ ...f, level: level.id, seed })));

interface Ridden { began: number; over: boolean; born: number; cued: number }
const kept = new Map<string, Ridden>();
/** One fight ridden, once: the helpers of the carrier's body born in it, and those of them the file's cue was said of. */
function ridden(c: (typeof cases)[number]): Ridden {
  const key = `${c.fight} ${c.seed}`;
  const was = kept.get(key);
  if (was) return was;
  const born = new Set<number>();
  const cued = new Set<number>();
  const ride = rideFight(c.level, c.fight, c.seed, (events) => {
    for (const e of events) {
      if (e.type === 'enemySpawned' && e.form === 'helper' && e.body.endsWith(ACOLYTE)) born.add(e.id);
      if (e.type === 'attackBeat' && e.attack === FORMATION_RULE && e.beat === 'tell' && born.has(e.id)) cued.add(e.id);
    }
  });
  const out: Ridden = { began: ride.began, over: ride.over, born: born.size, cued: cued.size };
  kept.set(key, out);
  return out;
}

describe('Land 8: the Acolytes a fight calls come in files, in the two such fights of the land\'s first level with both, ridden by the test\'s hand on both bed seeds', () => {
  it.each(cases)('$card, seed $seed: the fight is fought to its end and calls Acolytes in it', (c) => {
    const ride = ridden(c);
    expect(ride.began).toBeGreaterThanOrEqual(0);
    expect(ride.over).toBe(true);
    expect(ride.born).toBeGreaterThan(0);
  });

  /** The file's cue is said of an Acolyte a fight of this card called: in each of its fights, on each seed. */
  const cuedOf = (card: (typeof CALLERS)[number]): void => {
    const mine = cases.filter((c) => c.card === card);
    expect(mine.length).toBeGreaterThan(0);
    for (const c of mine) {
      const ride = ridden(c);
      expect(ride.born, `seed ${c.seed}`).toBeGreaterThan(0);
      expect(ride.cued, `seed ${c.seed}: ${ride.born} Acolytes were called and the file's cue was said of none`).toBeGreaterThan(0);
    }
  };

  // One place a caller, each under its own title: the two cures stand on two seams of two owners.
  // The Bearer's: cured Dec 9, 2026 (src/sim/boss/bombardier-la8.ts, `calls` and `called`, on the seam of
  // boss_roles_builder's e48cc4a8; src/sim/enemies/formation.ts, THE FILE A FIGHT CALLS): a plain test.
  it('the file\'s cue is said of the Acolytes the Smoke-Chain Bearer calls (a tell of the rule for a helper of the fight; game-plan/boss-cards/LA8-dawnreach-terrace.md l.117, game-plan/ENEMIES-behaviours.md l.517)', () => cuedOf(CALLERS[0]));
  // The giant's: D6, the keeper's row O2391, cured Dec 10, 2026 (the contract's seam landRuleCalled, told by
  // the boss in callHelpers; the door's fifth word in the enemies' module; src/sim/enemies/formation.ts,
  // THE FILES A GIANT CALLS): a plain test.
  it('the file\'s cue is said of the Acolytes the Giant Marble Acolyte calls (a tell of the rule for a helper of the fight; game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, l.220, game-plan/ENEMIES-behaviours.md l.517)', () => cuedOf(CALLERS[1]));
});
