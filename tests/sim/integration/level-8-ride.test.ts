// The fighter's ride of the eighth level of the first land (level-ride.ts says what is ridden, what is held
// and what is not). One ride, on the real loop.
import { levelRide } from './level-ride';
import { rideLimit } from './limits';

rideLimit();

/** The level's place in the first land's list, counted from nought: the eighth. No number of the game. */
const EIGHTH = 7;

levelRide(EIGHTH);
