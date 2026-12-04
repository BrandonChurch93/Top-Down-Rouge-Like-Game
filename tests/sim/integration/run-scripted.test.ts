// The bed's first run: a scripted steer on a fixed seed, from firstRideStart(). It is also played under the
// other order of module construction, and resumed from a save.
import { BED_SEEDS, ScriptedRider } from './bed';
import { bedSuite } from './suite';
import { rideLimit } from './limits';

rideLimit();

bedSuite({ name: `a scripted steer, seed ${BED_SEEDS[0]}`, seed: BED_SEEDS[0], rider: () => new ScriptedRider(BED_SEEDS[0]), more: true });
