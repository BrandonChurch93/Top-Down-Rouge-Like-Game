// O3188: A DECISION TAKEN UP AGAIN IS GUARDED ANEW (the lead's order ct107 of Dec 11, 2026, 3:50 PM MT; the
// row by floor reader 7's walk, whose failing test tests/app/decision-taken-up-has-a-fresh-guard.test.ts
// rides the same fault through the app on every window).
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md:
//   l.123, H3: "Resume an open hand or chest at its exact decision state, with fresh input guard and only
//     unresolved choices active".
//   l.195, I6: "When visibility goes to background, save and pause live play every time; leave any open
//     decision frozen."
// THE LEAD'S RULING of the same mail: "the same fresh guard for the page that comes back from the
// background, a working pick".
// WHAT THE LOOP DOES FOR IT (src/sim/loop/sim.ts; `guardAnew` of src/sim/contract/state.ts): where a ride is
// taken up by `resumeSim`, and where the input `resume` closes a Pause, the `inputFrom` of the hand, the
// chest or the Revive prompt that stands open becomes the gate's tick of that moment and the data's
// card_input_delay_s after it. The owners of the three said yes to that write (the cards and chests
// builder and the rider and field builder, Dec 11, 2026, 3:57 PM MT) and read the word as before.
// One clause a test, on the loop's own doubles (their hand and chest take a pick whatever the guard says, so
// what is read here is the word the loop writes) and, for the refusal itself, on the real registry:
//   1. a Pause closed over an open hand, an open chest and an open Revive prompt: the guard is the gate's
//      tick of the Resume and the data's delay after it, and no other word of the decision moved;
//   2. the guard is not written where nothing closes: under a Pause that stands at a prompt of its own the
//      input `resume` closes nothing, and with no Pause standing it is nothing;
//   3. a Pause closed over no decision writes no decision;
//   4. a ride taken up with a decision open: the guard is what an opening on the last tick of the gate the
//      state has taken would have left (that tick and the data's delay after it), the one word `resumeSim`
//      writes; with none open the state is taken up as it was given;
//   5. so a state kept at the checkpoint of a hand's opening on the real registry is taken up word for
//      word (the rides of tests/sim/integration that take a save up and ride on stay equal by it);
//   6. on the real registry: the first hand of a ride, its guard run out, taken up from a copy of the state:
//      a pick at the first step is refused, and the same pick is taken when the delay has run; THE CONTROL:
//      on the ride that was not left, the same pick at the same step is taken.
// NOT HELD HERE: the app's road (the panel's RESUME, the screen of Pause: floor reader 7's file); a chest
// and the Revive prompt on the real registry (the same file, through the app); the stick and the told side
// at a Resume (exact rules l.167, "clears old input": the page's, floor reader 3's failing test
// tests/app/pause-resume-clears-old-input.test.ts); a real thumb.
// No number of the game is typed: the delay is the data's card_input_delay_s in the rules' own steps.
import { describe, expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart, hashState, resumeSim, ticksOf } from '../../../src/sim/index';
import type { Overlay, State } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/loop/index';
import { stubModules } from '../../../src/sim/contract/index';
import { TEST_SEED, TestRider, data, idle, level, ride, testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

/** Counts of the test. */
const NONE = 0;
const ONCE = 1;
/** The guard, in steps of the rules: the data's card_input_delay_s. */
const GUARD = ticksOf(data.number('card_input_delay_s'));
/** The first card of a hand. */
const FIRST = 0;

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
  idle(sim, GUARD);
  sim.state.run.overlay = { kind: 'revive', inputFrom: sim.state.run.gateTick };
  return sim;
}
const STAGES: readonly { name: string; make: () => Sim }[] = [
  { name: 'a hand', make: () => at('hand') },
  { name: 'a chest', make: () => at('chest') },
  { name: 'the Revive prompt', make: atPrompt },
];
/** The open decision, copied; the test fails where none stands. */
function open(state: State): Overlay {
  expect(state.run.overlay).not.toBeNull();
  return structuredClone(state.run.overlay!);
}

describe('exact-rules l.123, H3, "with fresh input guard": the loop guards an open decision anew where a Pause closes over it', () => {
  it('the data names a guard that is not none', () => {
    expect(GUARD).toBeGreaterThan(NONE);
  });

  for (const stage of STAGES) {
    it(`${stage.name}: left open for longer than the guard under a Pause, at the Resume its guard is the gate's tick of the Resume and the data's delay after it, and no other word of it moved`, () => {
      const sim = stage.make();
      sim.step([{ type: 'pause' }]);
      idle(sim, GUARD + ONCE);
      const before = open(sim.state);
      // THE CONTROL: under the Pause the guard stood where the opening left it, and it had run out.
      expect(before.inputFrom).toBeLessThan(sim.state.run.gateTick);
      const gate = sim.state.run.gateTick;
      sim.step([{ type: 'resume' }]);
      expect(sim.state.run.pause).toBeNull();
      expect(open(sim.state)).toEqual({ ...before, inputFrom: gate + GUARD });
    });

    it(`${stage.name}: the input \`resume\` that closes nothing writes nothing: under a Pause that stands at its own prompt, and with no Pause standing`, () => {
      const sim = stage.make();
      idle(sim, GUARD + ONCE);
      const before = open(sim.state);
      // No Pause stands.
      sim.step([{ type: 'resume' }]);
      expect(open(sim.state)).toEqual(before);
      // A Pause at its prompt: Resume is a row of Pause's own rows, and the prompt stands over them.
      sim.step([{ type: 'pause' }]);
      sim.step([{ type: 'prompt', prompt: 'leave', answer: 'ask' }]);
      sim.step([{ type: 'resume' }]);
      expect(sim.state.run.pause).not.toBeNull();
      expect(open(sim.state)).toEqual(before);
    });

    it(`${stage.name}: taken up from a copy of the state with its guard run out, its guard is the last tick of the gate the state has taken and the data's delay after it, and the state is else as it was given`, () => {
      const sim = stage.make();
      idle(sim, GUARD + ONCE);
      const kept = structuredClone(sim.state);
      const given = structuredClone(kept);
      expect(given.run.overlay!.inputFrom).toBeLessThan(given.run.gateTick);
      const taken = resumeSim(kept, sim.modules);
      given.run.overlay!.inputFrom = given.run.gateTick - ONCE + GUARD;
      expect(taken.state).toEqual(given);
    });
  }

  it('a Pause closed over no decision writes none, and a ride taken up with none open is the state as it was given', () => {
    const sim = testSim(stubModules());
    idle(sim, GUARD);
    sim.step([{ type: 'pause' }]);
    sim.step([{ type: 'resume' }]);
    expect(sim.state.run.pause).toBeNull();
    expect(sim.state.run.overlay).toBeNull();
    const kept = structuredClone(sim.state);
    const hash = hashState(kept);
    expect(resumeSim(kept, stubModules()).hash()).toBe(hash);
  });
});

describe('exact-rules l.123, H3, on the real registry: a hand taken up refuses a pick until the guard has run anew', () => {
  /** A ride of the real registry on the step its first hand opened; no ride is longer than the level. */
  function atOpening(): Sim {
    const sim = createSim(firstRideStart(), TEST_SEED, 'computer', buildModules());
    const most = ticksOf(level.lengthS);
    for (let n = NONE; n < most && sim.state.run.overlay?.kind !== 'hand' && sim.state.run.end === null; n += ONCE) sim.step();
    expect(sim.state.run.overlay?.kind).toBe('hand');
    return sim;
  }
  /** The same ride with the hand's guard run out. */
  function atRealHand(): Sim {
    const sim = atOpening();
    idle(sim, GUARD + ONCE);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    expect(sim.state.run.overlay!.inputFrom).toBeLessThan(sim.state.run.gateTick);
    return sim;
  }

  it('a state kept at the checkpoint of the hand\'s opening holds the hand open with its guard whole, and is taken up word for word', () => {
    const kept = atOpening().saved();
    expect(kept.run.overlay?.kind).toBe('hand');
    expect(kept.run.overlay!.inputFrom).toBe(kept.run.gateTick - ONCE + GUARD);
    const given = structuredClone(kept);
    expect(resumeSim(kept, buildModules()).state).toEqual(given);
  });

  it('THE CONTROL: on the ride that was not left, the pick is taken at once', () => {
    const sim = atRealHand();
    sim.step([{ type: 'pick', position: FIRST }]);
    expect(sim.state.run.overlay?.kind).not.toBe('hand');
  });

  it('taken up from a copy of the state: the pick at the first step is refused, and the same pick is taken when the delay has run', () => {
    const sim = atRealHand();
    const taken = resumeSim(structuredClone(sim.state), buildModules());
    taken.step([{ type: 'pick', position: FIRST }]);
    expect(taken.state.run.overlay?.kind).toBe('hand');
    idle(taken, GUARD);
    expect(taken.state.run.overlay?.kind).toBe('hand');
    taken.step([{ type: 'pick', position: FIRST }]);
    expect(taken.state.run.overlay?.kind).not.toBe('hand');
  });

  it('a Pause closed over it: the pick at the step after the Resume is refused, and the same pick is taken when the delay has run', () => {
    const sim = atRealHand();
    sim.step([{ type: 'pause' }]);
    idle(sim, GUARD + ONCE);
    sim.step([{ type: 'resume' }]);
    sim.step([{ type: 'pick', position: FIRST }]);
    expect(sim.state.run.overlay?.kind).toBe('hand');
    idle(sim, GUARD);
    sim.step([{ type: 'pick', position: FIRST }]);
    expect(sim.state.run.overlay?.kind).not.toBe('hand');
  });
});
