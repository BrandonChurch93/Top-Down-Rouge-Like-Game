// A LORD'S HELPER HELD OUTSIDE ITS WINDOW, AGAINST THE MOUNT (row O2452 of the keeper's list, found by the
// lords' builder, his mails of Dec 9, 2026, 6:11 and 6:59 PM MT: "standOf reads the body's form and health
// class and no helper's window, so a held helper slows or turns the mount as any regular of its class").
//
// The plan, game-plan/ENEMIES-lords.md l.41: "Helpers: All are the land's base regulars ... Outside that
// window helpers never attack, deal contact damage or block the rider's escape." game-plan/BALANCE-feel.md
// l.249: "Small enemy yield (Fodder, Light, Medium): ... Each simultaneous small-body overlap multiplies
// knight speed by `rider_small_crowd_mult`, floored at `rider_small_crowd_floor` ... A horde of small foes
// can create tense friction, never pin the rider."; l.250: a Heavy or an Elite is slid round, a turn.
//
// The first two verbs of l.41 are the lords' frame's (Enemy.holdAttackUntil, Enemy.harmlessUntil:
// tests/sim/boss/lords/helpers-pace.test.ts). The third is read by the rider alone, in standOf.
// PICK (src/sim/rider/stand.ts, at standOf; l.41 names no measure of "block"): left as built. A held helper
// stands against the mount as the regular it is. Held here, a clause a test:
//  - in the REAL loop every helper a lord calls steps out held back, harmless, and SMALL to the mount: no
//    lord of the data calls a Heavy, so none is slid round and none turns him (were one called, this is red,
//    and the row is open again);
//  - that body, as the loop made it, laid dead ahead of a knight at full speed: he keeps his heading whole,
//    at the crowd rule's share of his speed, tick after tick until he is through it, and is then at full
//    speed again: friction by l.249's own word, no stop and no turn;
//  - with as many of them over him at once as the lord may have alive (his cap), he is never under the
//    rule's floor.
// To undo (the other reading: no friction either): standOf answers 'none' for such a body, and the first
// two clauses here are that reading's red.
//
// No number of the game is typed: the shares are the settings', the bodies and the caps the data's, the
// helper's class, size and holds the real loop's own.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, harmlessAt, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, Fixture } from '../../../src/sim/contract/index';
import { lordHelpers } from '../../../src/sim/boss/lords/numbers';
import { rider } from '../../../src/sim/rider/index';
import { standOf } from '../../../src/sim/rider/stand';
import { LANDS, data, lordRide } from '../boss/lords/union-ride';
import type { LordRide } from '../boss/lords/union-ride';
import { body } from './helpers';
import { RIDE_LIMIT_MS } from './ride-limit';

// Each test rides the real loop to a lord's call: its limit is the ride's, named (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const FULL = settingNumber('knight_ride_speed_L_s');
const BODY = settingNumber('rider_body_radius_L');
const CROWD = settingNumber('rider_small_crowd_mult');
const FLOOR = settingNumber('rider_small_crowd_floor');
/** The places a speed is held to: the hair of a product's rounding. A test's own number. */
const PLACES = 12;
/** His whole health, held on every tick of the ride (union-ride.ts, `share`): he does not fall on the way. */
const WHOLE = 1;

/** The lands whose lord calls helpers, by the data. */
const CALLERS = LANDS.filter((land) => lordHelpers(data, land) !== null);

const live = (r: LordRide): Enemy[] => r.state.enemies.filter((e) => e.form === 'helper' && !e.gone);

/**
 * A lord's fight in the real loop on the tick his call has brought his helpers out. Every lord who calls
 * does so past his first gate (ENEMIES-lords.md l.57, l.135, l.557): one gate is struck, and the loop runs.
 */
function called(land: number): LordRide {
  const r = lordRide(land, WHOLE);
  r.strike();
  r.until(() => live(r).length > 0, 'the call brings a helper out');
  return r;
}

/** A rider at full speed, steering along x, with nothing near him yet (stand-part.test.ts, the same bed). */
function riding(): Fixture {
  const f = makeFixture({ modules: { rider } });
  rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: 0 });
  for (let i = 0; i < ticksOf(settingNumber('rider_accel_s')); i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
  return f;
}
function tick(f: Fixture): { speed: number; x: number; y: number } {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
  const v = f.state.rider.vel;
  return { speed: Math.hypot(v.x, v.y), x: v.x, y: v.y };
}

/**
 * The lord's fight as the real loop holds it, laid into the bed: his body by its form, class and size, a
 * view's width behind the knight, and the state's fight with his id. The ring is left out: the bed's knight
 * rides where the test put him, not in the loop's ring. So a reading of the stand that asks whose helper it
 * is finds the lord here as it would in the loop.
 */
function lordInto(f: Fixture, r: LordRide): void {
  const real = r.body();
  const lord = body(f, f.state.rider.pos.x - f.state.view.w, f.state.rider.pos.y, {
    body: real.body, role: real.role, hpClass: real.hpClass, form: real.form, owner: real.owner,
    radius: real.radius, hurtRadius: real.hurtRadius, contact: false,
  });
  f.state.boss = { ...structuredClone(r.state.boss!), enemyId: lord.id, ring: null };
}

/**
 * The helper as the real loop made it, laid dead ahead of the bed's knight, its rim over his middle: its
 * body, class, form, owner and size are the loop's own, and its two holds stand as far ahead of the bed's
 * tick as they stood ahead of the loop's. Its lord's fight is in the bed with it (lordInto).
 */
function laid(f: Fixture, r: LordRide, real: Enemy): Enemy {
  if (f.state.boss === null) lordInto(f, r);
  const ahead = (until: number | undefined): number => f.state.clock.tick + (until ?? 0) - r.state.clock.tick;
  return body(f, f.state.rider.pos.x + real.radius, f.state.rider.pos.y, {
    body: real.body, role: real.role, hpClass: real.hpClass, form: real.form, owner: real.owner,
    radius: real.radius, hurtRadius: real.hurtRadius, contact: real.contact,
    holdAttackUntil: ahead(real.holdAttackUntil), harmlessUntil: ahead(real.harmlessUntil),
  });
}

/** The share of his speed the crowd rule leaves him over `n` small bodies (BALANCE-feel.md l.249). */
function crowdShare(n: number): number {
  let share = 1;
  for (let i = 0; i < n; i++) share *= CROWD;
  return Math.max(FLOOR, share);
}

describe('a lord\'s held helper against the mount (ENEMIES-lords.md l.41; BALANCE-feel.md l.249; row O2452)', () => {
  it('the lords who call helpers are those of the data, more than one', () => {
    expect(CALLERS.length).toBeGreaterThan(1);
  });

  for (const land of CALLERS) {
    it(`land ${land}, the real loop: each helper steps out held back, harmless, and small to the mount; none is slid round`, () => {
      const r = called(land);
      const now = r.state.clock.tick;
      const all = live(r);
      expect(all.length).toBeGreaterThan(0);
      expect(all.length).toBeLessThanOrEqual(lordHelpers(data, land)!.cap);
      for (const e of all) {
        expect(e.body, `helper ${e.id}`).toBe(lordHelpers(data, land)!.body);
        expect(e.holdAttackUntil, `helper ${e.id}`).toBeGreaterThan(now);
        expect(harmlessAt(e, now), `helper ${e.id}, harmless to ${e.harmlessUntil}`).toBe(true);
        expect(standOf(r.state, e), `helper ${e.id}, ${e.body}, ${e.hpClass}`).toBe('small');
      }
    });

    it(`land ${land}: over one held helper he keeps his heading at the crowd rule's share, tick after tick, until he is through it`, () => {
      const r = called(land);
      const f = riding();
      const helper = laid(f, r, live(r)[0]!);
      expect(standOf(f.state, helper)).toBe('small');
      const from = f.state.rider.pos.x;
      let ticks = 0;
      while (f.state.rider.pos.x < helper.pos.x + helper.radius + BODY) {
        expect(harmlessAt(helper, f.state.clock.tick), `tick ${ticks}`).toBe(true);
        const step = tick(f);
        expect(step.speed, `tick ${ticks}`).toBeCloseTo(FULL * CROWD, PLACES);
        expect(step.x, `tick ${ticks}`).toBeCloseTo(FULL * CROWD, PLACES);
        expect(step.y, `tick ${ticks}`).toBe(0);
        ticks += 1;
      }
      // He is through it: the whole way was ridden along his own line, and nothing of it was a stop.
      expect(ticks).toBeGreaterThan(0);
      expect(f.state.rider.pos.x - from).toBeCloseTo((FULL * CROWD * ticks) / ticksOf(1), PLACES);
      expect(f.state.rider.pos.y).toBe(0);
      // Friction and no more: clear of it he rides at his full speed on the next tick.
      expect(tick(f)).toEqual({ speed: FULL, x: FULL, y: 0 });
    });

    it(`land ${land}: with his lord's whole cap of held helpers over him at once he is never under the rule's floor, and not turned`, () => {
      const r = called(land);
      const cap = lordHelpers(data, land)!.cap;
      const f = riding();
      for (let i = 0; i < cap; i++) laid(f, r, live(r)[0]!);
      const step = tick(f);
      expect(step.speed).toBeCloseTo(FULL * crowdShare(cap), PLACES);
      expect(step.speed).toBeGreaterThanOrEqual(FULL * FLOOR);
      expect(step.speed).toBeLessThan(FULL);
      expect(step.x).toBeCloseTo(FULL * crowdShare(cap), PLACES);
      expect(step.y).toBe(0);
    });
  }

  // The control: the same circle at the same place, were it a Heavy, turns him. Were the bed's circle not
  // over him, or the stand not read from the class, the cases above would pass for nothing.
  it('control: the same circle with the class word Heavy is slid round, and takes more of his speed', () => {
    const r = called(CALLERS[0]!);
    const f = riding();
    const heavy = laid(f, r, live(r)[0]!);
    heavy.hpClass = 'Heavy';
    heavy.pos.y += heavy.radius;
    expect(standOf(f.state, heavy)).toBe('heavy');
    const step = tick(f);
    expect(step.speed).toBeLessThan(FULL * CROWD);
    expect(step.y).not.toBe(0);
  });
});
