// A ring ends the close view (kit/addenda/033-a-ring-ends-the-close-view.md; the lead's ruling C and order of
// Dec 5, 2026, 5:35 PM MT), clause by clause, on the plan's four windows, with the rider alone:
//  (1) rule 1: on the camera's first tick of a ring's warning the field's value is 1.00, whatever stood; a
//      ring of another size alike;
//  (2) rule 2: that step is free of the rate, and what the rule kept (the value, the crowd's count) goes;
//  (3) rule 3, nothing jumps:
//      (3a) the zoom shown eases from the zoom shown on the tick before, by the ring's own curve;
//      (3b) the lead and its cap are multiplied by the lesser of 1.00 and the zoom shown, so they grow with
//           the view and by no step (how it is kept: the rider field builder's, by the addendum's word);
//      (3c) the rectangle's centre does not jump against the knight on that tick;
//  (4) rule 4: the way back finds 1.00 and stands on it; the upright phone eases to 1.00 and stays there;
//  (5) rule 1, "to the level's end": through the rest of the level, crowd or none, the value is 1.00, no key
//      is kept and the zoom in the field never falls under 1.00; a second ring changes nothing;
//  (6) rule 6: at a start of 1.00 the rule keeps no key before, in or after a ring.
// The ring's own zoom (rule 5) is clause (a) of field-zoom-ring.test.ts; the sums of rule 7 are
// field-zoom-ring-sum.test.ts; the rides are field-zoom-ring-ride.test.ts and the four level files.
// No number of the game is typed here (tests/sim/rider/field-zoom-bed.ts).
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, stepSeconds } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, SimData } from '../../../src/sim/contract/index';
import { exp } from '../../../src/core/math';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { TRIED, WINDOWS, dataWith, fixtureOf, lengthOf, offOf, stepMost, tick, ticks } from './field-zoom-bed';
import type { Tried } from './field-zoom-bed';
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
/** The rounding of a sum of lengths of the field: a place is hundreds of L at the most. */
const SMALL_L = SMALL * PER_CENT * PER_CENT;
/** The smooth step of the ring's ease at a tick of it. */
const eased = (i: number): number => {
  const u = Math.min(1, i / EASE);
  return u * u * (TWO + 1 - TWO * u);
};
/** The smooth step's steepest share of its way in one tick: three halves of an even tick's. */
const STEEPEST = (TWO + 1) / TWO / EASE;
/** What the catch-up leaves of a gap in one tick. */
const LEFT = exp(-settingNumber('camera_catchup_rate') * stepSeconds());

type Cam = { field?: number; crowd?: number; fx: number; fy: number; onX: number; onY: number };
const camOf = (f: Fixture): Cam => (f.state.rider.own as unknown as { cam: Cam }).cam;
const fieldOf = (f: Fixture): number => camOf(f).field ?? ZOOM_NONE;

/** The data of a tried one whose clock's floor never rises in the level: the value stands at the start. */
const standing = (t: Tried, f: Fixture): SimData => dataWith({ ...t.n, holdS: lengthOf(f) * TWO });
/** A boss's warning begins: the faint ring rides with him. */
function warn(f: Fixture, r = RING_R): void {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
}
/** The warning ends: the ring locks where he is. */
function lock(f: Fixture): void {
  const fight = f.state.boss!;
  fight.ring!.x = f.state.rider.pos.x;
  fight.ring!.y = f.state.rider.pos.y;
  fight.ring!.locked = true;
  fight.stage = 'fight';
}
/** The fight is over. */
function over(f: Fixture): void {
  f.state.boss = null;
}
const fightZoom = (f: Fixture, r = RING_R): number => ringFit(f.data, f.state.view.base, r).zoom;
function crowd(f: Fixture, count: number): void {
  for (let i = 0; i < count; i++) body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contact: false });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}

for (const t of TRIED) {
  describe(`a ring ends the close view under ${t.name} (addendum 033)`, () => {
    for (const w of WINDOWS) {
      describe(w.name, () => {
        /** A level whose value stands at the start until a ring comes. */
        const close = (): Fixture => fixtureOf(standing(t, fixtureOf(t.data, w)), w);

        it('(1) on the camera\'s first tick of a ring\'s warning the field\'s value is 1.00: from the start value, and from a value on its way', () => {
          const atStart = close();
          tick(atStart, EASE);
          expect(fieldOf(atStart)).toBe(t.n.start);
          warn(atStart);
          expect(fieldOf(atStart)).toBe(t.n.start);
          tick(atStart);
          expect(fieldOf(atStart)).toBe(ZOOM_NONE);

          // On its way: the clock's floor has risen for half of its way's time.
          const onWay = fixtureOf(t.data, w);
          tick(onWay, ticks((t.n.holdS + t.n.fullShare * lengthOf(onWay)) / TWO));
          const stood = fieldOf(onWay);
          expect(stood).toBeGreaterThan(t.n.start);
          expect(stood).toBeLessThan(ZOOM_NONE);
          warn(onWay);
          tick(onWay);
          expect(fieldOf(onWay)).toBe(ZOOM_NONE);
        });

        it('(1) a ring of another size ends it alike (a giant\'s, a boss\'s and a lord\'s ring alike)', () => {
          for (const r of [RING_R / TWO, RING_R * TWO]) {
            const f = close();
            tick(f, EASE);
            warn(f, r);
            tick(f);
            expect(fieldOf(f)).toBe(ZOOM_NONE);
          }
        });

        it('(2) that step is free of the rate, and the two keys of the rule go with it', () => {
          const f = close();
          // A crowd between the two counts: the rule keeps its smoothed count beside the value.
          crowd(f, Math.round((t.n.crowdLo + t.n.crowdHi) / TWO));
          tick(f, EASE);
          const stood = fieldOf(f);
          expect(stood).toBeLessThan(ZOOM_NONE);
          expect('field' in camOf(f)).toBe(true);
          expect('crowd' in camOf(f)).toBe(true);
          // The step asks more than the rate gives a tick: the test asks something.
          expect(ZOOM_NONE - stood).toBeGreaterThan(stepMost(t.n));
          warn(f);
          tick(f);
          expect(fieldOf(f)).toBe(ZOOM_NONE);
          expect('field' in camOf(f)).toBe(false);
          expect('crowd' in camOf(f)).toBe(false);
        });

        it('(3a) the zoom shown does not step with the value: the ease into the ring starts from the zoom shown on the tick before and runs by the ring\'s own curve', () => {
          const f = close();
          tick(f, EASE);
          const from = f.state.view.zoom;
          expect(from).toBe(t.n.start);
          const to = fightZoom(f);
          warn(f);
          let last = from;
          for (let i = 1; i <= EASE; i++) {
            tick(f);
            const v = f.state.view;
            expect(Math.abs(v.zoom - (from + (to - from) * eased(i)))).toBeLessThanOrEqual(SMALL);
            expect(v.zoom).toBeGreaterThanOrEqual(last);
            expect(v.zoom - last).toBeLessThanOrEqual((to - from) * STEEPEST + SMALL);
            expect(v.w).toBe(v.base.w * v.zoom);
            expect(v.h).toBe(v.base.h * v.zoom);
            last = v.zoom;
          }
          expect(last).toBe(to);
        });

        it('(3b) the lead and its cap go by the lesser of 1.00 and the zoom shown: on every tick of the ease the camera looks ahead by that share, less the ring\'s weight, and by no step', () => {
          const f = close();
          steer(f, 1, 1);
          tick(f, EASE * PER_CENT);
          const cam = camOf(f);
          /** What the field camera aims at beyond the knight's rest place, read back from its catch-up. */
          const ahead = (fx: number, fy: number): { x: number; y: number } => {
            const v = f.state.view;
            const restY = settingNumber(v.base.h > v.base.w ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape');
            return {
              x: (cam.fx - fx * LEFT) / (1 - LEFT) - f.state.rider.pos.x - (v.w / TWO - settingNumber('camera_rest_x') * v.w),
              y: (cam.fy - fy * LEFT) / (1 - LEFT) - f.state.rider.pos.y - (v.h / TWO - restY * v.h),
            };
          };
          /** The lead of the plan at 1.00: along his velocity by camera_lead_s, at most camera_lead_max_L. */
          const lead = (): { x: number; y: number } => {
            const vel = f.state.rider.vel;
            const x = vel.x * settingNumber('camera_lead_s');
            const y = vel.y * settingNumber('camera_lead_s');
            const long = Math.sqrt(x * x + y * y);
            const most = settingNumber('camera_lead_max_L');
            return long > most ? { x: x * most / long, y: y * most / long } : { x, y };
          };
          let fx = cam.fx;
          let fy = cam.fy;
          tick(f);
          // In the field the share is the field's value, as before this rule (addendum 031, rule 7).
          let was = ahead(fx, fy);
          expect(lead().x).toBeGreaterThan(0);
          expect(lead().y).toBeGreaterThan(0);
          expect(Math.abs(was.x - lead().x * t.n.start)).toBeLessThanOrEqual(SMALL_L);
          expect(Math.abs(was.y - lead().y * t.n.start)).toBeLessThanOrEqual(SMALL_L);
          warn(f);
          let lastZoom = f.state.view.zoom;
          for (let i = 1; i <= EASE; i++) {
            fx = cam.fx;
            fy = cam.fy;
            tick(f);
            const zoom = f.state.view.zoom;
            const share = Math.min(ZOOM_NONE, zoom);
            const now = ahead(fx, fy);
            const full = lead();
            expect(Math.abs(now.x - full.x * share * (1 - cam.onX))).toBeLessThanOrEqual(SMALL_L);
            expect(Math.abs(now.y - full.y * share * (1 - cam.onY))).toBeLessThanOrEqual(SMALL_L);
            // By no step: it grew by no more than the view grew, and the ring's weight takes the rest.
            expect(now.x - was.x).toBeLessThanOrEqual(full.x * (zoom - lastZoom) + SMALL_L);
            expect(now.y - was.y).toBeLessThanOrEqual(full.y * (zoom - lastZoom) + SMALL_L);
            was = now;
            lastZoom = zoom;
          }
        });

        it('(3c) the rectangle\'s centre does not jump against the knight on that tick: it moves by no more than the ease\'s first share of the fight\'s rectangle', () => {
          const f = close();
          steer(f, 1, 1);
          tick(f, EASE * PER_CENT);
          const v = f.state.view;
          const r = f.state.rider;
          const before = { x: v.x - r.pos.x, y: v.y - r.pos.y };
          tick(f);
          // At rest against him: the camera has caught up.
          expect(Math.abs(v.x - r.pos.x - before.x)).toBeLessThanOrEqual(SMALL_L);
          expect(Math.abs(v.y - r.pos.y - before.y)).toBeLessThanOrEqual(SMALL_L);
          const to = fightZoom(f);
          warn(f);
          tick(f);
          expect(fieldOf(f)).toBe(ZOOM_NONE);
          expect(Math.abs(v.x - r.pos.x - before.x)).toBeLessThanOrEqual(v.base.w * to * eased(1) + SMALL_L);
          expect(Math.abs(v.y - r.pos.y - before.y)).toBeLessThanOrEqual(v.base.h * to * eased(1) + SMALL_L);
        });

        it('(4) the way back finds 1.00: after the fight the zoom eases from the ring\'s to 1.00, by no jump, and stands on it', () => {
          const f = close();
          tick(f, EASE);
          warn(f);
          tick(f, WARNING);
          lock(f);
          tick(f, EASE);
          const zoom = fightZoom(f);
          expect(f.state.view.zoom).toBe(zoom);
          over(f);
          let last = zoom;
          for (let i = 1; i <= EASE; i++) {
            tick(f);
            const v = f.state.view;
            expect(Math.abs(v.zoom - (zoom + (ZOOM_NONE - zoom) * eased(i)))).toBeLessThanOrEqual(SMALL);
            expect(v.zoom).toBeLessThanOrEqual(last);
            expect(v.zoom).toBeGreaterThanOrEqual(ZOOM_NONE);
            expect(v.w).toBe(v.base.w * v.zoom);
            expect(v.h).toBe(v.base.h * v.zoom);
            last = v.zoom;
          }
          expect(last).toBe(ZOOM_NONE);
          for (let i = 0; i < EASE + EASE; i++) {
            tick(f);
            expect(f.state.view.zoom).toBe(ZOOM_NONE);
            expect(f.state.view.w).toBe(f.state.view.base.w);
            expect(f.state.view.h).toBe(f.state.view.base.h);
          }
        });

        if (w.aspect < 1) {
          it('(4) the upright phone, whose cap is 1.00: the ring eases from the value shown to 1.00 and the view stays there, through the fight and after it', () => {
            const f = close();
            tick(f, EASE);
            expect(fightZoom(f)).toBe(ZOOM_NONE);
            warn(f);
            tick(f, EASE);
            expect(f.state.view.zoom).toBe(ZOOM_NONE);
            tick(f, WARNING - EASE);
            lock(f);
            for (let i = 0; i < EASE; i++) {
              tick(f);
              expect(f.state.view.zoom).toBe(ZOOM_NONE);
            }
            over(f);
            for (let i = 0; i < EASE + EASE; i++) {
              tick(f);
              expect(f.state.view.zoom).toBe(ZOOM_NONE);
            }
          });
        }

        it('(5) from that tick to the level\'s end the value is 1.00: crowd or none, the clock running, no key is kept and the zoom never falls under 1.00 once the ring\'s ease is over; a second ring changes nothing', () => {
          // The rule's own clock and crowd run under it: the tried data as it is, the ring before the hold is over.
          const f = fixtureOf(t.data, w);
          tick(f);
          expect(fieldOf(f)).toBe(t.n.start);
          warn(f);
          const seen = f.state.clock.tick + 1;
          const all = ticks(lengthOf(f));
          let second = false;
          for (let i = 0; i < all; i++) {
            if (f.state.clock.tick === seen + WARNING) lock(f);
            if (f.state.clock.tick === seen + WARNING + EASE) {
              over(f);
              // A thin crowd, under the count that asks anything: a twin without a ring would stand closer.
              crowd(f, Math.max(0, Math.floor(t.n.crowdLo)));
            }
            if (!second && f.state.clock.tick === seen + WARNING + EASE * PER_CENT) {
              warn(f);
              second = true;
            }
            if (second && f.state.clock.tick === seen + WARNING + EASE * PER_CENT + WARNING) lock(f);
            if (second && f.state.clock.tick === seen + WARNING + EASE * PER_CENT + WARNING + EASE) over(f);
            tick(f);
            expect(fieldOf(f)).toBe(ZOOM_NONE);
            expect('field' in camOf(f)).toBe(false);
            expect('crowd' in camOf(f)).toBe(false);
            if (f.state.clock.tick >= seen + EASE) expect(f.state.view.zoom).toBeGreaterThanOrEqual(ZOOM_NONE);
            if (f.state.boss === null && f.state.clock.tick > seen + WARNING + EASE + EASE && !(second && f.state.clock.tick <= seen + WARNING + EASE * PER_CENT + WARNING + EASE + EASE)) expect(f.state.view.zoom).toBe(ZOOM_NONE);
          }
          expect(second).toBe(true);
          // The twin that met no ring is closer at the same hour of its ride: the ring is what ended it.
          const twin = fixtureOf(t.data, w);
          tick(twin, seen + EASE);
          expect(fieldOf(twin)).toBeLessThan(ZOOM_NONE);
        });

        it('(6) at a start of 1.00 the rule keeps no key before a ring, in it or after it, and the ring\'s zoom and the way back are as they were', () => {
          const f = fixtureOf(offOf(t), w);
          const check = (): void => {
            expect('field' in camOf(f)).toBe(false);
            expect('crowd' in camOf(f)).toBe(false);
          };
          check();
          for (let i = 0; i < EASE; i++) {
            tick(f);
            check();
            expect(f.state.view.zoom).toBe(ZOOM_NONE);
          }
          warn(f);
          for (let i = 0; i < WARNING; i++) {
            tick(f);
            check();
          }
          expect(f.state.view.zoom).toBe(fightZoom(f));
          lock(f);
          tick(f, EASE);
          over(f);
          for (let i = 0; i < EASE; i++) {
            tick(f);
            check();
          }
          expect(f.state.view.zoom).toBe(ZOOM_NONE);
        });
      });
    }
  });
}
