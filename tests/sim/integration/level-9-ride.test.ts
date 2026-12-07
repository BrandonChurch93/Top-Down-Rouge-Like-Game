// The fighter's ride of the ninth level of the first land (level-ride.ts says what is ridden, what is held
// and what is not). One ride, on the real loop.
import { levelRide } from './level-ride';
import { rideLimit } from './limits';

rideLimit();

/** The level's place in the first land's list, counted from nought: the ninth. No number of the game. */
const NINTH = 8;

levelRide(NINTH);
