// A Freeze on a giant or a boss (lead ruling LR67, game-plan/LEAD-RULINGS.md l.93; BALANCE-build.md l.96):
// it holds the body only while it walks, rests or recovers, and the clock of that rest or recovery with it,
// so a frozen opening is longer by the hold; during a tell or a strike the attack's timing does not change.
// The weapons write the freeze in Enemy.stunUntil. Each case is a pair of fights driven the same way, one
// of them frozen: the expected ticks are read from the fight that was not.
import { describe, expect, it, vi } from 'vitest';
import { bossBody, bossFixture, enter, events, hookMeasure, own, rideRound, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';
import type { BossPhase } from '../../../src/sim/boss/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The freeze of the tests: the time a Freeze holds a boss, as the weapons would give it. */
function freezeTicks(f: BossFixture): number {
  return f.ctx.ticks(f.data.number('status_freeze_s') * f.data.number('boss_freeze_resistance'));
}

function ogre(): BossFixture {
  const f = bossFixture();
  enter(f, 1);
  return f;
}

function giant(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  return f;
}

/**
 * Freeze the boss now, as the weapons do. Gives the ticks of the hold: the ticks still to come that are
 * before Enemy.stunUntil ("it neither moves nor attacks before this tick": on that tick it moves again).
 */
function freeze(f: BossFixture): number {
  const until = f.state.clock.tick + freezeTicks(f);
  bossBody(f).stunUntil = until;
  return until - (f.state.clock.tick + 1);
}

/** How many ticks the boss stays in the phase it is in. */
function lasts(f: BossFixture): number {
  const phase = own(f).phase;
  const attack = own(f).attack;
  return until(f, () => own(f).phase !== phase || own(f).attack !== attack, `the end of ${phase}`);
}

/** Two fights at the same phase: one to freeze, one left alone. */
function pair(make: () => BossFixture, phase: BossPhase, attack?: string): [BossFixture, BossFixture] {
  const a = make();
  const b = make();
  untilPhase(a, phase, attack);
  untilPhase(b, phase, attack);
  expect(a.state.clock.tick).toBe(b.state.clock.tick);
  return [a, b];
}

describe('a Freeze on a boss that rests or recovers (LR67)', () => {
  it('holds a rest: the body stands, and the rest is longer by the hold', () => {
    const [cold, plain] = pair(ogre, 'rest');
    const at = { ...bossBody(cold).pos };
    const hold = freeze(cold);
    for (let i = 0; i < hold; i++) {
      tick(cold);
      expect(bossBody(cold).pos).toEqual(at);
      expect(bossBody(cold).vel).toEqual({ x: 0, y: 0 });
      expect(own(cold).phase).toBe('rest');
    }
    expect(lasts(cold) + hold).toBe(lasts(plain) + hold);
    expect(cold.state.clock.tick).toBe(plain.state.clock.tick + hold);
    expect(own(cold).phase).toBe(own(plain).phase);
    expect(own(cold).attack).toBe(own(plain).attack);
  });

  it('holds a recovery that is not open, for the ticks of the hold', () => {
    const [cold, plain] = pair(ogre, 'recovery', 'charge');
    expect(cold.state.boss!.open).toBe(false);
    const hold = freeze(cold);
    lasts(cold);
    lasts(plain);
    expect(cold.state.clock.tick).toBe(plain.state.clock.tick + hold);
  });

  it("holds an open recovery: the Smash's opening is longer by the hold, and bossOpen closes that much later", () => {
    const [cold, plain] = pair(ogre, 'recovery', 'smash');
    expect(cold.state.boss!.open).toBe(true);
    const until0 = cold.state.boss!.openUntil;
    expect(until0).toBe(plain.state.boss!.openUntil);
    const hold = freeze(cold);
    until(cold, () => !cold.state.boss!.open, 'the opening closes');
    until(plain, () => !plain.state.boss!.open, 'the opening closes');
    expect(cold.state.clock.tick).toBe(plain.state.clock.tick + hold);
    expect(cold.state.clock.tick).toBe(until0 + hold);
    const closed = (f: BossFixture) => events(f, 'bossOpen').filter((e) => e.type === 'bossOpen' && !e.open).at(-1)!.tick;
    expect(closed(cold)).toBe(closed(plain) + hold);
  });

  it("holds the loop's opening and a Wall Stun the same way: openUntil moves with the hold", () => {
    const [cold, plain] = pair(ogre, 'opening');
    const hold = freeze(cold);
    tick(cold);
    expect(cold.state.boss!.openUntil).toBe(plain.state.boss!.openUntil + 1);
    until(cold, () => !cold.state.boss!.open, 'the opening closes');
    until(plain, () => !plain.state.boss!.open, 'the opening closes');
    expect(cold.state.clock.tick).toBe(plain.state.clock.tick + hold);
    // The next loop starts as it would have.
    expect(own(cold).loop).toBe(own(plain).loop);
    expect(own(cold).phase).toBe(own(plain).phase);
  });

  it('holds the walk of a giant that walks up: it stands for the hold, then walks on', () => {
    const f = bossFixture();
    const b = enter(f, 0);
    untilPhase(f, 'approach');
    const at = { ...b.pos };
    const hold = freeze(f);
    for (let i = 0; i < hold; i++) tick(f);
    expect(b.pos).toEqual(at);
    tick(f);
    expect(b.pos).not.toEqual(at);
  });
});

describe('a Freeze on a boss in a tell or a strike (LR67)', () => {
  it("does not move a tell: the strike comes on the tick it would have, and the recovery after it is not held either", () => {
    for (const make of [ogre, giant]) {
      const [cold, plain] = pair(make, 'tell');
      const hazardCold = cold.state.hazards.find((h) => h.id === own(cold).hazard)!;
      const liveAt = hazardCold.liveAt;
      const endAt = hazardCold.endAt;
      // A freeze far longer than the tell: it would hold the recovery too if it held anything.
      bossBody(cold).stunUntil = cold.state.clock.tick + cold.ctx.ticks(cold.data.number('level_length_s'));
      for (const phase of ['strike', 'recovery', 'rest', 'tell'] as BossPhase[]) {
        untilPhase(cold, phase);
        untilPhase(plain, phase);
        expect(cold.state.clock.tick).toBe(plain.state.clock.tick);
        expect(own(cold).attack).toBe(own(plain).attack);
        if (phase === 'strike') expect(cold.state.clock.tick).toBe(liveAt);
      }
      expect(hazardCold.endAt).toBe(endAt);
    }
  });

  it('does not move a strike: it ends on the tick it would have', () => {
    const [cold, plain] = pair(ogre, 'strike', 'quake');
    freeze(cold);
    lasts(cold);
    lasts(plain);
    expect(cold.state.clock.tick).toBe(plain.state.clock.tick);
    expect(own(cold).phase).toBe(own(plain).phase);
  });

  it('a new freeze after such a one holds the next rest', () => {
    const [cold, plain] = pair(ogre, 'tell', 'charge');
    freeze(cold);
    untilPhase(cold, 'rest');
    untilPhase(plain, 'rest');
    expect(cold.state.clock.tick).toBe(plain.state.clock.tick);
    const hold = freeze(cold);
    lasts(cold);
    lasts(plain);
    expect(cold.state.clock.tick).toBe(plain.state.clock.tick + hold);
  });
});
