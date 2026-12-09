// The kiter's ride of the fifth level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down; level-1-kiter.test.ts says why a second rider).
// One ride, on the real loop.
import { it } from 'vitest';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel } from './level';

rideLimit();

/** The level's place in the second land's list, counted from nought: the fifth. No number of the game. */
const FIFTH = 4;

/** The difference of the land's rule this ride shows today (level.ts): an expected fail until the cure. */
landLevel(FIFTH, {
  D4: (held) => it.fails('EXPECTED FAIL D4 (game-plan/ENEMIES-behaviours.md l.517, l.544; the cure is enemies_builder\'s): the land\'s rule, D4: no slowing patch laid before the field\'s clearing of a fight\'s warning waits or stands past it', held, BED_MS),
}, 'kiter');
