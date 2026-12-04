// `BossFight.regenHeld` and `isRegenHeld` (R110, kit/REQUESTS.md; the lead's orders of Dec 4, 2026, 12:24 and
// 12:30 PM MT on the manager's BUILD-57, ruled in Brandon's place: "IN F3'S WAIT THE KNIGHT'S HEALTH DOES NOT
// MEND BY TIME, from the end of F3's strike until the tick he stands inside. Nothing else of his changes";
// game-plan/ENEMIES-lords.md l.411, F3's strike: "No following tell until the rider stands inside"): a
// presence on the fight and no more, written by the lords while F3's wait stands and taken away when it
// ends, read by the rider in rider.regen. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, isRegenHeld, makeFixture } from '../../../src/sim/contract/index';
import type { BossFight } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const GAP = settingNumber('rider_body_radius_L');

function fightOf(): BossFight {
  return {
    fight: 0, last: false, card: 'none', enemyId: -1, stage: 'fight', warningUntil: 0,
    ring: { x: 0, y: 0, r: GAP, locked: true }, open: false, openUntil: 0, own: {},
  };
}

describe('BossFight.regenHeld: the knight\'s health does not mend by time while it stands', () => {
  it('the key is a presence and no more (held by tsc): `true` or absent, never a tick, a count or `false`', () => {
    const fight = fightOf();
    expect('regenHeld' in fight).toBe(false);
    fight.regenHeld = true;
    expect(fight.regenHeld).toBe(true);
    // @ts-expect-error a presence is not said false: the key is taken away
    fight.regenHeld = false;
    // @ts-expect-error nor is it a tick or a count
    fight.regenHeld = GAP;
    delete fight.regenHeld;
    expect('regenHeld' in fight).toBe(false);
  });

  it('isRegenHeld: no fight holds none; a fight holds it only while the key stands; the end of the fight ends it', () => {
    const { state } = makeFixture({});
    expect(state.boss).toBeNull();
    expect(isRegenHeld(state)).toBe(false);
    const fight = fightOf();
    state.boss = fight;
    expect(isRegenHeld(state)).toBe(false);
    fight.regenHeld = true;
    expect(isRegenHeld(state)).toBe(true);
    delete fight.regenHeld;
    expect(isRegenHeld(state)).toBe(false);
    fight.regenHeld = true;
    state.boss = null;
    expect(isRegenHeld(state)).toBe(false);
  });

  it('reads only, and absent = none: the state hashes as before; with the key the hash moves, and back without it', () => {
    const { state } = makeFixture({});
    const fight = fightOf();
    state.boss = fight;
    const none = hashState(state);
    isRegenHeld(state);
    expect(hashState(state)).toBe(none);
    fight.regenHeld = true;
    const held = hashState(state);
    expect(held).not.toBe(none);
    isRegenHeld(state);
    expect(hashState(state)).toBe(held);
    delete fight.regenHeld;
    expect(hashState(state)).toBe(none);
  });
});
