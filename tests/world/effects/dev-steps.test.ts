// THE STILLS TOOL TAKES ONE PICTURE A STEP, ALSO THROUGH A STAND OF THE WORLD'S TICK (the keeper's row O3486, Dec 12, 2026;
// src/world/effects/dev/steps.ts). WHY: the flash measure of rows O2983 with O3022 draws the 180 steps in a row on which a stored ride
// reported the most events, one picture a step (still.mjs, --guide). On the stored ride of Borderland Keep level 5 that stretch holds a
// hand of cards: the world's tick stands still for 20 steps, the page rode to a step "world tick by world tick", so the step asked
// inside the stand was never reached and the job ended red at its 118th picture (floor reader 3's ride of Dec 12, 2026, 9:16 PM MT, on
// main 02dfdff0: "step 38878 was not reached (reached, step 38898, tick 37802)"). A stand is part of the ride a player sees: each of
// its steps is a step of the stretch and gets its picture.
import { describe, expect, it, vi } from 'vitest';
import { toTheStep } from '../../../src/world/effects/dev/steps';
import type { Rode } from '../../../src/world/effects/dev/steps';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

// This file's own ride, none of the game's: the world's tick after each step played. Where the tick does not rise the world stands (a
// hand of cards is open). Twelve steps; the stand is the four steps after the fifth.
const STAND_FROM = 6;
const STAND_STEPS = 4;
const TICK_AFTER: readonly number[] = [1, 2, 3, 4, 5, 5, 5, 5, 5, 6, 7, 8];
const STEPS = TICK_AFTER.length;
const ENDED = 'runOver';

function ride(tickAfter: readonly number[] = TICK_AFTER) {
  let played = 0;
  const tick = (): number => (played === 0 ? 0 : tickAfter[played - 1]!);
  const rode = (end: string): Rode => ({ end, tick: tick(), step: played });
  const one = (): boolean => { if (played >= tickAfter.length) return false; played += 1; return true; };
  return {
    now: (): Rode => rode('reached'),
    toTick: (t: number): Rode => { while (tick() < t) if (!one()) return rode(ENDED); return rode('reached'); },
    on: (n: number): Rode => { for (let i = 0; i < n; i++) if (!one()) return rode(ENDED); return rode('reached'); },
  };
}

describe('the dev page rides to a step of the rules', () => {
  it('this file\'s ride holds the stand it says: the world\'s tick stands for four steps', () => {
    const stood = TICK_AFTER.filter((t, i) => i > 0 && t === TICK_AFTER[i - 1]).length;
    expect(stood).toBe(STAND_STEPS);
    expect(TICK_AFTER[STAND_FROM - 1]).toBe(TICK_AFTER[STAND_FROM - 2]);
  });

  it('where the world\'s tick rises with every step, each step asked is the step reached', () => {
    const r = ride([1, 2, 3, 4, 5, 6]);
    for (let s = 1; s <= 6; s++) expect(toTheStep(r, s)).toEqual({ end: 'reached', tick: s, step: s });
  });

  it('through a stand of the world\'s tick every step asked is the step reached: one picture a step, the stand\'s steps too', () => {
    const r = ride();
    const reached: number[] = [], ticks: number[] = [];
    for (let s = 1; s <= STEPS; s++) { const got = toTheStep(r, s); expect(got.end).toBe('reached'); reached.push(got.step); ticks.push(got.tick); }
    expect(reached).toEqual(TICK_AFTER.map((_, i) => i + 1));
    expect(ticks).toEqual(TICK_AFTER);
  });

  it('a step asked from afar that lies inside a stand is reached, not the first step after the stand', () => {
    const inside = STAND_FROM + 1;
    expect(toTheStep(ride(), inside)).toEqual({ end: 'reached', tick: TICK_AFTER[inside - 1], step: inside });
  });

  it('a step already played plays nothing on', () => {
    const r = ride();
    toTheStep(r, 3);
    expect(toTheStep(r, 2)).toEqual({ end: 'reached', tick: 3, step: 3 });
  });

  it('a ride that ends before the step says its end and the step it reached: no step is passed off as reached', () => {
    const got = toTheStep(ride(), STEPS + 3);
    expect(got.end).toBe(ENDED);
    expect(got.step).toBe(STEPS);
  });

  // THE KEEPER'S ROW O4472 (Dec 17, 2026). The ride above plays nothing on where it is asked for no step or for fewer, and its `now`
  // never says an end: so the cases above stay green where `toTheStep` asks the ride on although no step lacks, or although the ride
  // has said its end. The ride below plays nothing: it writes down what it was ASKED, and each case holds that it was asked nothing.
  function asking(at: Rode) {
    const asked: number[] = [];
    return { asked, now: (): Rode => at, on: (steps: number): Rode => { asked.push(steps); return at; } };
  }

  it('a step already played, and the step the ride stands at, ask the ride for nothing', () => {
    const r = asking({ end: 'reached', tick: TICK_AFTER[STAND_FROM - 1]!, step: STAND_FROM });
    toTheStep(r, STAND_FROM - 1); toTheStep(r, STAND_FROM);
    expect(r.asked).toEqual([]);
  });

  it('a ride that has said its end is asked for nothing more, though steps lack', () => {
    const r = asking({ end: ENDED, tick: TICK_AFTER[STEPS - 1]!, step: STEPS });
    toTheStep(r, STEPS + STAND_STEPS);
    expect(r.asked).toEqual([]);
  });
});
