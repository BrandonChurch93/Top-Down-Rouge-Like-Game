// O3597, R142 (ENEMIES-bosses.md l.502, the Warlord's Roar: "Every guard it passes takes a pale gold rim glow
// (an on-body buff cue, to be drawn; never the danger colour) and moves one speed step faster", "It does not
// stack"; kit/REQUESTS.md R142, "the Roar's pale gold rim
// glow on a hasted guard, which the painter cannot draw without the word"; the lead's pr289 (2) of Dec 13,
// 2026, 4:59 AM MT: "hasteUntil?: Tick on the Enemy item ... YES, name and kind stand"): the tick until which
// a boss's haste stands on a body, Enemy.hasteUntil (types.ts), beside rallyUntil. The contract holds the
// word alone: its writer is the boss's, its reader the picture's. No number of the game is typed: the ticks
// are the state's clock's own.
import { describe, expect, it } from 'vitest';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Tick } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The test's own: a body's health times one, its own health (SpawnRequest.hpMult, modules.ts). */
const OWN_HEALTH = Number(true);
/** The contract's own word for no slot: "-1 when none" (SpawnRequest.slot, modules.ts). */
const NO_SLOT = -Number(true);
/** The test's own: one tick on from the state's clock, to tell a tick from the one before it. */
const A_TICK_ON = Number(true);

function body(f: Fixture): Enemy {
  return f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form: 'helper', pos: f.state.rider.pos, hpMult: OWN_HEALTH, hp: null, slot: NO_SLOT });
}

describe('O3597, R142: the tick until which a boss\'s haste stands on a body (Enemy.hasteUntil)', () => {
  it('absent on a spawned body, and a reader that guards it reads no haste', () => {
    const f = makeFixture();
    const e = body(f);
    expect('hasteUntil' in e).toBe(false);
    const read: Tick | undefined = e.hasteUntil;
    expect(read).toBeUndefined();
  });

  it('written, it is a part of the state: the hash moves with it and with its tick, and comes back when it is taken off', () => {
    const f = makeFixture();
    const e = body(f);
    const bare = hashState(f.state);
    e.hasteUntil = f.state.clock.tick;
    const first = hashState(f.state);
    expect(first).not.toBe(bare);
    // Started again (l.502, "It does not stack"): the one tick is written anew, no second word.
    e.hasteUntil = f.state.clock.tick + A_TICK_ON;
    expect([bare, first]).not.toContain(hashState(f.state));
    e.hasteUntil = f.state.clock.tick;
    expect(hashState(f.state)).toBe(first);
    delete e.hasteUntil;
    expect(hashState(f.state)).toBe(bare);
  });

  it('stands beside the rally\'s tick and is no part of it (l.502, "Other buffs ... are separate and both apply"): each moves the hash alone, and both go through a save whole', () => {
    const f = makeFixture();
    const e = body(f);
    e.rallyUntil = f.state.clock.tick + A_TICK_ON;
    const rallied = hashState(f.state);
    e.hasteUntil = f.state.clock.tick + A_TICK_ON;
    const both = hashState(f.state);
    expect(both).not.toBe(rallied);
    delete e.rallyUntil;
    expect([rallied, both]).not.toContain(hashState(f.state));
    e.rallyUntil = f.state.clock.tick + A_TICK_ON;
    expect(hashState(f.state)).toBe(both);
    const back = JSON.parse(JSON.stringify(e)) as Enemy;
    expect([back.rallyUntil, back.hasteUntil]).toEqual([e.rallyUntil, e.hasteUntil]);
    f.state.enemies[f.state.enemies.indexOf(e)] = back;
    expect(hashState(f.state)).toBe(both);
  });

  it('is a tick and nothing else (held by tsc)', () => {
    const f = makeFixture();
    const e = body(f);
    // @ts-expect-error a tick is a number: no word and no flag stands for it
    e.hasteUntil = 'hasted';
    delete e.hasteUntil;
    expect('hasteUntil' in e).toBe(false);
  });
});
