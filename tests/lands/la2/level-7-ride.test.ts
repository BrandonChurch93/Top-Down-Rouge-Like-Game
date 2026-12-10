// The fighter's ride of the seventh level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
import { rideLimit } from '../../sim/integration/limits';
import { landLevel } from './level';
import { brambleCutoff } from './signs';

rideLimit();

/** The level's place in the second land's list, counted from nought: the seventh. No number of the game. */
const SEVENTH = 6;

landLevel(SEVENTH);

/** The Reliquary Hart's signature, drawn on this ride (signs.ts says what is held and what is not). */
brambleCutoff(SEVENTH);
