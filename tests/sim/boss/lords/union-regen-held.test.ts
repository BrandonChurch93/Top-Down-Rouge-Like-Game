// THE UNION of F3's wait and the knight's health by time, in the real loop (the manager's BUILD-57 point 2 (b),
// in Brandon's place: "IN F3'S WAIT THE KNIGHT'S HEALTH DOES NOT MEND BY TIME, from the end of F3's strike
// until the tick he stands inside (the span of BUILD-22 point 3). Nothing else of his changes."; the contract's
// R110, BossFight.regenHeld read by isRegenHeld). The lords' half alone is sovereign-cards.test.ts and
// regen-held.test.ts (the key, when it stands); the rider's half alone is the rider's own test (what is not
// mended while it stands). Here both are the built ones: `createSim` with `buildModules()`, the lord whose
// Fight order names F3 an entry card, and the rider's own step of regeneration (the lead's mail of Dec 4,
// 2026, 2:25 PM MT: "the union's test kept in the tree").
// WHAT IS NOT HERE, AND WHY (the same mail: say that "every gate takes the hold away" is kept by the
// fixture's test alone and why): in the real loop no gate can be reached while the wait stands. The wait
// keeps the card's own shield (sovereign.ts, F3_WAIT_SHIELDS, on), which turns every hit away, and a tick of
// a status is lost under it (BUILD-57 3 (b), state 9), so his health cannot fall to a gate until the knight
// stands inside, and on that tick the hold is gone already. The frame's cancel() takes the key away at a gate
// and at the death all the same (a guard for a switch turned off): that is kept by sovereign-cards.test.ts
// alone, in the fixture, where the gate is reached with the shield's switch read as it is. The test below
// "a hit of his whole health in the wait" keeps the reason itself.
// No number of the game is typed here: every one is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { isRegenHeld, stepSeconds } from '../../../../src/sim/contract/index';
import { F3_WAIT_HOLDS_MEND, F3_WAIT_SHIELDS } from '../../../../src/sim/boss/lords/sovereign';
import { data, landOfEntryCard, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'F3';
const LAND = landOfEntryCard(CARD);

/**
 * The knight of these rides. He is set to a half of his whole health before every tick (a test's own share:
 * below the whole, so that what mends shows as a health above it after the tick, and what hurts as one
 * below). He carries one rank of the permanent healing upgrade (`up_healing`, BALANCE-build.md l.40: "regen =
 * knight_regen_per_s + p_healing + Heart regen"), so that he has a health by time at all.
 */
const HALF = 1 / 2;
const RANKS = { up_healing: 1 };

/** The ticks of the wait that are ridden, and of the mending that is watched: the Rise again's rest, a span of the data. */
const span = (r: LordRide) => r.ctx.ticks(data.number('revive_boss_rest_s'));

/** To F3's wait: the gates before the card, then out to the wall through its tell and strike, until the hold stands. */
function toWait(): LordRide {
  const r = lordRide(LAND, HALF, RANKS);
  for (let phase = 1; phase < r.phases && r.own().card !== CARD; phase++) {
    r.strike();
    r.until(() => r.own().step !== 'break', 'the break\'s end', 'out');
  }
  expect(r.own().card).toBe(CARD);
  r.until(() => { expect(r.own().card).toBe(CARD); return isRegenHeld(r.state); }, 'the wait', 'out');
  return r;
}

describe(`the union of F3's wait and the knight's health by time, in the real loop, land ${LAND} (BUILD-57 point 2 (b); the contract's R110)`, () => {
  it('both switches of the wait are on', () => {
    expect(F3_WAIT_HOLDS_MEND).toBe(true);
    expect(F3_WAIT_SHIELDS).toBe(true);
  });

  it('the teeth: this knight has a health by time, and before F3 every tick mends it by one tick\'s share', () => {
    const r = lordRide(LAND, HALF, RANKS);
    const perTick = r.state.build.derived.regenPerS * stepSeconds();
    expect(perTick).toBeGreaterThan(0);
    for (let i = 0; i < span(r); i++) {
      const before = r.held();
      const after = r.step();
      expect(isRegenHeld(r.state)).toBe(false);
      // A tick that hurt him says nothing of the mending: the others mend by the tick's share.
      if (after >= before) expect(after).toBeCloseTo(before + perTick, 9);
    }
  });

  it('the wait begins after F3\'s strike with the knight outside the wall drawn in: the key stands on the fight, he is shielded', () => {
    const r = toWait();
    expect(r.own()).toMatchObject({ card: CARD, step: 'strike', shielded: true });
    expect(r.state.boss!.regenHeld).toBe(true);
    expect(r.state.clock.tick).toBeGreaterThanOrEqual(r.own().from + r.own().strikeTicks);
  });

  it('in the wait no tick mends his health, and none hurts it: "No damage for being late" (l.414), and nothing else of his changes it', () => {
    const r = toWait();
    for (let i = 0; i < span(r); i++) {
      expect(r.step('out')).toBe(r.held());
      expect(isRegenHeld(r.state)).toBe(true);
    }
  });

  it('a hit of his whole health in the wait is turned away and the hold stands: no gate is reached while the wait stands', () => {
    const r = toWait();
    const hp = r.body().hp;
    const phase = r.own().phase;
    r.strike();
    expect(r.body().hp).toBe(hp);
    expect(r.own()).toMatchObject({ card: CARD, step: 'strike', phase, shielded: true });
    expect(isRegenHeld(r.state)).toBe(true);
  });

  it('ridden inside, the hold ends on the tick F3\'s recovery begins, and from the next tick his health mends again', () => {
    const r = toWait();
    const rode = r.until(() => !isRegenHeld(r.state), 'the knight inside', 'in');
    expect(rode).toBeGreaterThan(0);
    expect('regenHeld' in r.state.boss!).toBe(false);
    expect(r.own()).toMatchObject({ card: CARD, step: 'recovery', from: r.state.clock.tick, shielded: false });
    const perTick = r.state.build.derived.regenPerS * stepSeconds();
    let mended = 0;
    for (let i = 0; i < span(r); i++) {
      const after = r.step('in');
      expect(isRegenHeld(r.state)).toBe(false);
      if (after > r.held()) {
        expect(after).toBeCloseTo(r.held() + perTick, 9);
        mended += 1;
      }
    }
    expect(mended).toBeGreaterThan(0);
  });

  it('a Rise again in the wait takes the hold away by the call itself, and his health mends again with the knight still outside', () => {
    const r = toWait();
    r.sim.modules.boss.rest!(r.state, r.ctx, data.number('revive_boss_rest_s'));
    expect(isRegenHeld(r.state)).toBe(false);
    expect('regenHeld' in r.state.boss!).toBe(false);
    let mended = 0;
    for (let i = 0; i < span(r); i++) {
      if (r.step('out') > r.held()) mended += 1;
      expect(isRegenHeld(r.state)).toBe(false);
    }
    expect(mended).toBeGreaterThan(0);
  });
});
