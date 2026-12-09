// The fighter's ride of the first level where the Briar Boggart fights, the maker of the standing stone: a
// barrier with no end (no-end-ride.ts says what is ridden, what is held and what is not). One ride, on the
// real loop.
import { rideLimit } from './limits';
import { noEndRide } from './no-end-ride';

rideLimit();

/** The card's name, the plan's own (game-plan/boss-cards/LA7-gloaming-glade.md l.33; src/sim/boss/breaker-la7.ts). */
const MAKER = 'Briar Boggart';

noEndRide(MAKER);
