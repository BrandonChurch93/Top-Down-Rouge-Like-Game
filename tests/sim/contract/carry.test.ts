// THE DOOR THAT MOVES THE KNIGHT (OWED O885; the lead's order of Dec 3, 2026, 9:02 PM MT and his rulings of
// 10:33, 10:34 and 10:39 PM MT; game-plan/boss-cards/LA7-gloaming-glade.md l.82, l.84, Follow Her Through):
// the state's key `Rider.carry`, the type RiderCarry and the two optional doors of the rider's module,
// `carryFree` and `carry`. This file holds the contract's part: the key and the type, the hash, and that a
// rider with no door is read guarded. What the rider does with a carry is the rider's, held by its own tests.
// No number of the game is typed: the lengths and the times are settings of the plan.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { Rider, RiderCarry, RiderModule, State, Ctx } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The card's own grace after he comes out (LA7 card l.82), and a length of the plan for a place. */
const GRACE_S = settingNumber('courtier.arch_arrival_grace_s');
const A_WHILE_S = settingNumber('courtier.arch_open_s');
const FAR_L = settingNumber('rider_body_radius_L');

/** An ask as a role would make it: every time a world tick, the place fixed at the ask. */
function askOf(state: State, ctx: Ctx): RiderCarry {
  const at = state.clock.tick + ctx.ticks(A_WHILE_S);
  return { to: { x: state.rider.pos.x + FAR_L, y: state.rider.pos.y - FAR_L }, at, safeUntil: at + ctx.ticks(GRACE_S), by: -1, source: 'a test' };
}

describe('the door that moves the knight: the key Rider.carry and the type RiderCarry', () => {
  it('a carry is the ask and the place he was taken from; the key is optional and absent on a state as made', () => {
    const { state, ctx } = makeFixture({});
    expect('carry' in state.rider).toBe(false);
    const ask = askOf(state, ctx);
    const carried: NonNullable<Rider['carry']> = { ...ask, from: { x: state.rider.pos.x, y: state.rider.pos.y } };
    state.rider.carry = carried;
    expect(state.rider.carry.to).toEqual(ask.to);
    expect(state.rider.carry.safeUntil - state.rider.carry.at).toBe(ctx.ticks(GRACE_S));
    // @ts-expect-error a carry in the state names the place he was taken from
    state.rider.carry = ask;
    // @ts-expect-error an ask names the asker's body
    const bare: RiderCarry = { to: ask.to, at: ask.at, safeUntil: ask.safeUntil, source: ask.source };
    void bare;
  });

  it('absent, the state hashes as before; while it stands it is hashed whole; taken off, the hash is back', () => {
    const { state, ctx } = makeFixture({});
    const before = hashState(state);
    const ask = askOf(state, ctx);
    state.rider.carry = { ...ask, from: { x: state.rider.pos.x, y: state.rider.pos.y } };
    const carried = hashState(state);
    expect(carried).not.toBe(before);
    // Hashed whole: each field of it moves the hash.
    const moved: string[] = [];
    for (const turn of [
      (c: NonNullable<Rider['carry']>) => { c.to = { x: c.to.x + FAR_L, y: c.to.y }; },
      (c: NonNullable<Rider['carry']>) => { c.from = { x: c.from.x, y: c.from.y + FAR_L }; },
      (c: NonNullable<Rider['carry']>) => { c.at = c.at + 1; },
      (c: NonNullable<Rider['carry']>) => { c.safeUntil = c.safeUntil + 1; },
      (c: NonNullable<Rider['carry']>) => { c.by = c.by - 1; },
      (c: NonNullable<Rider['carry']>) => { c.source = `${c.source}, turned`; },
    ]) {
      state.rider.carry = { ...ask, to: { ...ask.to }, from: { x: state.rider.pos.x, y: state.rider.pos.y } };
      turn(state.rider.carry);
      moved.push(hashState(state));
    }
    expect(moved.every((h) => h !== carried)).toBe(true);
    expect(new Set(moved).size).toBe(moved.length);
    delete state.rider.carry;
    expect(hashState(state)).toBe(before);
  });
});

describe('the door that moves the knight: carryFree and carry of the rider\'s module', () => {
  it('both are optional: a rider that has neither is read guarded, answers undefined and writes nothing', () => {
    const { state, ctx } = makeFixture({});
    const before = hashState(state);
    const ask = askOf(state, ctx);
    expect(ctx.modules.rider.carryFree?.(state, ctx, ask)).toBeUndefined();
    expect(ctx.modules.rider.carry?.(state, ctx, ask)).toBeUndefined();
    expect(hashState(state)).toBe(before);
  });

  it('each takes the state, the context and an ask and answers yes or no (held by tsc)', () => {
    const free: NonNullable<RiderModule['carryFree']> = (state, _ctx, ask) => state.rider.carry === undefined && ask.at >= state.clock.tick;
    const take: NonNullable<RiderModule['carry']> = (state, ctx, ask) => {
      if (!free(state, ctx, ask)) return false;
      state.rider.carry = { ...ask, from: { x: state.rider.pos.x, y: state.rider.pos.y } };
      return true;
    };
    const { state, ctx } = makeFixture({});
    const ask = askOf(state, ctx);
    expect(take(state, ctx, ask)).toBe(true);
    // A carry stands: the second ask is refused and the first is left as it is.
    expect(take(state, ctx, { ...ask, by: ask.by - 1 })).toBe(false);
    expect(state.rider.carry?.by).toBe(ask.by);
  });
});
