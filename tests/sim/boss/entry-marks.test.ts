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
import type { Ctx, Enemy, Modules, State } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, hazard, hit, hookMeasure, own, planNumber, rideRound, rideTo, tick, untilPhase } from './helpers';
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

// D8 of Land 8 (the Land 8 team's row under the boss builder's name, Dec 10, 2026, 8:04 AM MT; its ride:
// tests/lands/la8/called-marks-ride.test.ts). THE RULING (the lead's ld8y of Dec 10, 2026, 7:54 AM MT): "Six
// are called and six come. ONE TERM: from the step of the birth on a mark is drawn only where a body stands
// on it or enters by it; the marks of the followers that left for their places behind their first end at the
// birth step, so that no empty mark stands and promises an entry." The plan: ENEMIES-bosses.md l.108
// ("Helpers enter ... through the ring wall or on an entry mark"), l.630 ("Six regulars enter at the marks").
// Held here on the boss's fixture: the key of the call from the step its helpers are born. A body STANDS ON a
// mark where its middle is no farther from the mark than its own radius (the fixture's stub bodies have no
// size: they stand on a mark where they stand at its very place).
describe('BossFight.entryMarks from the step the helpers are born: a mark stands only where a body of the call stands on it (the lead\'s ruling ld8y; D8 of Land 8)', () => {
  /** The method's name on the enemies' module (the contract's: EnemiesModule.landRuleCalled). */
  const SEAM = 'landRuleCalled' satisfies keyof Modules['enemies'];
  type Place = { x: number; y: number };
  const away = (p: Place, q: Place): number => Math.hypot(p.x - q.x, p.y - q.y);

  /**
   * A giant whose land's rule takes some of the born off their marks on the tick they are born, as a file's
   * rule takes its followers to their places behind their first: `leaves` says which, by the order born.
   * They go beyond the ring's wall, straight out from the ring's middle, by the helper's clearance of the
   * plan (a length the data holds; which length is no matter here, only that it is off the mark).
   */
  function giantWithRule(leaves: (k: number) => boolean): BossFixture {
    const f = bossFixture();
    f.ctx.modules.enemies[SEAM] = (state: State, ctx: Ctx, _body: Enemy, born: readonly Enemy[]): void => {
      const ring = state.boss!.ring!;
      born.forEach((e, k) => {
        if (!leaves(k)) return;
        const out = at(ring, Math.atan2(e.pos.y - ring.y, e.pos.x - ring.x), ring.r + ctx.data.number('boss_helper_clearance_L'));
        e.pos.x = out.x;
        e.pos.y = out.y;
      });
    };
    enter(f, 0);
    rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
    return f;
  }

  /** The helpers of the fight that live. */
  const helpers = (f: BossFixture): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
  /** Whether a body of the call stands on a mark. */
  const stoodOn = (f: BossFixture, m: Place): boolean => helpers(f).some((e) => away(e.pos, m) <= e.radius);

  /** Through the strike the key is `want` with the call's ticks, and at the strike's end it is deleted. */
  function heldThroughStrike(f: BossFixture, want: Place[], ticks: { from: number; liveAt: number; endAt: number }): void {
    const fight = f.state.boss!;
    const call = hazard(f);
    while (call.phase !== 'spent') {
      expect(entryMarksOf(fight)).toEqual({ marks: want, ...ticks });
      expect(entryMarksStray(fight, f.state.clock.tick)).toBe(false);
      tick(f);
    }
    expect(f.state.clock.tick).toBe(ticks.endAt);
    expect('entryMarks' in fight).toBe(false);
  }

  it('every body on its mark: the key stands whole through the strike, as it was told', () => {
    const f = giantWithRule(() => false);
    const fight = f.state.boss!;
    untilPhase(f, 'tell', 'warcry');
    const told = entryMarksOf(fight)!;
    const marks = told.marks.map((p) => ({ ...p }));
    const ticks = { from: told.from, liveAt: told.liveAt, endAt: told.endAt };
    untilPhase(f, 'strike', 'warcry');
    expect(helpers(f).length).toBe(marks.length);
    for (const m of marks) expect(stoodOn(f, m)).toBe(true);
    heldThroughStrike(f, marks, ticks);
  });

  it('a rule that takes every other body off its mark at the birth: through the tell all the marks stand; from the step of the birth the key holds the marks a body stands on, in their order, with the call\'s ticks', () => {
    // Every other one, by the order born: the test's own choosing, no number of the game.
    const EVERY = 2;
    const f = giantWithRule((k) => k % EVERY !== 0);
    const fight = f.state.boss!;
    untilPhase(f, 'tell', 'warcry');
    const told = entryMarksOf(fight)!;
    const marks = told.marks.map((p) => ({ ...p }));
    const ticks = { from: told.from, liveAt: told.liveAt, endAt: told.endAt };
    expect(marks).toHaveLength(planNumber('giant.warcry.helper_cap'));
    // Through the tell the six stand: the call is told by all of them (l.628).
    while (own(f).phase === 'tell') {
      expect(entryMarksOf(fight)!.marks).toEqual(marks);
      tick(f);
    }
    expect(own(f).phase).toBe('strike');
    // The step of the birth: six came, and the key holds a mark only where one of them stands.
    expect(helpers(f).length).toBe(marks.length);
    const stood = marks.filter((m) => stoodOn(f, m));
    expect(stood).toEqual(marks.filter((_, k) => k % EVERY === 0));
    expect(stood.length).toBeGreaterThan(0);
    expect(stood.length).toBeLessThan(marks.length);
    expect(entryMarksOf(fight)!.marks).toEqual(stood);
    heldThroughStrike(f, stood, ticks);
  });

  it('a rule that takes every body off its mark: the key is deleted on the step of the birth, never an empty list', () => {
    const f = giantWithRule(() => true);
    const fight = f.state.boss!;
    untilPhase(f, 'tell', 'warcry');
    expect(entryMarksOf(fight)).not.toBeNull();
    untilPhase(f, 'strike', 'warcry');
    expect(helpers(f).length).toBe(planNumber('giant.warcry.helper_cap'));
    expect('entryMarks' in fight).toBe(false);
    expect(entryMarksOf(fight)).toBeNull();
    while (own(f).attack === 'warcry') {
      expect('entryMarks' in fight).toBe(false);
      tick(f);
    }
  });

  it('the rider beside a mark at the strike: the helper of that mark enters through the wall off it (l.108), and from the step of the birth the key holds the other marks alone', () => {
    const f = giantWithRule(() => false);
    const fight = f.state.boss!;
    untilPhase(f, 'tell', 'warcry');
    const ring = fight.ring!;
    const told = entryMarksOf(fight)!;
    const marks = told.marks.map((p) => ({ ...p }));
    const ticks = { from: told.from, liveAt: told.liveAt, endAt: told.endAt };
    const mark = marks[0]!;
    // He stands inside the wall, a little round from the mark toward the next one: well inside the clearance
    // (giant.test.ts, "the rider beside a mark at the strike").
    const clear = f.data.number('boss_helper_clearance_L');
    const rider = at(ring, Math.atan2(mark.y - ring.y, mark.x - ring.x) + clear / 4 / ring.r, ring.r - f.data.number('rider_body_radius_L'));
    rideTo(f, rider);
    expect(away(mark, rider)).toBeLessThan(clear);
    untilPhase(f, 'strike', 'warcry');
    expect(helpers(f).length).toBe(marks.length);
    expect(stoodOn(f, mark)).toBe(false);
    const rest = marks.slice(1);
    for (const m of rest) expect(stoodOn(f, m)).toBe(true);
    expect(entryMarksOf(fight)!.marks).toEqual(rest);
    heldThroughStrike(f, rest, ticks);
  });

  it('a call that bears no helper, the cap full of the first call\'s: its marks stand through its tell and end on the step no body is born', () => {
    const f = giantWithRule(() => false);
    const fight = f.state.boss!;
    untilPhase(f, 'strike', 'warcry');
    const cap = planNumber('giant.warcry.helper_cap');
    while (own(f).attack === 'warcry') tick(f);
    expect(helpers(f).length).toBe(cap);
    untilPhase(f, 'tell', 'warcry');
    expect(entryMarksOf(fight)!.marks).toHaveLength(cap);
    while (own(f).phase === 'tell') {
      expect(entryMarksOf(fight)).not.toBeNull();
      tick(f);
    }
    expect(own(f).phase).toBe('strike');
    expect(f.calls.spawned.length).toBe(cap);
    expect('entryMarks' in fight).toBe(false);
  });
});
