// O3540: THE GUARD LAID ANEW IS THE PLAYER'S, AS AT AN OPENING (the keeper's row of Dec 13, 2026, 12:04 AM MT;
// seen by the rider and field builder, his mail of Dec 13, 2026, 12:09 AM MT).
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md l.123, H3: "Resume an open hand or chest at its exact decision
//   state, with fresh input guard". game-plan/GAME-PLAN-settings.md l.58: Card input delay is the player's to
//   set, saved with the account.
// THE CONTRACT'S OWN SENTENCE (src/sim/contract/state.ts, guardAnew): the `inputFrom` of the open decision
//   "becomes what an opening on the gate's tick `from` would have left".
// WHAT AN OPENING LEAVES since row O3146 (fault 46): the hand and the chest guard by the PLAYER'S number,
//   `optionNumber(state, data, 'cardInputDelayS')` (src/sim/cards/index.ts, src/sim/chests/index.ts); where he
//   gave none that is the data's card_input_delay_s. The Revive prompt guards by the GREATER of the data's
//   number and the player's (the lead's rf72, a working pick; the keeper's row O3164; the rider and field
//   builder's cure of that row, his own head).
// THE FAULT: guardAnew laid the data's number for all three, whatever the player gave: a player at a longer
//   delay got a shorter guard at a Resume than at the opening, and a player at none got a guard he had not
//   asked for.
// One clause a test, on the loop's own doubles (their hand and chest take a pick whatever the guard says, so
// what is read here is the word the loop writes), for a hand, a chest and the Revive prompt, at each number
// of the player's:
//   1. a Pause closed over the open decision: the guard is the gate's tick of the Resume and the player's
//      delay after it (the prompt: the greater of his and the data's), and no other word of it moved;
//   2. a ride taken up by `resumeSim` with the decision open: the guard is the last tick of the gate the
//      state has taken and the same delay after it, and the state is else as it was given;
//   3. THE CONTROL: where the player gave no number, the delay is the data's, at a Resume and at a take-up.
// NOT HELD HERE: the openings themselves (the cards', the chests' and the rider's own tests); the app's road;
// `resumeRide` (it calls the same write on the same tick as `resumeSim`: src/sim/loop/sim.ts).
// No number of the game is typed: the player's numbers are the data's card_input_delay_s halved, doubled,
// and none.
import { describe, expect, it } from 'vitest';
import { optionNumber, resumeSim, ticksOf } from '../../../src/sim/index';
import type { Overlay, State } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/loop/index';
import { stubModules } from '../../../src/sim/contract/index';
import { TestRider, data, idle, ride, testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = 2;
/** The player's number by its name, and the data's start value of it, in seconds. */
const DELAY = 'cardInputDelayS';
const START_S = data.number('card_input_delay_s');
/** The numbers a player gives here, in seconds: a shorter one, a longer one, and none at all. */
const GIVEN: readonly { name: string; s: number }[] = [
  { name: 'half the data\'s delay', s: START_S / TWO },
  { name: 'twice the data\'s delay', s: START_S * TWO },
  { name: 'no delay', s: NONE },
];
/** The longest guard of this file, in steps: no wait here is shorter than it. */
const LONGEST = ticksOf(START_S * TWO);

type Kind = 'hand' | 'chest' | 'revive';
/** The delay an opening of that kind leaves, in steps, for a player's number in seconds. */
function delayOf(kind: Kind, s: number): number {
  return ticksOf(kind === 'revive' ? Math.max(START_S, s) : s);
}

/** A ride of the doubles at its first decision of a kind, with nothing waiting behind it. */
function at(kind: 'hand' | 'chest'): Sim {
  const sim = testSim();
  ride(sim, new TestRider(), (state) => state.run.overlay?.kind === kind && state.xp.handQueue.length === NONE && state.field.touchedChests.length === NONE);
  expect(sim.state.run.overlay?.kind).toBe(kind);
  return sim;
}
/** A quiet ride of the stubs with the Revive prompt laid open by the test's hand, its guard at the gate's tick. */
function atPrompt(): Sim {
  const sim = testSim(stubModules());
  idle(sim, LONGEST);
  sim.state.run.overlay = { kind: 'revive', inputFrom: sim.state.run.gateTick };
  return sim;
}
const STAGES: readonly { name: string; kind: Kind; make: () => Sim }[] = [
  { name: 'a hand', kind: 'hand', make: () => at('hand') },
  { name: 'a chest', kind: 'chest', make: () => at('chest') },
  { name: 'the Revive prompt', kind: 'revive', make: atPrompt },
];
/** The open decision, copied; the test fails where none stands. */
function open(state: State): Overlay {
  expect(state.run.overlay).not.toBeNull();
  return structuredClone(state.run.overlay!);
}

/** The decision under a Pause, the player's number given there (or none given), the guard of its opening run out. */
function paused(stage: { make: () => Sim }, s?: number): Sim {
  const sim = stage.make();
  sim.step([{ type: 'pause' }]);
  if (s !== undefined) {
    sim.step([{ type: 'options', [DELAY]: s }]);
    // The witness: the player's number stands as given.
    expect(optionNumber(sim.state, data, DELAY)).toBe(s);
  }
  idle(sim, LONGEST + ONCE);
  expect(open(sim.state).inputFrom).toBeLessThan(sim.state.run.gateTick);
  return sim;
}

describe('O3540, exact-rules l.123, H3: the guard laid anew at a Resume and at a take-up is the delay an opening leaves, by the player\'s number', () => {
  it('the witness: the data names a delay that is not none, so that its half, its double and none are three delays', () => {
    expect(ticksOf(START_S)).toBeGreaterThan(NONE);
    expect(new Set(GIVEN.map((g) => ticksOf(g.s))).size).toBe(GIVEN.length);
    for (const g of GIVEN) expect(ticksOf(g.s)).not.toBe(ticksOf(START_S));
  });

  for (const stage of STAGES) {
    for (const g of GIVEN) {
      it(`${stage.name}, the player at ${g.name}: a Pause closed over it guards it by the gate's tick of the Resume and the opening's delay after it, no other word moved`, () => {
        const sim = paused(stage, g.s);
        const before = open(sim.state);
        const gate = sim.state.run.gateTick;
        sim.step([{ type: 'resume' }]);
        expect(sim.state.run.pause).toBeNull();
        expect(open(sim.state)).toEqual({ ...before, inputFrom: gate + delayOf(stage.kind, g.s) });
      });

      it(`${stage.name}, the player at ${g.name}: taken up from a copy of the state, its guard is the last tick of the gate taken and the opening's delay after it, the state else as given`, () => {
        const sim = paused(stage, g.s);
        const kept = structuredClone(sim.state);
        const given = structuredClone(kept);
        const taken = resumeSim(kept, sim.modules);
        given.run.overlay!.inputFrom = given.run.gateTick - ONCE + delayOf(stage.kind, g.s);
        expect(taken.state).toEqual(given);
      });
    }

    it(`${stage.name}, THE CONTROL, the player gave no number: the delay is the data's, at a Resume and at a take-up`, () => {
      const sim = paused(stage);
      expect(sim.state.options?.[DELAY]).toBeUndefined();
      const kept = structuredClone(sim.state);
      const given = structuredClone(kept);
      const taken = resumeSim(kept, sim.modules);
      given.run.overlay!.inputFrom = given.run.gateTick - ONCE + ticksOf(START_S);
      expect(taken.state).toEqual(given);
      const before = open(sim.state);
      const gate = sim.state.run.gateTick;
      sim.step([{ type: 'resume' }]);
      expect(open(sim.state)).toEqual({ ...before, inputFrom: gate + ticksOf(START_S) });
    });
  }
});
