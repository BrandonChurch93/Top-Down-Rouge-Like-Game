// The bed's second run: a scripted steer on another seed, from firstRideStart() with the three single
// purchases bought (exact-rules C1, D6, G1), so that the revive prompt and the chest redraw are in a whole run.
import { BED_SEEDS, ScriptedRider, start } from './bed';
import { bedSuite } from './suite';
import { rideLimit } from './limits';

rideLimit();

bedSuite({
  name: `a scripted steer with the single purchases bought, seed ${BED_SEEDS[1]}`,
  seed: BED_SEEDS[1],
  rider: () => new ScriptedRider(BED_SEEDS[1]),
  start: { ...start, purchases: { extraReroll: true, chestRedraw: true, revive: true } },
});
