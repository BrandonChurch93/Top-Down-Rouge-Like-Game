// The fighter's ride of the seventh level of the third land, Blighted Mire (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
import { rideLimit } from '../../sim/integration/limits';
import { landLevel } from './level';

rideLimit();

/** The level's place in the third land's list, counted from nought: the seventh. No number of the game. */
const SEVENTH = 6;

landLevel(SEVENTH);
