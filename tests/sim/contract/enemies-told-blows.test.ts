// `EnemiesModule.toldBlows` (the lead's order of Dec 7, 2026, 7:19 PM MT, on his ruling of 7:14 PM MT that
// the boss's way-out check counts a guard's blow to come from the first frame of its tell; the signature
// as the boss builder read it by mail at 7:19 PM MT; the name and the types the contract's). A regular's
// card that lays no mark in its tell (a Hook, a Cut-in, a Shield Shove) lays its hazard only when the tell
// ends: until then nothing of it stands in `state.hazards`, and a way-out check that reads the hazards
// alone does not see it. The contract holds the word and its sentence; the enemies fill it and the boss
// reads it, so the boss reads no bag of a body's `ai` and imports nothing of the enemies' folder.
// No number of the game is typed: the shape and the times here are made of the knight's own body and of a
// setting of the plan, and stand for nothing but themselves.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture, stubEnemies, stubModules } from '../../../src/sim/contract/index';
import type { Ctx, EnemiesModule, Hazard, State, ToldBlow } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** A length to make a shape of: the knight's own body. */
const BODY = settingNumber('rider_body_radius_L');
/** A length of time of the plan, for a blow's two ticks: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');

/** The words of an answer, each by name: no more and no fewer (held by the type). */
const WORDS: Record<keyof ToldBlow, true> = { ownerId: true, shape: true, liveAt: true, endAt: true };

/** A test's own module: one blow told by the body the state's next id would name, about the knight. */
function told(state: State, ctx: Ctx): readonly ToldBlow[] {
  const liveAt = state.clock.tick + ctx.ticks(A_WHILE_S);
  return [{ ownerId: state.nextId.enemy, shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: BODY }, liveAt, endAt: liveAt + ctx.ticks(A_WHILE_S) }];
}

describe('EnemiesModule.toldBlows: the blows that are told and not yet laid', () => {
  it('is a word of the enemies\' module that answers a list from the state and the context', () => {
    const enemies: EnemiesModule = { ...stubEnemies, toldBlows: told };
    const { state, ctx } = makeFixture();
    expect(enemies.toldBlows?.(state, ctx)).toEqual(told(state, ctx));
  });

  it('an answer says of its blow what the hazard will say: its maker, its shape, the tick it is live and the tick it ends', () => {
    const { state, ctx } = makeFixture();
    const [blow] = told(state, ctx);
    // Each word of a ToldBlow is a word of a Hazard, of the same kind: an answer fits where a hazard's four are asked.
    const asHazard: Pick<Hazard, 'ownerId' | 'shape' | 'liveAt' | 'endAt'> = blow!;
    expect(Object.keys(asHazard).sort()).toEqual(Object.keys(WORDS).sort());
    expect(asHazard.endAt).toBeGreaterThan(asHazard.liveAt);
  });

  it('is optional, and the stub holds none: a module with no such card holds no word, and a reader takes absent as an empty list', () => {
    expect('toldBlows' in stubEnemies).toBe(false);
    const { state, ctx } = makeFixture();
    const none: readonly ToldBlow[] = [];
    expect(stubModules().enemies.toldBlows?.(state, ctx) ?? none).toEqual(none);
  });

  it('reads only: an asking moves nothing of the state, and asked twice on one tick it answers the same', () => {
    const enemies: EnemiesModule = { ...stubEnemies, toldBlows: told };
    const { state, ctx } = makeFixture();
    const before = hashState(state);
    const first = enemies.toldBlows?.(state, ctx);
    const second = enemies.toldBlows?.(state, ctx);
    expect(hashState(state)).toBe(before);
    expect(second).toEqual(first);
  });
});
