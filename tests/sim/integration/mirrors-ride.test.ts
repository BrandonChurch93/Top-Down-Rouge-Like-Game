// The fighter's ride of the first level where the Jackal Sun-Archer fights, the maker of the two mirrors:
// barriers with no end (no-end-ride.ts says what is ridden, what is held and what is not). One ride, on the
// real loop.
import { rideLimit } from './limits';
import { noEndRide } from './no-end-ride';

rideLimit();

/** The card's name, the plan's own (game-plan/boss-cards/LA4-scorched-wastes.md l.51; src/sim/boss/marksman-la4.ts). */
const MAKER = 'Jackal Sun-Archer';

noEndRide(MAKER);
