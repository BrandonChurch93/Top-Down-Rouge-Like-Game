// The fighter's ride of the sixth level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
import { it } from 'vitest';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel } from './level';

rideLimit();

/** The level's place in the second land's list, counted from nought: the sixth. No number of the game. */
const SIXTH = 5;

/** The differences of the land's rule this level's ride shows today (level.ts): expected fails until the cure. */
landLevel(SIXTH, {
  D3: (held) => it.fails('EXPECTED FAIL D3 (game-plan/ENEMIES-behaviours.md l.519, ENEMIES-elites.md l.143; the cure is enemies_builder\'s): the land\'s rule, D3: no slowing patch is laid where another slowing patch still waits or stands', held, BED_MS),
  D4: (held) => it.fails('EXPECTED FAIL D4 (game-plan/ENEMIES-behaviours.md l.517, l.544; the cure is enemies_builder\'s): the land\'s rule, D4: no slowing patch laid before the field\'s clearing of a fight\'s warning waits or stands past it', held, BED_MS),
});
