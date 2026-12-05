// The field zoom moves no hash by itself (the lead's order of Dec 5, 2026, 1:06 PM MT, (1): "with
// field_zoom_start 1.00 every ride hashes as today, held by ONE test"). On the REAL modules, the bed's first
// seed and the bed's rider of every tick (he steers, answers each hand and each chest): a ride whose data
// says the field's start value is the window itself hashes call for call as a ride whose data holds no such
// setting. So whatever a later rev moves in a ride at a closer
// start is the closer view's doing and nothing else's. Beside it: a closer start stands in the state the
// first spawn reads, and is hashed. The length ridden is the level's first quarter mark, read from the data,
// in calls of the loop: a call under a closed gate is a call too, so the ride ends whatever the gate does.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, createSim, hashState, ticksOf } from '../../../src/sim/index';
import type { SimData } from '../../../src/sim/index';
import { CLOSE, withFieldZoom } from '../contract/field-zoom-data';
import { BED_SEEDS, EveryTickRider, data, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

const SEED = BED_SEEDS[0];
const CALLS = ticksOf(level.quarterMarksS[0]!);

interface Ridden { hashes: string[]; ticks: number; bodies: number }

function ridden(d: SimData | undefined): Ridden {
  const sim = d === undefined ? createSim(start, SEED, 'computer', buildModules()) : createSim(start, SEED, 'computer', buildModules(), { data: d });
  const rider = new EveryTickRider(SEED);
  const out: Ridden = { hashes: [hashState(sim.state)], ticks: 0, bodies: 0 };
  for (let call = 0; call < CALLS; call++) {
    sim.step(rider.inputs(sim.state));
    out.hashes.push(hashState(sim.state));
    out.bodies = Math.max(out.bodies, sim.state.enemies.length);
  }
  out.ticks = sim.state.clock.tick;
  return out;
}

describe('the field zoom at the window itself moves no hash of a ride', () => {
  it('a ride on the data as it stands and one whose data says a start value of ZOOM_NONE hash the same at every call', () => {
    const asMade = ridden(undefined);
    const atNone = ridden(withFieldZoom({ start: ZOOM_NONE }, data));
    expect(asMade.hashes.length).toBe(CALLS + 1);
    expect(atNone.hashes.length).toBe(asMade.hashes.length);
    const first = asMade.hashes.findIndex((h, i) => h !== atNone.hashes[i]);
    expect(first, 'the first call the two rides part at').toBe(-1);
    // The ride is a ride: the world went on and bodies stood in it.
    expect(asMade.ticks).toBeGreaterThan(0);
    expect(asMade.bodies).toBeGreaterThan(0);
    expect(atNone.ticks).toBe(asMade.ticks);
    console.log(`FIELD ZOOM SAME: ${CALLS} calls, ${asMade.ticks} world ticks, most bodies at once ${asMade.bodies}, the first call the rides part at: none`);
  });

  it('a closer start stands in the state before the first tick, the base still the window, and it is hashed', () => {
    const d = withFieldZoom({ start: CLOSE }, data);
    const close = createSim(start, SEED, 'computer', buildModules(), { data: d });
    const wide = createSim(start, SEED, 'computer', buildModules());
    expect(close.state.clock.tick).toBe(0);
    expect(close.state.view.zoom).toBe(CLOSE);
    expect(close.state.view.base).toEqual(wide.state.view.base);
    expect(close.state.view.w).toBe(wide.state.view.base.w * CLOSE);
    expect(close.state.view.h).toBe(wide.state.view.base.h * CLOSE);
    expect(hashState(close.state)).not.toBe(hashState(wide.state));
  });
});
