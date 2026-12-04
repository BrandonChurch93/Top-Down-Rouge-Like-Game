// The bed of the Sand Ridges' tests: the enemies' bed (driver.ts) with the contract's watch of a hazard that
// will be a solid held after every tick (R74; tests/sim/integration/solid-to-be.ts, solidFaults: "a live
// hazard of effect solid has a barrier of the field under it"). A ridge's hazard says effect 'solid'
// (ridges.ts), so a test that steps a bed in which a ridge is live with no crest raised under it is red at
// that step, whatever else it asks. The count of a file is printed once, at its end.
import { afterAll, expect } from 'vitest';
import { makeBed as plainBed } from './driver';
import type { Bed } from './driver';
import { newSolidFacts, newSolidWatch, solidFaults, solidLine } from '../integration/solid-to-be';

const total = newSolidFacts();
let beds = 0;
let steps = 0;

export function makeBed(seed?: number): Bed {
  const bed = plainBed(seed);
  const watch = newSolidWatch();
  const facts = newSolidFacts();
  const step = bed.step;
  beds += 1;
  bed.step = (n = 1, each) => {
    for (let i = 0; i < n; i += 1) {
      step(1, each);
      steps += 1;
      const before = { ...facts };
      const faults = solidFaults(bed.state, watch, facts);
      total.seen += facts.seen - before.seen;
      total.live += facts.live - before.live;
      total.bare += facts.bare - before.bare;
      expect(faults, faults.join('; ')).toEqual([]);
    }
  };
  return bed;
}

afterAll(() => {
  console.log(`SAND RIDGES, the watch of the solids to be (R74) after every tick of this file's beds: beds ${beds}, ticks ${steps};${solidLine(total)}`);
});
