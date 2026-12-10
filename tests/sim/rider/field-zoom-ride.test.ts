// The field's zoom on the real step (kit/addenda/031; the lead's rulings of Dec 5, 2026, 12:45 PM MT): the
// real loop (src/sim/loop/) with every real module of the registry, the first level, the bed's rider.
//  (a) OFF IS THE BUILD WITHOUT THE RULE: under a start of 1.00 the state's hash is, on every tick, that of
//      a data that holds none of the names; and the made data, as it stands, is one of the two or says a
//      closer start;
//  (b) ON, on every tick of a ride from the Ride to the field's 1.00: the zoom never falls, never passes
//      1.00, moves no more than the rate allows in a tick, and the rectangle shown is the window's sides
//      times it; it starts at the start value, it comes to 1.00, and the rule then keeps no key;
//  (c) the same ride twice has the same hash on every tick.
// An overlay (a hand, a chest) is answered as the bed's rider answers it. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { SimData } from '../../../src/sim/contract/index';
import { buildModules, createSim, hashState } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { BED_SEEDS, CAP_STEPS, EveryTickRider, level, start } from '../integration/bed';
import { MADE, MADE_HOLDS, NAMELESS, NAMES, TRIED, offOf, stepMost, ticks } from './field-zoom-bed';
import { RIDE_LIMIT_MS } from './ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const PER_CENT = 100;
/** The ticks of the ring's ease: the way back from a fight. */
const EASE = ticks(MADE.number('boss_camera_ease_s'));
const SMALL = Number.EPSILON * PER_CENT;

/** A ride of the first level under a data: the sim and what steps it. */
function rideOf(data: SimData, seed: number): { sim: Sim; step: () => void } {
  const sim = createSim({ ...start, firstRun: false }, seed, 'computer', buildModules(), { data });
  const bed = new EveryTickRider(seed);
  return {
    sim,
    step: () => {
      // No ride of these ends in his death: his health is filled before each step.
      sim.state.rider.hp = sim.state.rider.maxHp;
      sim.step(bed.inputs(sim.state));
    },
  };
}
type Kept = { cam: { field?: number; crowd?: number } };
const camOf = (sim: Sim): Kept['cam'] => (sim.state.rider.own as unknown as Kept).cam;

for (const t of TRIED) {
  describe(`the field's zoom on the real step under ${t.name}`, () => {
    /** The steps of the ride to 1.00 at the most: the clock's whole way and the rate's whole way, one after the other. */
    const STEPS = ticks(t.n.fullShare * level.lengthS) + ticks((1 - t.n.start) / t.n.ratePerS);
    /** The steps of the rides that are compared hash by hash: the hold, the rate's whole way and the filter's time. */
    const PAIRED = ticks(t.n.holdS) + ticks((1 - t.n.start) / t.n.ratePerS) + ticks(t.n.smoothS);

    for (const seed of BED_SEEDS) {
      it(`(a) seed ${seed}: under a start of 1.00 every tick's hash is that of a data without the rule's other six names`, () => {
        const off = rideOf(offOf(t), seed);
        const bare = rideOf(NAMELESS, seed);
        expect(hashState(off.sim.state)).toBe(hashState(bare.sim.state));
        for (let i = 0; i < PAIRED && off.sim.state.run.end === null; i++) {
          off.step();
          bare.step();
          if (hashState(off.sim.state) !== hashState(bare.sim.state)) expect(`the hash at tick ${off.sim.state.clock.tick}`).toBe(`that of the data without the other six names at tick ${bare.sim.state.clock.tick}`);
          expect(camOf(off.sim).field).toBeUndefined();
          expect(camOf(off.sim).crowd).toBeUndefined();
          if (off.sim.state.boss === null) expect(off.sim.state.view.zoom).toBe(ZOOM_NONE);
        }
        expect(off.sim.state.clock.tick).toBeGreaterThan(0);
      });

      it(`(b) seed ${seed}: from the Ride to the field's 1.00 the zoom in the field never falls, never passes 1.00 and moves no more than the rate allows, through whatever fights come before`, () => {
        const one = rideOf(t.data, seed);
        const state = one.sim.state;
        const v = state.view;
        expect(v.zoom).toBe(t.n.start);
        expect(v.w).toBe(v.base.w * t.n.start);
        expect(v.h).toBe(v.base.h * t.n.start);
        expect(camOf(one.sim).field).toBe(t.n.start);
        /** The zoom of the last tick in the field, and that tick; the last tick of a fight. */
        let last = v.zoom;
        let lastAt = state.clock.tick;
        let foughtAt = -EASE - 1;
        let between = 0;
        // The steps are the bed's cap of a run: a fight holds the wave clock for as long as it lasts.
        // A tick is "in the field" when no fight stands and the way back from the last one is over; a
        // ring's zoom and its way back are their own (field-zoom-ring.test.ts).
        for (let i = 0; i < CAP_STEPS && state.run.end === null && state.clock.wave <= STEPS && camOf(one.sim).field !== undefined; i++) {
          const tick = state.clock.tick;
          one.step();
          if (state.clock.tick === tick) continue;
          expect(v.w).toBe(v.base.w * v.zoom);
          expect(v.h).toBe(v.base.h * v.zoom);
          if (state.boss !== null) {
            foughtAt = state.clock.tick;
            expect(v.zoom).toBeGreaterThanOrEqual(last);
            continue;
          }
          if (state.clock.tick - foughtAt <= EASE) continue;
          expect(v.zoom).toBeGreaterThanOrEqual(last);
          expect(v.zoom).toBeLessThanOrEqual(ZOOM_NONE);
          expect(v.zoom - last).toBeLessThanOrEqual(stepMost(t.n) * (state.clock.tick - lastAt) + SMALL);
          expect(v.zoom).toBe(camOf(one.sim).field ?? ZOOM_NONE);
          if (v.zoom > t.n.start && v.zoom < ZOOM_NONE) between += 1;
          last = v.zoom;
          lastAt = state.clock.tick;
        }
        expect(state.run.end).toBeNull();
        expect(between).toBeGreaterThan(0);
        expect(camOf(one.sim).field).toBeUndefined();
        expect(camOf(one.sim).crowd).toBeUndefined();
        // And on from there the field's view is the one of before the rule.
        for (let i = 0; i < EASE + EASE && state.run.end === null; i++) {
          one.step();
          if (state.boss !== null) foughtAt = state.clock.tick;
          if (state.boss !== null || state.clock.tick - foughtAt <= EASE) continue;
          expect(v.zoom).toBe(ZOOM_NONE);
          expect(v.w).toBe(v.base.w);
          expect(v.h).toBe(v.base.h);
        }
      });

      it(`(c) seed ${seed}: the same ride twice has the same hash on every tick, and the zoom moved in it`, () => {
        const one = rideOf(t.data, seed);
        const two = rideOf(t.data, seed);
        expect(hashState(one.sim.state)).toBe(hashState(two.sim.state));
        let moved = 0;
        for (let i = 0; i < PAIRED && one.sim.state.run.end === null; i++) {
          one.step();
          two.step();
          if (hashState(one.sim.state) !== hashState(two.sim.state)) expect(`the hash at tick ${one.sim.state.clock.tick}`).toBe('the same ride\'s hash at that tick');
          if (one.sim.state.view.zoom > t.n.start) moved += 1;
        }
        expect(moved).toBeGreaterThan(0);
      });
    }
  });
}

describe('the made data, as it stands', () => {
  it('holds all seven names or none of them', () => {
    const held = Object.values(NAMES).filter((name) => name in MADE.tables.settings);
    expect(held.length === 0 || held.length === Object.values(NAMES).length).toBe(true);
    expect(MADE_HOLDS).toBe(held.length > 0);
  });

  it('starts a level at 1.00, with no key of the rule, where it holds no name or says 1.00; and closer, with the key, where it says so', () => {
    const sim = createSim({ ...start, firstRun: false }, BED_SEEDS[0], 'computer', buildModules());
    const said = MADE_HOLDS ? MADE.number(NAMES.start as Parameters<SimData['number']>[0]) : ZOOM_NONE;
    expect(sim.state.view.zoom).toBe(Math.min(ZOOM_NONE, said));
    expect(camOf(sim).field).toBe(said < ZOOM_NONE ? said : undefined);
  });
});
