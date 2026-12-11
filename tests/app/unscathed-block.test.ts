// A MEASURE the lead asked (sb26, Dec 10, 2026, 2:39 PM MT), for the deed Unscathed (OWED O2722; the
// achievements' table of the data: "At least one Clear receipt with zero hits taken in that run, per Systems.
// Iron Bulwark's blocked hit is not a hit."): does `stats.hitsTaken`, which src/app/deeds.ts reads, count a
// hit the Iron Bulwark blocks?
//
// The rider's own `hurt` is asked, with the weapons' own module beside it, as the rules ask it in a ride
// (src/sim/rider/index.ts: `weapons.block` is asked after the safeties and before armour; a hit it blocks
// returns before the count of a landed hit). The same hit is laid until one lands: every one before it was
// blocked by a charge of the shield.
//
// No number of the game is typed: the gap between two blocks is the data's, the hit is the rider's own health.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import type { RiderHit } from '../../src/sim/contract/index';
import { rider } from '../../src/sim/rider/index';
import { run, weaponFixture } from '../sim/weapons/helper';

/** The weapon the deed's own row names (src/sim/weapons/iron_bulwark.ts, its id). */
const BULWARK = 'iron_bulwark';
/** A weapon with no shield, for the control. */
const NO_SHIELD = 'greatsword';

describe('Unscathed reads stats.hitsTaken: a hit the Iron Bulwark blocks is not counted there', () => {
  /** A rider of the bed with one weapon and a health no test hit empties; the start's safety is over. */
  const bed = (weapon: string) => {
    const fx = weaponFixture(weapon, 1, 'base', { modules: { rider } });
    run(fx, 1);
    return fx;
  };
  const hitOf = (raw: number): RiderHit => ({ class: 'Hit', raw, attack: 'a hit of the test', from: -1, contact: false });
  const GAP = settingNumber('w_bulwark_block_gap_s');
  /** The test's own: a hit is this share of the rider's health, so that several are survived. */
  const HITS_IN_A_HEALTH = 4;

  it('with the Bulwark: each hit a charge blocks leaves hitsTaken, the health and the deed\'s reading as they were; the first hit past the charges lands and is counted once', () => {
    const fx = bed(BULWARK);
    const whole = fx.state.rider.hp;
    const raw = whole / HITS_IN_A_HEALTH;
    let blocked = 0;
    // No more hits are laid than the health holds: one that lands ends the loop.
    for (let n = 0; n < whole / raw; n += 1) {
      const answer = fx.modules.rider.hurt(fx.state, fx.ctx, hitOf(raw));
      if (answer.landed) break;
      blocked += 1;
      // The rider's answer to a hit the shield blocks: nothing landed, nothing taken, nothing waived, and no
      // word more but the contract's own `blocked` (RiderHitResult.blocked, the lead's ruling of Dec 10, 2026,
      // 9:50 AM MT; the rider's cure 5ec7cfdb8 says it), which is true wherever the rider says it. This file
      // holds the count below; the word itself is held by the rider's own tests.
      const { blocked: word, ...said } = answer as typeof answer & { blocked?: boolean };
      expect(said).toEqual({ landed: false, taken: 0, waived: false });
      expect(word ?? true).toBe(true);
      expect(fx.state.stats.hitsTaken, `after ${blocked} blocked`).toBe(0);
      expect(fx.state.rider.hp).toBe(whole);
      run(fx, fx.ctx.ticks(GAP));
    }
    expect(blocked, 'the shield blocked at least one hit').toBeGreaterThan(0);
    expect(fx.state.stats.hitsTaken, 'the hit past the charges is counted').toBe(1);
    expect(fx.state.rider.hp).toBeLessThan(whole);
  });

  it('the control, a weapon with no shield: the same first hit lands and is counted', () => {
    const fx = bed(NO_SHIELD);
    const answer = fx.modules.rider.hurt(fx.state, fx.ctx, hitOf(fx.state.rider.hp / HITS_IN_A_HEALTH));
    expect(answer.landed).toBe(true);
    expect(fx.state.stats.hitsTaken).toBe(1);
  });
});
