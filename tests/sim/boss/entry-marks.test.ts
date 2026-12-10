// T49, BossFight.entryMarks as a giant writes it (the contract's word: src/sim/contract/types.ts, EntryMarks,
// read by entryMarksOf; the contracts' builder's words as cut, Dec 5, 2026, 11:28 AM MT: "a giant's marks
// stand through its strike ... The key is deleted when the marks are over; never an empty list"). The Giant
// Boar Raider's Warcry Rally (ENEMIES-bosses.md l.628, card G1): the key stands from the tick the call's
// tell starts to the end of its strike, holds the points its helpers enter at and the ticks of the call's
// hazard, and is gone at every other time: before the call, after it, after a Rise again, after the death.
// Every expected number is read from the fixture's own state or the plan; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { entryMarksOf, entryMarksStray } from '../../../src/sim/contract/index';
import { boss } from '../../../src/sim/boss/index';
import { bossBody, bossFixture, enter, hazard, hit, hookMeasure, own, planNumber, rideRound, tick, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The giant in the ring with the rider standing inside the Hook's range. */
function giantInRange(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  return f;
}

/** True while the giant tells or strikes its Warcry Rally. */
function calling(f: BossFixture): boolean {
  return own(f).attack === 'warcry' && (own(f).phase === 'tell' || own(f).phase === 'strike');
}

/** Tick to the Warcry's tell, asking on every tick before it that no call is told. Gives the tick the tell starts. */
function untilCall(f: BossFixture): number {
  const fight = f.state.boss!;
  // Long enough for the loop's places before the call: a limit of the test, no number of the game.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && !calling(f); i++) {
    expect('entryMarks' in fight).toBe(false);
    expect(entryMarksOf(fight)).toBeNull();
    tick(f);
  }
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('warcry');
  return f.state.clock.tick;
}

describe('BossFight.entryMarks of a giant\'s Warcry Rally (T49; card G1)', () => {
  it('no call told, no key; from the tick the tell starts to the strike\'s end the key holds the helpers\' points and the call\'s ticks, and then it is gone', () => {
    const f = giantInRange();
    const fight = f.state.boss!;
    const from = untilCall(f);
    const call = hazard(f);
    const told = entryMarksOf(fight)!;
    expect(told).not.toBeNull();
    // As many points as the card's cap, each on the ring's wall, in a list of the key's own.
    const ring = fight.ring!;
    expect(told.marks).toHaveLength(planNumber('giant.warcry.helper_cap'));
    for (const p of told.marks) expect(Math.hypot(p.x - ring.x, p.y - ring.y)).toBeCloseTo(ring.r);
    expect(told.marks).toEqual(own(f).marks);
    expect(told.marks).not.toBe(own(f).marks);
    // The ticks as the call's hazard has them: the tell's start, its end, the strike's end.
    expect(told.from).toBe(from);
    expect(told.liveAt).toBe(call.liveAt);
    expect(told.endAt).toBe(call.endAt);
    expect(told.liveAt).toBeGreaterThan(told.from);
    expect(told.endAt).toBeGreaterThan(told.liveAt);
    const first = { marks: told.marks.map((p) => ({ ...p })), from: told.from, liveAt: told.liveAt, endAt: told.endAt };
    // Through the tell and the strike the key stands as it was written, and never strays.
    let stood = 0;
    while (call.phase !== 'spent') {
      expect(calling(f)).toBe(true);
      expect(entryMarksOf(fight)).toEqual(first);
      expect(entryMarksStray(fight)).toBe(false);
      // T50, the contract's sentence: no state holds marks whose end is the state's tick or behind it.
      expect(entryMarksStray(fight, f.state.clock.tick)).toBe(false);
      expect(f.state.clock.tick).toBeLessThan(first.endAt);
      stood += 1;
      tick(f);
    }
    expect(stood).toBe(first.endAt - first.from);
    // T50: the key went in the step of the tick endAt itself, not a tick after it.
    expect(f.state.clock.tick).toBe(first.endAt);
    // The helpers entered at the key's points, in its order.
    expect(f.calls.spawned.map((s) => s.pos)).toEqual(first.marks);
    // The marks are over: the key is deleted, not emptied.
    expect('entryMarks' in fight).toBe(false);
    expect(entryMarksOf(fight)).toBeNull();
    expect(entryMarksStray(fight)).toBe(false);
  });

  it('the next call writes the key anew, with its own ticks', () => {
    const f = giantInRange();
    const fight = f.state.boss!;
    const from = untilCall(f);
    const before = entryMarksOf(fight)!.endAt;
    while (calling(f)) tick(f);
    const again = untilCall(f);
    expect(again).toBeGreaterThan(before);
    expect(again).toBeGreaterThan(from);
    const told = entryMarksOf(fight)!;
    expect(told.from).toBe(again);
    expect(told.liveAt).toBe(hazard(f).liveAt);
    expect(told.endAt).toBe(hazard(f).endAt);
    expect(entryMarksStray(fight)).toBe(false);
  });

  it('a Rise again in the call\'s tell spends the call: the key goes on that tick', () => {
    const f = giantInRange();
    const fight = f.state.boss!;
    untilCall(f);
    tick(f);
    expect(entryMarksOf(fight)).not.toBeNull();
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(own(f).phase).toBe('rest');
    expect('entryMarks' in fight).toBe(false);
    tick(f);
    expect('entryMarks' in fight).toBe(false);
  });

  it('the giant\'s death in the call takes the key off on that tick', () => {
    const f = giantInRange();
    const fight = f.state.boss!;
    untilPhase(f, 'strike', 'warcry');
    expect(entryMarksOf(fight)).not.toBeNull();
    hit(f, bossBody(f).maxHp);
    expect(fight.stage).toBe('dead');
    expect('entryMarks' in fight).toBe(false);
    expect(entryMarksOf(fight)).toBeNull();
  });
});
