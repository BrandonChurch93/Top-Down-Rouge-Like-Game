// ROWS O3245 AND O3274 OF THE KEEPER'S LIST: THE LORD'S DEATH IS SEEN, IN EVERY WINDOW.
// O3245, the upright phone (the lead's ruling of Dec 11,
// 2026, 8:02 PM MT, on game-plan/ENEMIES-lords.md l.847, "Hold through the visible six-pose death and ring
// release (`lord_death_s`, 3.0 s)", and game-plan/BALANCE-feel.md l.176, which keeps the camera on the knight
// on the upright phone): "(a) UPRIGHT PHONE: A FAULT. ... a death outside the window is not visible ... THE
// CURE I SET, a working pick, logged: on the upright phone, from the final hit the camera eases to the lord so
// that his picture stands whole inside the HUD-clear rectangle from his second key (0.50 s; the keys stand at
// 0.00 to 2.50 s by l.43) to his last, and goes back to the knight for the settle; where he stands whole in it
// already nothing moves." The fault was found and is held in the real loop by floor reader 10
// (tests/sim/integration/lord-death-seen-upright.test.ts).
// O3274, the sideways windows (the lead's word of Dec 12, 2026, 4:09 PM MT, as the keeper gave it at 4:33 PM
// MT): "O3274: YES, one rule ... O3245: under Reduce Motion the plain step": the upright phone's rule holds
// on the three sideways windows too, by the same cure of the camera. Till then the wide windows stayed as
// built (the keeper's word of Dec 11, 8:21 PM MT), and clause (5) of this file held that; the ruling turns
// (5) round, and (1) to (4), (6) and (7) now ride every window of the showcase, not the upright ones alone.
// Floor reader 10 holds the sideways fault in the real loop (tests/sim/integration/
// lord-death-seen-sideways.test.ts, a013db0e).
//
// WHAT IS LAID. A stage of the rider alone, in every window of config/showcase.json under every kind of bar,
// each with the whole view the app hands the rules: he stands, a lord's ring comes and locks about his place,
// and the camera comes to rest. Then a lord's body is laid in the ring, eight ways from him at the ring's wall
// (FAR) or beside him (NEAR), and the final hit falls as the lord's lock tells it: the stage 'dying' and the
// tick in the contract's record of kills (state.stats.bossKillTicks). His death is lord_death_s of step 5, as
// the loop runs it; the ring's end is the stage 'dead' and the settle's ticks, where the loop runs the
// camera alone (rider.settleCamera). His picture box is the scene's (src/ui/edge-marker.ts, pictureBox), and
// the HUD-clear rectangle is the window of the tick under its top strip.
// A death with the lord NEAR is the camera as built, to the bit ((2)); so the two deaths, alike but for his
// place, tell how far the cure moved the rectangle on each tick: the WAY of that tick.
//
// The clauses:
//  (1) every window, far: from the first tick of his second key (lord_death_key_every_s after the hit) to the last
//      of his death his picture box lies whole in the HUD-clear rectangle; and on some way he lay out of it at
//      the hit (the test's teeth).
//  (2) every window, near: he stands whole in it at the hit, and the rectangle of every tick of his death and of
//      the settle is the one of a death with no lord's body to read, to the bit; nothing is kept.
//  (3) every window, far, nothing jumps: the way grows from nothing on the tick of the hit, on no tick by more than
//      the steepest of the camera's smooth step over the keys' pace, never back, and stands from the second key.
//  (4) every window, far, back for the settle: from the ring's end the way goes to nothing in the same time, on no
//      tick by more than the same steepest, never out again, and nothing is kept after it.
//  (5) every window not upright, far (row O3274, the rule is one): on some way he lay out of the HUD-clear
//      rectangle at the hit, and on each such way the rectangle of his second key is not the camera's as built
//      (the one of a death with no lord's body to read), something is kept through his death, and he stands
//      whole in it from his second key to his last.
//  (6) every window, far, Reduce motion: a cut both ways: he stands whole in it on the first tick after the hit,
//      and the way is nothing on the first tick after the ring's end.
//  (7) every window, far, the window is read on every tick: a view told anew in his death (another kind of bar)
//      holds him whole in its own rectangle on that tick.
//  (8) the box the rules read is the scene's box: for a body of every radius of the plan's table of body
//      classes (BALANCE-feel.md l.233), of a lord's, and of one wider than every row, the two are one.
//
// No number of the game is typed: every length and time is a setting's or the layout's.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, settingNumber } from '../../../src/data/index';
import { makeFixture, setViewBase, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, Vec, ViewSize } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { pictureBoxOf } from '../../../src/sim/rider/lord-seen';
import { pictureBox } from '../../../src/ui/edge-marker';
import type { SafeRect } from '../../../src/ui/edge-marker';
import { BAR_KINDS, windowView } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { body } from './helpers';
import { MADE } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): the
// file reads the carried layouts.
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PER_CENT = 100;
const KEY = ticksOf(settingNumber('lord_death_key_every_s'));
const DEATH = ticksOf(settingNumber('lord_death_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const LORD_R = settingNumber('lord_arena_radius_L');
const LORD_BODY = settingNumber('enemy_lord_body_radius_L');
const BODY = settingNumber('rider_body_radius_L');
const PHASES = settingNumber('lord_phases');
/** Long enough for the camera to come to rest. */
const LONG = EASE * (TWO + TWO);
/** The rounding of a few sums of places of this size: no measure of the game. */
const SMALL = Number.EPSILON * LORD_R * LORD_R * PER_CENT * PER_CENT;
/** The steepest of the smooth step t x t x (3 - 2t): three halves of its mean. */
const STEEPEST = (TWO + 1) / TWO;
/** The first Text size, in per cent, as the app hands it. */
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** The eight ways of the compass and the diagonals, each of length 1. */
const WAYS: readonly Vec[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => ({ x: x! / Math.hypot(x!, y!), y: y! / Math.hypot(x!, y!) }));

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
/** The HUD-clear rectangle of a view: the window on the ground under its top strip. */
const clearOf = (v: View): SafeRect => ({ left: v.x - v.w / TWO, right: v.x + v.w / TWO, top: v.y - v.h / TWO + v.base.hudTop * v.zoom, bottom: v.y + v.h / TWO });
const within = (a: SafeRect, b: SafeRect): boolean => a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;
const whole = (f: Fixture, lord: Enemy): boolean => within(pictureBox(lord), clearOf(f.state.view));
const middle = (f: Fixture): Vec => ({ x: f.state.view.x, y: f.state.view.y });
/** What the camera keeps of the cure in the rider's own part: nothing where the cure moved nothing. */
const kept = (f: Fixture): unknown[] => {
  const cam = (f.state.rider.own as { cam: Record<string, unknown> }).cam;
  return [cam['gaze'], cam['gazeAt']].filter((k) => k !== undefined);
};

/** He stands, a lord's ring comes and locks about his place, and the camera comes to rest. */
function fight(w: Window, reduce = false): Fixture {
  const f = makeFixture({ modules: { rider }, start: { view: { ...w.view }, ...(reduce ? { options: { reduceMotion: true } } : {}) } });
  rider.steer(f.state, f.ctx, { type: 'steer', x: 0, y: 0, tick: f.state.run.gateTick });
  step(f, EASE);
  const at = f.state.rider.pos;
  const ring: BossFight = {
    fight: 0, last: true, card: 'test-lord', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: at.x, y: at.y, r: LORD_R, locked: false }, open: false, openUntil: 0, own: {}, phase: PHASES, phases: PHASES,
  };
  f.state.boss = ring;
  step(f, WARNING);
  ring.ring!.locked = true;
  ring.stage = 'fight';
  step(f, LONG);
  return f;
}
/** `n` ticks of step 5. */
function step(f: Fixture, n = 1, each?: () => void): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
    each?.();
  }
}
/** `n` ticks of the settle: the loop runs the camera alone (src/sim/loop/sim.ts, settleTick). */
function settle(f: Fixture, n = 1, each?: () => void): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.settleCamera!(f.state, f.ctx);
    each?.();
  }
}
/** The lord's body laid `far` from the knight on a way, and the final hit: his death begins, as his lock tells it. */
function hit(f: Fixture, way: Vec, far: number): Enemy {
  const at = f.state.rider.pos;
  const lord = body(f, at.x + way.x * far, at.y + way.y * far, { form: 'boss', hpClass: 'Lord', owner: 'boss', contact: false, targetable: false, radius: LORD_BODY });
  const ring = f.state.boss!;
  ring.enemyId = lord.id;
  ring.stage = 'dying';
  f.state.stats.bossKillTicks.push(f.state.clock.tick);
  return lord;
}
/** The ring's end, as the lord's finish tells it. */
function ringEnds(f: Fixture): void {
  f.state.boss!.stage = 'dead';
}
/** At the ring's wall, his body inside it; and beside the knight, body by body. */
const FAR = LORD_R - LORD_BODY;
const NEAR = LORD_BODY + BODY;

interface Death { f: Fixture; lord: Enemy; atHit: boolean; death: Vec[]; after: Vec[]; wholeOn: boolean[]; keptOn: number[] }
/** A death and the settle's first KEY ticks: the rectangle's middle on every tick, whether he stood whole in it, and what was kept. */
function death(w: Window, way: Vec, far: number, reduce = false): Death {
  const f = fight(w, reduce);
  const lord = hit(f, way, far);
  const d: Death = { f, lord, atHit: whole(f, lord), death: [], after: [], wholeOn: [], keptOn: [] };
  step(f, DEATH, () => {
    d.death.push(middle(f));
    d.wholeOn.push(whole(f, lord));
    d.keptOn.push(kept(f).length);
  });
  ringEnds(f);
  settle(f, KEY + 1, () => {
    d.after.push(middle(f));
    d.keptOn.push(kept(f).length);
  });
  return d;
}
/** A death with no lord's body to read: the camera as built. */
function plain(w: Window, reduce = false): Vec[] {
  const f = fight(w, reduce);
  f.state.boss!.stage = 'dying';
  f.state.stats.bossKillTicks.push(f.state.clock.tick);
  const all: Vec[] = [];
  step(f, DEATH, () => all.push(middle(f)));
  ringEnds(f);
  settle(f, KEY + 1, () => all.push(middle(f)));
  return all;
}
/** How far the cure moved the rectangle on each tick: a death's middles less the plain death's. */
function ways(d: Death, as: Vec[]): number[] {
  return [...d.death, ...d.after].map((m, i) => Math.hypot(m.x - as[i]!.x, m.y - as[i]!.y));
}
const title = (w: Window): string => `${w.name}, the ${w.kind} bar`;

describe('a lord\'s death is seen in every window (ENEMIES-lords.md l.847; rows O3245 and O3274)', () => {
  it('the windows of the showcase hold an upright one and others', () => {
    expect(UPRIGHT.length).toBeGreaterThan(0);
    expect(OTHER.length).toBeGreaterThan(0);
  });

  it.each(WINDOWS)('(1) $name, the $kind bar, far: from his second key to his last his picture box lies whole in the HUD-clear rectangle', (w) => {
    let out = 0;
    for (const way of WAYS) {
      const d = death(w, way, FAR);
      if (!d.atHit) out += 1;
      expect(d.wholeOn.length).toBe(DEATH);
      // Tick i of his death is the tick i + 1 after the hit: his second key's first tick is the KEY-th.
      const missed = d.wholeOn.map((is, i) => (is ? -1 : i + 1)).filter((i) => i >= KEY);
      expect(missed, `${title(w)}, the way (${way.x}, ${way.y}): the ticks after the hit, from his second key, on which a part of his picture box lay out of the HUD-clear rectangle`).toEqual([]);
    }
    // The test's teeth: on some way he lay out of it when the hit fell.
    expect(out).toBeGreaterThan(0);
  });

  it.each(WINDOWS)('(2) $name, the $kind bar, near: he stands whole in it at the hit and the rectangle is the camera\'s as built on every tick, to the bit', (w) => {
    const as = plain(w);
    for (const way of WAYS) {
      const d = death(w, way, NEAR);
      expect(d.atHit, `${title(w)}, the way (${way.x}, ${way.y})`).toBe(true);
      expect([...d.death, ...d.after]).toEqual(as);
      expect(d.keptOn.every((n) => n === 0)).toBe(true);
    }
  });

  it.each(WINDOWS)('(3) $name, the $kind bar, far, nothing jumps: the way grows from the hit by no more than the smooth step\'s steepest a tick, never back, and stands from the second key', (w) => {
    const as = plain(w);
    let moved = 0;
    for (const way of WAYS) {
      const d = death(w, way, FAR);
      const off = ways(d, as).slice(0, DEATH);
      const full = off[KEY - 1]!;
      if (full > SMALL) moved += 1;
      const steepest = STEEPEST * (full / KEY);
      let last = 0;
      off.forEach((now, i) => {
        const what = `${title(w)}, the way (${way.x}, ${way.y}), tick ${i + 1} after the hit`;
        expect(now - last, what).toBeLessThanOrEqual(steepest + SMALL);
        expect(now - last, what).toBeGreaterThanOrEqual(-SMALL);
        if (i + 1 >= KEY) expect(Math.abs(now - full), what).toBeLessThanOrEqual(SMALL);
        last = now;
      });
    }
    // The test's teeth: on some way the rectangle was moved.
    expect(moved).toBeGreaterThan(0);
  });

  it.each(WINDOWS)('(4) $name, the $kind bar, far, back for the settle: from the ring\'s end the way goes to nothing in the keys\' pace, by no more than the steepest a tick, never out again', (w) => {
    const as = plain(w);
    let moved = 0;
    for (const way of WAYS) {
      const d = death(w, way, FAR);
      const all = ways(d, as);
      const full = all[DEATH - 1]!;
      if (full > SMALL) moved += 1;
      const steepest = STEEPEST * (full / KEY);
      let last = full;
      all.slice(DEATH).forEach((now, i) => {
        const what = `${title(w)}, the way (${way.x}, ${way.y}), tick ${i + 1} of the settle`;
        expect(last - now, what).toBeLessThanOrEqual(steepest + SMALL);
        expect(last - now, what).toBeGreaterThanOrEqual(-SMALL);
        if (i + 1 >= KEY) expect(now, what).toBe(0);
        last = now;
      });
      // Nothing is kept once he is back.
      expect(d.keptOn[d.keptOn.length - 1], `${title(w)}, the way (${way.x}, ${way.y})`).toBe(0);
    }
    expect(moved).toBeGreaterThan(0);
  });

  it.each(OTHER)('(5) $name, the $kind bar, far (row O3274, the rule is one): where he lay out of the HUD-clear rectangle at the hit the rectangle is moved for him and holds him whole from his second key', (w) => {
    const as = plain(w);
    let out = 0;
    for (const way of WAYS) {
      const d = death(w, way, FAR);
      if (d.atHit) continue;
      out += 1;
      const what = `${title(w)}, the way (${way.x}, ${way.y})`;
      // The rectangle of his second key's first tick is not the camera's as built, and the way is kept through his death.
      expect(d.death[KEY - 1], `${what}: the rectangle's middle on his second key's first tick`).not.toEqual(as[KEY - 1]);
      expect(d.keptOn.slice(KEY - 1, DEATH).every((n) => n > 0), `${what}: the way is kept from his second key to his last`).toBe(true);
      expect(d.wholeOn.slice(KEY - 1).every((is) => is), `${what}: whole in it from his second key to his last`).toBe(true);
    }
    // The clause's teeth: in a window not upright, too, some way lays him out of it at the hit.
    expect(out).toBeGreaterThan(0);
  });

  it.each(WINDOWS)('(6) $name, the $kind bar, far, Reduce motion: a cut both ways', (w) => {
    const as = plain(w, true);
    let out = 0;
    for (const way of WAYS) {
      const d = death(w, way, FAR, true);
      if (!d.atHit) out += 1;
      expect(d.wholeOn.every((is) => is), `${title(w)}, the way (${way.x}, ${way.y}): whole in it from the first tick after the hit`).toBe(true);
      expect(ways(d, as).slice(DEATH).every((off) => off === 0), `${title(w)}, the way (${way.x}, ${way.y}): the camera's own from the first tick after the ring's end`).toBe(true);
    }
    expect(out).toBeGreaterThan(0);
  });

  it.each(WINDOWS)('(7) $name, the $kind bar, far: a view told anew in his death holds him whole in its own rectangle on that tick', (w) => {
    const others = WINDOWS.filter((o) => o.name === w.name && o.kind !== w.kind);
    expect(others.length).toBeGreaterThan(0);
    for (const other of others) {
      for (const way of WAYS) {
        const f = fight(w);
        const lord = hit(f, way, FAR);
        step(f, KEY);
        expect(whole(f, lord)).toBe(true);
        const v = other.view;
        setViewBase(f.state, v.w, v.h, v.hudTop ?? 0, v.hudOver, v.hudTray, v.hudRow);
        step(f, DEATH - KEY, () => expect(whole(f, lord), `${title(w)} to the ${other.kind} bar, the way (${way.x}, ${way.y}), tick ${f.state.clock.tick}`).toBe(true));
      }
    }
  });

  it('(8) the box the rules read is the scene\'s box, for a body of every radius of the plan\'s table, of a lord\'s and of one wider than every row', () => {
    const RADIUS_COLUMN = 'Body radius (L)';
    const table = planTable('BALANCE-feel').tables.find((t) => t.header.includes(RADIUS_COLUMN) && t.header.includes('Drawn length (L)'))!;
    const rows = table.rows.map((r) => Number(r[table.header.indexOf(RADIUS_COLUMN)]));
    expect(rows.length).toBeGreaterThan(0);
    const widest = Math.max(...rows);
    // Each row's radius, the middle between each two, a lord's by its setting, and one wider than every row.
    const radii = [...rows, ...rows.map((r, i) => (r + (rows[i + 1] ?? r)) / TWO), LORD_BODY, widest * TWO];
    for (const radius of radii) {
      const at = { pos: { x: LORD_R, y: -LORD_BODY }, radius };
      expect(pictureBoxOf(at), `a body of radius ${radius}`).toEqual(pictureBox(at));
    }
  });
});
