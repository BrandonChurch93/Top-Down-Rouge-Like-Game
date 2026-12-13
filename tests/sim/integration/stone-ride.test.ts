// The fighter's ride of the first level where the Briar Boggart fights, the maker of the standing stone: a
// barrier with no end (no-end-ride.ts says what is ridden, what is held and what is not). One ride, on the
// real loop.
import { rideLimit } from './limits';
import { noEndRide } from './no-end-ride';

rideLimit();

/** The card's name, the plan's own (game-plan/boss-cards/LA7-gloaming-glade.md l.33; src/sim/boss/breaker-la7.ts). */
const MAKER = 'Briar Boggart';
/**
 * The stone is the Boggart's ONE club (LA7-gloaming-glade.md l.36 "Its club is a broad grey standing slab",
 * l.37 "the stone carried in the right hand", l.48 "Overhead Smash (plants the stone)", l.41 "hauling the
 * stone"): it plants it, hauls it out and plants it again, and two never stand (row O1991).
 */
const ONE_STONE = true;

noEndRide(MAKER, ONE_STONE);
