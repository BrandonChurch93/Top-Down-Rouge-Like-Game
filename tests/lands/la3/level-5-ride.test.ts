// The fighter's ride of the fifth level of the third land, Blighted Mire (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
import { rideLimit } from '../../sim/integration/limits';
import { landLevel } from './level';

rideLimit();

/** The level's place in the third land's list, counted from nought: the fifth. No number of the game. */
const FIFTH = 4;

landLevel(FIFTH);
