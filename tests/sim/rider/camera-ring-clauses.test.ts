// THE CAMERA AT A RING: the clauses the sweep of Dec 9, 2026 found with no test (the lead's order rf10 of
// 6:02 AM MT, OWED O2242; work/reports/rider_field_builder.md, batch G). One clause, one test, each seen red
// on its own throwaway change of src/sim/rider/index.ts; the file itself is not moved. The plan's lines:
// game-plan/BALANCE-feel.md l.136, l.176, l.446; work/CAMERA.md (the rule, 6; the manager's rulings of 8:40
// PM MT, point 5); kit/addenda/019-a-standard-ring-held-at-the-cap.md, rule 4.
// The windows are the plan's own (the tables of l.55 and l.139); no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, makeFixture, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, SimData } from '../../../src/sim/contract/index';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { planTables } from './helpers';
import { MADE, ROOM, heldAtCap } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const RING_R = settingNumber('boss_arena_radius_L');
const BAND = proseNumber('boss_arena_band_L');
/** The outer span of a standard ring: the floor and the band on each side (BALANCE-feel.md l.132). */
const OUTER = (RING_R + BAND) + (RING_R + BAND);
/** The rings of the plan's table (l.132): a boss's, a lord's, the Runner's. */
const RINGS = [RING_R, settingNumber('lord_arena_radius_L'), settingNumber('boss_arena_radius_runner_L')];
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const PER_CENT = 100;

interface Window { name: string; aspect: number; share: number }
/** The four windows of the plan: the table of l.55 (the reference size, the top HUD share). */
function windows(): Window[] {
  const shapes = planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!;
  return shapes.rows.map((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    return {
      name: cell.slice(0, cell.indexOf('(')).trim(),
      aspect: Number(size[1]) / Number(size[2]),
      share: parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT,
    };
  });
}
const WINDOWS = windows();

/** The window itself (kit/addenda/032): the rides here start at 1.00, so that the ring's zoom is the table's. */
function fixture(w: Window, data?: SimData): Fixture {
  return makeFixture({ ...(data === undefined ? {} : { data }), modules: { rider }, start: { fieldZoomStart: ZOOM_NONE, view: viewOf(w.aspect, undefined, w.share) } });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
/** A tick of the settling after Clear, as the loop runs it: no step 5, the camera's step alone (src/sim/loop/sim.ts; RiderModule.settleCamera). */
function settle(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.settleCamera!(f.state, f.ctx);
}
/** The warning starts, as the boss module starts it: a faint ring that is not locked. */
function warn(f: Fixture, r = RING_R): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false }, open: false, openUntil: 0, own: {},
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
/** A whole warning ridden at a slant, the lock, and the fight on for the ease's time: the view stands at the ring. */
function toFight(f: Fixture, r = RING_R): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: -STEER_GRID, tick: f.state.run.gateTick });
  tick(f, EASE);
  warn(f, r);
  tick(f, WARNING);
  lock(f);
  tick(f, EASE);
}
const shown = (f: Fixture) => ({ x: f.state.view.x, y: f.state.view.y, w: f.state.view.w, h: f.state.view.h, zoom: f.state.view.zoom });

describe('boss_camera_fit (BALANCE-feel.md l.136, "`boss_camera_fit = on` eases the camera out"; l.446, the flag: "Eases camera out on boss warning when ring does not fit")', () => {
  /** The made data with the flag off; every other word and number is the made data's. */
  const OFF: SimData = { ...MADE, word: (name) => ((name as string) === 'boss_camera_fit' ? 'off' : MADE.word(name)) };

  it('the bed: the made data has the flag on, and under it some window of the plan zooms out for some ring', () => {
    expect(MADE.word('boss_camera_fit')).toBe('on');
    const zooms = WINDOWS.flatMap((w) => RINGS.map((r) => {
      const size = viewOf(w.aspect, undefined, w.share);
      return ringFit(MADE, { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 }, r).zoom;
    }));
    expect(Math.max(...zooms)).toBeGreaterThan(ZOOM_NONE);
  });

  it('with the flag off no ring zooms the camera out: the zoom of every ring in every window of the plan is ZOOM_NONE', () => {
    for (const w of WINDOWS) {
      const size = viewOf(w.aspect, undefined, w.share);
      for (const r of RINGS) expect(ringFit(OFF, { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 }, r).zoom, `${w.name}, a ring of ${r} L`).toBe(ZOOM_NONE);
    }
  });

  it('with the flag off a warning and a fight ridden show the window\'s own sides on every tick', () => {
    for (const w of WINDOWS) {
      const f = fixture(w, OFF);
      const base = { w: f.state.view.base.w, h: f.state.view.base.h };
      rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: -STEER_GRID, tick: f.state.run.gateTick });
      tick(f, EASE);
      warn(f);
      for (let i = 1; i <= WARNING + EASE; i++) {
        if (i === WARNING + 1) lock(f);
        tick(f);
        expect({ zoom: f.state.view.zoom, w: f.state.view.w, h: f.state.view.h }, `${w.name}, tick ${i} of the ring`).toEqual({ zoom: ZOOM_NONE, ...base });
      }
    }
  });
});

describe('a miss by the window\'s width is no held ring (kit/addenda/019, rule 4: "A ring of another size (a lord\'s, the Runner\'s), a phone held upright, and a miss by the window\'s width stay with line 176 as written")', () => {
  /**
   * Two windows that are none of the plan's: each misses a standard ring by its width at its own cap, and
   * each is so low that the frame of addendum 018 (the outer ring and the knight's room) misses by the height
   * too. Their sides are worked from the ring's span, the band and the caps; no strip.
   */
  const TALL_CAP = settingNumber('boss_camera_phone_portrait_max_zoom_out');
  const WIDE_CAP = settingNumber('boss_camera_max_zoom_out');
  const MISSES = [
    { name: 'taller than wide, a band narrower than the outer ring at its cap', base: { w: (OUTER - BAND) / TALL_CAP, h: OUTER / TALL_CAP, hudTop: 0 }, cap: TALL_CAP },
    { name: 'as high as wide, a band narrower than the outer ring at its cap', base: { w: (OUTER - BAND) / WIDE_CAP, h: (OUTER - BAND) / WIDE_CAP, hudTop: 0 }, cap: WIDE_CAP },
  ];
  for (const m of MISSES) {
    it(`${m.name}: the ring is not held, though the frame misses by the height at the cap`, () => {
      const fit = ringFit(MADE, m.base, RING_R);
      // The bed: it is the window's cap, the width misses the outer ring there, and the frame misses by the height.
      expect(fit.cap).toBe(m.cap);
      expect(OUTER / m.base.w).toBeGreaterThan(m.cap);
      expect((OUTER + ROOM) / (m.base.h - m.base.hudTop)).toBeGreaterThan(m.cap);
      expect(ROOM).toBeGreaterThan(0);
      // The clause.
      expect(fit.held).toBe(false);
      expect(fit.fitsX).toBe(false);
      expect(heldAtCap(MADE, m.base, RING_R)).toBe(false);
    });
  }
});

describe('the way back starts when the fight ends, however it ends (work/CAMERA.md, the rule, 6: "from the tick the fight\'s stage turns `dead` the zoom eases back to 1"; the manager\'s rulings of 8:40 PM MT, point 5: "however it ends (the boss dead, the rider dead, the level\'s end, a Runner gone), not at `dead` alone")', () => {
  /** The windows whose fight zooms out: the way back of the others has no zoom to show. */
  const ZOOMED = WINDOWS.filter((w) => {
    const size = viewOf(w.aspect, undefined, w.share);
    return ringFit(MADE, { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 }, RING_R).zoom > ZOOM_NONE;
  });

  it('the bed: a window of the plan zooms out for a boss\'s ring', () => {
    expect(ZOOMED.length).toBeGreaterThan(0);
  });

  it('a fight whose stage is `dead` while the fight still stands in the state: the view goes back as it does when the fight is cleared, tick for tick, and stands at ZOOM_NONE after boss_camera_ease_s', () => {
    for (const w of ZOOMED) {
      const dead = fixture(w);
      const gone = fixture(w);
      toFight(dead);
      toFight(gone);
      expect(shown(dead)).toEqual(shown(gone));
      expect(dead.state.view.zoom).toBeGreaterThan(ZOOM_NONE);
      dead.state.boss!.stage = 'dead';
      gone.state.boss = null;
      for (let i = 1; i <= EASE; i++) {
        tick(dead);
        tick(gone);
        expect(shown(dead), `${w.name}, tick ${i} of the way back`).toEqual(shown(gone));
        if (i < EASE) expect(dead.state.view.zoom, `${w.name}, tick ${i}`).toBeGreaterThan(ZOOM_NONE);
      }
      expect(dead.state.boss).not.toBeNull();
      expect(dead.state.view.zoom).toBe(ZOOM_NONE);
    }
  });

  it('the level\'s end (the clock held `cleared`, the settling\'s ticks) while the fight still stands in the state, its stage `fight`: the same way back', () => {
    for (const w of ZOOMED) {
      const ended = fixture(w);
      const gone = fixture(w);
      toFight(ended);
      toFight(gone);
      ended.state.clock.held = 'cleared';
      gone.state.clock.held = 'cleared';
      gone.state.boss = null;
      for (let i = 1; i <= EASE; i++) {
        settle(ended);
        settle(gone);
        expect(shown(ended), `${w.name}, tick ${i} of the way back`).toEqual(shown(gone));
        if (i < EASE) expect(ended.state.view.zoom, `${w.name}, tick ${i}`).toBeGreaterThan(ZOOM_NONE);
      }
      expect(ended.state.boss?.stage).toBe('fight');
      expect(ended.state.view.zoom).toBe(ZOOM_NONE);
    }
  });
});

describe('a ring that fits where the cap stops the zoom short of the box (kit/addenda/018, rule 2: "Where the cap stops the zoom short of the box, the lock stands at the cap with the outer ring whole, its lower edge on the lower edge of the HUD-clear rectangle, and what room there is lies above the ring")', () => {
  /** The windows of the plan and the rings of its table where that is so, and the ring is not a standard ring held at the cap (kit/addenda/019, rule 1). */
  const SHORT = WINDOWS.flatMap((w) => RINGS.map((r) => ({ w, r }))).filter(({ w, r }) => {
    const size = viewOf(w.aspect, undefined, w.share);
    const base = { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 };
    const fit = ringFit(MADE, base, r);
    return fit.fitsX && fit.fitsY && !fit.held && (fit.outer + fit.room) / (base.h - base.hudTop) > fit.cap;
  });

  it('the bed: the plan\'s windows hold such a ring', () => {
    expect(SHORT.length).toBeGreaterThan(0);
  });

  it('the lock stands at the cap, the outer ring\'s lower edge on the lower edge of the HUD-clear rectangle, and above the ring lies what room the cap leaves: less than the room asked', () => {
    for (const { w, r } of SHORT) {
      const f = fixture(w);
      toFight(f, r);
      const v = f.state.view;
      const fit = ringFit(MADE, v.base, r);
      const ring = f.state.boss!.ring!;
      const rounding = Number.EPSILON * (v.base.w + v.base.h) * (1 + 1 + 1 + 1);
      expect(v.zoom, `${w.name}, a ring of ${r} L`).toBe(fit.cap);
      const bottom = v.y + v.h / 2;
      const top = v.y - v.h / 2 + v.base.hudTop * v.zoom;
      const left = (v.base.h - v.base.hudTop) * fit.cap - fit.outer;
      expect(Math.abs(bottom - (ring.y + fit.outer / 2)), `${w.name}, a ring of ${r} L: the lower edges`).toBeLessThanOrEqual(rounding);
      expect(Math.abs(ring.y - fit.outer / 2 - top - left), `${w.name}, a ring of ${r} L: the room above`).toBeLessThanOrEqual(rounding);
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left).toBeLessThan(fit.room);
    }
  });
});
