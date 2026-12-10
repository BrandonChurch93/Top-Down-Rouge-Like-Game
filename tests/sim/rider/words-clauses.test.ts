// A HAZARD'S WORDS: the clauses the sweep of Dec 9, 2026 found with no test (the lead's order rf10 of 6:02 AM
// MT, OWED O2269; work/reports/rider_field_builder.md, batch W). One clause, one test, each seen red on its
// own throwaway change of src/sim/rider/words.ts; the file itself is not moved. The contract's lines:
// src/sim/contract/types.ts, Hazard: H3 (`again`: "how a hazard that stays lands again; read only where
// `once` is false ... The rider keeps both memories in his own part") and the line over the three words
// ("every field below is optional, and absent reads as the hazard read before it"); src/sim/rider/words.ts
// l.8 ("They are there only while they hold something").
// No expected number is typed: the times are the safety's (safety_after_hit_s) and sums of it, and what he
// would do with no word is struck beside him.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, Shape } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const HURT = settingNumber('rider_hurt_radius_L');
/** A clock longer than his safety, so that the clock and not the safety is what holds a hit back. */
const EVERY = SAFETY * TWO + 1;
/** A place far off every shape laid over his start. */
const FAR = HURT * TWO * TWO * TWO;

/** A rider with a pool that the test's hits cannot empty, at tick 1 (as tests/sim/rider/words.test.ts). */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.build.derived.maxHp = f.state.rider.maxHp + SAFETY * SAFETY * classDamage(f.state, f.ctx, 'Hit');
  rider.regen(f.state, f.ctx);
  f.state.clock.tick = 1;
  return f;
}
const at = (x: number): Shape => ({ kind: 'circle', x, y: 0, r: HURT });
/** A pool: a hazard that stays. A shot: one spent by its first landed hit. */
const pool = (f: Fixture, more: Partial<Hazard>, x = f.state.rider.pos.x): Hazard => hazard(f, at(x), 'Hit', { once: false, ...more });
const shot = (f: Fixture, more: Partial<Hazard>, x = f.state.rider.pos.x): Hazard => hazard(f, at(x), 'Hit', { once: true, ...more });
/** Step 10 on this tick, and the next tick. Gives true when a hit landed in it. */
function strike(f: Fixture): boolean {
  const before = f.state.stats.hitsTaken;
  rider.takeHits(f.state, f.ctx);
  f.state.clock.tick += 1;
  return f.state.stats.hitsTaken > before;
}
/** The ticks, counted from the first, at which a hit landed in so many ticks of step 10. */
function landings(f: Fixture, ticks: number): number[] {
  const landed: number[] = [];
  for (let i = 0; i < ticks; i++) if (strike(f)) landed.push(i);
  return landed;
}
const words = (f: Fixture): unknown => (f.state.rider.own as { words?: unknown }).words;
function jump(f: Fixture, x: number): void {
  f.state.rider.pos.x = x;
  f.state.rider.prev.x = x;
}

describe('`again` is read only where `once` is false (types.ts, H3)', () => {
  it('W36: a shot that carries { every } and lands starts no clock: nothing is kept of it, and the state\'s hash is the hash of the same shot with no word', () => {
    const run = (word: boolean): { own: unknown; hash: string | number; landed: boolean } => {
      const f = bed();
      shot(f, word ? { again: { every: EVERY } } : {});
      const landed = strike(f);
      // The shot is spent in both; the clean-up of the enemies takes it out.
      f.state.hazards = [];
      return { own: words(f), hash: hashState(f.state), landed };
    };
    expect(run(false).landed).toBe(true);
    expect(run(true).landed).toBe(true);
    expect(run(true).own).toBeUndefined();
    expect(run(true).hash).toBe(run(false).hash);
  });

  it('W29: a shot that carries { every } is not held back by its cast\'s running clock: it lands on the tick the same shot with no word lands', () => {
    // A pool of the cast lands and starts the cast's clock; the cast itself is spent no longer than his safety.
    const run = (word: boolean): { first: boolean; held: number[]; second: number[]; phase: string } => {
      const f = bed();
      const group = 1 + f.state.hazards.length;
      const groupUntil = f.state.clock.tick + SAFETY;
      const pond = pool(f, { again: { every: EVERY }, group, groupUntil });
      const first = strike(f);
      // The pool stays over him to the end of his safety and lands no second time: its clock runs on.
      const held = landings(f, SAFETY - 1);
      // He is off the pool; a shot of the cast is laid over him on the first tick the cast is whole again,
      // with the clock still running (EVERY is longer than his safety).
      jump(f, FAR);
      expect(f.state.clock.tick).toBe(groupUntil);
      expect(f.state.clock.tick).toBeLessThan(groupUntil - SAFETY + EVERY);
      const late = shot(f, { group, groupUntil, ...(word ? { again: { every: EVERY } } : {}) }, FAR);
      const second = landings(f, TWO);
      expect(pond.phase).toBe('live');
      return { first, held, second, phase: late.phase };
    };
    const plain = run(false);
    expect(plain).toEqual({ first: true, held: [], second: [0], phase: 'spent' });
    expect(run(true)).toEqual(plain);
  });

  it('W40: a shot that carries `overlap` and touches him keeps no overlap of its cast open: the pool he left and came back to lands again as it does beside a shot with no word', () => {
    const run = (word: boolean): { first: boolean; away: boolean; shotPhase: string; back: number[] } => {
      const f = bed();
      const group = 1 + f.state.hazards.length;
      // The cast is spent for the tick of the hit alone, so that the shot of the next tick is whole.
      const groupUntil = f.state.clock.tick + 1;
      pool(f, { again: 'overlap', group, groupUntil });
      const lone = shot(f, { group, groupUntil, ...(word ? { again: 'overlap' as const } : {}) }, FAR);
      const first = strike(f);
      // (The shot of the cast, elsewhere, was spent with the hit: one that is whole is laid in its place.)
      expect(lone.phase).toBe('spent');
      const whole = shot(f, { group, groupUntil, ...(word ? { again: 'overlap' as const } : {}) }, FAR);
      // He leaves the pool for a tick and stands on the shot, within his safety: the touch is turned away.
      jump(f, FAR);
      const away = strike(f);
      const shotPhase = whole.phase;
      // Back in the pool: the overlap he left is over, so the pool lands once his safety is.
      jump(f, 0);
      const back = landings(f, SAFETY * TWO);
      return { first, away, shotPhase, back };
    };
    const plain = run(false);
    expect(plain).toEqual({ first: true, away: false, shotPhase: 'live', back: [SAFETY - TWO] });
    expect(run(true)).toEqual(plain);
  });
});

describe('the memories are there only while they hold something (src/sim/rider/words.ts l.8; types.ts, H3)', () => {
  it('W27: a clock of { every } that has run leaves nothing: his own part and the state\'s hash are those of the same ride with no word', () => {
    const run = (word: boolean): { own: unknown; kept: unknown; hash: string | number } => {
      const f = bed();
      const h = pool(f, word ? { again: { every: EVERY } } : {});
      expect(strike(f)).toBe(true);
      const kept = words(f);
      // The pool ends under him; the clock runs out with nothing to hold back.
      h.phase = 'spent';
      for (let i = EVERY; i > 0; i--) expect(strike(f)).toBe(false);
      f.state.hazards = [];
      return { own: words(f), kept, hash: hashState(f.state) };
    };
    // The bed: with the word the clock is kept while it runs.
    expect(run(true).kept).toBeDefined();
    expect(run(false).kept).toBeUndefined();
    expect(run(true).own).toBeUndefined();
    expect(run(true).hash).toBe(run(false).hash);
  });
});
