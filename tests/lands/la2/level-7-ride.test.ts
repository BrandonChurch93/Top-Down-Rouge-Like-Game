// The fighter's ride of the seventh level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
import { rideLimit } from '../../sim/integration/limits';
import { landLevel } from './level';

rideLimit();

/** The level's place in the second land's list, counted from nought: the seventh. No number of the game. */
const SEVENTH = 6;

/** The differences of the land's rule this level's ride shows today (level.ts): expected fails until the cure. */
landLevel(SEVENTH, ['D4']);
