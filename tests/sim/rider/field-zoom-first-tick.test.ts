// The field's zoom on a run's FIRST tick (kit/addenda/031-the-fields-view-starts-closer.md, rules 2 and 6;
// kit/addenda/033-a-ring-ends-the-close-view.md, rule 3), clause by clause, on the plan's four windows, with
// the rider alone. The sweep of the rider's start (OWED O2269, the batch of init) found the camera's own
// part of the start held by no test where the first tick itself asks something of it:
//  (p) the value moves from the first tick and the zoom shown is the value on every tick: under a crowd that
//      stands from the start the value rises by the rate a tick, tick for tick, and the zoom shown is that
//      value to the bit: the field's drift is no ease, at a level's start as anywhere (the ends of the ease
//      a run starts with are both the start value);
//  (q) a ring whose warning stands on the first tick: "the ease into the ring starts from the zoom shown on
//      the tick before the warning" (033, rule 3), and the tick before is the start, whose view makeState
//      laid at the start value: the zoom shown eases from the start value by the ring's own curve, by no
//      step, to the ring's own zoom (the zoom the camera keeps as shown starts at the start value).
// No number of the game is typed here (tests/sim/rider/field-zoom-bed.ts).
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, stepSeconds } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { exp } from '../../../src/core/math';
import { ringFit } from '../../../src/sim/rider/index';
import { TRIED, WINDOWS, dataWith, fixtureOf, lengthOf, smooth, tick, ticks } from './field-zoom-bed';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PER_CENT = 100;
const RING_R = settingNumber('boss_arena_radius_L');
const WARNING = ticks(settingNumber('boss_warning_s'));
const EASE = ticks(settingNumber('boss_camera_ease_s'));
const SMALL = Number.EPSILON * PER_CENT;
/** The smooth step's steepest share of its way in one tick: three halves of an even tick's. */
const STEEPEST = (TWO + 1) / TWO / EASE;

type Cam = { field?: number };
const fieldOf = (f: Fixture): number => (f.state.rider.own as unknown as { cam: Cam }).cam.field ?? ZOOM_NONE;

for (const t of TRIED) {
  describe(`the field's zoom on a run's first tick, under ${t.name}`, () => {
    for (const w of WINDOWS) {
      describe(w.name, () => {
        it('(p) under a crowd that stands from the start the value rises by the rate from the first tick, and the zoom shown is the value on every tick, to the bit: no ease runs at a level\'s start', () => {
          const f = fixtureOf(t.data, w);
          expect(f.state.clock.tick).toBe(0);
          expect(f.state.view.zoom).toBe(t.n.start);
          // So many that the smoothed count is over the high count on the first tick: the crowd asks the whole window.
          const many = Math.ceil(t.n.crowdHi / (1 - exp(-stepSeconds() / t.n.smoothS))) + 1;
          for (let i = 0; i < many; i++) body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contact: false });
          let want = t.n.start;
          for (let i = 1; i <= EASE; i++) {
            tick(f);
            want = Math.min(ZOOM_NONE, want + t.n.ratePerS * stepSeconds());
            const v = f.state.view;
            expect(fieldOf(f), `tick ${i}`).toBe(want);
            expect(v.zoom, `tick ${i}`).toBe(want);
            expect(v.w).toBe(v.base.w * v.zoom);
            expect(v.h).toBe(v.base.h * v.zoom);
          }
          // The test asked something: the value left the start within the ease's time, and is still on its way.
          expect(want).toBeGreaterThan(t.n.start);
          expect(want).toBeLessThan(ZOOM_NONE);
        });

        it('(q) a ring whose warning stands on the first tick: the zoom shown eases from the start value, the zoom the start showed, by the ring\'s own curve and by no step (033, rule 3)', () => {
          // A level whose value would stand at the start: the clock's floor never rises in it.
          const f = fixtureOf(dataWith({ ...t.n, holdS: lengthOf(fixtureOf(t.data, w)) * TWO }), w);
          expect(f.state.clock.tick).toBe(0);
          const from = f.state.view.zoom;
          expect(from).toBe(t.n.start);
          const to = ringFit(f.data, f.state.view.base, RING_R).zoom;
          expect(to).toBeGreaterThan(from);
          const fight: BossFight = {
            fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
            ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: RING_R, locked: false }, open: false, openUntil: 0, own: {},
          };
          f.state.boss = fight;
          let last = from;
          for (let i = 1; i <= EASE; i++) {
            tick(f);
            const v = f.state.view;
            expect(Math.abs(v.zoom - (from + (to - from) * smooth(i / EASE))), `tick ${i}`).toBeLessThanOrEqual(SMALL);
            expect(v.zoom).toBeGreaterThanOrEqual(last);
            expect(v.zoom - last, `tick ${i}`).toBeLessThanOrEqual((to - from) * STEEPEST + SMALL);
            expect(v.w).toBe(v.base.w * v.zoom);
            expect(v.h).toBe(v.base.h * v.zoom);
            last = v.zoom;
          }
          expect(last).toBe(to);
        });
      });
    }
  });
}
