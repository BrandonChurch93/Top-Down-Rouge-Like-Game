// `BossFight.openIds` (the lead's yes of Dec 4, 2026, 1:29 AM MT, on J's question 1 of 1:22 AM;
// game-plan/boss-cards/LA6-ashen-citadel.md l.82, "earn a 1.5 s open punish window on the stunned warden",
// l.240, "stuns the struck warden open"; ENEMIES-bosses.md l.98, the twins' one bar): the bodies of a fight
// that stand open in their own stagger, a list of ids, absent = none. The boss module writes it; the scene
// flags each body in it. No number of the game is typed: the lengths are settings.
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
    fight: 0, last: false, card: 'none', enemyId: -1, stage: 'fight', warningUntil,
    ring: { x: 0, y: 0, r: GAP, locked: true }, open: false, openUntil: 0, own: {},
  };
}

describe('BossFight.openIds: the bodies of a fight that stand open in their own stagger', () => {
  it('the key takes a list of ids and nothing else (held by tsc); absent = none', () => {
    const { state, ctx } = makeFixture({});
    const fight = fightOf(ctx.ticks(A_WHILE_S));
    const [first, second] = [state.nextId.enemy, state.nextId.enemy + 1];
    fight.enemyIds = [first, second];
    expect(fight.openIds).toBeUndefined();
    fight.openIds = [second];
    expect(fight.openIds).toEqual([second]);
    // The fight's own `open` is the loop's opening and is not moved by it.
    expect(fight.open).toBe(false);
    // @ts-expect-error a body is named by its id, a number
    fight.openIds = ['second'];
    // @ts-expect-error one body open is still a list
    fight.openIds = second;
    delete fight.openIds;
    expect('openIds' in fight).toBe(false);
  });

  it('absent = none: the state hashes as before; with the key the hash moves, by each body in it, and back without it', () => {
    const { state, ctx } = makeFixture({});
    const fight = fightOf(ctx.ticks(A_WHILE_S));
    const [first, second] = [state.nextId.enemy, state.nextId.enemy + 1];
    fight.enemyIds = [first, second];
    state.boss = fight;
    const none = hashState(state);
    fight.openIds = [second];
    const one = hashState(state);
    expect(one).not.toBe(none);
    fight.openIds = [first, second];
    expect(hashState(state)).not.toBe(one);
    delete fight.openIds;
    expect(hashState(state)).toBe(none);
  });
});
