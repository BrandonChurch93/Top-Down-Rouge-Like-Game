// R96 (kit/REQUESTS.md; the lead's order of Dec 4, 2026, 8:58 AM MT): the tray's foot rides the input `view`
// as hudTop does, in thousandths of L, whole; the window is told whole, so an input without it takes it away.
// The hash of a ride whose window sends the tray carries it; a ride whose window sends none hashes as before.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { VIEW_UNITS_PER_L, hashState, hudFoot, stubModules } from '../../../src/sim/contract/index';
import { testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

/** A length of the plan in the input's unit, whole. */
const U = Math.round(settingNumber('rider_body_radius_L') * VIEW_UNITS_PER_L);
const STRIP = U * 2;
const TRAY = U * 5;

describe('the tray\'s foot on the input `view`', () => {
  it('a changed window carries it in thousandths of L, and a window without it takes it away', () => {
    const sim = testSim(stubModules());
    const { w, h } = sim.state.view;
    const size = { w: Math.round(w * VIEW_UNITS_PER_L), h: Math.round(h * VIEW_UNITS_PER_L) };
    expect('hudTray' in sim.state.view.base).toBe(false);
    sim.step([{ type: 'view', ...size, hudTop: STRIP, hudTray: TRAY }]);
    expect(sim.state.view.base).toEqual({ w: size.w / VIEW_UNITS_PER_L, h: size.h / VIEW_UNITS_PER_L, hudTop: STRIP / VIEW_UNITS_PER_L, hudTray: TRAY / VIEW_UNITS_PER_L });
    expect(hudFoot(sim.state)).toBe(TRAY / VIEW_UNITS_PER_L);
    sim.step([{ type: 'view', ...size, hudTop: STRIP }]);
    expect('hudTray' in sim.state.view.base).toBe(false);
    expect(hudFoot(sim.state)).toBe(STRIP / VIEW_UNITS_PER_L);
  });

  it('a tray no lower than the strip\'s foot is none: the key is left off', () => {
    const sim = testSim(stubModules());
    const { w, h } = sim.state.view;
    const size = { w: Math.round(w * VIEW_UNITS_PER_L), h: Math.round(h * VIEW_UNITS_PER_L) };
    sim.step([{ type: 'view', ...size, hudTop: STRIP, hudTray: STRIP }]);
    expect('hudTray' in sim.state.view.base).toBe(false);
  });

  it('the hash of a ride made anew carries the tray where its window sends it, and only there', () => {
    const size = (sim: ReturnType<typeof testSim>): { w: number; h: number } => ({ w: Math.round(sim.state.view.w * VIEW_UNITS_PER_L), h: Math.round(sim.state.view.h * VIEW_UNITS_PER_L) });
    const none = testSim(stubModules());
    none.step([{ type: 'view', ...size(none), hudTop: STRIP }]);
    const given = testSim(stubModules());
    given.step([{ type: 'view', ...size(given), hudTop: STRIP, hudTray: TRAY }]);
    const moved = testSim(stubModules());
    moved.step([{ type: 'view', ...size(moved), hudTop: STRIP, hudTray: TRAY + U }]);
    const asNone = testSim(stubModules());
    asNone.step([{ type: 'view', ...size(asNone), hudTop: STRIP, hudTray: STRIP }]);
    expect(hashState(given.state)).not.toBe(hashState(none.state));
    expect(hashState(moved.state)).not.toBe(hashState(given.state));
    expect(hashState(asNone.state)).toBe(hashState(none.state));
  });
});
