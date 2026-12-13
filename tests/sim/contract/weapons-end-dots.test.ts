// `WeaponsModule.endDots` (R111, kit/REQUESTS.md; the weapons' builder's row of Dec 4, 2026, 12:27 PM MT with
// the lords' builder's yes; the manager's BUILD-57, question 4: "Bleed and Burn end on the lord at each
// gate"; game-plan/ENEMIES-lords.md l.38: "Stop damage at the gate and discard excess; cancel every tell,
// strike, pool, helper and old-phase damage over time on the lord"): the call by which the lords' frame, in
// its gate, ends every Bleed and every Burn that stands on a body. The Bleed and the Burn stand in the
// weapons' status bag, which no other module reads, so the word is the weapons' as `freeze` is. The
// contract holds the word and its sentence; the weapons fill it and the lords call it. No number of the game
// is typed: the id here is one no body of the fixture carries (a body unknown is passed by).
// A SECOND CALLER (row O3587; the lead's pr279 of Dec 13, 2026, 3:39 AM MT): the lords' frame at the take-up of a
// lord's fight, where a lord started anew carries no status of the old fight. The last clause holds, with the
// real weapons, that a second call changes nothing the first left; the body's hit points are the data's.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture, sharedStatus, stubModules, stubWeapons } from '../../../src/sim/contract/index';
import type { Ctx, State, WeaponsModule } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { readLimit } from '../integration/limits';

readLimit();

/** An id that no body of the state carries: one past the greatest, or the count of none. */
function idOfNone(state: State): number {
  return state.enemies.reduce((most, e) => Math.max(most, e.id), state.enemies.length) + state.enemies.length;
}

describe('WeaponsModule.endDots: a lord\'s gate ends the Bleed and the Burn on its body', () => {
  it('is a word of the weapons\' module that takes the state, the ctx and one body\'s id, and answers nothing', () => {
    const ended: number[] = [];
    const weapons: WeaponsModule = { ...stubWeapons, endDots: (_state: State, _ctx: Ctx, enemyId: number): void => { ended.push(enemyId); } };
    const { state, ctx } = makeFixture();
    const id = idOfNone(state);
    expect(weapons.endDots?.(state, ctx, id)).toBeUndefined();
    expect(ended).toEqual([id]);
  });

  it('is optional, and the stub holds none: absent = nothing ends, as before, and the call moves nothing of the state', () => {
    expect('endDots' in stubWeapons).toBe(false);
    const { state, ctx } = makeFixture();
    const before = hashState(state);
    expect(stubModules().weapons.endDots?.(state, ctx, idOfNone(state))).toBeUndefined();
    expect(hashState(state)).toBe(before);
  });

  it('is reached through the ctx from inside another module\'s call, as the lords\' gate reaches it', () => {
    const ended: number[] = [];
    const { state, ctx } = makeFixture({ modules: { weapons: { ...stubWeapons, endDots: (_s, _c, enemyId) => { ended.push(enemyId); } } } });
    const id = idOfNone(state);
    ctx.modules.weapons.endDots?.(state, ctx, id);
    expect(ended).toEqual([id]);
  });

  it('called a second time on the same body, with the real weapons, changes nothing the first left and tells nothing (row O3587; the lead\'s pr279 of Dec 13, 2026)', () => {
    const f = makeFixture({ modules: { weapons } });
    const e = f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form: 'regular', pos: f.state.rider.pos, hpMult: settingNumber('revive_health'), hp: null, slot: -1 });
    sharedStatus(e).burning = true;
    const before = JSON.stringify(f.state);
    f.ctx.modules.weapons.endDots!(f.state, f.ctx, e.id);
    const first = JSON.stringify(f.state);
    const told = f.ctx.events.length;
    // The control: the first call did leave something: the shared key of the Burn went with it.
    expect(first).not.toBe(before);
    expect(sharedStatus(e).burning).toBeUndefined();
    f.ctx.modules.weapons.endDots!(f.state, f.ctx, e.id);
    expect(JSON.stringify(f.state)).toBe(first);
    expect(f.ctx.events.length).toBe(told);
  });
});
