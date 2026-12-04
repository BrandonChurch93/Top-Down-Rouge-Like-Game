// `BossFight.stronger` (the lead's yes of Dec 3, 2026, 8:33 PM MT, cut from CONTRACT 4's list for OWED O722;
// game-plan/ENEMIES-bosses.md l.202, "From level 5 of a land on, a boss may come back in its stronger form"):
// the key alone, true or absent. The boss module writes it where the fight is made; the scene reads it for
// the body's further picture (src/contracts/world.ts, WorldItem.picture, LR65). No number of the game is
// typed: the lengths are settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { BossFight } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** A length and a while, both the plan's. */
const GAP = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('revive_health');

function fightOf(warningUntil: number): BossFight {
  return {
    fight: 0, last: false, card: 'none', enemyId: -1, stage: 'warning', warningUntil,
    ring: { x: 0, y: 0, r: GAP, locked: false }, open: false, openUntil: 0, own: {},
  };
}

describe('BossFight.stronger: the fight\'s boss is in its stronger form', () => {
  it('the key takes true and no other value (held by tsc)', () => {
    const { ctx } = makeFixture({});
    const fight = fightOf(ctx.ticks(A_WHILE_S));
    fight.stronger = true;
    expect(fight.stronger).toBe(true);
    // @ts-expect-error the plain form is the key's absence, never false
    fight.stronger = false;
    delete fight.stronger;
    expect('stronger' in fight).toBe(false);
  });

  it('absent = the plain form: the state hashes as before; with the key the hash moves, and back without it', () => {
    const { state, ctx } = makeFixture({});
    const fight = fightOf(ctx.ticks(A_WHILE_S));
    state.boss = fight;
    const plain = hashState(state);
    fight.stronger = true;
    const strong = hashState(state);
    expect(strong).not.toBe(plain);
    delete fight.stronger;
    expect(hashState(state)).toBe(plain);
  });
});
