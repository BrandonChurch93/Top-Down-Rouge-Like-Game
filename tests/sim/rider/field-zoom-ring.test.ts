// The field's zoom at a ring (kit/addenda/031; the lead's order of Dec 5, 2026, 12:39 PM MT, pick 3, and the
// rulings of 12:45 PM MT), clause by clause, on the plan's four windows:
//  (a) a ring's zoom is min(max(field, need), cap), need and cap as before the rule: the zoom the fight
//      goes to is the one of a start of 1.00, in every window;
//  (b) the ease goes from the field's value to it, from the warning's first tick, by no jump;
//  (c) the way back goes to the field's value, by no jump, and stands on it;
//  (d) the upright phone eases from the field's value to 1.00;
//  (e) the field's value does not go on under a fight: the ring ended the close view, and a twin that met
//      no fight is still closer when the way back is over;
//  (f) Reduce motion: the zoom steps to the fight's at the warning's first tick and steps back to the
//      field's value at the tick the ease back would end.
// MOVED BY kit/addenda/033 (a ring ends the close view; the lead's ruling C of Dec 5, 2026, 5:35 PM MT), rule
// 4: "Rule 6 of addendum 031 stands in its words (`The way back after the fight goes to the field value, by
// today's ease`); what changes is the value it finds there": from the warning's first tick the field's value
// is 1.00, so (c) and (f) find 1.00 where they found the start value, and (e), which held that the value
// drifts on under a fight (addendum 031 as built), holds what rule 1 puts in its place. (a), (b) and (d)
// stand as they were. The clauses of 033 itself are field-zoom-first-ring.test.ts.
// No number of the game is typed here (tests/sim/rider/field-zoom-bed.ts).
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, SimData } from '../../../src/sim/contract/index';
import { ringFit } from '../../../src/sim/rider/index';
import { MADE, TRIED, WINDOWS, crowdAt, dataWith, fixtureOf, lengthOf, offOf, tick, ticks } from './field-zoom-bed';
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
/** The smooth step's steepest share of its way in one tick: three halves of an even tick's. */
const STEEPEST = (TWO + 1) / TWO / EASE;

/** The data of a tried one whose clock's floor never rises in the level: the crowd alone moves the value. */
const crowdOnly = (t: Tried, f: Fixture): SimData => dataWith({ ...t.n, holdS: lengthOf(f) * TWO });
/** A boss's warning begins: the faint ring rides with him. */
function warn(f: Fixture): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: RING_R, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return fight;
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
/** The zoom the fight goes to in the fixture's window, under a data. */
const fightZoom = (f: Fixture, data: SimData): number => ringFit(data, f.state.view.base, RING_R).zoom;
/** The field's value: what the rule keeps in the camera's own part, 1.00 where it keeps none. */
const fieldOf = (f: Fixture): number => (f.state.rider.own as unknown as { cam: { field?: number } }).cam.field ?? ZOOM_NONE;
function crowd(f: Fixture, count: number): void {
  for (let i = 0; i < count; i++) body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contact: false });
}

for (const t of TRIED) {
  describe(`a ring from the field's value under ${t.name}`, () => {
    for (const w of WINDOWS) {
      describe(w.name, () => {
        const close = (options: { reduceMotion?: boolean } = {}): Fixture => fixtureOf(crowdOnly(t, fixtureOf(t.data, w)), w, { options });

        it('(a) the zoom the fight goes to is the one of a start of 1.00: need and cap are as before the rule', () => {
          const f = close();
          expect(fightZoom(f, f.data)).toBe(fightZoom(f, MADE));
          expect(fightZoom(f, f.data)).toBe(fightZoom(f, offOf(t)));
          expect(fightZoom(f, f.data)).toBeGreaterThanOrEqual(ZOOM_NONE);
        });

        it('(b) the ease goes from the field\'s value to the fight\'s zoom from the warning\'s first tick, by no jump, and the fight stands on it', () => {
          const f = close();
          tick(f, EASE);
          expect(f.state.view.zoom).toBe(t.n.start);
          const zoom = fightZoom(f, f.data);
          const way = zoom - t.n.start;
          warn(f);
          let last = f.state.view.zoom;
          for (let i = 1; i <= EASE; i++) {
            tick(f);
            const v = f.state.view;
            if (i === 1) expect(v.zoom).toBeGreaterThan(t.n.start);
            expect(v.zoom).toBeGreaterThanOrEqual(last);
            expect(v.zoom - last).toBeLessThanOrEqual(way * STEEPEST + SMALL);
            expect(v.w).toBe(v.base.w * v.zoom);
            expect(v.h).toBe(v.base.h * v.zoom);
            last = v.zoom;
          }
          expect(last).toBe(zoom);
          tick(f, WARNING - EASE);
          lock(f);
          for (let i = 0; i < EASE + EASE; i++) {
            tick(f);
            expect(f.state.view.zoom).toBe(zoom);
          }
        });

        it('(c) the way back goes to the field\'s value, which a ring has put at 1.00 (addendum 033, rule 4), by no jump, and stands on it', () => {
          const f = close();
          warn(f);
          tick(f, WARNING);
          lock(f);
          tick(f, EASE);
          const zoom = fightZoom(f, f.data);
          expect(f.state.view.zoom).toBe(zoom);
          expect(fieldOf(f)).toBe(ZOOM_NONE);
          const way = zoom - ZOOM_NONE;
          over(f);
          let last = zoom;
          for (let i = 1; i <= EASE; i++) {
            tick(f);
            const v = f.state.view;
            if (i === 1 && way > 0) expect(v.zoom).toBeLessThan(zoom);
            expect(v.zoom).toBeLessThanOrEqual(last);
            expect(last - v.zoom).toBeLessThanOrEqual(way * STEEPEST + SMALL);
            expect(v.w).toBe(v.base.w * v.zoom);
            expect(v.h).toBe(v.base.h * v.zoom);
            last = v.zoom;
          }
          expect(last).toBe(ZOOM_NONE);
          for (let i = 0; i < EASE + EASE; i++) {
            tick(f);
            expect(f.state.view.zoom).toBe(ZOOM_NONE);
            expect(f.state.view.zoom).toBe(fieldOf(f));
          }
        });

        if (w.aspect < 1) {
          it('(d) the upright phone: the ring\'s cap is 1.00, so the ring eases from the field\'s value to 1.00', () => {
            const f = close();
            expect(fightZoom(f, f.data)).toBe(ZOOM_NONE);
            warn(f);
            tick(f, EASE);
            expect(f.state.view.zoom).toBe(ZOOM_NONE);
            expect(f.state.view.w).toBe(f.state.view.base.w);
            expect(f.state.view.h).toBe(f.state.view.base.h);
          });
        }

        it('(e) the field\'s value does not go on under a fight: the ring ended the close view (addendum 033, rule 1), and a twin that met no fight is still closer when the way back is over', () => {
          const met = close();
          const twin = close();
          // A crowd between the two counts: the twin's value comes to rest between the start and 1.00.
          const count = Math.round((t.n.crowdLo + t.n.crowdHi) / TWO);
          crowd(met, count);
          crowd(twin, count);
          warn(met);
          tick(met, WARNING);
          tick(twin, WARNING);
          lock(met);
          tick(met, EASE);
          tick(twin, EASE);
          expect(twin.state.view.zoom).toBeGreaterThan(t.n.start);
          expect(met.state.view.zoom).toBe(fightZoom(met, met.data));
          over(met);
          tick(met, EASE);
          tick(twin, EASE);
          for (let i = 0; i < EASE * PER_CENT; i++) {
            expect(met.state.view.zoom).toBe(ZOOM_NONE);
            expect(fieldOf(met)).toBe(ZOOM_NONE);
            expect(twin.state.view.zoom).toBeLessThan(ZOOM_NONE);
            tick(met);
            tick(twin);
          }
          expect(twin.state.view.zoom).toBeLessThanOrEqual(crowdAt(t.n, count) + SMALL);
          expect(twin.state.view.zoom).toBeGreaterThan(t.n.start);
        });

        it('(f) Reduce motion: the zoom steps to the fight\'s at the warning\'s first tick, and steps back to the field\'s value, 1.00 by then (addendum 033, rule 4), at the tick the ease back would end', () => {
          const f = close({ reduceMotion: true });
          tick(f, EASE);
          expect(f.state.view.zoom).toBe(t.n.start);
          const zoom = fightZoom(f, f.data);
          warn(f);
          tick(f);
          expect(f.state.view.zoom).toBe(zoom);
          tick(f, WARNING - 1);
          lock(f);
          tick(f, EASE);
          expect(f.state.view.zoom).toBe(zoom);
          over(f);
          for (let i = 1; i < EASE; i++) {
            tick(f);
            expect(f.state.view.zoom).toBe(zoom);
          }
          tick(f);
          expect(fieldOf(f)).toBe(ZOOM_NONE);
          expect(f.state.view.zoom).toBe(ZOOM_NONE);
          expect(f.state.view.w).toBe(f.state.view.base.w);
          expect(f.state.view.h).toBe(f.state.view.base.h);
        });
      });
    }
  });
}
