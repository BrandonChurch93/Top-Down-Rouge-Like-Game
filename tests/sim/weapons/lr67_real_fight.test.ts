// LR67 in a real fight (BALANCE-build.md l.96; the lead's rulings of Dec 2, 2026, 7:44 and 8:01 PM MT): the
// weapons' own Freeze (frame.ts, freeze) on the real boss module's giant and boss. With no tell or strike of
// its own in state.hazards the body is stopped (Enemy.stunUntil) for boss_freeze_resistance of
// status_freeze_s, and the real boss holds: it stands, and its rest is longer by the hold. With a tell of
// its own standing the body is not stopped: it takes hard_body_control_slow for the same length, and its
// strike comes on the tick it would have. Each case is a pair of real fights driven the same way, one of
// them frozen: the expected ticks are read from the fight that was not. The fights are the boss agent's own
// bed (tests/sim/boss/helpers.ts). No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { BossPhase } from '../../../src/sim/boss/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { freeze } from '../../../src/sim/weapons/frame';
import { bossBody, bossFixture, enter, hookMeasure, own, rideRound, tick, until, untilPhase } from '../boss/helpers';
import type { BossFixture } from '../boss/helpers';

/** The first fight of the level: its giant, the knight at half the hook's reach from it (as the boss's tests). */
function giant(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  return f;
}

/** The second fight of the level: its boss. */
function boss(): BossFixture {
  const f = bossFixture();
  enter(f, 1);
  return f;
}

/** Two real fights at the same phase: one to freeze, one left alone. */
function pair(make: () => BossFixture, phase: BossPhase): [BossFixture, BossFixture] {
  const a = make();
  const b = make();
  untilPhase(a, phase);
  untilPhase(b, phase);
  expect(a.state.clock.tick).toBe(b.state.clock.tick);
  return [a, b];
}

/** The hazards of the body's own that commit it: in their tell or live. */
function commits(f: BossFixture, e: Enemy): Hazard[] {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === e.id && (h.phase === 'tell' || h.phase === 'live'));
}

/** The weapons' Freeze on the fight's body, now. */
function freezeNow(f: BossFixture): void {
  freeze({ now: f.state.clock.tick, ctx: f.ctx, state: f.state }, bossBody(f));
}

const resisted = (f: BossFixture) => f.ctx.ticks(settingNumber('status_freeze_s') * settingNumber('boss_freeze_resistance'));
const immunity = (f: BossFixture) => f.ctx.ticks(settingNumber('status_freeze_immunity_s'));

const fights: [string, Enemy['form'], () => BossFixture][] = [['the giant of the first fight', 'giant', giant], ['the boss of the second fight', 'boss', boss]];

describe('LR67 in a real fight: the weapons\' Freeze on the real giant and the real boss', () => {
  for (const [name, form, make] of fights) {
    it(`${name}, at rest with no tell or strike of its own: it is stopped for the resisted length, the real boss holds it, and its rest is longer by the hold`, () => {
      const [cold, plain] = pair(make, 'rest');
      const body = bossBody(cold);
      expect(body.form).toBe(form);
      expect(body.owner).toBe('boss');
      expect(commits(cold, body)).toEqual([]);
      const from = cold.state.clock.tick;
      freezeNow(cold);
      const thaw = from + resisted(cold);
      expect(body.stunUntil).toBe(thaw);
      expect(body.status['frozenUntil']).toBe(thaw);
      expect(body.status['slow']).toBeUndefined();
      expect(body.status['freezeImmuneUntil']).toBe(thaw + immunity(cold));
      // The ticks still to come that are before stunUntil: the real boss stands through each of them.
      const hold = thaw - (from + 1);
      expect(hold).toBeGreaterThan(0);
      const at = { ...body.pos };
      for (let i = 0; i < hold; i++) {
        tick(cold);
        expect(bossBody(cold).pos).toEqual(at);
        expect(own(cold).phase).toBe('rest');
      }
      // Its rest ends later by the hold than the rest of the fight that was not frozen.
      const ends = (f: BossFixture) => until(f, () => own(f).phase !== 'rest', 'the end of the rest');
      ends(cold);
      ends(plain);
      expect(cold.state.clock.tick).toBe(plain.state.clock.tick + hold);
      expect(own(cold).phase).toBe(own(plain).phase);
      expect(own(cold).attack).toBe(own(plain).attack);
    });

    it(`${name}, in a tell of its own: it is not stopped, it takes hard_body_control_slow for the resisted length and the immunity, and its strike comes on the tick it would have`, () => {
      const [cold, plain] = pair(make, 'tell');
      const body = bossBody(cold);
      // The real boss's tell is a row of state.hazards of its own, in its tell: the ruling's committed tell.
      const rows = commits(cold, body);
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.some((h) => h.id === own(cold).hazard && h.phase === 'tell')).toBe(true);
      const stun = body.stunUntil;
      const from = cold.state.clock.tick;
      freezeNow(cold);
      const until_ = from + resisted(cold);
      expect(body.stunUntil).toBe(stun);
      expect(body.status['frozenUntil']).toBeUndefined();
      expect(body.status['slow']).toEqual({ until: until_, loss: settingNumber('hard_body_control_slow') });
      expect(body.status['freezeImmuneUntil']).toBe(until_ + immunity(cold));
      // A second Freeze inside the immunity does nothing more.
      freezeNow(cold);
      expect(body.stunUntil).toBe(stun);
      // The attack's timing does not change: every phase after comes on the tick of the fight left alone.
      for (const phase of ['strike', 'recovery', 'rest', 'tell'] as BossPhase[]) {
        untilPhase(cold, phase);
        untilPhase(plain, phase);
        expect(cold.state.clock.tick).toBe(plain.state.clock.tick);
        expect(own(cold).attack).toBe(own(plain).attack);
      }
    });
  }
});
