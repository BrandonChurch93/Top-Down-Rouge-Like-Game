// The bed's third run: the riders' kind of input, a new steer every tick, from firstRideStart().
import { BED_SEEDS, EveryTickRider } from './bed';
import { giantFight } from './fight';
import { bedSuite } from './suite';
import { rideLimit } from './limits';

rideLimit();

bedSuite({ name: `a new steer every tick, seed ${BED_SEEDS[0]}`, seed: BED_SEEDS[0], rider: () => new EveryTickRider(BED_SEEDS[0]), also: (run) => giantFight(run, true) });
