// The field zoom moves no hash by itself (the lead's order of Dec 5, 2026, 1:06 PM MT, (1): "with
// field_zoom_start 1.00 every ride hashes as today, held by ONE test"). On the REAL modules, the bed's first
// seed and no input: a ride whose data says the field's start value is the window itself hashes tick for
// tick as a ride whose data holds no such setting. So whatever a later rev moves in a ride at a closer
// start is the closer view's doing and nothing else's. Beside it: a closer start stands in the state the
// first spawn reads, and is hashed. The length ridden is the level's first quarter mark, read from the data.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, createSim, hashState, ticksOf } from '../../../src/sim/index';
import type { SimData } from '../../../src/sim/index';
import { CLOSE, withFieldZoom } from '../contract/field-zoom-data';
import { BED_SEEDS, data, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

const SEED = BED_SEEDS[0];
const TICKS = ticksOf(level.quarterMarksS[0]!);

function hashes(d: SimData | undefined): string[] {
  const sim = d === undefined ? createSim(start, SEED, 'computer', buildModules()) : createSim(start, SEED, 'computer', buildModules(), { data: d });
  const out = [hashState(sim.state)];
  while (sim.state.clock.tick < TICKS && sim.state.run.end === null) {
    sim.step([]);
    out.push(hashState(sim.state));
  }
  return out;
}

describe('the field zoom at the window itself moves no hash of a ride', () => {
  it('a ride on the data as it stands and one whose data says a start value of ZOOM_NONE hash the same at every tick', () => {
    const asMade = hashes(undefined);
    const atNone = hashes(withFieldZoom({ start: ZOOM_NONE }, data));
    expect(asMade.length).toBe(TICKS + 1);
    expect(atNone.length).toBe(asMade.length);
    const first = asMade.findIndex((h, i) => h !== atNone[i]);
    expect(first, `the first tick the two rides part at`).toBe(-1);
    expect(new Set(asMade).size).toBeGreaterThan(1);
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
