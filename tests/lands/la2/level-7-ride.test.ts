// The fighter's ride of the seventh level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
import { it } from 'vitest';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel } from './level';
import { brambleCutoff } from './signs';

rideLimit();

/** The level's place in the second land's list, counted from nought: the seventh. No number of the game. */
const SEVENTH = 6;

/** The differences of the land's rule this level's ride shows today (level.ts): expected fails until the cure. */
landLevel(SEVENTH, {
  D4: (held) => it.fails('EXPECTED FAIL D4 (game-plan/ENEMIES-behaviours.md l.517, l.544; the cure is enemies_builder\'s): the land\'s rule, D4: no slowing patch laid before the field\'s clearing of a fight\'s warning waits or stands past it', held, BED_MS),
});

/** The Reliquary Hart's signature, drawn on this ride (signs.ts says what is held and what is not). */
brambleCutoff(SEVENTH);
