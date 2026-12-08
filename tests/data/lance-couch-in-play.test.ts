// WHAT BREAKS THE COUCH OF THE KNIGHT'S LANCE, MEASURED IN PLAY against the data's two settings
// `w_lance_couch_min_speed_share` and `w_lance_couch_turn_deg`.
//
// THE PLAN: game-plan/BALANCE-weapons.md l.193, "Each attack is a Jab or, if the knight has ridden straight
// long enough, a Couched Thrust. Riding straight means moving at 50 percent of riding speed or more with the
// heading inside 25 deg of the heading when the couch began."; l.207, "`w_lance_couch_turn_deg` = 25 (deg):
// heading change that breaks the couch."; l.208, "`w_lance_couch_min_speed_share` = 0.50 (share of riding
// speed): slower than this breaks the couch."; the Lance's table, l.195, its column "Straight riding to
// couch (s) `w_lance_couch_s`".
//
// WHY THIS TEST: the two settings were named in no test. The Lance's own tests
// (tests/sim/weapons/knight_lance.test.ts) ride at the full speed dead straight, or stand: they hold whatever
// the two numbers are.
//
// HOW IT IS MEASURED: the weapon tells the tick the couch is full (the beat `couched`, game-plan/SOUND.md
// l.278, "The knight has ridden straight long enough: the next thrust will be a Couched Thrust"). A knight
// who rides dead straight at his mount's speed from the first tick hears it on a tick B. Every other ride is
// asked BESIDE that one, so that this test takes no side on which tick a clock of `w_lance_couch_s` is full:
//   a ride that does not break the couch hears it on the same tick B;
//   a ride that breaks the couch on a tick hears it as many ticks later than B as that tick is past the first.
// B itself is asked only to stand within one tick of the row's `w_lance_couch_s` from the first tick ridden.
//
// WHAT IS ASKED, of every row of the plan's check of the Lance (its ranks and the evolved form):
//   1. speed: a knight who rides at a hair over the share of his mount's speed is couched on the tick B; one
//      who rides at a hair under it is never couched;
//   2. a slow tick: a knight who rides at his mount's speed, rides one tick at a hair under the share, and
//      rides on, is couched as many ticks after B as he rode before he rode on; the same slow tick at a hair
//      over the share breaks nothing;
//   3. a turn: a knight who turns his heading once by a hair under the setting's angle is couched on the
//      tick B; one who turns by a hair over it is couched as many ticks after B as he rode before the turn;
//      to the left as to the right;
//   4. "of the heading when the couch began": a knight who turns three times the same way, each turn well
//      inside the angle, the first two together inside it and the three together past it, is couched from
//      the third turn; so the angle is counted from where the couch began, not from the tick before.
// "Riding speed" is taken as the weapon takes it, the build's mount speed (the weapon's own PICK,
// src/sim/weapons/knight_lance.ts, couchClock): this test rides at shares of that same speed.
// A HAIR is the test's own (a millionth of the setting): the plan's "or more" and "inside" at the number
// itself are not asked, since a speed made of a sum of two places is not the number to the last digit.
//
// NOT asked here: the couched thrust itself, its lane, its damage and Smite (the Lance's own tests); that a
// couched thrust starts the clock again (tests/sim/weapons/charge_armed.test.ts asks it of the fusion); the
// fusion Unbroken Charge, which reads the same clock (src/sim/weapons/unbroken_charge.ts) on its own time.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { stepSeconds } from '../../src/sim/contract/index';
import type { SimEvent } from '../../src/sim/contract/index';
import { weapons } from '../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow, WeaponFixture } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapon's own loop.
const RUNS_THE_LOOP_MS = 240_000;

const ID = 'knight_lance';
const SPEED = 'w_lance_couch_min_speed_share';
const TURN_DEG = 'w_lance_couch_turn_deg';
const COUCH = 'w_lance_couch_s';
type Beat = Extract<SimEvent, { type: 'weaponFired' }>['beat'];
/** The weapon's word for the tick the couch is full (src/sim/contract/events.ts, WEAPON_BEATS): tsc holds it to that list. */
const COUCHED: Beat = 'couched';
/** The test's own hair: a millionth of a setting, over it or under it. */
const HAIR = 1e-6;
/** How many times the couch's time a ride is watched: a break late in a couch still shows its couch after. */
const SPANS = 3;
/** A quarter turn in degrees: geometry's, no number of the game. */
const QUARTER_TURN_DEG = 90;
const DEGREE = Math.PI / (QUARTER_TURN_DEG + QUARTER_TURN_DEG);

/** One tick's riding: the share of the mount's speed, and the turn of the heading before it, in degrees. */
interface Leg { share: number; turnDeg?: number }

/**
 * The knight rides `ticks` ticks, each as `leg(i)` says, from a heading on his way forward. The ticks (counted
 * from the first ridden, 0) on which the weapon told the couch was full, up to the first attack that was
 * couched (a couched thrust starts the clock again: what comes after it is another couch).
 */
function ride(r: CheckRow, ticks: number, leg: (i: number) => Leg): number[] {
  const fx: WeaponFixture = weaponFixture(ID, r.rank, r.form);
  const way = forward(fx);
  let heading = Math.atan2(way.y, way.x);
  const told: number[] = [];
  for (let i = 0; i < ticks; i++) {
    const l = leg(i);
    heading += (l.turnDeg ?? 0) * DEGREE;
    const step = fx.state.build.derived.mountSpeed * l.share * stepSeconds();
    const rider = fx.state.rider;
    rider.prev = { ...rider.pos };
    rider.pos.x += step * Math.cos(heading);
    rider.pos.y += step * Math.sin(heading);
    fx.state.view.x += step * Math.cos(heading);
    fx.state.view.y += step * Math.sin(heading);
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const beats = fx.ctx.takeEvents().flatMap((e) => (e.type === 'weaponFired' && e.weapon === ID ? [e.beat] : []));
    fx.state.clock.tick += 1;
    if (beats.includes(COUCHED)) told.push(i);
    if (beats.includes('couchedThrust')) break;
  }
  return told;
}

const rows = checkRows(ID);

describe('what breaks the couch of the Knight\'s Lance is the plan\'s speed and the plan\'s turn, in play', () => {
  it('the plan sets a share of the riding speed under the whole and an angle under a quarter turn', () => {
    expect(settingNumber(SPEED)).toBeGreaterThan(0);
    expect(settingNumber(SPEED)).toBeLessThan(1);
    expect(settingNumber(TURN_DEG)).toBeGreaterThan(0);
    expect(settingNumber(TURN_DEG)).toBeLessThan(QUARTER_TURN_DEG);
    expect(rows.length).toBeGreaterThan(1);
  }, RUNS_THE_LOOP_MS);

  const told: string[] = [];
  for (const r of rows) {
    const name = `${ID}, ${r.label}`;
    const share = settingNumber(SPEED);
    const angle = settingNumber(TURN_DEG);
    /** The row's couch time in ticks, by the fixture's own clock. */
    const couchTicks = (): number => weaponFixture(ID, r.rank, r.form).ctx.ticks(rowSetting(COUCH, r));
    /** The tick B: a knight who rides dead straight at his mount's speed from the first tick. */
    const straight = (): number => {
      const couch = couchTicks();
      const heard = ride(r, couch * SPANS, () => ({ share: 1 }));
      expect(heard.length, `${name}: riding dead straight at the mount's speed, the couch is told`).toBeGreaterThan(0);
      // Within one tick of the row's time from the first tick ridden: which of them is the weapon's reading.
      expect(Math.abs(heard[0]! - couch), `${name}: the couch was told on tick ${heard[0]} of the ride; the row's time is ${couch} ticks`).toBeLessThanOrEqual(1);
      return heard[0]!;
    };

    it(`${name}: a hair over the share of the riding speed couches as the full speed does, a hair under it never`, () => {
      const couch = couchTicks();
      const b = straight();
      expect(ride(r, couch * SPANS, () => ({ share: share * (1 + HAIR) }))[0], `${name}: riding at ${share} of the mount's speed and a hair over`).toBe(b);
      expect(ride(r, couch * SPANS, () => ({ share: share * (1 - HAIR) })), `${name}: riding at ${share} of the mount's speed less a hair`).toEqual([]);
      told.push(`${r.label}: couched on tick ${b} of a straight ride (${rowSetting(COUCH, r)} s is ${couch} ticks)`);
    }, RUNS_THE_LOOP_MS);

    it(`${name}: one tick slower than the share starts the couch again; one tick at a hair over it does not`, () => {
      const couch = couchTicks();
      const b = straight();
      // The slow tick comes halfway to the couch: ridden before it, and still short of the couch.
      const at = Math.floor(b / 2);
      expect(at, `${name}: the couch leaves no tick to ride before the slow one`).toBeGreaterThan(0);
      const slow = ride(r, couch * SPANS, (i) => ({ share: i === at ? share * (1 - HAIR) : 1 }));
      // He rode on from the tick after the slow one.
      expect(slow[0], `${name}: one tick under the share at tick ${at} of the ride`).toBe(b + at + 1);
      const fast = ride(r, couch * SPANS, (i) => ({ share: i === at ? share * (1 + HAIR) : 1 }));
      expect(fast[0], `${name}: one tick a hair over the share at tick ${at} of the ride`).toBe(b);
    }, RUNS_THE_LOOP_MS);

    for (const side of [1, -1]) {
      it(`${name}: a turn of a hair under the angle keeps the couch, a turn of a hair over it starts it again (${side > 0 ? 'one way' : 'the other way'})`, () => {
        const couch = couchTicks();
        const b = straight();
        const at = Math.floor(b / 2);
        expect(at, `${name}: the couch leaves no tick to ride before the turn`).toBeGreaterThan(0);
        const inside = ride(r, couch * SPANS, (i) => ({ share: 1, turnDeg: i === at ? side * angle * (1 - HAIR) : 0 }));
        expect(inside[0], `${name}: a turn of ${angle} deg less a hair at tick ${at} of the ride`).toBe(b);
        const outside = ride(r, couch * SPANS, (i) => ({ share: 1, turnDeg: i === at ? side * angle * (1 + HAIR) : 0 }));
        // The couch began again on the tick of the turn.
        expect(outside[0], `${name}: a turn of ${angle} deg and a hair at tick ${at} of the ride`).toBe(b + at);
      }, RUNS_THE_LOOP_MS);
    }

    it(`${name}: the angle is counted from the heading when the couch began: three turns inside it break it together`, () => {
      const couch = couchTicks();
      const b = straight();
      // Three turns at the quarters of the couch, each two fifths of the angle: two are inside it together
      // (four fifths), three are past it (six fifths).
      const quarter = Math.floor(b / (2 + 2));
      expect(quarter, `${name}: the couch leaves no ticks between three turns`).toBeGreaterThan(0);
      const each = (angle * 2) / (2 + 2 + 1);
      expect(each + each).toBeLessThan(angle);
      expect(each + each + each).toBeGreaterThan(angle);
      const turns = [quarter, quarter + quarter, quarter + quarter + quarter];
      const three = ride(r, couch * SPANS, (i) => ({ share: 1, turnDeg: turns.includes(i) ? each : 0 }));
      expect(three[0], `${name}: turns of ${each} deg at ticks ${turns.join(', ')} of the ride`).toBe(b + turns[2]!);
      // Two of them alone break nothing.
      const two = ride(r, couch * SPANS, (i) => ({ share: 1, turnDeg: turns.slice(0, 2).includes(i) ? each : 0 }));
      expect(two[0], `${name}: turns of ${each} deg at ticks ${turns.slice(0, 2).join(', ')} of the ride`).toBe(b);
    }, RUNS_THE_LOOP_MS);
  }

  it('prints what each row measured', () => {
    console.log(`the Knight's Lance, the couch (broken under ${settingNumber(SPEED)} of the riding speed, or past ${settingNumber(TURN_DEG)} deg): ${told.join('; ')}`);
    expect(told.length).toBe(rows.length);
  }, RUNS_THE_LOOP_MS);
});
