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
import type { RunStart, SimData } from '../../../src/sim/index';
import { CHOICES, CLOSE, withFieldZoom } from '../contract/field-zoom-data';
import { BED_SEEDS, EveryTickRider, data, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

const SEED = BED_SEEDS[0];
const CALLS = ticksOf(level.quarterMarksS[0]!);

interface Ridden { hashes: string[]; asNoneCarried: string[]; ticks: number; bodies: number }

/** The hash of a state whose start is put as the bed's own, which carries no value: the state, its start aside. */
function hashAsNoneCarried(sim: { state: Parameters<typeof hashState>[0] }): string {
  return hashState({ ...sim.state, meta: { ...sim.state.meta, start } });
}

function ridden(d: SimData | undefined, st: RunStart = start): Ridden {
  const sim = d === undefined ? createSim(st, SEED, 'computer', buildModules()) : createSim(st, SEED, 'computer', buildModules(), { data: d });
  const rider = new EveryTickRider(SEED);
  const out: Ridden = { hashes: [hashState(sim.state)], asNoneCarried: [hashAsNoneCarried(sim)], ticks: 0, bodies: 0 };
  for (let call = 0; call < CALLS; call++) {
    sim.step(rider.inputs(sim.state));
    out.hashes.push(hashState(sim.state));
    out.asNoneCarried.push(hashAsNoneCarried(sim));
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

  // The lead's question of Dec 5, 2026, 1:35 PM MT, beside addendum 032, rules 4 and 6 (a start that carries
  // the window itself carries a value; the record says whether one was carried and which).
  // PICK (addendum 031, rule 13, "a start that carries none takes the setting, and its hash says which"): the
  // state holds its start (meta.start) and the hash is the whole state but the log (hash.ts, rule 1), so the
  // two rides differ in the hash by the start's line and by nothing else. To undo: one rule of hash.ts that
  // leaves the start's value out.
  it('a ride that carries the window itself and one that carries none, on data at the window itself, are one ride but for the start they hold', () => {
    const d = withFieldZoom({ start: ZOOM_NONE, choices: CHOICES }, data);
    const none = ridden(d);
    const carried = ridden(d, { ...start, fieldZoomStart: ZOOM_NONE });
    expect(carried.hashes.length).toBe(CALLS + 1);
    expect(carried.ticks).toBe(none.ticks);
    expect(carried.ticks).toBeGreaterThan(0);
    // The start aside, the two states are one at every call.
    expect(carried.asNoneCarried.findIndex((h, i) => h !== none.hashes[i]), 'the first call the two rides part at, the start aside').toBe(-1);
    // A ride that carries none hashes as itself with the bed's start laid in: the helper moves nothing else.
    expect(none.asNoneCarried).toEqual(none.hashes);
    // The start is part of the state: the hash says that a value was carried, from the first call to the last.
    expect(carried.hashes.findIndex((h, i) => h === none.hashes[i]), 'a call at which the hash does not say that a value was carried').toBe(-1);
    console.log(`FIELD ZOOM CARRIED: ${CALLS} calls, ${carried.ticks} world ticks; the start aside the rides part at: none; calls whose hash does not tell the two apart: 0`);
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
