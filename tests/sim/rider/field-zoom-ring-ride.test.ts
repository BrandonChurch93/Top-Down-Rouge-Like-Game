// A RIDE THAT SHOWS THE RING ENDING THE CLOSE VIEW (kit/addenda/033-a-ring-ends-the-close-view.md, rule 7: "the
// sum at the first tick of the first ring's warning ..., a ride that shows it, the value at 1.00 from that
// tick to the level's end, and that it never falls"; the lead's order of Dec 5, 2026, 5:35 PM MT, (2): "at
// least one RIDE that shows it, on a level and a window where the crowd lifted none (your pick which; say
// it)").
//
// WHICH RIDE. PICK (kit/addenda/033-a-ring-ends-the-close-view.md, rule 7, names no level and no window; the
// lead's order leaves the pick to the rider field builder): the level of land 1 whose first ring comes
// EARLIEST on the wave clock (the first such in the land's order: where the sum is furthest under 1.00, so
// the step asks the most), on the judged window of the iPad (the judged ride's own start, seed and cap row),
// at every value of the list under 1.00. On the table of Dec 5, 2026 that level's twelve rides all showed
// the bare sum: the crowd lifted none there. The test does not take that on trust: it holds that the value
// at the warning IS the sum, which is to say that the crowd lifted none.
// THE RIDER is the bed's (tests/sim/integration/bed.ts, EveryTickRider), kept alive by the contract's switch
// of a test (RunStart.keptAlive), as in the whole-level rides (field-zoom-level.ts). The real loop
// (src/sim/loop/) with every real module of the registry.
// WHAT IS HELD, tick by tick, from the Ride through the first ring fight and its way back:
//  - the value never falls;
//  - on the tick the state first shows the warning, the value is the sum to four places, and the rule still
//    keeps its key (the camera's step comes before the boss's in a tick: it sees the ring on the next);
//  - on the next tick the value is 1.00 and no key is kept, and so on every tick after;
//  - the zoom shown does not step there: it is the ring's ease from the zoom shown the tick before, and on
//    no tick of the ride does the zoom shown move by more than that ease's steepest tick;
//  - from the ease's end on, no tick shows a zoom under 1.00;
//  - the way back from the ring ends on 1.00, and the field stands on it.
// The whole level at each value on each judged window is the four field-zoom-level-*.test.ts files.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import { buildModules, createSim, stepSeconds } from '../../../src/sim/index';
import { ringFit } from '../../../src/sim/rider/index';
import { EveryTickRider } from '../integration/bed';
import { ticks } from './field-zoom-bed';
import { JUDGED, LEVEL_CAP_STEPS, LEVEL_DATA } from './field-zoom-level';
import { CLOSER, LAND_ONE, sumOf } from './field-zoom-sum';
import { LEVEL_LIMIT_MS } from './ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const TWO = 1 + 1;
const PER_CENT = 100;
const PLACES = TWO + TWO;
const EASE = ticks(LEVEL_DATA.number('boss_camera_ease_s'));
const SMALL = Number.EPSILON * PER_CENT;
/** The smooth step's steepest share of its way in one tick: three halves of an even tick's. */
const STEEPEST = (TWO + 1) / TWO / EASE;
const eased = (i: number): number => {
  const u = Math.min(1, i / EASE);
  return u * u * (TWO + 1 - TWO * u);
};

/** The level ridden: of land 1, the one whose first ring comes earliest (the first such in the land's order). */
const LEVEL = LAND_ONE.reduce((a, b) => (b.atS < a.atS ? b : a));
/** The judged window ridden: the one of the plan's reference size, the iPad. */
const WINDOW = 'ipad';

describe(`a ride that shows it: ${LEVEL.id} on the judged window ${WINDOW}, the bed's rider kept alive, through the first ring fight and its way back (addendum 033, rule 7)`, () => {
  const judged = JUDGED.find((j) => j.name === WINDOW);

  it('the window is a judged one and the list holds a value under 1.00', () => {
    expect(judged).toBeDefined();
    expect(CLOSER.length).toBeGreaterThan(0);
  });

  for (const value of CLOSER) {
    const sum = sumOf(LEVEL, value);
    it(`a start of ${value}: the value is the sum ${sum.toFixed(PLACES)} when the warning comes (the crowd lifted none), 1.00 from the camera's next tick on, never falls, and the zoom shown makes no jump`, () => {
      const j = judged!;
      const sim = createSim({ ...j.start, level: LEVEL.id, fieldZoomStart: value, keptAlive: true }, j.seed, j.capRow, buildModules(), { data: LEVEL_DATA });
      const state = sim.state;
      const rider = new EveryTickRider(j.seed);
      const cam = (state.rider.own as unknown as { cam: { field?: number; crowd?: number } }).cam;
      const fieldOf = (): number => cam.field ?? ZOOM_NONE;
      const ringOn = (): boolean => state.boss !== null && state.boss.ring !== null && state.boss.stage !== 'dead';
      expect(fieldOf()).toBe(value);
      expect(state.view.zoom).toBe(value);

      /** The tick the state first showed the warning; the zoom shown on it; the ring's own zoom. */
      let warned = -1;
      let from = 0;
      let fit = 0;
      /** The first tick on which no ring stood after the fight. */
      let gone = -1;
      let lastField = value;
      let lastZoom = state.view.zoom;
      let lastTick = state.clock.tick;
      /** The most the zoom shown moved in one tick of the ride. */
      let steepest = 0;
      let steps = 0;
      while (state.run.end === null && steps < LEVEL_CAP_STEPS && (gone < 0 || state.clock.tick < gone + EASE + EASE)) {
        sim.step(rider.inputs(state));
        steps += 1;
        const tick = state.clock.tick;
        if (tick === lastTick) continue;
        expect(tick).toBe(lastTick + 1);
        const field = fieldOf();
        const zoom = state.view.zoom;
        // It never falls; the rectangle shown is the window's sides times the zoom.
        if (field < lastField) expect(`the value at tick ${tick}, ${field}`).toBe(`not under the tick before's, ${lastField}`);
        if (state.view.w !== state.view.base.w * zoom || state.view.h !== state.view.base.h * zoom) expect(`the rectangle at tick ${tick}`).toBe('the window\'s sides times the zoom');
        steepest = Math.max(steepest, Math.abs(zoom - lastZoom));

        if (warned < 0) {
          // In the field: the zoom shown is the value.
          if (zoom !== field) expect(`the zoom shown at tick ${tick}, ${zoom}`).toBe(`the field's value, ${field}`);
          if (ringOn()) {
            warned = tick;
            from = zoom;
            fit = ringFit(LEVEL_DATA, state.view.base, state.boss!.ring!.r).zoom;
            expect(state.boss!.stage).toBe('warning');
            expect(state.clock.wave * stepSeconds()).toBe(LEVEL.atS);
            // The sum, to four places: the crowd lifted none on this ride.
            expect(field).toBeCloseTo(sum, PLACES);
            expect(field).toBeLessThan(ZOOM_NONE);
            expect('field' in cam).toBe(true);
          }
        } else {
          // From the camera's first tick of the ring to the ride's end: 1.00, and no key of the rule.
          if (field !== ZOOM_NONE || 'field' in cam || 'crowd' in cam) expect(`the value at tick ${tick}, ${field}, keys ${Object.keys(cam).filter((k) => k === 'field' || k === 'crowd').join(' ')}`).toBe('1.00 with no key kept');
          const i = tick - warned;
          // The ease into the ring starts from the zoom shown on the tick before, by the ring's own curve.
          if (i <= EASE && Math.abs(zoom - (from + (fit - from) * eased(i))) > SMALL) expect(`the zoom shown at tick ${tick} (${i} of the ease), ${zoom}`).toBe(`${from + (fit - from) * eased(i)}: the ease from ${from} to the ring's ${fit}`);
          // From the ease's end on, nothing shows closer than the window itself.
          if (i >= EASE && zoom < ZOOM_NONE) expect(`the zoom shown at tick ${tick}, ${zoom}`).toBe('not under 1.00');
          if (gone < 0 && !ringOn()) gone = tick;
          // The way back ends on 1.00 and the field stands on it.
          if (gone >= 0 && tick > gone + EASE && zoom !== ZOOM_NONE) expect(`the zoom shown at tick ${tick}, ${zoom}`).toBe('1.00 after the way back');
        }
        lastField = field;
        lastZoom = zoom;
        lastTick = tick;
      }
      expect(state.run.end).toBeNull();
      // The ride came to the warning, through the fight and to the end of the way back.
      expect(warned).toBeGreaterThan(0);
      expect(gone).toBeGreaterThan(warned + EASE);
      expect(state.clock.tick).toBeGreaterThanOrEqual(gone + EASE + EASE);
      expect(state.view.zoom).toBe(ZOOM_NONE);
      // Nothing jumped: no tick of the ride moved the zoom shown by more than the steepest tick of the longer of the two eases.
      expect(steepest).toBeLessThanOrEqual((fit - Math.min(from, ZOOM_NONE)) * STEEPEST + SMALL);
      expect(steepest).toBeGreaterThan(0);
    });
  }
});
