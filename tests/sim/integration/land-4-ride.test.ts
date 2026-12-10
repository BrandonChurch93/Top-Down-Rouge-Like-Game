// The fighter's ride of the first level of the fourth land (level-ride.ts says what is ridden, what is held
// and what is not). One ride, on the real loop.
import { levelRide } from './level-ride';
import { rideLimit } from './limits';

rideLimit();

/** The level's place in its land's list, counted from nought: the first. No number of the game. */
const FIRST = 0;
/** The land's place in the data's list of lands, counted from nought: the fourth. No number of the game. */
const LAND = 3;

levelRide(FIRST, LAND);
