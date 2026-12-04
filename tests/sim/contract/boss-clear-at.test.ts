// `BossFight.clearAt` (the lead's order of Dec 4, 2026, 1:41 AM MT, point 5, on D's ask;
// game-plan/ENEMIES-bosses.md l.67, "At 1.0 s into the warning every ordinary enemy on the screen dies at
// once (lead ruling LR33)"; ENEMIES-lords.md l.26, "At 1.0 s into the warning, apply the shared field
// clearing"): the tick the field clears in the fight's warning, written by the boss where the fight is made,
// so that no reader counts it back from warningUntil. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { BossFight } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const GAP = settingNumber('rider_body_radius_L');
/** The plan's two whiles of a warning: its length, and how far into it the field clears. */
const WARNING_S = settingNumber('boss_warning_s');
const CLEARS_AT_S = proseNumber('boss_warning_field_clears_at_s');

function fightOf(warningUntil: number): BossFight {
  return {
    fight: 0, last: false, card: 'none', enemyId: -1, stage: 'warning', warningUntil,
    ring: { x: 0, y: 0, r: GAP, locked: false }, open: false, openUntil: 0, own: {},
  };
}

describe('BossFight.clearAt: the tick the field clears in the warning', () => {
  it('the key takes a tick (held by tsc); absent = not told', () => {
    const { state, ctx } = makeFixture({});
    const from = state.clock.tick;
    const fight = fightOf(from + ctx.ticks(WARNING_S));
    expect(fight.clearAt).toBeUndefined();
    fight.clearAt = from + ctx.ticks(CLEARS_AT_S);
    // The plan's clearing stands inside the plan's warning: after its first tick, before its end.
    expect(fight.clearAt).toBeGreaterThan(from);
    expect(fight.clearAt).toBeLessThan(fight.warningUntil);
    // @ts-expect-error a tick is a number
    fight.clearAt = 'soon';
    delete fight.clearAt;
    expect('clearAt' in fight).toBe(false);
  });

  it('absent = not told: the state hashes as before; with the key the hash moves, and back without it', () => {
    const { state, ctx } = makeFixture({});
    const from = state.clock.tick;
    const fight = fightOf(from + ctx.ticks(WARNING_S));
    state.boss = fight;
    const untold = hashState(state);
    fight.clearAt = from + ctx.ticks(CLEARS_AT_S);
    expect(hashState(state)).not.toBe(untold);
    delete fight.clearAt;
    expect(hashState(state)).toBe(untold);
  });
});
