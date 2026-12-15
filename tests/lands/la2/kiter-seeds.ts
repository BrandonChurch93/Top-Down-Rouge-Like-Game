// THE SEEDS OF THE KITER'S RIDES OF LAND 2 THAT ARE RIDDEN ON MORE THAN THE BED'S FIRST (level-1-kiter.test.ts
// and level-7-kiter.test.ts; the lead's rulings en80 of 11:36 PM MT, Dec 11, 2026 and en82 of 12:29 AM MT,
// Dec 12: "The two tests of tests/lands/la2 are restated on the eight seeds ...: of any one ride no less than
// all 16 of main's show, and the Clear asked as a count"; "(b) LA2.1: the Clear counted and printed over the
// bed of 24 seeds, the riders' eight carried on to 22, the bound named once as a count of the test bed, the
// floor one Clear").
// WHY MORE THAN ONE SEED (the riders' builder's reading of the kiter in Land 2, work/reports/riders_builder.md,
// section RIDERS-CA: 320 rides, ten levels, eight seeds, two views, two srcs): the kiter is the bed's own
// (tests/sim/integration/bed.ts, EveryTickRider), kept alive, with the greatsword and what his hands give him;
// whether he ends a level of this land before the bed's cap hangs on his seed more than on the game's rules.
// One ride a level told a seed from a rule no better than chance.
// THE SEEDS ARE NOT PICKED: the bed's first, and then the whole numbers from nought in their order, as the
// riders' builder's table has them (the bed's first, then nought to six); the longer bed carries the same
// order on. Both counts are counts of the test bed, not of the game.
import { SEED } from './ride';

const ONE = 1;
/** The seeds each ride of which is held whole: the count of a riders' table of the house (eight seeds a level). */
const HELD = 8;
/** The seeds of the bed over which a level's Clears are counted: the eight carried on, to the whole number 22. */
const COUNTED_OVER = 24;

/** The bed's first seed and then the whole numbers from nought, `count` seeds in all. */
const seedsOf = (count: number): number[] => [SEED, ...Array.from({ length: count - ONE }, (_, k) => k)];

/** The eight seeds of the kiter's rides, each held whole. */
export const KITER_SEEDS: readonly number[] = seedsOf(HELD);
/** The eight, each with its name for a test's title. */
export const KITER_RIDES: readonly { seed: number; name: string }[] = KITER_SEEDS.map((seed) => ({ seed, name: `seed ${seed}` }));
/** The seeds a level's Clears are counted over: the eight first, in the same order. */
export const CLEAR_SEEDS: readonly number[] = seedsOf(COUNTED_OVER);
