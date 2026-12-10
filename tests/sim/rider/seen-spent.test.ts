// SEEN AND HURTING NO MORE: the rider's rule writes the word `seen: 'spent'` on a `once` hazard whose maker
// said 'hurting', in the place of the phase 'spent' (the lead's ruling of Dec 6, 2026, 3:30 PM MT on the
// lords builder's finding: "src/sim/rider/index.ts l.2015 spends a once hazard at its hit and the spent
// hazard leaves the lists, so the beam of a lord is gone from the floor after the 8th tick of its 21. RULED:
// a hazard seen and hurting no more stays in the lists to the end of its strike"; his order of 4:06 PM MT:
// "YOU write spent where a once hazard has hit the rider"). The word is the contract's (Hazard.seen, types.ts;
// seenSpent, the ONE reading, and the guard seenStrays, src/sim/contract/seen.ts; 700a5c41). The plan,
// game-plan/ENEMIES-lords.md l.34 ("One damage event per card, even if more than one patch overlaps the rider
// or the rider re-enters") and l.389 ("sweeps the marked angle at steady pace; only the beam hurts").
// Clause by clause:
//  (1) its hit lands: the word says 'spent', the phase stays what it was, the hazard stays in the list; a
//      hazard with no word beside it is spent by its phase, as before;
//  (2) it hurts no more: he stands in it through his safety and on, and no hit of it lands again;
//  (3) its group's hit lands: every `once` hazard of the cast that says the word says 'spent', whatever its
//      phase, and its phase stays; one of the cast with no word is spent by its phase, as before; one hit;
//  (4) a mark of a spent cast laid later that says 'hurting' says 'spent' from its first tick, in its tell
//      too; its phase stays, and it lands on no tick after its maker turns it live;
//  (5) the cast stays spent while a hazard of it stands live on the floor, spent by the word or not (H2,
//      "spent until no live hazard carries its number"), and no longer;
//  (6) a rider's way out reads it as a hazard that is spent: no danger where it lies;
//  (7) when he rises it is cleared with every shot and mark, as before: its phase is 'spent';
//  (8) the rule writes nothing the guard faults (seenStrays), and nothing on a hazard that stays or that
//      carries no word.
// No number is typed: the times are the safety's (safety_after_hit_s) and sums of it.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, seenSpent, seenStrays, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, Shape } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { wayOut } from '../../../src/sim/rider/way-out';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const HURT = settingNumber('rider_hurt_radius_L');

/** A rider with a pool that the test's hits cannot empty, at tick 1. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.build.derived.maxHp = f.state.rider.maxHp + SAFETY * SAFETY * classDamage(f.state, f.ctx, 'Hit');
  rider.regen(f.state, f.ctx);
  f.state.clock.tick = 1;
  return f;
}
const over = (f: Fixture): Shape => ({ kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: HURT });
const far = (f: Fixture): Shape => ({ kind: 'circle', x: f.state.rider.pos.x + HURT * TWO * TWO * TWO, y: f.state.rider.pos.y, r: HURT });
/** A `once` hazard whose maker says it is to be seen to its end. */
const seen = (f: Fixture, more: Partial<Hazard> = {}, shape: Shape = over(f)): Hazard => hazard(f, shape, 'Hit', { seen: 'hurting', ...more });
/** Step 10 on this tick, and the next tick. Gives true when a hit landed in it. */
function strike(f: Fixture): boolean {
  const before = f.state.stats.hitsTaken;
  rider.takeHits(f.state, f.ctx);
  f.state.clock.tick += 1;
  return f.state.stats.hitsTaken > before;
}
/** How many hits landed in so many ticks of step 10. */
function hits(f: Fixture, ticks: number): number {
  let n = 0;
  for (let i = 0; i < ticks; i++) if (strike(f)) n += 1;
  return n;
}

describe('seen and hurting no more: the rider\'s rule writes the word in the place of the phase', () => {
  it('(1) its hit lands: the word says spent, the phase stays live and the hazard stays in the list; one with no word is spent by its phase', () => {
    const f = bed();
    const beam = seen(f);
    expect(strike(f)).toBe(true);
    expect([beam.seen, beam.phase]).toEqual(['spent', 'live']);
    expect(seenSpent(beam)).toBe(true);
    expect(f.state.hazards).toContain(beam);

    const g = bed();
    const shot = hazard(g, over(g));
    expect(strike(g)).toBe(true);
    expect([shot.seen, shot.phase]).toEqual([undefined, 'spent']);
  });

  it('(2) it hurts no more: he stands in it through his safety and on, and no hit of it lands again', () => {
    const f = bed();
    const beam = seen(f);
    expect(strike(f)).toBe(true);
    expect(hits(f, SAFETY * TWO + 1)).toBe(0);
    expect([beam.seen, beam.phase]).toEqual(['spent', 'live']);
    expect(f.state.stats.hitsTaken).toBe(1);
    // The twin with no word of a cast: a second shot over him lands when his safety is over.
    const g = bed();
    hazard(g, over(g));
    hazard(g, over(g));
    expect(hits(g, SAFETY * TWO + 1)).toBe(TWO);
  });

  it('(3) its group\'s hit lands: every hazard of the cast that says the word says spent and keeps its phase; one with no word is spent by its phase; one hit', () => {
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const groupUntil = f.state.clock.tick + SAFETY * TWO * TWO;
    const first = seen(f, { group, groupUntil });
    const second = seen(f, { group, groupUntil });
    const elsewhere = seen(f, { group, groupUntil }, far(f));
    const told = seen(f, { group, groupUntil, phase: 'tell' });
    const plain = hazard(f, over(f), 'Hit', { group, groupUntil });
    const other = seen(f, { group: group + 1, groupUntil }, far(f));
    expect(strike(f)).toBe(true);
    expect([first, second, elsewhere, told].map((h) => h.seen)).toEqual(['spent', 'spent', 'spent', 'spent']);
    expect([first, second, elsewhere, told].map((h) => h.phase)).toEqual(['live', 'live', 'live', 'tell']);
    expect([plain.seen, plain.phase]).toEqual([undefined, 'spent']);
    expect([other.seen, other.phase]).toEqual(['hurting', 'live']);
    // Its maker turns the told one live: it lands on no tick.
    told.phase = 'live';
    expect(hits(f, SAFETY * TWO + 1)).toBe(0);
    expect(f.state.stats.hitsTaken).toBe(1);
  });

  it('(4) a mark of a spent cast laid later that says hurting says spent from its first tick, in its tell too, keeps its phase and never lands', () => {
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const groupUntil = f.state.clock.tick + SAFETY * TWO * TWO;
    seen(f, { group, groupUntil });
    expect(strike(f)).toBe(true);
    const late = seen(f, { group, groupUntil, phase: 'tell' });
    strike(f);
    expect([late.seen, late.phase]).toEqual(['spent', 'tell']);
    late.phase = 'live';
    expect(hits(f, SAFETY * TWO)).toBe(0);
    expect([late.seen, late.phase]).toEqual(['spent', 'live']);
    expect(f.state.stats.hitsTaken).toBe(1);
  });

  it('(5) with no groupUntil the cast stays spent while a hazard of it stands live on the floor, spent by the word or not, and no longer', () => {
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const beam = seen(f, { group });
    expect(strike(f)).toBe(true);
    for (let i = SAFETY; i > 0; i--) strike(f);
    // His safety is over; the beam stands on, seen: a piece of the cast laid now is spent, and lands on no tick.
    const piece = seen(f, { group });
    expect(hits(f, SAFETY + 1)).toBe(0);
    expect(piece.seen).toBe('spent');
    // The maker ends them: from the first tick on which no live hazard carries the number the cast is whole.
    beam.phase = 'spent';
    piece.phase = 'spent';
    expect(strike(f)).toBe(false);
    const whole = seen(f, { group });
    expect(strike(f)).toBe(true);
    expect(whole.seen).toBe('spent');
    expect(f.state.stats.hitsTaken).toBe(TWO);
  });

  it('(6) a rider\'s way out reads it as a hazard that is spent: no danger where it lies, he is where he is', () => {
    /** The answer on ground where nothing is laid and nothing hurts: his own place, now, standing. */
    const open = (f: Fixture): unknown => ({ place: { x: f.state.rider.pos.x, y: f.state.rider.pos.y }, at: f.state.clock.tick, still: true });
    const f = bed();
    const beam = seen(f);
    expect(wayOut(f.state, f.ctx, [])).not.toEqual(open(f));
    expect(strike(f)).toBe(true);
    expect(seenSpent(beam)).toBe(true);
    expect(wayOut(f.state, f.ctx, [])).toEqual(open(f));
    // The twin with no word: spent by its phase, no danger either.
    const g = bed();
    hazard(g, over(g));
    expect(wayOut(g.state, g.ctx, [])).not.toEqual(open(g));
    expect(strike(g)).toBe(true);
    expect(wayOut(g.state, g.ctx, [])).toEqual(open(g));
  });

  it('(7) when he rises it is cleared with every shot and mark, as before: its phase is spent, hurting or spent by the word', () => {
    const f = bed();
    const spent = seen(f);
    expect(strike(f)).toBe(true);
    const hurting = seen(f, {}, far(f));
    const told = seen(f, { phase: 'tell' }, far(f));
    rider.rise(f.state, f.ctx, 'revive');
    expect([spent.phase, hurting.phase, told.phase]).toEqual(['spent', 'spent', 'spent']);
  });

  it('(8) the rule writes nothing the guard faults: no word on a hazard that stays or on one that carried none', () => {
    const f = bed();
    const group = 1 + f.state.hazards.length;
    const beam = seen(f, { group });
    const pool = hazard(f, over(f), 'Hit', { once: false, group });
    const plain = hazard(f, far(f), 'Hit', { group });
    expect(strike(f)).toBe(true);
    for (let i = SAFETY * TWO; i > 0; i--) strike(f);
    expect(seenStrays(f.state.hazards)).toEqual([]);
    expect([beam.seen, pool.seen, plain.seen]).toEqual(['spent', undefined, undefined]);
    expect(pool.phase).toBe('live');
  });
});
