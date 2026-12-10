// The field zoom through the loop (the lead's order of Dec 5, 2026, 1:06 PM MT): the loop itself changes by
// no line. A sim starts at the field's start value; a changed window in mid ride keeps w and h as the
// base's times the zoom that stands; the start's key rides the replay file and the ride played from it ends
// on its hash. The stub rider writes no view, so the zoom here is the start's alone. The values are the
// stand-ins of tests/sim/contract/field-zoom-data.ts; the length ridden is a duration of the data.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { VIEW_UNITS_PER_L, firstRideStart, hashState, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { RunStart } from '../../../src/sim/contract/index';
import { createSim, playReplay } from '../../../src/sim/loop/index';
import { CHOICES, CLOSE, CLOSER, withFieldZoom } from '../contract/field-zoom-data';
import { rideLimit } from '../integration/limits';

rideLimit();

const SEED = 1;
const TICKS = ticksOf(settingNumber('boss_camera_ease_s'));
const d = withFieldZoom({ start: CLOSE, choices: CHOICES });
const start: RunStart = firstRideStart(d);

describe('the field zoom through the loop', () => {
  it('a sim starts at the field\'s start value and, with a rider that writes no view, stands at it', () => {
    const sim = createSim(start, SEED, 'computer', stubModules(), { data: d });
    expect(sim.state.view.zoom).toBe(CLOSE);
    for (let i = 0; i < TICKS; i++) sim.step([]);
    expect(sim.state.view.zoom).toBe(CLOSE);
    expect(sim.state.view.w).toBe(sim.state.view.base.w * CLOSE);
    expect(sim.state.view.h).toBe(sim.state.view.base.h * CLOSE);
  });

  it('a changed window in mid ride is the base at 1.00x, and w and h are its sides times the zoom that stands', () => {
    const sim = createSim(start, SEED, 'computer', stubModules(), { data: d });
    sim.step([]);
    const size = { w: Math.round(sim.state.view.base.h * VIEW_UNITS_PER_L), h: Math.round(sim.state.view.base.w * VIEW_UNITS_PER_L) + VIEW_UNITS_PER_L };
    sim.step([{ type: 'view', ...size }]);
    expect(sim.state.view.base.w).toBe(size.w / VIEW_UNITS_PER_L);
    expect(sim.state.view.base.h).toBe(size.h / VIEW_UNITS_PER_L);
    expect(sim.state.view.zoom).toBe(CLOSE);
    expect(sim.state.view.w).toBe((size.w / VIEW_UNITS_PER_L) * CLOSE);
    expect(sim.state.view.h).toBe((size.h / VIEW_UNITS_PER_L) * CLOSE);
  });

  it('the start\'s key rides the replay file, and the ride played from it ends on its hash at its start value', () => {
    const sim = createSim({ ...start, fieldZoomStart: CLOSER }, SEED, 'computer', stubModules(), { data: d });
    for (let i = 0; i < TICKS; i++) sim.step([]);
    const file = sim.replay();
    expect(file.start.fieldZoomStart).toBe(CLOSER);
    const played = playReplay(file, stubModules(), { data: d });
    expect(played.state.view.zoom).toBe(CLOSER);
    expect(hashState(played.state)).toBe(hashState(sim.state));
    const plain = createSim(start, SEED, 'computer', stubModules(), { data: d });
    for (let i = 0; i < TICKS; i++) plain.step([]);
    expect(hashState(plain.state)).not.toBe(hashState(sim.state));
    expect('fieldZoomStart' in plain.replay().start).toBe(false);
  });
});
