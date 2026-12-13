// `BossFight.standard` (the lead's yes ct73 of Dec 10, 2026, 4:01 PM MT; the keeper's row O698; floor reader
// 8's finding of 3:32 PM MT: the bed could not say a Hierarch's fight with no place without reaching into
// the boss module's own bag). kit/addenda/014-the-hierarchs-standard.md, rule 1: "A fight of the Hierarch
// has one place for its standard. It is found once, when the ring locks, and it holds to the fight's end."
// Rule 4: "Where no place in the ring passes, no square is laid in that fight ... Such a fight is one line
// to the manager: the level, the seed and the field."
// The word: absent = the fight has no such rule, or its place is not sought yet; null = sought and none
// passes; a place = the standard's place. `standardStray` is the contract's reading of "found once ... holds
// to the fight's end". No number of the game is typed: the lengths are settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture, standardStray } from '../../../src/sim/contract/index';
import type { BossFight } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** A length and a while, both the plan's. */
const GAP = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('revive_health');

function fightOf(warningUntil: number, fight = 0): BossFight {
  return {
    fight, last: false, card: 'none', enemyId: -1, stage: 'warning', warningUntil,
    ring: { x: 0, y: 0, r: GAP, locked: false }, open: false, openUntil: 0, own: {},
  };
}

describe('BossFight.standard: the place of the Hierarch\'s standard, or that none passes', () => {
  it('the key takes a place or null, and no other value (held by tsc)', () => {
    const { ctx } = makeFixture({});
    const fight = fightOf(ctx.ticks(A_WHILE_S));
    fight.standard = { x: GAP, y: -GAP };
    expect(fight.standard).toEqual({ x: GAP, y: -GAP });
    fight.standard = null;
    expect(fight.standard).toBeNull();
    // @ts-expect-error a fight with no place says null, never false
    fight.standard = false;
    delete fight.standard;
    expect('standard' in fight).toBe(false);
  });

  it('absent = a fight with no such rule: the state hashes as before; null and a place each hash anew, and apart; and back without the key', () => {
    const { state, ctx } = makeFixture({});
    const fight = fightOf(ctx.ticks(A_WHILE_S));
    state.boss = fight;
    const plain = hashState(state);
    fight.standard = null;
    const none = hashState(state);
    fight.standard = { x: GAP, y: GAP };
    const placed = hashState(state);
    expect(none).not.toBe(plain);
    expect(placed).not.toBe(plain);
    expect(placed).not.toBe(none);
    delete fight.standard;
    expect(hashState(state)).toBe(plain);
  });

  it('the state goes to a text and comes back with a null and with a place as it went', () => {
    const { ctx } = makeFixture({});
    const fight = fightOf(ctx.ticks(A_WHILE_S));
    fight.standard = null;
    expect((JSON.parse(JSON.stringify(fight)) as BossFight).standard).toBeNull();
    fight.standard = { x: GAP, y: -GAP };
    expect((JSON.parse(JSON.stringify(fight)) as BossFight).standard).toEqual({ x: GAP, y: -GAP });
  });

  it('standardStray, the form: no fight, no key, null and a place of two finite numbers are no stray; a place that is no place is', () => {
    const { ctx } = makeFixture({});
    const fight = fightOf(ctx.ticks(A_WHILE_S));
    expect(standardStray(null)).toBe(false);
    expect(standardStray(fight)).toBe(false);
    fight.standard = null;
    expect(standardStray(fight)).toBe(false);
    fight.standard = { x: GAP, y: -GAP };
    expect(standardStray(fight)).toBe(false);
    fight.standard = { x: Number.NaN, y: GAP };
    expect(standardStray(fight)).toBe(true);
    fight.standard = { x: GAP, y: Number.POSITIVE_INFINITY };
    expect(standardStray(fight)).toBe(true);
    (fight as { standard?: unknown }).standard = { x: GAP };
    expect(standardStray(fight)).toBe(true);
  });

  it('standardStray, "found once ... it holds to the fight\'s end": with the same fight a step before, a place that moved, a null that became a place, a place that became null and a key that went are strays; the same place, the same null and a key newly written are none', () => {
    const { ctx } = makeFixture({});
    const until = ctx.ticks(A_WHILE_S);
    const was = fightOf(until);
    const is = fightOf(until);
    // Newly written: none a step before, null or a place now.
    is.standard = null;
    expect(standardStray(is, was)).toBe(false);
    is.standard = { x: GAP, y: GAP };
    expect(standardStray(is, was)).toBe(false);
    // The same a step later.
    was.standard = { x: GAP, y: GAP };
    expect(standardStray(is, was)).toBe(false);
    was.standard = null;
    is.standard = null;
    expect(standardStray(is, was)).toBe(false);
    // A null that became a place; a place that became null; a place that moved; a key that went.
    is.standard = { x: GAP, y: GAP };
    expect(standardStray(is, was)).toBe(true);
    was.standard = { x: GAP, y: GAP };
    is.standard = null;
    expect(standardStray(is, was)).toBe(true);
    is.standard = { x: GAP, y: -GAP };
    expect(standardStray(is, was)).toBe(true);
    delete is.standard;
    expect(standardStray(is, was)).toBe(true);
    was.standard = null;
    expect(standardStray(is, was)).toBe(true);
  });

  it('standardStray asks nothing of another fight a step before, nor of none: the next fight of the level begins with no place', () => {
    const { ctx } = makeFixture({});
    const until = ctx.ticks(A_WHILE_S);
    const was = fightOf(until);
    was.standard = { x: GAP, y: GAP };
    const next = fightOf(until, was.fight + 1);
    expect(standardStray(next, was)).toBe(false);
    expect(standardStray(next, null)).toBe(false);
    expect(standardStray(null, was)).toBe(false);
  });
});
