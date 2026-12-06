// THE FIELD ZOOM'S RATE ON A RIDE (kit/addenda/031, rules 1 and 5: in the field the value never falls, and
// it goes toward the wider "by no more than `field_zoom_rate_per_s` a second"). On the REAL modules, the
// bed's first seed and the bed's rider of every tick: from one world tick to the next, before the ride's
// first fight, the view's zoom does not stray by the contract's guard (fieldZoomRateStrays), at every row
// of the data's list a ride may carry. The bed asks the same of every ride it rides (bed.ts, stateFaults).
// The length ridden is the level's first quarter mark, read from the data, in calls of the loop: the loop
// has a bound whatever the gate does.
// This test is about the view: every start value is a row of the data's own list; no figure of a view is typed.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, createSim, fieldZoomRateStrays, ticksOf } from '../../../src/sim/index';
import { CHOICES, CLOSER } from '../contract/field-zoom-data';
import { BED_SEEDS, EveryTickRider, data, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

const SEED = BED_SEEDS[0];
const CALLS = ticksOf(level.quarterMarksS[0]!);

interface Ridden { worldTicks: number; rises: number; strays: string[]; first: number; last: number; fought: boolean }

/** A ride that carries `row` as its start value: the view's zoom of each world tick against the one before, until a fight stands. */
function ridden(row: number): Ridden {
  const sim = createSim({ ...start, fieldZoomStart: row }, SEED, 'computer', buildModules(), { data });
  const rider = new EveryTickRider(SEED);
  const out: Ridden = { worldTicks: 0, rises: 0, strays: [], first: sim.state.view.zoom, last: sim.state.view.zoom, fought: false };
  for (let call = 0; call < CALLS; call++) {
    const was = sim.state.view.zoom;
    const tick = sim.state.clock.tick;
    sim.step(rider.inputs(sim.state));
    if (sim.state.boss !== null) out.fought = true;
    if (out.fought) break;
    const now = sim.state.view.zoom;
    if (sim.state.clock.tick !== tick) {
      out.worldTicks += 1;
      if (now > was) out.rises += 1;
      if (fieldZoomRateStrays(was, now, data)) out.strays.push(`tick ${sim.state.clock.tick}: from ${was} to ${now}`);
    }
    out.last = now;
  }
  return out;
}

describe('the field zoom\'s rate on a ride of the real modules', () => {
  for (const row of CHOICES) {
    it(`a ride that starts at the row ${row} of the data's list: the view's zoom never falls and never rises faster than the rate`, () => {
      const ride = ridden(row);
      expect(ride.first).toBe(row);
      expect(ride.worldTicks).toBeGreaterThan(0);
      expect(ride.strays).toEqual([]);
      expect(ride.last).toBeGreaterThanOrEqual(row);
      expect(ride.last).toBeLessThanOrEqual(ZOOM_NONE);
      // At the window itself there is no way left to go; closer than it, the ride of a quarter widens.
      if (row === ZOOM_NONE) expect(ride.rises).toBe(0);
      console.log(`FIELD ZOOM RATE: start ${row}: ${ride.worldTicks} world ticks, ${ride.rises} rises, from ${ride.first} to ${ride.last}, strays ${ride.strays.length}, a fight stood: ${ride.fought}`);
    });
  }

  it('the closest row widens within the first quarter: the rule had a way to go and went some of it, so the guard had something to judge', () => {
    const ride = ridden(CLOSER);
    expect(ride.rises).toBeGreaterThan(0);
    expect(ride.last).toBeGreaterThan(CLOSER);
  });
});
