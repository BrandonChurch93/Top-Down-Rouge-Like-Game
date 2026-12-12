// THE SWEEP OF src/sim/weapons/unbroken_charge.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; main e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests alone: no
// line of src is changed. The file was changed by hand one line at a time (165 changes of l.22 to l.164) and
// each change ridden against the test files that run the file's own functions; a change every one of them let
// by is held here where an outcome moves by it. tests/sim/weapons/unbroken_charge_clauses.test.ts holds the
// plan's clauses of the file and is not said again.
//
// WHAT IS HELD, each a reading or a PICK of unbroken_charge.ts as built, none of them a number:
//   (1) THE LANCE'S LENGTHS ARE LENGTHS, NOT A RADIUS ROUND THE KNIGHT (game-plan/BALANCE-build.md l.36: Area
//       scales each eligible length; the hold at `area_local_short_side_share` of the window's short side is of
//       "a rider-centred radial attack", src/sim/weapons/shapes.ts, radial). The wave is such an attack
//       (unbroken_charge.ts l.129, l.132); the lane's half width (l.68, l.79), the jab's length and the couched
//       reach (l.80) and the far share's limit (l.95) are not. On every bed the tests had, the window is so
//       wide that the hold cuts none of them, so `radial` in place of `sized` on any of those four lines moved
//       nothing. Here the window at 1.00x is laid to nought by the test's hand under the most Area a build
//       holds: the hold is then each length as the data writes it, the least it can be, and the four lengths
//       are still the data's under the build's Area.
//   (2) A CHARGE THAT HAS NOT YET STEPPED BLOCKS NOTHING (unbroken_charge.ts l.153, the ride clock read where
//       none is kept; l.17, "or -1"; game-plan/BALANCE-weapons.md l.1100, "while couched"): a Charge whose slot
//       holds no word yet (as on the tick it is made) is not couched, however long the run has gone on.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). Every
// loop is a count of ticks. No number of the game is typed: every time, length and count is read from the data
// or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, RiderHit, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, fusionRow, rideStraight, rowSetting, run, still } from './helper';
import type { Landed, WeaponFixture } from './helper';
import { builtMost } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'unbroken_charge';
const r = fusionRow(ID);
/** The Lance's last rank: what the fusion's row does not set is the Lance's (unbroken_charge.ts l.74, l.75). */
const lanceLast = checkRows('knight_lance').filter((x) => x.form === 'base').at(-1)!;

/** The test's own nudge either side of a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** A few ticks past a thing's reckoned tick. The test's own. */
const SPARE = 2;
const HALF = 1 / 2;
/** The window's sides as the test lays them: none. No number of the game. */
const NOUGHT = 0;

/** A hit window in ticks from an attack's start: it opens on `wind` and `end` is the first tick past it. */
interface Times { wind: number; end: number }
interface Bed {
  fx: WeaponFixture;
  /** The build's Area. */
  area: number;
  /** The ticks from one attack's start to the next (BALANCE-build.md l.35) and of the couch (l.1099). */
  gap: number;
  couch: number;
  /** The jab's and the couched thrust's windows (BALANCE-weapons.md l.125, l.79). */
  jab: Times;
  thrust: Times;
  /** As the data writes them: half the lane's width, the jab's length, the couched reach, the far share's limit. */
  half: number;
  jabLength: number;
  couchLength: number;
  near: number;
  couchDamage: number;
}

/** What the plan gives a build: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), settingNumber('f_unbroken_cooldown_s') / d.attackRateMult);
  const scaleOf = (end: number): number => (period < end ? period / end : 1);
  const windup = settingNumber('w_lance_windup_s');
  const jabScale = scaleOf(settingNumber('w_lance_anim_s'));
  const thrustScale = scaleOf(proseNumber('w_lance_couched_end_s'));
  return {
    fx,
    area: d.areaMult,
    gap: fx.ctx.ticks(period),
    couch: fx.ctx.ticks(settingNumber('f_unbroken_couch_s')),
    jab: { wind: fx.ctx.ticks(windup * jabScale), end: fx.ctx.ticks((windup + settingNumber('w_lance_hit_s')) * jabScale) },
    thrust: { wind: fx.ctx.ticks(proseNumber('w_lance_couched_hit_from_s') * thrustScale), end: fx.ctx.ticks(proseNumber('w_lance_couched_hit_to_s') * thrustScale) },
    half: settingNumber('w_lance_lane_width_L') * HALF,
    jabLength: rowSetting('w_lance_jab_length_L', lanceLast),
    couchLength: settingNumber('f_unbroken_couch_length_L'),
    near: proseNumber('f_unbroken_far_past_L'),
    couchDamage: settingNumber('f_unbroken_couch_damage') * d.damageMult,
  };
}

/**
 * The most Area a build holds, and the window at 1.00x laid to nought by the test's hand (state.view.base, the
 * one thing `radial` reads of it, src/sim/weapons/shapes.ts l.17): the hold of a radius round the knight is
 * then the radius as the data writes it.
 */
function narrow(): Bed {
  const fx = builtMost(ID, r, 'area');
  fx.state.view.base.w = NOUGHT;
  fx.state.view.base.h = NOUGHT;
  return laid(fx);
}

interface Seen { n: number; at: Vec; shapes: WeaponShape[] }

/** Rides `ticks` ticks, `each()` before each tick's fire: of every tick the knight's place and the shapes shown. */
function ride(b: Bed, ticks: number, each?: () => void): Seen[] {
  const out: Seen[] = [];
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.();
    const at = { x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y };
    run(b.fx, 1);
    out.push({ n, at, shapes: b.fx.state.shapes.filter((s) => s.weapon === ID).map((s) => ({ ...s, shape: { ...s.shape } })) });
  }
  return out;
}

/** The knight rides one step along his way forward, every body with him (helper.ts, rideStraight). */
const straight = (b: Bed) => (): void => rideStraight(b.fx);
const capsules = (t: Seen, phase: WeaponShape['phase']): WeaponShape[] => t.shapes.filter((s) => s.shape.kind === 'capsule' && s.phase === phase);
/** The thrusts' hits on a body (direct). */
const direct = (b: Bed, e: Enemy): Landed[] => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'direct');
/** A body laid ahead of the knight on his way forward, and a way off it to his side. */
const ahead = (b: Bed, along: number, aside = 0): Enemy => {
  const way = forward(b.fx);
  return still(b.fx, way.x * along - way.y * aside, way.y * along + way.x * aside);
};
const blow = (b: Bed): RiderHit => ({ class: 'Hit', raw: b.fx.state.rider.maxHp, attack: 'contact', from: -1, contact: true });
const blocks = (b: Bed): boolean => weapons.block?.(b.fx.state, b.fx.ctx, blow(b)) === true;

/** That a capsule shown lies from a place along a way for a length, with a half width. */
function lies(s: WeaponShape, at: Vec, way: Vec, length: number, half: number, note: string): void {
  expect(s.shape.kind, note).toBe('capsule');
  if (s.shape.kind !== 'capsule') return;
  expect(s.shape.x0, note).toBeCloseTo(at.x, DIGITS);
  expect(s.shape.y0, note).toBeCloseTo(at.y, DIGITS);
  expect(s.shape.x1, note).toBeCloseTo(at.x + way.x * length, DIGITS);
  expect(s.shape.y1, note).toBeCloseTo(at.y + way.y * length, DIGITS);
  expect(s.shape.r, note).toBeCloseTo(half, DIGITS);
}

describe('unbroken_charge.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  it('under the most Area a build holds each of the lane\'s four lengths lies past the same length as the data writes it, by more than a hair either side; with the window at nought the hold of a radius round the knight is that written length; the far share\'s limit under the build lies inside the couched reach; the couch fills inside one period', () => {
    const b = narrow();
    for (const written of [b.half, b.jabLength, b.couchLength, b.near]) {
      expect(written * (1 + HAIR)).toBeLessThan(written * b.area * (1 - HAIR));
      // BALANCE-build.md l.36, as shapes.ts writes it: the larger of the written radius and the window's share.
      const window = b.fx.state.view.base;
      expect(Math.max(written, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h))).toBe(written);
    }
    expect(b.near * b.area * (1 + HAIR)).toBeLessThan(b.couchLength * b.area);
    expect(b.couch + SPARE).toBeLessThan(b.gap);
    expect(b.jab.wind).toBeLessThan(b.jab.end);
    expect(b.thrust.wind).toBeLessThan(b.thrust.end);
  });
});

describe('unbroken_charge.ts l.68, l.79, l.80, l.95 (BALANCE-build.md l.36): the lane\'s lengths go with the build\'s Area and are held by no window, the most Area a build holds and the window at 1.00x laid to nought by hand', () => {
  it('l.79, l.80, standing: the jab\'s tell and its lane lie from the knight along his way, the jab\'s length under the build long and half the lane\'s width under the build to each side; a body a hair inside that length, past the written one, takes the jab on the window\'s first tick', () => {
    const b = narrow();
    const way = forward(b.fx);
    const foe = ahead(b, b.jabLength * b.area * (1 - HAIR));
    const seen = ride(b, b.jab.end + SPARE);
    const shown = seen.flatMap((t) => [...capsules(t, 'tell'), ...capsules(t, 'live')].map((s) => ({ t, s })));
    expect(shown.length).toBe(b.jab.end);
    for (const { t, s } of shown) lies(s, t.at, way, b.jabLength * b.area, b.half * b.area, `tick ${t.n}`);
    expect(direct(b, foe).map((h) => h.tick)).toEqual([b.jab.wind]);
  });

  it('l.79, standing: a body halfway along the jab and a hair inside half the lane\'s width under the build to its side, past the written half, takes the jab on the window\'s first tick; a body a hair past that half takes none', () => {
    const b = narrow();
    const inside = ahead(b, b.jabLength * HALF, b.half * b.area * (1 - HAIR));
    const past = ahead(b, b.jabLength * HALF, -b.half * b.area * (1 + HAIR));
    ride(b, b.jab.end + SPARE);
    expect(direct(b, inside).map((h) => h.tick)).toEqual([b.jab.wind]);
    expect(direct(b, past)).toEqual([]);
  });

  it('l.68, l.80, riding: the armed shape lies from the knight along his way on every tick from the couch\'s filling to the couched thrust\'s start, the couched reach under the build long and half the lane\'s width under the build to each side; so do the couched thrust\'s tell and its lane', () => {
    const b = narrow();
    const way = forward(b.fx);
    const seen = ride(b, b.gap + b.thrust.end + SPARE, straight(b));
    const armed = seen.filter((t) => capsules(t, 'armed').length > 0);
    // The couched thrust starts the couch's clock again (BALANCE-weapons.md l.193): armed again the couch's ticks after it.
    expect(armed.map((t) => t.n)).toEqual(seen.filter((t) => (t.n >= b.couch && t.n < b.gap) || t.n >= b.gap + b.couch).map((t) => t.n));
    expect(armed.length).toBeGreaterThan(SPARE);
    for (const t of armed) {
      expect(capsules(t, 'armed').length, `tick ${t.n}`).toBe(1);
      lies(capsules(t, 'armed')[0]!, t.at, way, b.couchLength * b.area, b.half * b.area, `tick ${t.n}`);
    }
    const thrust = seen.filter((t) => t.n >= b.gap).flatMap((t) => [...capsules(t, 'tell'), ...capsules(t, 'live')].map((s) => ({ t, s })));
    expect(thrust.length).toBe(b.thrust.end);
    for (const { t, s } of thrust) lies(s, t.at, way, b.couchLength * b.area, b.half * b.area, `tick ${t.n}`);
  });

  it('l.95 (BALANCE-weapons.md l.1101; the file\'s PICK, "scaled by Area with the lane it lies in"), riding: a body a hair inside the far share\'s limit under the build, past the written limit, takes the whole couched hit; a body a hair past it `f_unbroken_far_share` of it', () => {
    const b = narrow();
    const inside = ahead(b, b.near * b.area * (1 - HAIR));
    const past = ahead(b, b.near * b.area * (1 + HAIR));
    ride(b, b.gap + b.thrust.end, straight(b));
    expect(direct(b, inside).map((h) => h.tick)).toEqual([b.gap + b.thrust.wind]);
    expect(direct(b, past).map((h) => h.tick)).toEqual([b.gap + b.thrust.wind]);
    expect(direct(b, inside)[0]!.amount).toBeCloseTo(b.couchDamage, DIGITS);
    expect(direct(b, past)[0]!.amount).toBeCloseTo(b.couchDamage * settingNumber('f_unbroken_far_share'), DIGITS);
  });
});

describe('unbroken_charge.ts l.153 (its PICK at l.17 to l.19; BALANCE-weapons.md l.1100, "while couched"): the shield of a Charge that has not stepped', () => {
  it('a Charge whose slot holds no word, asked on a tick past the couch\'s ticks of the run: no hit is blocked, no beat is said and the slot holds no word of a block; the same knight, having ridden straight the couch\'s ticks with it, is blocked for', () => {
    const b = laid(builtMost(ID, r));
    ride(b, b.couch + SPARE, straight(b));
    // By the test's hand: the slot's own words taken away, as the slot of a Charge made on this tick holds none.
    const own = b.fx.state.build.weapons[0]!.own;
    for (const name of Object.keys(own)) delete own[name];
    b.fx.ctx.takeEvents();
    expect(b.fx.state.clock.tick).toBeGreaterThanOrEqual(b.couch);
    expect(blocks(b)).toBe(false);
    expect(b.fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired' && e.weapon === ID)).toEqual([]);
    expect(own['blockAt']).toBeUndefined();
    // The bed is not empty: the couch's ticks ridden straight with it, the shield turns a hit.
    ride(b, b.couch, straight(b));
    expect(blocks(b)).toBe(true);
  });
});
