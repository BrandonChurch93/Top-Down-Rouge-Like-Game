// THE QUEEN'S COPIES ON A HELD TICK OF HER RECOVERY, ON THE REAL LOOP (row O3672 of the lords' builder, the
// keeper's of Dec 13, 2026, 7:55 AM MT; found by a scratch probe of row O3644, FD021).
//
// game-plan/ENEMIES-lords.md l.579 (G2 Mirror Court, Recovery): "the two copies fold"; l.40 (LR67, LR80):
// "Freeze can hold locomotion, rest or recovery". The contract (src/sim/contract/types.ts, BossFigure, B14):
// "`since` and `until` its first tick and the tick it ends"; "only the scene reads it". A copy stands to its
// card's recovery's end (src/sim/boss/lords/queen.ts, tend), and a held tick moves that end on by one tick
// (src/sim/boss/lords/frame.ts, frozen).
//
// So a recovery that is held must hold the end its copies show with it. One clause, one test:
//   ON EVERY TICK OF A RECOVERY WITH COPIES STANDING, HELD OR NOT, THE TICK EACH FIGURE SAYS IT ENDS IS THE
//   TICK HER RECOVERY ENDS.
//
// The fight is the Queen's of LA7.10 on the real loop (union-ride.ts, lordRide); the card is her first
// Mirror Court. The Freeze is laid by the weapons' own word for it (src/sim/weapons/frame.ts, addChill with
// the stacks a Freeze takes, as resumed-status.test.ts lays it), one tick into the recovery; nothing of the
// state is written by the test's hand.
import { describe, expect, it, vi } from 'vitest';
import type { DataId } from '../../../../src/sim/contract/index';
import { QUEEN_LAND } from '../../../../src/sim/boss/lords/queen';
import { addChill } from '../../../../src/sim/weapons/frame';
import type { Fire } from '../../../../src/sim/weapons/frame';
import { REACH_CAP, data, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: "at least 240,000 for a test that rides the real loop"). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'G2';
/** A weapon by the data's own name, as the lords' other union tests name it: who laid the status is not asked here. */
const WEAPON = 'greatsword' as DataId;
const toFreeze = data.number('status_chill_stacks_to_freeze');
/** A count of the test, no number of the game. */
const NONE = 0;

/** The weapons' own word of a shot, for a status laid now (as resumed-status.test.ts makes it). */
function fireOf(r: LordRide): Fire {
  return { state: r.state, ctx: r.ctx, slot: r.slot, own: {}, id: WEAPON, key: WEAPON, prefix: 'w', now: r.state.clock.tick, d: r.state.build.derived, evolved: false };
}

/** The tick each figure standing now says it ends, in the figures' own order. */
const ends = (r: LordRide): number[] => (r.state.boss?.figures ?? []).map((g) => g.until);
const inRecovery = (r: LordRide): boolean => r.own().card === CARD && r.own().step === 'recovery';

describe('the Queen\'s copies on a held tick of her recovery, on the real loop (ENEMIES-lords.md l.40, l.579; types.ts, BossFigure)', () => {
  it('on every tick of a recovery with copies standing, held by a Freeze or not, the tick each figure says it ends is the tick her recovery ends', () => {
    const r = lordRide(QUEEN_LAND, 1);
    r.until(() => inRecovery(r) && ends(r).length > NONE, 'the recovery of her first Mirror Court, copies standing');
    r.step();
    // The ground, unheld: one tick into the recovery her copies stand and say her recovery's end.
    expect(inRecovery(r)).toBe(true);
    expect(ends(r).length).toBeGreaterThan(NONE);
    const plain = r.own().until;
    expect(ends(r).every((end) => end === plain)).toBe(true);
    const laidAt = r.state.clock.tick;
    addChill(fireOf(r), r.body(), toFreeze);
    let ticks = 0;
    let held = 0;
    let stood = 0;
    let apart = 0;
    let first = '';
    for (let i = 0; i <= REACH_CAP && inRecovery(r); i++) {
      const was = r.own().until;
      r.step();
      if (!inRecovery(r)) break;
      ticks += 1;
      const end = r.own().until;
      if (end > was) {
        held += 1;
        if (ends(r).length > NONE) stood += 1;
      }
      if (ends(r).some((e) => e !== end)) {
        apart += 1;
        if (first === '') first = `tick ${r.state.clock.tick}: her recovery ends at ${end}, her copies say ${ends(r).join(' and ')}`;
      }
    }
    expect(inRecovery(r)).toBe(false);
    console.log(`QUEEN COPIES HELD: the Freeze laid at tick ${laidAt}, her recovery to end at ${plain}; ${ticks} ticks of it after, ${held} of them held, on ${stood} of those a copy standing; ticks on which a copy's end was not hers ${apart}${first === '' ? '' : `; the first, ${first}`}; she left it at tick ${r.state.clock.tick}`);
    // The Freeze did hold her: the test's own teeth.
    expect(held).toBeGreaterThan(NONE);
    expect(r.state.clock.tick).toBeGreaterThan(plain);
    // Her copies stand on every held tick: the fold is the recovery's own play (l.579) and a held recovery has
    // not ended (l.40); queen.ts, tend: "a copy stands to its card's recovery's end". So the clause below is not
    // kept by a figure that is gone, of which nothing can be said.
    expect(stood).toBe(held);
    expect(apart).toBe(NONE);
  });
});
