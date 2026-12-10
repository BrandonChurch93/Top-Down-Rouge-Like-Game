// NO LEAD ON A BLENDED AXIS OF A RING (the lead's ruling Q1 of Dec 9, 2026, 8:56 AM MT, rf12 (4); OWED O2308):
// "The blend of BALANCE-feel.md l.176 is of the knights PLACE and the rings centre and names no lead; l.173
// takes the lead out of a fitted ring and addendum 019 rule 1 out of a held one. So on the computer, the iPad
// and a phone held sideways no ring that the camera fit frames carries a lead on either axis; the upright
// phone keeps the whole lead, since l.176 gives it normal follow." The plan's lines: game-plan/BALANCE-feel.md
// l.173 ("Lead drops to `0.0 L` inside a fitted boss ring"), l.176 ("a weighted blend (`camera_ring_follow_weight
// = 0.65` knight position, `0.35` ring centre ...) on the narrower axis"; "On an upright phone ... uses normal
// knight follow"), l.178 (Reduce motion "sets `camera_lead_s = 0.0`").
// HOW NO LEAD IS SEEN: beside each ride goes a shadow, a knight of the same state who is set down at each of
// the rider's places and never rides, so that his speed is none and the camera has nothing to look ahead by.
// Where the ruling takes the lead away the two views are one to the bit on every tick; where it leaves it, the
// rider's view lies ahead of the shadow's as it does in the field.
// No expected number is typed: the rings, the windows, the times and the lead are the plan's.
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
/** The rings of the plan: a boss's, a lord's, and the rim the Sovereign's wall comes in to (ENEMIES-lords.md l.409). */
const BOSS_RING = settingNumber('boss_arena_radius_L');
const LORD_RING = settingNumber('lord_arena_radius_L');
const DRAWN_RIM = enemyCardNumber('F3. Glacier Draws In, The Winter Sovereign', 'Tell', 'radius_L');
const RINGS = [BOSS_RING, LORD_RING, DRAWN_RIM];
const BAND = proseNumber('boss_arena_band_L');
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const PER_CENT = 100;
/** The share of a way the follow's catch-up takes in a tick (BALANCE-feel.md l.174). */
const CATCH = 1 - Math.exp(-settingNumber('camera_catchup_rate') * stepSeconds());
/** The longest lead (l.173). */
const LEAD_MOST = settingNumber('camera_lead_max_L');
/** The ease's own curve (the camera's smooth step, t x t x (3 - 2t)) after one tick of boss_camera_ease_s. */
const FIRST_SHARE = ((1 / EASE) * (1 / EASE)) * (TWO + 1 - TWO / EASE);
/** A short ride: a quarter of the ease's time, so that at his speed he stays well inside every ring of the plan. */
const SHORT = Math.floor(EASE / TWO / TWO);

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
/** "Computer, iPad, or sideways phone" (l.176): the windows not taller than wide. */
const WIDE = WINDOWS.filter((w) => w.aspect >= 1);
/** The upright phone. */
const UPRIGHT = WINDOWS.filter((w) => w.aspect < 1);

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
/** The fit of a ring of that radius in a window. */
function fitOf(w: Window, r: number) {
  const size = viewOf(w.aspect, undefined, w.share);
  return ringFit(MADE, { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 }, r);
}
/** True where the camera's fit blends an axis of that ring in that window: neither held nor fitted whole. */
const blends = (w: Window, r: number): boolean => { const fit = fitOf(w, r); return !fit.held && !(fit.fitsX && fit.fitsY); };
/**
 * The rings a wide window is tried on: those of the plan whose axis the camera's fit blends in it; where it
 * blends none of them (the iPad frames each whole), the first ring a band's width at a time over the lord's
 * that it does blend; and the first that fits on neither axis, since the plan's own blend up and down alone
 * in a wide window and the ruling says "on either axis". The last two are no rings of the game as built:
 * the ruling's "no ring that the camera fit frames".
 */
function blendedRings(w: Window): number[] {
  const rings = RINGS.filter((r) => blends(w, r));
  let r = LORD_RING + BAND;
  if (rings.length === 0) {
    while (!blends(w, r)) r += BAND;
    rings.push(r);
  }
  // And the first so large that neither axis fits: the camera blends both, side to side too.
  while (fitOf(w, r).fitsX || fitOf(w, r).fitsY) r += BAND;
  rings.push(r);
  return rings;
}
/** True where the camera's fit frames that ring whole: both axes locked, the lead of l.173 gone before this ruling. */
const locks = (w: Window, r: number): boolean => { const fit = fitOf(w, r); return !fit.held && fit.fitsX && fit.fitsY; };

/** A ring's warning begun where he stands. */
function warn(f: Fixture, r: number): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return fight;
}
/** The lock, where he stands. */
function lock(f: Fixture): void {
  const fight = f.state.boss!;
  fight.ring!.x = f.state.rider.pos.x;
  fight.ring!.y = f.state.rider.pos.y;
  fight.ring!.locked = true;
  fight.stage = 'fight';
}
/** A ride that stands at rest: in a fight on a ring of that radius (a whole warning stood out, the lock, the view come to rest), or in the field with none. */
function rested(w: Window, r: number | null): Fixture {
  const f = fixture(w);
  tick(f, EASE);
  if (r !== null) {
    warn(f, r);
    tick(f, WARNING);
    lock(f);
  }
  tick(f, EASE + EASE);
  return f;
}
interface Shown { x: number; y: number }
const shown = (f: Fixture): Shown => ({ x: f.state.view.x, y: f.state.view.y });
/** One tick of a ride and of its shadow: the shadow is set down at the rider's place and has no speed. */
function pace(f: Fixture, shadow: Fixture): { ahead: Shown; rider: Shown; shadow: Shown } {
  tick(f);
  const at = f.state.rider.pos;
  shadow.state.rider.pos.x = at.x;
  shadow.state.rider.pos.y = at.y;
  shadow.state.rider.prev.x = at.x;
  shadow.state.rider.prev.y = at.y;
  tick(shadow);
  const a = shown(f);
  const b = shown(shadow);
  return { ahead: { x: a.x - b.x, y: a.y - b.y }, rider: a, shadow: b };
}
/** The slants a ride of these tests takes: down and across, up and across. */
const SLANTS: [number, number][] = [[1, 1], [-1, -1]];

describe('no lead on a blended axis of a ring (rf12 (4), Q1 ruled; BALANCE-feel.md l.173, l.176)', () => {
  it('the bed: some wide window blends an axis of a ring of the plan, and each a ring that is tried; the shadow stands where the rider does and has no speed; and in the field the rider\'s view lies ahead of the shadow\'s on both axes', () => {
    expect(WIDE.some((w) => RINGS.some((r) => blends(w, r)))).toBe(true);
    for (const w of WIDE) {
      const rings = blendedRings(w);
      for (const r of rings) expect(blends(w, r), w.name).toBe(true);
      // Some ring tried blends side to side, and some up and down.
      expect(rings.some((r) => !fitOf(w, r).fitsX), w.name).toBe(true);
      expect(rings.some((r) => !fitOf(w, r).fitsY), w.name).toBe(true);
    }
    for (const w of WINDOWS) {
      const f = rested(w, null);
      const shadow = rested(w, null);
      expect(shown(shadow)).toEqual(shown(f));
      steer(f, 1, 1);
      let last = pace(f, shadow);
      for (let i = 1; i < SHORT; i++) last = pace(f, shadow);
      expect(shadow.state.rider.pos).toEqual(f.state.rider.pos);
      expect(shadow.state.rider.vel).toEqual({ x: 0, y: 0 });
      expect(f.state.rider.vel.x).toBeGreaterThan(0);
      expect(f.state.rider.vel.y).toBeGreaterThan(0);
      expect(last.ahead.x, w.name).toBeGreaterThan(0);
      expect(last.ahead.y, w.name).toBeGreaterThan(0);
    }
  });

  for (const w of WIDE) {
    it(`${w.name}: in a fight on a ring whose axis the camera blends, the view of a knight who rides is the view of his shadow on every tick, on both axes: no lead`, () => {
      for (const r of blendedRings(w)) {
        for (const [sx, sy] of SLANTS) {
          const f = rested(w, r);
          const shadow = rested(w, r);
          steer(f, sx, sy);
          for (let i = 0; i < SHORT; i++) {
            const now = pace(f, shadow);
            expect(now.rider, `${w.name}, a ring of ${r} L, slant ${sx} ${sy}, tick ${i}`).toEqual(now.shadow);
          }
          // The bed: he rode on both axes all the while.
          expect(Math.abs(f.state.rider.vel.x) * Math.abs(f.state.rider.vel.y)).toBeGreaterThan(0);
        }
      }
    });
  }

  it('the lead does not come back while an axis goes from the blend to the lock: a ring the camera blends comes in to one it frames whole (the Sovereign\'s wall, ENEMIES-lords.md l.409), and through the whole ease the rider\'s view is his shadow\'s', () => {
    const beds = WIDE.filter((w) => blends(w, LORD_RING) && locks(w, DRAWN_RIM));
    // The bed: some window of the plan blends the old rim and frames the new one whole.
    expect(beds.length).toBeGreaterThan(0);
    for (const w of beds) {
      const f = rested(w, LORD_RING);
      const shadow = rested(w, LORD_RING);
      f.state.boss!.ring!.r = DRAWN_RIM;
      shadow.state.boss!.ring!.r = DRAWN_RIM;
      // Round and round near the middle for the ease's time, so that he rides on both axes and stays inside.
      for (let i = 0; i < EASE + SHORT; i++) {
        const [sx, sy] = SLANTS[Math.floor(i / SHORT) % SLANTS.length]!;
        steer(f, sx, sy);
        const now = pace(f, shadow);
        expect(now.rider, `${w.name}, tick ${i}`).toEqual(now.shadow);
      }
    }
  });

  it('a ring the camera frames whole carries no lead (l.173), as before the ruling', () => {
    const beds = WIDE.flatMap((w) => RINGS.filter((r) => locks(w, r)).map((r) => ({ w, r })));
    expect(beds.length).toBeGreaterThan(0);
    for (const { w, r } of beds) {
      const f = rested(w, r);
      const shadow = rested(w, r);
      steer(f, 1, 1);
      for (let i = 0; i < SHORT; i++) {
        const now = pace(f, shadow);
        expect(now.rider, `${w.name}, a ring of ${r} L, tick ${i}`).toEqual(now.shadow);
      }
    }
  });

  it('the upright phone keeps the whole lead (l.176, normal knight follow): in a ring the camera follows him in, the rider\'s view lies ahead of his shadow\'s by what it does in the field, tick for tick', () => {
    expect(UPRIGHT.length).toBeGreaterThan(0);
    for (const w of UPRIGHT) {
      const rings = RINGS.filter((r) => blends(w, r));
      // The bed: on the upright phone no ring of the plan is framed whole or held, and the zoom stays the field's.
      expect(rings).toEqual(RINGS);
      const upWhole: number[] = [];
      for (const r of rings) {
        expect(fitOf(w, r).zoom).toBe(ZOOM_NONE);
        // Up and across: away from the ring's top stop, which holds the place the camera goes to back.
        const f = rested(w, r);
        const shadow = rested(w, r);
        const field = rested(w, null);
        const fieldShadow = rested(w, null);
        steer(f, 1, -1);
        steer(field, 1, -1);
        let upToo = true;
        for (let i = 0; i < SHORT; i++) {
          const ring = pace(f, shadow).ahead;
          const open = pace(field, fieldShadow).ahead;
          expect(ring.x, `${w.name}, a ring of ${r} L, tick ${i}`).toBe(open.x);
          expect(ring.x).toBeGreaterThan(0);
          if (ring.y !== open.y || !(ring.y < 0)) upToo = false;
        }
        if (upToo) upWhole.push(r);
      }
      // Up and down too, on a ring whose top stop does not hold the camera at its middle (RING_TOP_STOP of
      // src/sim/rider/index.ts: the stop is laid on the place the camera goes to, lead and all).
      expect(upWhole.length, w.name).toBeGreaterThan(0);
    }
  });

  for (const w of WIDE) {
    it(`${w.name}: the lead goes with the ease and comes back with it, by no jump: the first tick of a warning leaves the rider's view ahead of his shadow's, and the first tick after the fight is gone brings back no more of the lead than the ease's first share`, () => {
      // The largest tried: both axes blended.
      const r = blendedRings(w).pop()!;
      // THE WAY IN: he rides in the field, the lead whole; the warning's first tick takes the ease's first share of it and no more.
      {
        const f = rested(w, null);
        const shadow = rested(w, null);
        steer(f, 1, 1);
        let before = pace(f, shadow).ahead;
        for (let i = 1; i < EASE; i++) before = pace(f, shadow).ahead;
        warn(f, r);
        warn(shadow, r);
        const after = pace(f, shadow).ahead;
        // What a tick may take: the ease's first share of the lead, and of the view's own way to the ring's weight.
        const most = (LEAD_MOST + Math.hypot(before.x, before.y)) * (FIRST_SHARE + CATCH * FIRST_SHARE);
        expect(before.x).toBeGreaterThan(0);
        expect(before.y).toBeGreaterThan(0);
        expect(Math.abs(after.x - before.x), `${w.name}, the way in, across`).toBeLessThanOrEqual(most);
        expect(Math.abs(after.y - before.y), `${w.name}, the way in, up and down`).toBeLessThanOrEqual(most);
      }
      // THE WAY BACK: he rides in the fight, no lead; the fight gone, the first tick brings back the ease's first share.
      {
        const f = rested(w, r);
        const shadow = rested(w, r);
        steer(f, 1, 1);
        for (let i = 0; i < SHORT; i++) pace(f, shadow);
        f.state.boss = null;
        shadow.state.boss = null;
        const first = pace(f, shadow).ahead;
        const most = LEAD_MOST * CATCH * FIRST_SHARE;
        expect(Math.abs(first.x), `${w.name}, the way back, across`).toBeLessThanOrEqual(most);
        expect(Math.abs(first.y), `${w.name}, the way back, up and down`).toBeLessThanOrEqual(most);
        // And the ease's time over, the lead is whole again: ahead as a ride in the field is.
        let last = first;
        for (let i = 0; i < EASE; i++) last = pace(f, shadow).ahead;
        expect(last.x).toBeGreaterThan(most);
        expect(last.y).toBeGreaterThan(most);
      }
    });
  }
});
