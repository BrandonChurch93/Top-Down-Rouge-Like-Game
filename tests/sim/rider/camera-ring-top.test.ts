// THE TOP WALL OF A RING ON THE UPRIGHT PHONE: A LEVER, ON IN THE BUILD AS A WORKING VALUE (the lead's ruling
// of Dec 6, 2026, 3:58 PM MT: "QUESTION 1: YES: one commit of yours on top with the lever on and clause (1)
// turned ... It is a working value; Brandon may say no, so keep the lever a lever". To undo: the lever off in
// src/sim/rider/index.ts and clause (1) here turned back; every other clause turns the lever itself.)
// It began as a proof behind a lever that was off (the lead's rows of Dec 6,
// 2026, 2:25 and 2:32 PM MT: "ON THE UPRIGHT PHONE THE TOP WALL OF A RING GOES UNDER THE TOP STRIP AND THE
// TRAY ... the clamp counts the strip and the foot of the tray only at a wall of the MAP (heldAtEdge, R96);
// the wall of a ring is held by nothing on the upright phone ... a STOP like heldAtEdge, the camera follows
// him as today and only never goes so low that the top of the ring passes under the foot of the strip and
// tray ... Behind a lever that is OFF, red first ... Nothing lands on before my word").
// The plan as written (game-plan/BALANCE-feel.md l.176): "On an upright phone ... the camera stays at 1.00x
// and uses normal knight follow (1.00 knight weight, no ring-centre pull)". So with the lever off the camera
// is the plan's, and (2) holds that with the lever turned off HERE; (3) on hold the stop with the lever turned
// on HERE, whatever the build has, clause by clause:
//  (1) the lever is on in the build;
//  (2) the lever off: he at the floor's foot, the top of the outer ring lies under the foot of the
//      window's own top interface (the fault the row names);
//  (3) lever on, once the camera rests in the locked ring: on no tick of a ride down to the wall, along it,
//      back and down again does the top of the outer ring lie under that foot while he stands above the
//      line of (9);
//  (4) lever on, he as low in the floor as he can stand above the line of (9): the top of the outer ring
//      lies ON the foot (the stop costs no more of the view than the wall asks);
//  (5) lever on, where he stands in the window at the floor's foot (the figure the lead asked to have
//      MEASURED; printed);
//  (6) lever on, nothing jumps: when the ring comes, locks and goes the rectangle moves by the catch-up
//      alone, on no step farther than the catch-up's share of the way to where it is going;
//  (7) lever on, a ring taller than the HUD-clear rectangle: he at the floor's foot stands on the line of
//      (9), which is no nearer the window's lower edge than the plan's least (l.176, "never letting the
//      knight get closer than 3.0 L to the edge");
//  (8) lever on, every other window and the upright phone outside a ring: the rectangle of every tick is the
//      one of the lever off, to the bit.
// REV 2 (the lead's ruling of Dec 6, 2026, 3:29 PM MT: "(i) THE GIVE-WAY IS THE THUMB ZONE: the stop yields so
// that he never stands lower in the window than the line where the thumb zone begins (the 60 percent of
// SCREENS-run.md l.1297 ...) so at the foot of the floor the top of the ring passes under the bar by the 2.1
// to 2.7 L you measured, and nowhere else; (ii) THE RELEASE at the end of a fight eased over
// boss_camera_ease_s"). The line is the setting's (touch_stick_zone_pct, BALANCE-feel.md l.270, l.525: the
// lower share of the window where the stick may anchor), so:
//  (9) lever on: on no tick of a ride in the ring does he stand lower in the window than the line where the
//      thumb zone begins; he at the floor's foot stands ON it, and the top of the outer ring then lies under
//      the foot by his reach across the floor, the outer ring and the foot less the line's depth, and by
//      nothing on any tick he stands above the line but those of the catch-up's way back to the stop when
//      he rides up from the line (l.174: what is hidden shrinks by the catch-up's share a tick) ((3));
//  (10) lever on, the fight ends with him at the floor's foot: the place the camera goes to is let go over
//      boss_camera_ease_s by the camera's own smooth step, so on no step after the end does the rectangle
//      move farther than the steepest of that curve gives, and it comes to his rest place.
// The windows are the showcase's own, each with the whole view the app hands the rules, under every kind of
// bar. No number is typed: every length is a setting's or the layout's.
import { afterEach, describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, hudFoot, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, ViewSize } from '../../../src/sim/contract/index';
import { exp } from '../../../src/core/math';
import { RING_TOP_STOP, rider } from '../../../src/sim/rider/index';
import { BAR_KINDS, windowView } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { MADE } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): the
// file reads the carried layouts.
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** The lever as the build has it, read before any test turns it. */
const AS_BUILT = RING_TOP_STOP.on;
afterEach(() => {
  RING_TOP_STOP.on = AS_BUILT;
});

const TWO = 1 + 1;
const PER_CENT = 100;
const RING_R = settingNumber('boss_arena_radius_L');
const LORD_R = settingNumber('lord_arena_radius_L');
const BAND = proseNumber('boss_arena_band_L');
const BODY = settingNumber('rider_body_radius_L');
const KEEP = proseNumber('camera_ring_knight_min_edge_L');
const REST_Y = settingNumber('camera_rest_y_portrait');
const ZONE = settingNumber('touch_stick_zone_pct') / PER_CENT;
/** The line where the thumb zone begins, as a share of the window's height from its top. */
const LINE = 1 - ZONE;
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const WARNING = ticksOf(settingNumber('boss_warning_s'));
/** What the catch-up leaves of a gap in one step (BALANCE-feel.md l.174). */
const LEFT = exp(-settingNumber('camera_catchup_rate') * stepSeconds());
/** Long enough to ride across a ring and for the catch-up to come to rest. */
const LONG = EASE * (TWO + TWO);
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * RING_R * RING_R * PER_CENT;
/** The first Text size, in per cent, as the app hands it. */
const TEXT_PCT = textScales()[0]! * PER_CENT;

interface Window { name: string; kind: BarKind; view: ViewSize }
/** Every window of config/showcase.json under every kind of bar, each with the whole view the app hands the rules. */
const WINDOWS: Window[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => {
  const size = entry as { width?: unknown; height?: unknown };
  if (typeof size.width !== 'number' || typeof size.height !== 'number') return [];
  const win = referenceWindow(name, { width: size.width, height: size.height });
  const lay = layoutWindow(win);
  return BAR_KINDS.map((kind) => ({ name, kind, view: windowView(win, lay, MADE, TEXT_PCT, kind) }));
});
/** The upright windows (taller than wide), and the others. */
const UPRIGHT = WINDOWS.filter((w) => w.view.h > w.view.w);
const OTHER = WINDOWS.filter((w) => w.view.h <= w.view.w);

type View = Fixture['state']['view'];
const top = (v: View): number => v.y - v.h / TWO;
const bottom = (v: View): number => v.y + v.h / TWO;
/** The foot of the window's top interface on the ground: the lower of the strip's and the tray's (hudFoot). */
const footTop = (f: Fixture): number => top(f.state.view) + hudFoot(f.state) * f.state.view.zoom;
/** The height of the rectangle under that foot. */
const clearH = (f: Fixture): number => f.state.view.h - hudFoot(f.state) * f.state.view.zoom;
/** The top and the foot of the outer ring (the floor and the band outside it, l.132). */
const ringTop = (f: Fixture): number => f.state.boss!.ring!.y - (f.state.boss!.ring!.r + BAND);
const ringFoot = (f: Fixture): number => f.state.boss!.ring!.y + (f.state.boss!.ring!.r + BAND);
/** How far the top of the outer ring lies under the foot (above it: less than nothing). */
const hidden = (f: Fixture): number => footTop(f) - ringTop(f);
/** Where he stands down the window, as a share of its height. */
const share = (f: Fixture): number => (f.state.rider.pos.y - top(f.state.view)) / f.state.view.h;

function fixture(w: Window): Fixture {
  return makeFixture({ modules: { rider }, start: { view: { ...w.view } } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1, each?: () => void): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
    each?.();
  }
}
function warn(f: Fixture, r: number): void {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
}
function lock(f: Fixture): void {
  const fight = f.state.boss!;
  fight.ring!.x = f.state.rider.pos.x;
  fight.ring!.y = f.state.rider.pos.y;
  fight.ring!.locked = true;
  fight.stage = 'fight';
}
/** A fight on open ground: he stands, the warning, the lock about his place, and the camera at rest. */
function fight(w: Window, r = RING_R, each?: () => void): Fixture {
  const f = fixture(w);
  steer(f, 0, 0);
  tick(f, EASE, each);
  warn(f, r);
  tick(f, WARNING, each);
  lock(f);
  tick(f, LONG, each);
  return f;
}
/** He rides down into the floor's foot and the camera comes to rest. */
function toFoot(f: Fixture, each?: () => void): void {
  steer(f, 0, 1);
  tick(f, LONG, each);
}
/** The same thing done with the lever turned so, and put back. */
function lever<T>(to: boolean, run: () => T): T {
  RING_TOP_STOP.on = to;
  try {
    return run();
  } finally {
    RING_TOP_STOP.on = AS_BUILT;
  }
}
/** With the lever on (the build's working value), and with it off (the plan as written, l.176). */
const on = <T>(run: () => T): T => lever(true, run);
const leverOff = <T>(run: () => T): T => lever(false, run);
/** The rectangle of a tick, as numbers to hold one ride against another. */
const shown = (v: View): number[] => [v.x, v.y, v.w, v.h, v.zoom];

describe('(1), (2) the lever is on in the build, and what the plan as written shows with it off', () => {
  it('the lever is on in the build (a working value), and the showcase has an upright window and others', () => {
    expect(AS_BUILT).toBe(true);
    expect(UPRIGHT.length).toBeGreaterThan(0);
    expect(OTHER.length).toBeGreaterThan(0);
  });

  for (const w of UPRIGHT) {
    it(`THE LEVER OFF, ${w.name} ${w.kind}: he at the floor's foot, the top of the outer ring lies under the foot of the top interface`, () => leverOff(() => {
      const f = fight(w);
      toFoot(f);
      expect(RING_TOP_STOP.on).toBe(false);
      expect(f.state.rider.pos.y).toBeCloseTo(f.state.boss!.ring!.y + RING_R - BODY, 9);
      expect(hidden(f)).toBeGreaterThan(BAND);
      // He rests where the plan says (l.172), and the rectangle under the foot could hold the whole ring.
      steer(f, 0, 0);
      tick(f, LONG);
      expect(share(f)).toBeCloseTo(REST_Y, 9);
      expect(clearH(f)).toBeGreaterThan((RING_R + BAND) * TWO);
    }));
  }
});

describe('(3) to (5) the lever on: the top of the ring is held at the foot', () => {
  for (const w of UPRIGHT) {
    for (const [r, ring] of [[RING_R, 'the standard ring'], [LORD_R, 'a lord\'s ring']] as const) {
      it(`${w.name} ${w.kind}, ${ring}: on no tick of a ride down to the wall, along it, back and down again does he stand lower than the line where the thumb zone begins, and the top of the outer ring lies under the foot only while he stands on that line`, () => on(() => {
        const f = fight(w, r);
        expect(clearH(f)).toBeGreaterThan((r + BAND) * TWO);
        let worst = -Infinity;
        let lowest = -Infinity;
        let onLine = 0;
        let before = hidden(f);
        const each = (): void => {
          lowest = Math.max(lowest, share(f));
          const under = hidden(f);
          if (!(share(f) < LINE - SMALL)) onLine += 1;
          else if (!(under > SMALL)) worst = Math.max(worst, under);
          else {
            // Above the line with the top still under the foot: he rides back up faster than the catch-up
            // (l.174) brings the camera back to the stop. What is hidden shrinks by the catch-up's share on
            // each such tick, and by nothing less.
            worst = Math.max(worst, under - before * LEFT);
          }
          before = under;
        };
        for (const [x, y] of [[0, 1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1], [-1, 0], [0, 1]] as const) {
          steer(f, x, y);
          tick(f, LONG, each);
        }
        expect(lowest).toBeLessThanOrEqual(LINE + SMALL);
        expect(worst).toBeLessThanOrEqual(SMALL);
        // He comes to the line where the floor reaches under it: where the line with the ring's top on the foot
        // lies above the floor's foot.
        const foot = hudFoot(f.state) * f.state.view.zoom;
        expect(onLine > 0).toBe(LINE * f.state.view.h - foot - (r + BAND) < r - BODY);
      }));
    }

    for (const [r, ring] of [[RING_R, 'the standard ring'], [LORD_R, 'a lord\'s ring']] as const) {
      it(`${w.name} ${w.kind}, ${ring}: he at the floor's foot stands on the line where the thumb zone begins, the top of the outer ring under the foot by what the line asks and no more, the whole outer ring's foot in the window`, () => on(() => {
        const f = fight(w, r);
        toFoot(f);
        expect(f.state.rider.pos.y).toBeCloseTo(f.state.boss!.ring!.y + r - BODY, 9);
        expect(share(f)).toBeCloseTo(LINE, 9);
        // What lies under the foot: his reach across the floor, the outer ring above its middle and the foot,
        // less the line's depth in the window. With no give-way he would stand that much inside the zone.
        const foot = hudFoot(f.state) * f.state.view.zoom;
        const under = r - BODY + r + BAND + foot - LINE * f.state.view.h;
        expect(under).toBeGreaterThan(0);
        expect(hidden(f)).toBeCloseTo(under, 9);
        expect(bottom(f.state.view)).toBeGreaterThan(ringFoot(f));
        // THE MEASURE (printed; the lead's question of Dec 6, 2026, 4:46 PM MT, the stop in a lord's ring):
        // the give-way bears where he stands lower than this above the floor's foot, and nowhere else.
        if (r !== RING_R) console.log(`RING TOP ${w.name} ${w.kind}, ${ring} (${r.toFixed(1)} L): at the floor's foot the top of the outer ring lies ${hidden(f).toFixed(3)} L under the foot (the standard ring: ${(under - (r - RING_R) * TWO).toFixed(3)} L); the stop holds it on the foot wherever he stands more than that above the floor's foot, of ${((r - BODY) * TWO).toFixed(3)} L of floor`);
      }));
    }

    it(`${w.name} ${w.kind}: he as low in the floor as the line lets the stop hold, the top of the outer ring lies on the foot`, () => on(() => {
      const f = fight(w);
      const foot = hudFoot(f.state) * f.state.view.zoom;
      // Where he stands on the line with the top of the outer ring on the foot: so far under the ring's middle.
      const low = LINE * f.state.view.h - foot - (RING_R + BAND);
      expect(low).toBeGreaterThan(0);
      expect(low).toBeLessThan(RING_R - BODY);
      // He is set there, a hair above it, and the camera comes to rest.
      f.state.rider.pos.y = f.state.boss!.ring!.y + low - SMALL;
      steer(f, 0, 0);
      tick(f, LONG);
      expect(hidden(f)).toBeCloseTo(0, 9);
      expect(share(f)).toBeCloseTo(LINE, 9);
    }));
  }
});

describe('(6) the lever on: nothing jumps when the ring comes, locks and goes', () => {
  for (const w of UPRIGHT) {
    it(`${w.name} ${w.kind}: on no step does the rectangle move farther than the catch-up's share of the way to his own place or to the stop`, () => on(() => {
      const f = fixture(w);
      const lead = settingNumber('camera_lead_max_L');
      let before = NaN;
      let most = 0;
      let atEnd = NaN;
      const each = (): void => {
        const v = f.state.view;
        if (!Number.isNaN(before)) {
          // Where the camera may be going: his rest place, the lead before it or behind; or the stop, at the
          // zoom of the ring's view (1.00 in an upright window: the base's own sides).
          const restAt = f.state.rider.pos.y + (v.h / TWO - REST_Y * v.h);
          const ring = f.state.boss?.ring ?? null;
          const spot = ring === null ? null : ring.locked ? ring.y : f.state.rider.pos.y;
          const stop = spot === null ? before : spot - (RING_R + BAND) + v.base.h / TWO - hudFoot(f.state);
          const way = Math.max(Math.abs(restAt - before) + lead, Math.abs(stop - before));
          expect(Math.abs(v.y - before)).toBeLessThanOrEqual((1 - LEFT) * way + SMALL);
          most = Math.max(most, Math.abs(v.y - before));
        }
        before = v.y;
      };
      steer(f, 0, 0);
      tick(f, EASE, each);
      warn(f, RING_R);
      tick(f, WARNING, each);
      lock(f);
      tick(f, EASE, each);
      toFoot(f, each);
      // The fight ends with him at the floor's foot: the stop lets go over boss_camera_ease_s (rev 2, (10)),
      // and the camera comes to his rest place. He stands there before it ends (a knight who still pushes at
      // the wall rides on a few steps when the wall goes), so every step of the rectangle is the camera's own.
      steer(f, 0, 0);
      tick(f, EASE, each);
      f.state.boss = null;
      const held = f.state.view.y;
      const gap = f.state.rider.pos.y + (f.state.view.h / TWO - REST_Y * f.state.view.h) - held;
      expect(gap).toBeGreaterThan(0);
      // The steepest of the smooth step t x t x (3 - 2t) is three halves of its mean: the most the place the
      // camera goes to moves in one step, and the catch-up behind it moves no faster.
      const steepest = ((TWO + 1) / TWO) * (gap / EASE);
      let after = 0;
      tick(f, 1, each);
      atEnd = Math.abs(f.state.view.y - held);
      let last = f.state.view.y;
      tick(f, LONG - 1, () => {
        each();
        after = Math.max(after, Math.abs(f.state.view.y - last));
        last = f.state.view.y;
      });
      expect(Math.max(after, atEnd)).toBeLessThanOrEqual(steepest + SMALL);
      // And that is less than the first step the catch-up alone would take over the same way (the swoop of rev 1).
      expect(steepest).toBeLessThan((1 - LEFT) * gap);
      expect(share(f)).toBeCloseTo(REST_Y, 6);
      expect(most).toBeGreaterThan(0);
      console.log(`RING TOP STEP ${w.name} ${w.kind}: the largest step of the rectangle over the ring's coming, lock, a ride to the floor's foot and the fight's end: ${most.toFixed(4)} L; the step on the tick the fight ends, he at the foot: ${atEnd.toFixed(4)} L; his own step at his card's speed: ${(f.state.build.derived.mountSpeed * stepSeconds()).toFixed(4)} L`);
    }));
  }
});

describe('(7) the lever on: a ring taller than the HUD-clear rectangle', () => {
  for (const w of UPRIGHT) {
    it(`${w.name} ${w.kind}: he at the floor's foot stands on the line where the thumb zone begins, no nearer the window's lower edge than the plan's least`, () => on(() => {
      const probe = fixture(w);
      // A floor as wide as the rectangle under the foot is tall: with its band the outer ring is taller.
      const r = (probe.state.view.base.h - hudFoot(probe.state)) / TWO;
      const f = fight(w, r);
      expect((r + BAND) * TWO).toBeGreaterThan(clearH(f));
      toFoot(f);
      expect(f.state.rider.pos.y).toBeCloseTo(f.state.boss!.ring!.y + r - BODY, 9);
      // The camera rests on it: he stands on the line, which is farther from the lower edge than the least.
      expect(share(f)).toBeCloseTo(LINE, 9);
      expect(bottom(f.state.view) - f.state.rider.pos.y).toBeGreaterThanOrEqual(KEEP);
    }));
  }
});

describe('(8) the lever on: every other window, and the upright phone outside a ring, as with the lever off', () => {
  const ride = (w: Window, ring: boolean): number[][] => {
    const seen: number[][] = [];
    const f = fixture(w);
    const each = (): void => {
      seen.push(shown(f.state.view));
    };
    steer(f, 0, 0);
    tick(f, EASE, each);
    if (ring) {
      warn(f, RING_R);
      tick(f, WARNING, each);
      lock(f);
    }
    for (const [x, y] of [[0, 1], [1, 1], [0, -1], [-1, 0]] as const) {
      steer(f, x, y);
      tick(f, LONG, each);
    }
    return seen;
  };

  for (const w of OTHER) {
    it(`${w.name} ${w.kind}: a ride in a ring shows the same rectangle on every tick`, () => {
      const off = leverOff(() => ride(w, true));
      expect(on(() => ride(w, true))).toEqual(off);
    });
  }
  for (const w of UPRIGHT) {
    it(`${w.name} ${w.kind}: a ride outside a ring shows the same rectangle on every tick, and a ride in a ring does not`, () => {
      const off = leverOff(() => ride(w, false));
      expect(on(() => ride(w, false))).toEqual(off);
      expect(on(() => ride(w, true))).not.toEqual(leverOff(() => ride(w, true)));
    });
  }
});

describe('THE MEASURE (printed): where he stands at the floor\'s foot, and what the stop costs', () => {
  it('each upright window under each kind of bar', () => {
    for (const w of UPRIGHT) {
      const [hiddenOff, belowOff, restBelow] = leverOff(() => {
        const off = fight(w);
        toFoot(off);
        const under = hidden(off);
        const riding = bottom(off.state.view) - off.state.rider.pos.y;
        steer(off, 0, 0);
        tick(off, LONG);
        return [under, riding, bottom(off.state.view) - off.state.rider.pos.y] as const;
      });
      const f = on(() => {
        const g = fight(w);
        toFoot(g);
        return g;
      });
      const v = f.state.view;
      const foot = hudFoot(f.state) * v.zoom;
      const at = share(f);
      // How far under the ring's middle he stands when the top of the outer ring first meets the foot, at rest.
      const first = REST_Y * v.h - foot - (RING_R + BAND);
      console.log(`RING TOP ${w.name} ${w.kind}: window ${v.w.toFixed(3)} x ${v.h.toFixed(3)} L, foot ${foot.toFixed(3)} L (strip ${f.state.view.base.hudTop.toFixed(3)}), clear ${(v.h - foot).toFixed(3)} L, outer ring ${((RING_R + BAND) * TWO).toFixed(3)} L; `
        + `OFF: the top passes under the foot once he stands ${first.toFixed(3)} L under the ring's middle; at the floor's foot ${hiddenOff.toFixed(3)} L of the ring's top lie under the foot; below him ${belowOff.toFixed(3)} L riding into the wall, ${restBelow.toFixed(3)} L standing; `
        + `ON: he stands ${(at * PER_CENT).toFixed(1)} per cent down the window (rest ${(REST_Y * PER_CENT).toFixed(1)}), ${(bottom(v) - f.state.rider.pos.y).toFixed(3)} L of window below him, ${(bottom(v) - ringFoot(f)).toFixed(3)} L of them past the ring's outer foot; `
        + `the stick's zone begins ${(LINE * PER_CENT).toFixed(1)} per cent down: he is ${((at - LINE) * v.h).toFixed(3)} L inside it; the top of the ring lies ${hidden(f).toFixed(3)} L under the foot (with no give-way he would stand ${(RING_R - BODY + RING_R + BAND + foot - LINE * v.h).toFixed(3)} L inside the zone)`);
      expect(at).toBeGreaterThan(REST_Y);
    }
  });
});
