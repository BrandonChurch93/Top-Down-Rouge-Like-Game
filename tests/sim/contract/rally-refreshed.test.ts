// R130 (ENEMIES-behaviours.md l.428, "At 1.50 s after release, one harmless bone pulse restores the
// next-Graze boost on each live link"; the lead's order of Dec 4, 2026, 9:58 PM MT; the mapper's row O1316):
// the tick of a rally's refresh on a linked body, Enemy.rallyRefreshedAt (types.ts), beside rallyUntil. No
// number of the game is typed: the ticks are the state's clock's own.
import { describe, expect, it } from 'vitest';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Tick } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

function body(f: Fixture): Enemy {
  return f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form: 'helper', pos: f.state.rider.pos, hpMult: Number(true), hp: null, slot: -Number(true) });
}

describe('R130: the tick of a rally\'s refresh on a linked body', () => {
  it('absent on a spawned body, and a reader that guards it reads no refresh', () => {
    const f = makeFixture();
    const e = body(f);
    expect('rallyRefreshedAt' in e).toBe(false);
    const read: Tick | undefined = e.rallyRefreshedAt;
    expect(read).toBeUndefined();
  });

  it('written, it is a part of the state: the hash moves with it and with its tick, and comes back when it is taken off', () => {
    const f = makeFixture();
    const e = body(f);
    const bare = hashState(f.state);
    e.rallyRefreshedAt = f.state.clock.tick;
    const first = hashState(f.state);
    expect(first).not.toBe(bare);
    e.rallyRefreshedAt = f.state.clock.tick + Number(true);
    expect([bare, first]).not.toContain(hashState(f.state));
    e.rallyRefreshedAt = f.state.clock.tick;
    expect(hashState(f.state)).toBe(first);
    delete e.rallyRefreshedAt;
    expect(hashState(f.state)).toBe(bare);
  });

  it('goes through a save whole beside rallyUntil: the same two ticks, the same hash', () => {
    const f = makeFixture();
    const e = body(f);
    e.rallyUntil = f.state.clock.tick + Number(true);
    e.rallyRefreshedAt = f.state.clock.tick;
    const before = hashState(f.state);
    const back = JSON.parse(JSON.stringify(e)) as Enemy;
    expect([back.rallyUntil, back.rallyRefreshedAt]).toEqual([e.rallyUntil, e.rallyRefreshedAt]);
    f.state.enemies[f.state.enemies.indexOf(e)] = back;
    expect(hashState(f.state)).toBe(before);
  });

  it('is a tick and nothing else (held by tsc)', () => {
    const f = makeFixture();
    const e = body(f);
    // @ts-expect-error a tick is a number: no word and no flag stands for it
    e.rallyRefreshedAt = 'refreshed';
    delete e.rallyRefreshedAt;
    expect('rallyRefreshedAt' in e).toBe(false);
  });
});
