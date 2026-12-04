// The bed's runs of kit/addenda/005-a-giants-loop.md (rule 7): two riders who, once a boss stands in its ring,
// only keep away from it. The bed prints the openings each meets, the length of the boss's loop between them,
// the helpers that stand and what hits him. The one pressed on the wall meets no Warcry Rally (the way-out check
// plays the plain attack in its stead): that is printed, and left to the boss's owner and the plan.
import { AwayRider, BED_SEEDS } from './bed';
import { giantFight } from './fight';
import { bedSuite } from './suite';
import { rideLimit } from './limits';

rideLimit();

bedSuite({ name: `a rider who keeps as far from a boss as its ring lets him, seed ${BED_SEEDS[1]}`, seed: BED_SEEDS[1], rider: () => new AwayRider(BED_SEEDS[1], 'far'), also: (run) => giantFight(run, true) });
bedSuite({ name: `a rider who steers straight away from a boss, seed ${BED_SEEDS[1]}`, seed: BED_SEEDS[1], rider: () => new AwayRider(BED_SEEDS[1], 'straight'), also: (run) => giantFight(run, false) });
