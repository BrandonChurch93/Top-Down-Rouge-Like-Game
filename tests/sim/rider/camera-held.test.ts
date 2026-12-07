// A standard ring held at the cap (kit/addenda/019-a-standard-ring-held-at-the-cap.md, the manager's, Dec 4,
// 2026, 2:47 AM MT; the lead's order of 2:57 AM MT). On the computer, the iPad and a phone held sideways a
// ring of boss_arena_radius_L whose frame of addendum 018 (the outer ring and the knight's room above it)
// does not fit the HUD-clear rectangle by its height at the cap is held all the same: the zoom at the cap,
// side to side on the ring's centre, no lead, and up and down the view moves in a straight line with the
// knight's place across the floor. One rule of the addendum, one test.
// The windows are the plan's own (src/data/plan-tables/BALANCE-feel.json, the tables of l.55 and l.139) and
// the showcase's under their composed strips (src/ui/hud-top.ts); the data is taken with the setting of
// addendum 018 and without it (./knight-room.ts). No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, makeFixture, stepSeconds, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, SimData } from '../../../src/sim/contract/index';
import { RING_TOP_STOP, ringFit, rider } from '../../../src/sim/rider/index';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { planTables } from './helpers';
import { BARE, ROOMY, UP, frameLack, heldAtCap } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PER_CENT = 100;
const RING_R = settingNumber('boss_arena_radius_L');
const BAND = proseNumber('boss_arena_band_L');
const BODY = settingNumber('rider_body_radius_L');
/** The floor's radius and the band outside it (BALANCE-feel.md l.132). */
const OUTER = RING_R + BAND;
/** His place at the floor's edge, from the ring's centre: his body inside it (addendum 019, rule 2). */
const REACH = RING_R - BODY;
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const CAP = settingNumber('boss_camera_max_zoom_out');
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * RING_R * RING_R * PER_CENT;
/** The places across the floor the proportion is asked at. */
const PLACES = WARNING;

interface Window { name: string; aspect: number; share: number; data: SimData; roomy: boolean }
/** The plan's windows: the table of l.55 (the reference size, the top HUD share). */
function planWindows(): { name: string; aspect: number; share: number }[] {
  const shapes = planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!;
  return shapes.rows.map((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    return { name: `${cell.slice(0, cell.indexOf('(')).trim()} under the plan's share`, aspect: Number(size[1]) / Number(size[2]), share: parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT };
  });
}
/** The kinds of the boss's bar (src/ui/hud-top.ts, BarKind): the plain one, and the one with a row of words under it. */
const BARS: readonly (readonly [BarKind, string])[] = [['bar', 'the plain bar'], ['captioned', 'the bar with a row of words']];
/** The judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e): e is [string, { width: number; height: number }] => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1]);
/**
 * The judged windows under their strips as composed, the row with the boss's block, under each kind of bar
 * (the manager's ruling of Dec 2, 2026, 9:16 PM MT: hudTop is the bottom of the boss's block; src/ui/hud-top.ts
 * hudTopShareOf, the share the app sends).
 */
function composedWindows(): { name: string; key: string; aspect: number; share: number }[] {
  return JUDGED.flatMap(([key, win]) => BARS.map(([kind, bar]) => ({
    name: `${key} ${win.width}x${win.height} under its composed strip, ${bar}`,
    key,
    aspect: win.width / win.height,
    share: hudTopShareOf(referenceWindow(key, win), textScales()[0]! * PER_CENT, kind),
  })));
}
const baseOf = (w: { aspect: number; share: number }): { w: number; h: number; hudTop: number } => {
  const size = viewOf(w.aspect, undefined, w.share);
  return { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 };
};
const SHAPES = [...planWindows(), ...composedWindows()];
/** Every window, with the knight's room and without it. */
const ALL: Window[] = SHAPES.flatMap((w) => [
  { ...w, name: `${w.name}, with the knight's room`, data: ROOMY, roomy: true },
  { ...w, name: `${w.name}, a data that asks no room`, data: BARE, roomy: false },
]);
/** Those whose standard ring is held at the cap by the addendum's rule 1, summed in ./knight-room.ts. */
const HELD = ALL.filter((w) => heldAtCap(w.data, baseOf(w), RING_R));
/** Whether the outer ring alone fits a window at its cap, top to bottom. */
const outerFits = (w: Window): boolean => (OUTER + OUTER) / (baseOf(w).h - baseOf(w).hudTop) <= CAP;
/** The knight's room above the ring in a window's data (addendum 018, rule 1); none in a data that asks none. */
const roomOf = (w: Window): number => (w.roomy ? UP - BAND - BODY : 0);

function fixture(w: Window, reduce = false): Fixture {
  return makeFixture({ modules: { rider }, data: w.data, start: { view: viewOf(w.aspect, undefined, w.share), ...(reduce ? { options: { reduceMotion: true } } : {}) } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
function warn(f: Fixture, r = RING_R): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return fight;
}
function lock(f: Fixture): void {
  const fight = f.state.boss!;
  fight.ring!.x = f.state.rider.pos.x;
  fight.ring!.y = f.state.rider.pos.y;
  fight.ring!.locked = true;
  fight.stage = 'fight';
}
/** A fight on open ground: he stands, the warning, the lock about his place, and the ease over. */
function fight(w: Window, reduce = false, r = RING_R): Fixture {
  const f = fixture(w, reduce);
  steer(f, 0, 0);
  tick(f, EASE);
  warn(f, r);
  tick(f, WARNING);
  lock(f);
  tick(f, EASE);
  return f;
}
/** He is set down standing, `dx` beside and `dy` under the ring's centre, and one tick runs. */
function stand(f: Fixture, dy: number, dx = 0): void {
  const ring = f.state.boss!.ring!;
  f.state.rider.pos = { x: ring.x + dx, y: ring.y + dy };
  f.state.rider.vel = { x: 0, y: 0 };
  steer(f, 0, 0);
  tick(f);
}
/** The HUD-clear rectangle of the rectangle shown: its upper side (under the strip) and its lower side. */
function clear(f: Fixture): { top: number; bottom: number } {
  const v = f.state.view;
  return { top: v.y - v.h / TWO + v.base.hudTop * v.zoom, bottom: v.y + v.h / TWO };
}

describe('addendum 019: a standard ring held at the cap', () => {
  it('the windows asked: one at the least whose outer ring fits at the cap and whose frame does not, and one whose outer ring itself misses; with the knight\'s room and without it', () => {
    expect(HELD.some((w) => outerFits(w))).toBe(true);
    expect(HELD.some((w) => !outerFits(w))).toBe(true);
    expect(HELD.some((w) => w.roomy)).toBe(true);
    expect(HELD.some((w) => !w.roomy)).toBe(true);
    // Each is wider than tall, and in each the frame lacks some height at the cap.
    for (const w of HELD) {
      expect(w.aspect).toBeGreaterThan(1);
      expect(frameLack(w.data, baseOf(w), RING_R)).toBeGreaterThan(0);
    }
  });

  // The lead's ruling of Dec 4, 2026, 3:17 AM MT (a working reading; the manager's word replaces it): "the
  // rules' state names no device, so a standard ring is held where the outer ring fits the HUD-clear
  // rectangle's WIDTH at the cap and the frame of 018 misses by its height ... To hold by test and not by
  // guess: wide, ipad and phoneSideways come out as rule 1 says, phoneUpright stays with l.176."
  it('the reading by the judged windows\' names: in wide, ipad and phoneSideways the width holds the outer ring at the cap, and the ring is held under every kind of bar whose strip leaves the frame short by the height at the cap, and under no other; in phoneUpright it is never held', () => {
    const three = composedWindows().filter((w) => w.key !== 'phoneUpright');
    const upright = composedWindows().filter((w) => w.key === 'phoneUpright');
    expect(new Set(three.map((w) => w.key)).size).toBe(JUDGED.length - 1);
    expect(upright.length).toBe(BARS.length);
    let held = 0;
    for (const data of [ROOMY, BARE]) {
      for (const w of three) {
        const base = baseOf(w);
        const fit = ringFit(data, base, RING_R);
        expect(fit.outer / base.w, w.name).toBeLessThanOrEqual(fit.cap);
        const short = (fit.outer + fit.room) / (base.h - base.hudTop) > fit.cap;
        expect(fit.held, w.name).toBe(short);
        expect(fit.zoom, w.name).toBe(short ? fit.cap : Math.max(fit.need, (fit.outer + fit.room) / (base.h - base.hudTop)));
        if (short) held += 1;
      }
      for (const w of upright) {
        const base = baseOf(w);
        const fit = ringFit(data, base, RING_R);
        expect(fit.held, w.name).toBe(false);
        // A miss by the window's width (rule 4): its cap leaves its width short of the outer ring.
        expect(fit.outer / base.w, w.name).toBeGreaterThan(fit.cap);
      }
    }
    expect(held).toBeGreaterThan(0);
  });

  for (const w of HELD) describe(w.name, () => {
    const lack = frameLack(w.data, baseOf(w), RING_R);

    it('rule 1: the zoom stands at the cap, and side to side the view stands on the ring\'s centre wherever he rides, with no lead', () => {
      const f = fight(w);
      const ring = f.state.boss!.ring!;
      expect(f.state.view.zoom).toBe(CAP);
      steer(f, STEER_GRID, 0);
      for (let i = 0; i < WARNING; i++) {
        tick(f);
        expect(f.state.view.zoom).toBe(CAP);
        expect(Math.abs(f.state.view.x - ring.x)).toBeLessThanOrEqual(SMALL);
      }
      expect(f.state.rider.pos.x).toBeGreaterThan(ring.x);
    });

    it('rule 2, he at the floor\'s lower edge, his place his body inside it: the ring\'s lower edge lies on the lower edge of the HUD-clear rectangle', () => {
      const f = fight(w);
      stand(f, REACH);
      expect(Math.abs(clear(f).bottom - (f.state.boss!.ring!.y + OUTER))).toBeLessThanOrEqual(SMALL);
    });

    it('rule 2, he at the floor\'s upper edge: the frame\'s upper edge lies on the upper edge of the HUD-clear rectangle, so the point rider_picture_reach_up_L above his place just meets the strip\'s lower side', () => {
      const f = fight(w);
      stand(f, -REACH);
      const ring = f.state.boss!.ring!;
      expect(Math.abs(clear(f).top - (ring.y - OUTER - roomOf(w)))).toBeLessThanOrEqual(SMALL);
      if (w.roomy) expect(Math.abs(clear(f).top - (f.state.rider.pos.y - UP))).toBeLessThanOrEqual(SMALL);
    });

    it('rule 2, between the two the view stands in proportion to his place between them: a straight line, and the whole way is what the frame lacks', () => {
      const f = fight(w);
      const ring = f.state.boss!.ring!;
      for (let k = 0; k <= PLACES; k++) {
        const across = k / PLACES;
        stand(f, REACH - across * (REACH + REACH));
        expect(Math.abs(clear(f).bottom - (ring.y + OUTER - across * lack))).toBeLessThanOrEqual(SMALL);
      }
    });

    it('rule 2, past either place the view stays at that stand', () => {
      const f = fight(w);
      const ring = f.state.boss!.ring!;
      stand(f, RING_R + BAND);
      expect(Math.abs(clear(f).bottom - (ring.y + OUTER))).toBeLessThanOrEqual(SMALL);
      stand(f, -RING_R - BAND);
      expect(Math.abs(clear(f).top - (ring.y - OUTER - roomOf(w)))).toBeLessThanOrEqual(SMALL);
    });

    it('rule 2, it is where he is, with no clock, no catch-up and no ease of its own: set down across the floor in one tick, the view is at that stand in that tick; and riding up at his speed with the lead on, it is his place\'s stand on every tick', () => {
      const f = fight(w);
      const ring = f.state.boss!.ring!;
      stand(f, REACH);
      stand(f, -REACH);
      expect(Math.abs(clear(f).top - (ring.y - OUTER - roomOf(w)))).toBeLessThanOrEqual(SMALL);
      stand(f, REACH);
      expect(Math.abs(clear(f).bottom - (ring.y + OUTER))).toBeLessThanOrEqual(SMALL);
      steer(f, 0, -STEER_GRID);
      let moved = 0;
      for (let i = 0; i < WARNING; i++) {
        const before = clear(f).bottom;
        tick(f);
        const across = Math.max(0, Math.min(1, (REACH - (f.state.rider.pos.y - ring.y)) / (REACH + REACH)));
        expect(Math.abs(clear(f).bottom - (ring.y + OUTER - across * lack))).toBeLessThanOrEqual(SMALL);
        moved += before - clear(f).bottom;
      }
      // He rode up and the view went up with him, by the frame's lack over the floor's way of his own way.
      expect(moved).toBeGreaterThan(0);
    });

    it('rule 2, under Reduce motion it moves the same way: at every place of his the view is the view with motion', () => {
      const moving = fight(w);
      const still = fight(w, true);
      for (let k = 0; k <= PLACES; k++) {
        const dy = REACH - (k / PLACES) * (REACH + REACH);
        stand(moving, dy);
        stand(still, dy);
        const a = moving.state.view;
        const b = still.state.view;
        expect({ w: b.w, h: b.h, zoom: b.zoom }).toEqual({ w: a.w, h: a.h, zoom: a.zoom });
        // The centre to the rounding of the sum over each one's own field camera (the rectangle stands
        // wholly on the ring: field + 1 x (stand - field)).
        expect(Math.abs(b.x - a.x)).toBeLessThanOrEqual(SMALL);
        expect(Math.abs(b.y - a.y)).toBeLessThanOrEqual(SMALL);
      }
    });

    it('rule 3, at every place of his on the floor: the lower edge of the HUD-clear rectangle never passes the ring\'s lowest point, its upper edge never passes the knight\'s room above the ring\'s highest point, and the point rider_picture_reach_up_L above his place is never under the strip', () => {
      const f = fight(w);
      const ring = f.state.boss!.ring!;
      for (let k = 0; k <= PLACES; k++) {
        for (const side of [-1, 0, 1]) {
          const dy = REACH - (k / PLACES) * (REACH + REACH);
          // Beside the middle line he is on the floor still: the chord's half at that height, his body inside.
          const dx = side * Math.sqrt(Math.max(0, REACH * REACH - dy * dy));
          stand(f, dy, dx);
          const c = clear(f);
          expect(c.bottom).toBeLessThanOrEqual(ring.y + OUTER + SMALL);
          expect(c.top).toBeGreaterThanOrEqual(ring.y - OUTER - roomOf(w) - SMALL);
          if (w.roomy) expect(f.state.rider.pos.y - UP).toBeGreaterThanOrEqual(c.top - SMALL);
          // The view is inside the frame and the ring's floor beside him is in the picture, side to side whole.
          expect(Math.abs(f.state.view.x - ring.x)).toBeLessThanOrEqual(SMALL);
          expect(f.state.view.w).toBeGreaterThanOrEqual(OUTER + OUTER);
        }
      }
    });

    it('rule 2, the ease in and the way back are as before, to this view and from it: through a warning ridden at a slant, the lock, the fight and the way back the rectangle moves by no jump and ends at ZOOM_NONE', () => {
      const f = fixture(w);
      steer(f, STEER_GRID, -STEER_GRID);
      tick(f, EASE);
      const speed = f.state.build.derived.mountSpeed * stepSeconds();
      // No step longer than his own, the lead's coming and going, and the ease's share of the way to the stand.
      const most = speed + (settingNumber('camera_lead_max_L') + f.state.view.base.h * CAP) * (TWO / EASE);
      let before = { x: f.state.view.x, y: f.state.view.y };
      const step = (): void => {
        tick(f);
        const v = f.state.view;
        expect(Math.sqrt((v.x - before.x) * (v.x - before.x) + (v.y - before.y) * (v.y - before.y))).toBeLessThanOrEqual(most);
        before = { x: v.x, y: v.y };
      };
      warn(f);
      for (let i = 0; i < WARNING; i++) step();
      lock(f);
      for (let i = 0; i < EASE; i++) step();
      expect(f.state.view.zoom).toBe(CAP);
      steer(f, 0, STEER_GRID);
      for (let i = 0; i < WARNING; i++) step();
      f.state.boss = null;
      for (let i = 0; i < EASE; i++) step();
      expect(f.state.view.zoom).toBe(ZOOM_NONE);
    });

    it('rule 4, a ring of another size stays with l.176: a lord\'s ring in this window is not held on its centre top to bottom', () => {
      const lord = settingNumber('lord_arena_radius_L');
      const f = fight(w, false, lord);
      // The field camera comes to its place by the catch-up, and what is left of its way after a time is a
      // share of the way: from a closer start the zoom's way to this ring is longer and so is the rest place's.
      // One more ease's time standing, and what is left is under this test's closeness from every start.
      tick(f, EASE);
      const ring = f.state.boss!.ring!;
      expect(ringFit(w.data, baseOf(w), lord).need).toBeGreaterThan(CAP);
      // He stands at the ring's middle: a held view would stand on the ring by rule 2; the blend of l.176
      // stands part of the way to the field camera, whose place for him at rest is not the ring's stand.
      const v = f.state.view;
      const r = f.state.rider;
      const field = r.pos.y + (v.h / TWO - settingNumber('camera_rest_y_landscape') * v.h);
      const onRing = ring.y - (v.base.hudTop * v.zoom) / TWO;
      const share = 1 - settingNumber('camera_ring_follow_weight');
      expect(v.y).toBeCloseTo(field + share * (onRing - field), 9);
    });
  });

  it('rule 4, where the frame fits at or under the cap nothing here applies: the lock stands still wherever he stands on the floor', () => {
    const FITS = ALL.filter((w) => w.aspect > 1 && !heldAtCap(w.data, baseOf(w), RING_R));
    expect(FITS.length).toBeGreaterThan(0);
    for (const w of FITS) {
      const f = fight(w);
      const fit = ringFit(w.data, baseOf(w), RING_R);
      expect(fit.fitsX && fit.fitsY, w.name).toBe(true);
      stand(f, REACH);
      const low = { ...f.state.view };
      stand(f, -REACH);
      expect({ x: f.state.view.x, y: f.state.view.y, zoom: f.state.view.zoom }, w.name).toEqual({ x: low.x, y: low.y, zoom: low.zoom });
    }
  });

  // The lever of the ring's top wall (RING_TOP_STOP, on in the build as a working value by the lead's ruling of
  // Dec 6, 2026, 3:58 PM MT; tests/sim/rider/camera-ring-top.test.ts holds the stop itself): l.176 as written
  // is the camera with the lever off, so the clause of the floor's foot turns it off here; with the lever as
  // the build has it the ring is not held, the zoom stays, and he at the floor's top, where no stop bears,
  // rests as the field camera rests.
  it('rule 4, a phone held upright stays with l.176: its ring is not held, the zoom stays ZOOM_NONE and the rectangle is the field camera\'s', () => {
    const TALL = ALL.filter((w) => w.aspect < 1);
    expect(TALL.length).toBeGreaterThan(0);
    const built = RING_TOP_STOP.on;
    try {
      for (const w of TALL) {
        expect(heldAtCap(w.data, baseOf(w), RING_R), w.name).toBe(false);
        for (const [lever, to] of [[false, REACH], [built, -REACH]] as const) {
          RING_TOP_STOP.on = lever;
          const f = fight(w);
          const v = f.state.view;
          expect(v.zoom).toBe(ZOOM_NONE);
          stand(f, to);
          const low = f.state.view.y - f.state.rider.pos.y;
          for (let i = 0; i < EASE * PER_CENT / TWO; i++) tick(f);
          expect(f.state.view.zoom, w.name).toBe(ZOOM_NONE);
          const rest = v.h / TWO - settingNumber('camera_rest_y_portrait') * v.h;
          expect(f.state.view.y - f.state.rider.pos.y, w.name).toBeCloseTo(rest, 6);
          expect(low).not.toBe(Infinity);
        }
      }
    } finally {
      RING_TOP_STOP.on = built;
    }
  });
});
