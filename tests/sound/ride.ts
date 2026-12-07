// A whole run of the first level on the modules of today, for the sound's counts: the events it sends, in
// order. The riders of the integration bed steer it (tests/sim/integration/bed.ts); the seeds are the bed's.
import { buildModules, createSim } from '../../src/sim/index';
import type { SimEvent } from '../../src/sim/index';
import { BED_SEEDS, CAP_STEPS, EveryTickRider, ScriptedRider, start } from '../sim/integration/bed';
import { rideBegun } from './read';

export { BED_SEEDS, start };

export interface Ride {
  events: SimEvent[];
  ended: boolean;
}

export function ride(seed: number, everyTick: boolean): Ride {
  rideBegun();
  const sim = createSim(start, seed, 'computer', buildModules());
  const rider = everyTick ? new EveryTickRider(seed) : new ScriptedRider(seed);
  const events: SimEvent[] = [];
  let ended = false;
  for (let step = 0; step < CAP_STEPS && !ended; step++) {
    const report = sim.step(rider.inputs(sim.state));
    for (const event of report.events) {
      events.push(event);
      if (event.type === 'runEnded') ended = true;
    }
  }
  return { events, ended };
}
