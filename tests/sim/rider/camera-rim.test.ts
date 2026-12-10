// THE CAMERA AT A RIM THAT MOVES (the lead's ruling Q3 of Dec 9, 2026, 8:56 AM MT, rf12 (6): "AS BUILT STANDS,
// both ways. The rule is read anew each step; the view waits while the wall moves and then eases with no jump;
// at a rim that opens again (ENEMIES-lords.md l.411, the harmless rim reset) the same backwards, over
// boss_camera_ease_s. Tests alone ...: no jump at the closing and at the reset in the four windows, and G48
// and G49"). The plan's lines: game-plan/ENEMIES-lords.md l.408 to l.412 (F3, Glacier Draws In: the old rim,
// the new rim, "If the rider is still outside, keep the closing sector harmless and passable inward");
// game-plan/BALANCE-feel.md l.176 (the ring's camera, "eases out over `boss_camera_ease_s`"). The contract:
// src/sim/contract/types.ts, `ring.next` (the rules move ring.r; the camera reads ring.r alone).
// The wall is moved here as the Sovereign moves it (src/sim/boss/lords/sovereign.ts, glacier, strike): from
// the strike's first tick it stands at the rider's outer edge or at the new rim, whichever is farther out,
// and only ever comes in. The windows are the plan's own (the table of l.55); the two rims are the plan's
// (lord_arena_radius_L; the card's Tell, radius_L); no number of the game is typed.
// THE KNIGHT'S ROOM EASES WITH THE WEIGHTS (the lead's ruling of Dec 9, 2026, 10:08 AM MT, rf13 (2), on the
// finding this file's first rev named: "YES, A JUMP ... the whole view steps at once while a wall comes in,
// and the ruling says no jump. THE CURE as you pick it: the knights room above a fitted ring eased with the
// weights, over boss_camera_ease_s ... The rim opened in one step ... is covered by the same cure"). Where
// the new rim fits whole (the computer and the iPad) the knight's room above a fitted ring (BUILD-41A, cam.up)
// was read from the ring's new radius at once, so a rim that came in or opened in ONE tick stepped the view's
// place in that tick. The place's "no jump" is held here in all four windows, both ways, since that ruling.
// G48, G49 (work/reports/rider_field_builder.md, batch G): a new weight of one axis alone, the zoom and the
// other axis's weight as they were, starts the ease. Each test was seen red on its own throwaway change of
// src/sim/rider/index.ts; the file itself is not moved.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, makeFixture, stepSeconds, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { planTables } from './helpers';
import { MADE } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
/** The old rim and the new (ENEMIES-lords.md l.409: "radius 6.25 L, concentric with the old 8 L rim"). */
const OLD_RIM = settingNumber('lord_arena_radius_L');
const NEW_RIM = enemyCardNumber('F3. Glacier Draws In, The Winter Sovereign', 'Tell', 'radius_L');
const RING_R = settingNumber('boss_arena_radius_L');
const BAND = proseNumber('boss_arena_band_L');
const BODY = settingNumber('rider_body_radius_L');
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const PER_CENT = 100;
/** The share of a way the follow's catch-up takes in a tick (BALANCE-feel.md l.174: "exponential smoothing `1 - exp(-camera_catchup_rate * dt)`"). */
const CATCH = 1 - Math.exp(-settingNumber('camera_catchup_rate') * stepSeconds());
/** What that catch-up has left of a way after the ease's time, and of the old rim's radius: the hair a view at rest may lie off another. */
const HAIR = OLD_RIM * Math.pow(1 - CATCH, EASE);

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
function fixture(w: Window): Fixture {
  return makeFixture({ modules: { rider }, start: { fieldZoomStart: ZOOM_NONE, view: viewOf(w.aspect, undefined, w.share) } });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
/** A whole warning ridden at a slant and the lock: a fight on a ring of that radius, locked where he is. */
function toFight(f: Fixture, r: number): BossFight {
  steer(f, 1, -1);
  tick(f, EASE);
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  tick(f, WARNING);
  fight.ring!.x = f.state.rider.pos.x;
  fight.ring!.y = f.state.rider.pos.y;
  fight.ring!.locked = true;
  fight.stage = 'fight';
  return fight;
}
/** His distance from the ring's centre. */
function out(f: Fixture): number {
  const ring = f.state.boss!.ring!;
  return Math.hypot(f.state.rider.pos.x - ring.x, f.state.rider.pos.y - ring.y);
}
/** He rides off the ring's centre that way for so long, stands, and the view comes to rest. */
function rideOff(f: Fixture, x: number, y: number, ticks: number): void {
  steer(f, x, y);
  tick(f, ticks);
  steer(f, 0, 0);
  tick(f, EASE + EASE);
}
/** The wall's step of a tick, as the Sovereign's strike moves it: to his outer edge or the new rim, and only inward. */
function wallIn(f: Fixture): void {
  const ring = f.state.boss!.ring!;
  ring.r = Math.max(NEW_RIM, Math.min(ring.r, out(f) + BODY));
}
interface Shown { x: number; y: number; zoom: number }
const shown = (f: Fixture): Shown => ({ x: f.state.view.x, y: f.state.view.y, zoom: f.state.view.zoom });
const way = (a: Shown, b: Shown): number => Math.hypot(a.x - b.x, a.y - b.y);
/** The ways off the centre a ride of these tests takes: across, up the screen, down it, and a slant. */
const WAYS: [number, number][] = [[1, 0], [0, -1], [0, 1], [-1, 1]];
/** The fit of a ring of that radius in a window. */
function fitOf(w: Window, r: number) {
  const size = viewOf(w.aspect, undefined, w.share);
  return ringFit(MADE, { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 }, r);
}
/** True where the new rim fits whole in the window, so that the knight's room is asked above it (BUILD-41A (i)). */
const roomed = (w: Window): boolean => { const fit = fitOf(w, NEW_RIM); return fit.fitsX && fit.fitsY && !fit.held; };

/**
 * NO JUMP OF THE ZOOM, said in numbers of the ride itself: an ease of boss_camera_ease_s takes no tick more
 * than twice the even share of its whole way (the whole way over the ease's ticks). A jump is the whole way,
 * or a part of it many shares long, in one tick.
 */
function zoomEases(steps: number[], whole: number, what: string): void {
  expect(Math.max(...steps), `${what}: the zoom's longest step of a tick, of a whole way of ${whole}`).toBeLessThanOrEqual((whole / EASE) * TWO);
}
/**
 * NO JUMP OF THE PLACE: no tick takes the view farther than the follow's own catch-up takes of the whole way
 * in a tick (CATCH, the fastest the plan's camera moves toward a place), and his own step of that tick where
 * he rides, and a hair.
 */
function placeEases(steps: number[], whole: number, what: string, his: number[] = []): void {
  steps.forEach((step, i) => {
    expect(step, `${what}: the place's step of tick ${i}, of a whole way of ${whole}`).toBeLessThanOrEqual(whole * CATCH + (his[i] ?? 0) + HAIR);
  });
}
/** Two views at rest are one view: the zoom to the bit, the place within a hair. */
function same(a: Shown, b: Shown, what: string): void {
  expect(a.zoom, what).toBe(b.zoom);
  expect(way(a, b), what).toBeLessThanOrEqual(HAIR);
}

describe('the camera at a rim that comes in and opens again (rf12 (6), Q3; ENEMIES-lords.md l.411; BALANCE-feel.md l.176)', () => {
  it('the bed: the two rims are the plan\'s, the new inside the old; the new rim changes what some window of the plan shows; the room is asked in some window and not in every; a hair is no way', () => {
    expect(NEW_RIM).toBeLessThan(OLD_RIM);
    expect(NEW_RIM).toBeGreaterThan(BODY);
    const moved = WINDOWS.filter((w) => {
      const a = fitOf(w, OLD_RIM);
      const b = fitOf(w, NEW_RIM);
      return a.zoom !== b.zoom || a.fitsX !== b.fitsX || a.fitsY !== b.fitsY || a.held !== b.held;
    });
    expect(moved.length).toBeGreaterThan(0);
    expect(WINDOWS.length).toBe(planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!.rows.length);
    expect(WINDOWS.filter(roomed).length).toBeGreaterThan(0);
    expect(WINDOWS.filter((w) => !roomed(w)).length).toBeGreaterThan(0);
    expect(HAIR).toBeLessThan(BODY / EASE);
  });

  for (const w of WINDOWS) {
    it(`${w.name}: the wall comes in at once (he stands inside the new rim): the zoom eases by no jump over boss_camera_ease_s and the view comes to the view of a fight on the new rim; the rim opens again: the same backwards, to the view it had; the place by no jump, both ways${roomed(w) ? ', the knight\'s room above the ring eased with the weights' : ''}`, () => {
      for (const [x, y] of WAYS) {
        const what = `${w.name}, off the centre by ${x}, ${y}`;
        // He stands off the centre, inside the new rim.
        const ride = (r: number): Fixture => {
          const f = fixture(w);
          toFight(f, r);
          rideOff(f, x, y, Math.floor(EASE / TWO / TWO));
          return f;
        };
        const f = ride(OLD_RIM);
        const fresh = ride(NEW_RIM);
        expect(out(f) + BODY, what).toBeLessThan(NEW_RIM);
        expect(f.state.rider.pos, what).toEqual(fresh.state.rider.pos);
        const before = shown(f);
        const end = shown(fresh);
        const whole = way(before, end);
        const wholeZoom = Math.abs(before.zoom - end.zoom);
        /** The ease's ticks ridden: the place's step and the zoom's of each. */
        const eased = (): { steps: number[]; zooms: number[] } => {
          let last = shown(f);
          const steps: number[] = [];
          const zooms: number[] = [];
          for (let i = 0; i < EASE; i++) {
            tick(f);
            const now = shown(f);
            steps.push(way(last, now));
            zooms.push(Math.abs(now.zoom - last.zoom));
            last = now;
          }
          return { steps, zooms };
        };
        // The closing: the wall stands on the new rim in one tick.
        wallIn(f);
        expect(f.state.boss!.ring!.r, what).toBe(NEW_RIM);
        const closing = eased();
        zoomEases(closing.zooms, wholeZoom, `${what}, the closing`);
        placeEases(closing.steps, whole, `${what}, the closing`);
        // The ease's time over, the view is the view of a fight that began on the new rim, and stays.
        same(shown(f), end, `${what}, the closing's end`);
        tick(f);
        same(shown(f), end, `${what}, the tick after the closing's end`);
        // The reset: the rim opens again in one tick; the same backwards.
        f.state.boss!.ring!.r = OLD_RIM;
        const reset = eased();
        zoomEases(reset.zooms, wholeZoom, `${what}, the reset`);
        placeEases(reset.steps, whole, `${what}, the reset`);
        same(shown(f), before, `${what}, the reset's end`);
      }
    });

    it(`${w.name}: the wall follows him in from outside the new rim: beside the same ride on a rim that stands, the view parts from it by no jump, and comes to rest on the view the rim that came in at once gives`, () => {
      for (const [x, y] of WAYS) {
        const what = `${w.name}, in from ${x}, ${y}`;
        // Out to the old rim's wall, and in again to halfway between the new rim and the centre.
        const ride = (closes: boolean): { f: Fixture; views: Shown[]; rims: number[]; his: number[] } => {
          const f = fixture(w);
          toFight(f, OLD_RIM);
          rideOff(f, x, y, EASE + EASE);
          const views: Shown[] = [shown(f)];
          const rims: number[] = [];
          const his: number[] = [];
          steer(f, -x, -y);
          for (let i = 0; i < EASE + EASE + EASE; i++) {
            if (closes) wallIn(f);
            rims.push(f.state.boss!.ring!.r);
            const from = { ...f.state.rider.pos };
            tick(f);
            his.push(Math.hypot(f.state.rider.pos.x - from.x, f.state.rider.pos.y - from.y));
            views.push(shown(f));
            if (out(f) < NEW_RIM / TWO) steer(f, 0, 0);
          }
          return { f, views, rims, his };
        };
        const closing = ride(true);
        const stands = ride(false);
        // The bed: he stood at the old rim's wall when the new rim's began to come in, it came in over many
        // ticks, and it stands; the wall moved him nowhere (the two rides are one ride of his).
        expect(closing.rims[0]!, what).toBeGreaterThan((OLD_RIM + NEW_RIM) / TWO);
        expect(new Set(closing.rims).size, what).toBeGreaterThan(TWO);
        expect(closing.f.state.boss!.ring!.r, what).toBe(NEW_RIM);
        expect(closing.f.state.rider.pos, what).toEqual(stands.f.state.rider.pos);
        // How far the closing parts the view from the view of the rim that stands, tick by tick.
        const apart = closing.views.map((v, i) => ({ x: v.x - stands.views[i]!.x, y: v.y - stands.views[i]!.y, zoom: v.zoom - stands.views[i]!.zoom }));
        const whole = Math.max(...apart.map((a) => Math.hypot(a.x, a.y)));
        const wholeZoom = Math.max(...apart.map((a) => Math.abs(a.zoom)));
        placeEases(apart.slice(1).map((a, i) => way(a, apart[i]!)), whole, what, closing.his);
        zoomEases(apart.slice(1).map((a, i) => Math.abs(a.zoom - apart[i]!.zoom)), wholeZoom, what);
        // At rest: the view of the same ride whose rim came in at once, he standing where he stands.
        stands.f.state.boss!.ring!.r = NEW_RIM;
        tick(stands.f, EASE + EASE);
        tick(closing.f, EASE + EASE);
        same(shown(closing.f), shown(stands.f), `${what}, at rest`);
      }
    });
  }
});

describe('a new weight of one axis alone starts the ease (G48, G49; BALANCE-feel.md l.176, the fitting axis locks, the other blends)', () => {
  /**
   * Two rings of one zoom in one window that differ in the weight of that axis alone: the larger blends it,
   * the smaller locks it (it fits), and the other axis is the same in both. Sought among the plan's two rims
   * and rings a band's width apart from the boss's up, to the first that no axis fits; null where the window
   * has none.
   */
  function pair(w: Window, axis: 'fitsX' | 'fitsY'): { big: number; small: number } | null {
    const other = axis === 'fitsX' ? 'fitsY' : 'fitsX';
    const radii: number[] = [NEW_RIM, OLD_RIM];
    for (let r = RING_R; fitOf(w, r - BAND).fitsX || fitOf(w, r - BAND).fitsY; r += BAND) radii.push(r);
    for (const big of radii) {
      for (const small of radii) {
        const a = fitOf(w, big);
        const b = fitOf(w, small);
        if (small < big && !a.held && !b.held && a.zoom === b.zoom && !a[axis] && b[axis] && a[other] === b[other]) return { big, small };
      }
    }
    return null;
  }
  /** The windows the blend of l.176 lives in: "computer, iPad, or sideways phone", none taller than wide. */
  const WIDE = WINDOWS.filter((w) => w.aspect >= 1);

  for (const axis of ['fitsX', 'fitsY'] as const) {
    it(`${axis === 'fitsX' ? 'G48, side to side' : 'G49, up and down'}: a ring comes in to one that fits on that axis, the zoom and the other axis as they were: the view is on its way after a tick and, the ease's time over, is the view of a fight on the smaller ring`, () => {
      const beds = WIDE.map((w) => ({ w, rings: pair(w, axis) })).filter((b) => b.rings !== null);
      // The bed: some window of the plan has such a pair of rings.
      expect(beds.length).toBeGreaterThan(0);
      for (const { w, rings } of beds) {
        const { big, small } = rings!;
        const what = `${w.name}, a ring of ${big} L to one of ${small} L`;
        const ride = (r: number): Fixture => {
          const f = fixture(w);
          toFight(f, r);
          rideOff(f, 1, 1, Math.floor(EASE / TWO / TWO));
          return f;
        };
        const f = ride(big);
        const fresh = ride(small);
        expect(f.state.rider.pos, what).toEqual(fresh.state.rider.pos);
        const before = shown(f);
        const end = shown(fresh);
        // The bed: the zoom is the same, and the view of the smaller ring is another view, far past a hair.
        expect(before.zoom, what).toBe(end.zoom);
        const whole = way(before, end);
        expect(whole, what).toBeGreaterThan(HAIR * EASE);
        f.state.boss!.ring!.r = small;
        tick(f);
        // An ease, not a step: after its first tick the view has most of the way before it.
        expect(way(shown(f), end), what).toBeGreaterThan(whole / TWO);
        tick(f, EASE - 1);
        same(shown(f), end, what);
      }
    });
  }
});

describe('the knight\'s room eases with the weights (rf13 (2); BUILD-41A (i), (ii); ENEMIES-lords.md l.411)', () => {
  /** The camera's own part of the state. */
  const camOf = (f: Fixture): Record<string, unknown> => (f.state.rider.own as unknown as { cam: Record<string, unknown> }).cam;
  /** The room that stood when an ease began in a ring: there only for that ease. */
  const KEPT = 'upFrom';
  /** A fight on a ring of that radius, he at its middle, the view at rest; with Reduce motion or without. */
  const stood = (w: Window, r: number, reduce = false): Fixture => {
    const f = fixture(w);
    if (reduce) f.state.options = { ...f.state.options, reduceMotion: true };
    toFight(f, r);
    steer(f, 0, 0);
    tick(f, EASE + EASE);
    return f;
  };
  /** The windows that frame both rims whole: the room is asked before the rim moves and after. */
  const BOTH = WINDOWS.filter((w) => { const a = fitOf(w, OLD_RIM); return roomed(w) && a.fitsX && a.fitsY && !a.held; });

  it('the bed: some window frames the new rim whole, and some both rims', () => {
    expect(WINDOWS.filter(roomed).length).toBeGreaterThan(0);
    expect(BOTH.length).toBeGreaterThan(0);
  });

  it('the room goes one way: where both rims are framed whole, the view goes up or down the same way on every tick of the closing\'s ease, and the other way on every tick of the reset\'s; it does not fall away and come back with the zoom', () => {
    for (const w of BOTH) {
      const f = stood(w, OLD_RIM);
      const ways = (): number[] => {
        const signs: number[] = [];
        let last = f.state.view.y;
        for (let i = 0; i < EASE; i++) {
          tick(f);
          signs.push(Math.sign(f.state.view.y - last));
          last = f.state.view.y;
        }
        return signs;
      };
      f.state.boss!.ring!.r = NEW_RIM;
      const closing = new Set(ways());
      closing.delete(0);
      expect(closing.size, `${w.name}, the closing`).toBe(1);
      f.state.boss!.ring!.r = OLD_RIM;
      const reset = new Set(ways());
      reset.delete(0);
      expect(reset.size, `${w.name}, the reset`).toBe(1);
      expect([...reset][0], `${w.name}, the reset the other way`).toBe(-[...closing][0]!);
    }
  });

  it('an ease that begins from the field keeps nothing: through a warning, a fight and the way back on a rim that stands, the camera\'s part never holds the kept room, in any window', () => {
    for (const w of WINDOWS) {
      for (const r of [RING_R, OLD_RIM, NEW_RIM]) {
        const f = fixture(w);
        steer(f, 1, -1);
        tick(f, EASE);
        const fight: BossFight = {
          fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
          ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false }, open: false, openUntil: 0, own: {},
        };
        f.state.boss = fight;
        const seen = (n: number): void => {
          for (let i = 0; i < n; i++) {
            tick(f);
            expect(KEPT in camOf(f), `${w.name}, a ring of ${r} L, tick ${f.state.clock.tick}`).toBe(false);
          }
        };
        seen(WARNING);
        fight.ring!.x = f.state.rider.pos.x;
        fight.ring!.y = f.state.rider.pos.y;
        fight.ring!.locked = true;
        fight.stage = 'fight';
        seen(EASE + EASE);
        f.state.boss = null;
        seen(EASE + EASE);
      }
    }
  });

  it('the kept room is there for that ease alone: from the tick the rim comes in to the ease\'s last tick, and gone with its end; and gone at once where the fight ends in the ease', () => {
    for (const w of WINDOWS.filter(roomed)) {
      const f = stood(w, OLD_RIM);
      expect(KEPT in camOf(f), w.name).toBe(false);
      f.state.boss!.ring!.r = NEW_RIM;
      for (let i = 1; i < EASE; i++) {
        tick(f);
        expect(KEPT in camOf(f), `${w.name}, tick ${i} of the ease`).toBe(true);
      }
      tick(f);
      expect(KEPT in camOf(f), `${w.name}, the ease's end`).toBe(false);
      // The rim opens again; the fight is gone a few ticks into that ease.
      f.state.boss!.ring!.r = OLD_RIM;
      tick(f, TWO);
      expect(KEPT in camOf(f), `${w.name}, the reset's ease`).toBe(true);
      f.state.boss = null;
      tick(f);
      expect(KEPT in camOf(f), `${w.name}, the fight gone`).toBe(false);
    }
  });

  it('with Reduce motion the room steps with the zoom (BALANCE-feel.md l.178, "replaces zoom swoops with ... step cut"): the tick the rim comes in, the view is the view of a fight on the new rim, and nothing is kept', () => {
    for (const w of WINDOWS.filter(roomed)) {
      const f = stood(w, OLD_RIM, true);
      const fresh = stood(w, NEW_RIM, true);
      expect(f.state.rider.pos, w.name).toEqual(fresh.state.rider.pos);
      f.state.boss!.ring!.r = NEW_RIM;
      tick(f);
      tick(fresh);
      same(shown(f), shown(fresh), w.name);
      expect(KEPT in camOf(f), w.name).toBe(false);
    }
  });
});
