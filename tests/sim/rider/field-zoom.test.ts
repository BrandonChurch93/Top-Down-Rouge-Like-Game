// The field's zoom (kit/addenda/031; the lead's order of Dec 5, 2026, 12:39 PM MT on Brandon's words of
// 11:53 AM: "start more zoomed in and then slowly zoom out as you progress, and it gets more crazier with
// more enemies on screen"; the lead's rulings of 12:45 PM and 12:46 PM MT), clause by clause, on the plan's
// four windows:
//  (a) the level starts at field_zoom_start: from the state's first tick the rectangle shown is the
//      window's sides times it, and the knight is at his rest place in it;
//  (b) the clock's floor: the start value through field_zoom_hold_s, then the smooth step to 1.00 at
//      field_zoom_full_share of the level's length, on the wave clock;
//  (c) the crowd: the live enemies inside the BASE rectangle about the camera, smoothed by a one-pole filter
//      of field_zoom_crowd_smooth_s; field_zoom_crowd_lo or fewer gives the start value,
//      field_zoom_crowd_hi or more gives 1.00, the smooth step between;
//  (d) it is the wider of the two; in the field it never falls and never passes 1.00;
//  (e) it moves no faster than field_zoom_rate_per_s;
//  (f) the lead and its cap are multiplied by the field's value;
//  (g) every reader reads the rectangle really shown: the hold at a wall;
//  (h) Reduce motion drifts the same;
//  (i) a window changed keeps the zoom;
//  (j) at 1.00 the rule keeps nothing in the state: a start of 1.00 is a data without the rule's other six
//      names, to the bit (the start's own name stays: the contract refuses a data that lacks it).
// No number of the game is typed here (tests/sim/rider/field-zoom-bed.ts).
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, levelId, makeFixture, setViewBase, stepSeconds, viewOf } from '../../../src/sim/contract/index';
import type { Fixture, SimData } from '../../../src/sim/contract/index';
import { exp } from '../../../src/core/math';
import { field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { NAMELESS, TRIED, WINDOWS, crowdAt, dataWith, fixtureOf, floorAt, lengthOf, offOf, stepMost, tick, ticks } from './field-zoom-bed';
import type { FieldNumbers, Tried, Window } from './field-zoom-bed';
import { body } from './helpers';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PER_CENT = 100;
const EASE_S = settingNumber('boss_camera_ease_s');
/** The rounding of a few sums of zooms: none is over 1. */
const SMALL = Number.EPSILON * PER_CENT;
const digitsOf = (most: number): number => -Math.log10(most * TWO);
/** Long enough for the catch-up to bring the camera to rest. */
const REST = ticks(EASE_S) * PER_CENT;

/** The data of a tried one whose clock's floor never rises in the level: the hold is longer than the level. */
function crowdOnly(t: Tried, f: Fixture, over: Partial<FieldNumbers> = {}): SimData {
  return dataWith({ ...t.n, holdS: lengthOf(f) * TWO, ...over });
}
/** The data of a tried one whose filter and rate are out of the way: the count is the count at once, and a tick may take the whole way. */
const sharp = (t: Tried, f: Fixture): SimData => crowdOnly(t, f, { smoothS: 0, ratePerS: 1 / stepSeconds() });
/** `count` standing bodies about the knight, well inside every rectangle. */
function crowd(f: Fixture, count: number): void {
  for (let i = 0; i < count; i++) body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contact: false });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
const seconds = (f: Fixture): number => f.state.clock.wave * stepSeconds();

for (const t of TRIED) {
  describe(`the field's zoom under ${t.name}`, () => {
    it('the data says a start under 1.00, a low count under the high one and a rate: these tests ask something', () => {
      expect(t.n.start).toBeGreaterThan(0);
      expect(t.n.start).toBeLessThan(ZOOM_NONE);
      expect(t.n.crowdLo).toBeLessThan(t.n.crowdHi);
      expect(t.n.ratePerS).toBeGreaterThan(0);
      expect(t.n.holdS).toBeGreaterThan(0);
    });

    for (const w of WINDOWS) {
      describe(w.name, () => {
        it('(a) at the state\'s first tick the zoom is the start value and the rectangle shown is the window\'s sides times it', () => {
          const f = fixtureOf(t.data, w);
          const v = f.state.view;
          expect(v.zoom).toBe(t.n.start);
          expect(v.w).toBe(v.base.w * t.n.start);
          expect(v.h).toBe(v.base.h * t.n.start);
          tick(f);
          expect(v.zoom).toBe(t.n.start);
          expect(v.w).toBe(v.base.w * t.n.start);
          expect(v.h).toBe(v.base.h * t.n.start);
        });

        it('(a) the knight starts at his rest place in the rectangle shown', () => {
          const f = fixtureOf(t.data, w);
          const v = f.state.view;
          const restY = settingNumber(v.base.h > v.base.w ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape');
          for (const _ of [0, 1]) {
            expect((f.state.rider.pos.x - (v.x - v.w / TWO)) / v.w).toBeCloseTo(settingNumber('camera_rest_x'), digitsOf(SMALL));
            expect((f.state.rider.pos.y - (v.y - v.h / TWO)) / v.h).toBeCloseTo(restY, digitsOf(SMALL));
            tick(f);
          }
        });

        it('(b) with no crowd the zoom is the clock\'s floor on every tick: the start through the hold, the smooth step after it, 1.00 from the full share of the level\'s length', () => {
          const f = fixtureOf(t.data, w);
          const length = lengthOf(f);
          const full = t.n.fullShare * length;
          // The floor's steepest tick is under the rate, so the rate holds nothing back here.
          expect(((1 - t.n.start) * (TWO + 1) / TWO) / (full - t.n.holdS)).toBeLessThan(t.n.ratePerS);
          const end = ticks(full) + ticks(EASE_S);
          let between = 0;
          for (let i = 0; i < end; i++) {
            tick(f);
            const s = seconds(f);
            const zoom = f.state.view.zoom;
            if (s <= t.n.holdS) expect(zoom).toBe(t.n.start);
            else if (s >= full) expect(zoom).toBe(ZOOM_NONE);
            else {
              between += 1;
              if (Math.abs(zoom - floorAt(t.n, length, s)) > SMALL) expect(`${zoom} at ${s} s`).toBe(`${floorAt(t.n, length, s)} at ${s} s`);
            }
          }
          expect(between).toBeGreaterThan(0);
        });

        it('(b) the floor is read on the wave clock: while the wave clock stands, as in a boss\'s fight, the zoom stands', () => {
          const f = fixtureOf(t.data, w);
          tick(f, ticks((t.n.holdS + t.n.fullShare * lengthOf(f)) / TWO));
          const stood = f.state.view.zoom;
          expect(stood).toBeGreaterThan(t.n.start);
          expect(stood).toBeLessThan(ZOOM_NONE);
          tick(f, ticks(EASE_S));
          const moved = f.state.view.zoom;
          expect(moved).toBeGreaterThan(stood);
          for (let i = 0; i < ticks(EASE_S); i++) {
            f.state.clock.tick += 1;
            rider.move(f.state, f.ctx);
            expect(f.state.view.zoom).toBe(moved);
          }
        });

        it('(c) the low count of enemies or fewer gives the start value', () => {
          const f = fixtureOf(t.data, w);
          const g = fixtureOf(crowdOnly(t, f), w);
          crowd(g, t.n.crowdLo);
          for (let i = 0; i < REST; i++) {
            tick(g);
            expect(g.state.view.zoom).toBe(t.n.start);
          }
        });

        it('(c) the high count or more gives 1.00, and (e) the way there takes no less than the rate allows', () => {
          const f = fixtureOf(t.data, w);
          const g = fixtureOf(crowdOnly(t, f), w);
          crowd(g, t.n.crowdHi);
          const least = (1 - t.n.start) / stepMost(t.n);
          let took = 0;
          let last = g.state.view.zoom;
          while (g.state.view.zoom < ZOOM_NONE && took < least * PER_CENT) {
            tick(g);
            took += 1;
            const zoom = g.state.view.zoom;
            expect(zoom - last).toBeLessThanOrEqual(stepMost(t.n) + SMALL);
            expect(zoom).toBeGreaterThanOrEqual(last);
            last = zoom;
          }
          expect(g.state.view.zoom).toBe(ZOOM_NONE);
          expect(took).toBeGreaterThanOrEqual(Math.floor(least));
        });

        it('(c) between the two counts the value is the smooth step', () => {
          const f = fixtureOf(t.data, w);
          const g = fixtureOf(sharp(t, f), w);
          for (let count = t.n.crowdLo; count <= t.n.crowdHi; count++) {
            if (count > t.n.crowdLo) crowd(g, 1);
            else crowd(g, count);
            tick(g);
            expect(g.state.view.zoom).toBeCloseTo(crowdAt(t.n, count), digitsOf(SMALL));
          }
          expect(g.state.view.zoom).toBe(ZOOM_NONE);
        });

        it('(c) the count is smoothed by a one-pole filter of the smoothing time, made with the core\'s exp', () => {
          const f = fixtureOf(t.data, w);
          const g = fixtureOf(crowdOnly(t, f, { ratePerS: 1 / stepSeconds() }), w);
          crowd(g, t.n.crowdHi * TWO);
          const keep = exp(-stepSeconds() / t.n.smoothS);
          let kept = 0;
          let rose = 0;
          for (let i = 0; i < ticks(t.n.smoothS) * TWO; i++) {
            tick(g);
            kept += (t.n.crowdHi * TWO - kept) * (1 - keep);
            const zoom = g.state.view.zoom;
            if (zoom > t.n.start && zoom < ZOOM_NONE) rose += 1;
            expect(zoom).toBeCloseTo(crowdAt(t.n, kept), digitsOf(SMALL));
          }
          expect(rose).toBeGreaterThan(0);
        });

        it('(c) a body outside the BASE rectangle is not counted, a body gone is not counted, and one inside the BASE rectangle but outside the rectangle shown is', () => {
          const f = fixtureOf(t.data, w);
          const data = sharp(t, f);
          const laid = (dx: number, dy: number, gone = false): number => {
            const g = fixtureOf(data, w);
            tick(g);
            const v = g.state.view;
            for (let i = 0; i < t.n.crowdHi; i++) body(g, v.x + dx * v.base.w / TWO, v.y + dy * v.base.h / TWO, { contact: false, gone });
            tick(g);
            return g.state.view.zoom;
          };
          const outside = 1 + SMALL;
          const insideBase = (1 + t.n.start) / TWO;
          expect(laid(outside, 0)).toBe(t.n.start);
          expect(laid(-outside, 0)).toBe(t.n.start);
          expect(laid(0, outside)).toBe(t.n.start);
          expect(laid(0, -outside)).toBe(t.n.start);
          expect(laid(0, 0, true)).toBe(t.n.start);
          expect(laid(insideBase, 0)).toBe(ZOOM_NONE);
          expect(laid(0, -insideBase)).toBe(ZOOM_NONE);
          expect(laid(0, 0)).toBe(ZOOM_NONE);
        });

        it('(d) it never falls: the crowd gone, the value stands', () => {
          const f = fixtureOf(t.data, w);
          const g = fixtureOf(crowdOnly(t, f), w);
          crowd(g, t.n.crowdHi);
          tick(g, Math.floor((1 - t.n.start) / stepMost(t.n) / TWO));
          const stood = g.state.view.zoom;
          expect(stood).toBeGreaterThan(t.n.start);
          expect(stood).toBeLessThan(ZOOM_NONE);
          for (const e of g.state.enemies) e.gone = true;
          g.state.enemies.length = 0;
          let last = stood;
          for (let i = 0; i < REST; i++) {
            tick(g);
            expect(g.state.view.zoom).toBeGreaterThanOrEqual(last);
            last = g.state.view.zoom;
          }
          // What the filter still held of the crowd at that tick ran out; nothing was given back.
          expect(last).toBeLessThan(ZOOM_NONE);
          tick(g, REST);
          expect(g.state.view.zoom).toBe(last);
        });

        it('(d) it is the wider of the two, and never passes 1.00', () => {
          const f = fixtureOf(t.data, w);
          crowd(f, t.n.crowdHi * TWO);
          const length = lengthOf(f);
          let last = f.state.view.zoom;
          let byCrowd = 0;
          for (let i = 0; i < ticks(t.n.fullShare * length) + ticks(EASE_S); i++) {
            tick(f);
            const zoom = f.state.view.zoom;
            expect(zoom).toBeGreaterThanOrEqual(floorAt(t.n, length, seconds(f)) - SMALL);
            expect(zoom).toBeGreaterThanOrEqual(last);
            expect(zoom).toBeLessThanOrEqual(ZOOM_NONE);
            expect(zoom - last).toBeLessThanOrEqual(stepMost(t.n) + SMALL);
            if (zoom > floorAt(t.n, length, seconds(f)) + SMALL) byCrowd += 1;
            last = zoom;
          }
          expect(byCrowd).toBeGreaterThan(0);
          expect(last).toBe(ZOOM_NONE);
        });

        for (const share of [1, 1 / TWO]) {
          it(`(f) the lead and its cap are multiplied by the field's value: riding at ${share} of the stick, the camera looks ahead by the start value's share of what it does at 1.00`, () => {
            const f = fixtureOf(t.data, w);
            const ride = (data: SimData): { ahead: number; lead: number; zoom: number } => {
              const g = fixtureOf(data, w);
              steer(g, share, 0);
              tick(g, REST);
              const v = g.state.view;
              const speed = Math.abs(g.state.rider.vel.x);
              const rest = v.w / TWO - settingNumber('camera_rest_x') * v.w;
              return { ahead: v.x - rest - g.state.rider.pos.x, lead: Math.min(speed * settingNumber('camera_lead_s'), settingNumber('camera_lead_max_L')), zoom: v.zoom };
            };
            const close = ride(crowdOnly(t, f));
            const wide = ride(dataWith({ ...t.n, start: 1 }));
            expect(close.zoom).toBe(t.n.start);
            expect(wide.zoom).toBe(ZOOM_NONE);
            expect(wide.lead).toBeGreaterThan(0);
            expect(close.lead).toBe(wide.lead);
            // What the catch-up leaves behind him is a length of the ride, the same in both.
            expect(wide.ahead - close.ahead).toBeCloseTo(wide.lead * (1 - t.n.start), digitsOf(SMALL * PER_CENT * PER_CENT));
          });
        }

        it('(h) Reduce motion drifts the same: tick for tick the zoom is the one with the option off', () => {
          const on = fixtureOf(t.data, w, { options: { reduceMotion: true } });
          const off = fixtureOf(t.data, w, { options: { reduceMotion: false } });
          crowd(on, t.n.crowdHi);
          crowd(off, t.n.crowdHi);
          let moved = 0;
          // The rate's whole way, and time enough beside it for the filter to come to the count.
          const most = (ticks((1 - t.n.start) / t.n.ratePerS) + ticks(t.n.smoothS)) * PER_CENT;
          for (let i = 0; i < most && off.state.view.zoom < ZOOM_NONE; i++) {
            tick(on);
            tick(off);
            if (off.state.view.zoom > t.n.start && off.state.view.zoom < ZOOM_NONE) moved += 1;
            expect(on.state.view.zoom).toBe(off.state.view.zoom);
          }
          expect(moved).toBeGreaterThan(0);
          expect(off.state.view.zoom).toBe(ZOOM_NONE);
        });

        it('(i) a window changed keeps the zoom: the rectangle shown is the new window\'s sides times it', () => {
          const f = fixtureOf(t.data, w);
          tick(f, ticks(t.n.holdS) + ticks(EASE_S));
          const zoom = f.state.view.zoom;
          for (const other of WINDOWS) {
            const view = viewOf(other.aspect, undefined, other.share);
            setViewBase(f.state, view.w, view.h, view.hudTop ?? 0, view.hudOver, view.hudTray);
            expect(f.state.view.zoom).toBe(zoom);
            expect(f.state.view.w).toBe(view.w * zoom);
            expect(f.state.view.h).toBe(view.h * zoom);
            // The wave clock stands: the next tick's zoom is this one's, in the new window.
            f.state.clock.tick += 1;
            rider.move(f.state, f.ctx);
            expect(f.state.view.zoom).toBe(zoom);
            expect(f.state.view.w).toBe(view.w * zoom);
            expect(f.state.view.h).toBe(view.h * zoom);
          }
        });

        it('(j) at 1.00 the rule keeps nothing in the state: under a start of 1.00 every tick\'s state is that of a data without the rule\'s other six names, to the bit', () => {
          const off = fixtureOf(offOf(t), w);
          const bare = fixtureOf(NAMELESS, w);
          crowd(off, t.n.crowdHi);
          crowd(bare, t.n.crowdHi);
          steer(off, 1, 1);
          steer(bare, 1, 1);
          expect(JSON.stringify(off.state)).toBe(JSON.stringify(bare.state));
          for (let i = 0; i < ticks(t.n.holdS) + ticks(EASE_S); i++) {
            tick(off);
            tick(bare);
            expect(off.state.view.zoom).toBe(ZOOM_NONE);
            if (JSON.stringify(off.state) !== JSON.stringify(bare.state)) expect(`tick ${off.state.clock.tick}: ${JSON.stringify(off.state.rider.own)}`).toBe(`tick ${bare.state.clock.tick}: ${JSON.stringify(bare.state.rider.own)}`);
          }
        });

        it('(j) once the field\'s value has come to 1.00 the camera\'s part is that of a start of 1.00', () => {
          const f = fixtureOf(t.data, w);
          const on = fixtureOf(sharp(t, f), w);
          const off = fixtureOf(offOf(t), w);
          crowd(on, t.n.crowdHi);
          crowd(off, t.n.crowdHi);
          tick(on, REST);
          tick(off, REST);
          expect(on.state.view.zoom).toBe(ZOOM_NONE);
          // The camera's centre came to rest from another place (the start's closer rectangle), so it is
          // the same place by the catch-up's rounding and not to the bit; every other key is, and no key
          // of the rule is left.
          type Part = { cam: Record<string, number> };
          const camOf = (g: Fixture): Record<string, number> => (g.state.rider.own as unknown as Part).cam;
          const less = (g: Fixture): string => JSON.stringify({ ...camOf(g), fx: 0, fy: 0 });
          expect(less(on)).toBe(less(off));
          expect(camOf(on)['fx']).toBeCloseTo(camOf(off)['fx']!, digitsOf(SMALL * PER_CENT));
          expect(camOf(on)['fy']).toBeCloseTo(camOf(off)['fy']!, digitsOf(SMALL * PER_CENT));
          expect(on.state.view.w).toBe(off.state.view.w);
          expect(on.state.view.h).toBe(off.state.view.h);
        });
      });
    }

    describe('(g) the hold at a wall reads the rectangle shown', () => {
      const OVER = settingNumber('camera_wall_overscan_L');
      const HALF = settingNumber('courtyard_size_L') / TWO;
      const BODY = settingNumber('rider_body_radius_L');
      const level = ((): number => {
        const table = planTable('GAME-PLAN-systems').tables.find((x) => x.header.includes('Map shape'))!;
        return Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === WALLED_COURTYARD)![table.header.indexOf('Level')]);
      })();
      const walled = (data: SimData, w: Window): Fixture =>
        makeFixture({ data, seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level }), view: viewOf(w.aspect, undefined, w.share) }, modules: { rider, field } });
      const against = (f: Fixture, x: number, y: number): Fixture['state']['view'] => {
        f.state.rider.pos = { x: x * (HALF - BODY - BODY), y: y * (HALF - BODY - BODY) };
        f.state.rider.prev = { ...f.state.rider.pos };
        steer(f, x, y);
        tick(f, REST);
        return f.state.view;
      };

      for (const w of WINDOWS) {
        it(`${w.name}: at the start value the wall's inner face stands the overscan inside the rectangle's side, left and right, and under the strip's lower side at the top`, () => {
          const data = crowdOnly(t, walled(t.data, w));
          const start = walled(data, w).state.view;
          expect(start.zoom).toBe(t.n.start);
          let asked = 0;
          if (start.w < (HALF + OVER) * TWO) {
            const left = against(walled(data, w), -1, 0);
            expect(left.zoom).toBe(t.n.start);
            expect(left.x - left.w / TWO).toBeCloseTo(-HALF - OVER, digitsOf(SMALL * PER_CENT));
            const right = against(walled(data, w), 1, 0);
            expect(right.x + right.w / TWO).toBeCloseTo(HALF + OVER, digitsOf(SMALL * PER_CENT));
            asked += 1;
          }
          const strip = start.base.hudTop * start.zoom;
          if (start.h - strip < (HALF + OVER) * TWO) {
            const top = against(walled(data, w), 0, -1);
            expect(top.zoom).toBe(t.n.start);
            expect(top.y - top.h / TWO + top.base.hudTop * top.zoom).toBeCloseTo(-HALF - OVER, digitsOf(SMALL * PER_CENT));
            const foot = against(walled(data, w), 0, 1);
            expect(foot.y + foot.h / TWO).toBeCloseTo(HALF + OVER, digitsOf(SMALL * PER_CENT));
            asked += 1;
          }
          expect(asked).toBeGreaterThan(0);
        });

        it(`${w.name}: on a walled map the start's rectangle is held at the start value from the first tick`, () => {
          const f = walled(t.data, w);
          const first = { ...f.state.view };
          expect(first.zoom).toBe(t.n.start);
          tick(f);
          expect(f.state.view.x).toBeCloseTo(first.x, digitsOf(SMALL * PER_CENT));
          expect(f.state.view.y).toBeCloseTo(first.y, digitsOf(SMALL * PER_CENT));
        });
      }
    });
  });
}
