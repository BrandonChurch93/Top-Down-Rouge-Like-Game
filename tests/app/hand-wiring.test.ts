// THE PAGE PLAYS THE LEVEL UP MOMENT (kit/addenda/037, rules 9, 10 and 12; the lead's order of Dec 6, 2026,
// 10:11 AM MT, after the cards and chests builder's measure on T52's second head: "THE PAGE PLAYS NO PART OF
// THE LEVEL UP MOMENT ... the hand stands whole in one picture and is gone in one picture; the page's gate is
// the rules' 0.35 s alone and not the app's 0.80 s ... YOUR ROWS: THE WIRING (the page imports the moment and
// counts it in the steps of the page's loop), the dim's coming and lift, ... the app's gate (live presses
// alone; a stored ride's presses play as recorded) ... BOUND: no stored ride's hash moves").
//
// WHAT IS HELD HERE, on the app's core as the page makes it (src/app/core.ts, `handMoment: true`; src/app/game.ts
// gives that word where the page runs by its own loop):
//  - THE ENTRANCE: from the step a hand opens the app counts a step a call; it holds the rules for the
//    moment's length less their own guard and then lets the guard run (src/app/hand-moment/index.ts, the ONE
//    MAIL of rule 10), so the hand's first press is taken `level_up_input_opens_s` after its first step.
//  - THE DIM (the wiring's own share on the run's words, `RunFacts.handMoment.parts.field`): whole on the
//    hand's first step, never rising through the entrance, at `level_up_field_light` from `level_up_dim_s` on;
//    never falling through the choice.
//  - THE GATE: a press of the hand before the gate opens is not taken; none is taken through the choice,
//    Pause neither (rule 12: "no other press is taken meanwhile").
//  - THE CHOICE: the rules are held `level_up_choice_s` with the hand as it stood, and take the pick then.
//  - A STORED RIDE: the live ride's own file, played back on a page that counts the moment and on one that
//    counts none, reaches the live ride's hash on both, with its inputs as they were; the counting page shows
//    every step of the entrance and of the choice once.
//  - NO WORD, NO MOMENT: a core made without the word counts none (a still's page, a tool): the hand stands
//    at rest and is pressed when the rules' guard is over, as before.
// Every length is read from the moment's own reader (src/app/hand-moment/data.ts); no number of the game is
// typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { momentData, partsData } from '../../src/app/hand-moment/data';
import { holds } from '../../src/app/hand-moment/index';
import { ticksOf } from '../../src/sim/contract/index';
import type { HandOverlay } from '../../src/sim/contract/index';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import { SEED, stepTo, windowOf } from './helpers';

/** Shares: the whole. A unit, no number of the game. */
const WHOLE = 1;
const HAND = 'level_up';
const FIRST_CARD = 'card:0';
const OTHER_CARD = 'card:1';

const page = (moment: boolean): Core => createCore({ window: windowOf('wide'), seed: SEED, ...(moment ? { handMoment: true } : {}) });
const momentOf = (core: Core): HandMomentNow | null => core.ui().handMoment ?? null;
const handOf = (core: Core): HandOverlay => {
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error(`No hand is open: ${JSON.stringify(overlay)}`);
  return overlay;
};
const gate = (core: Core): number => core.state()!.run.gateTick;
/** The rules' steps a ride has taken (ReplayFile.steps: "How many times step() was called"). */
const rulesSteps = (core: Core): number => core.replay()!.steps;

interface Ridden { core: Core; entrance: number[]; choice: number[]; pageSteps: number }

/**
 * A live ride on a page that counts the moment: to its first hand, through the entrance, the first card
 * pressed on the step the gate opens, through the choice, and one step past the pick. What it asserts on the
 * way is the entrance, the gate and the choice; it answers the field's light step by step.
 */
function ride(): Ridden {
  const core = page(true);
  const data = momentData();
  const opens = ticksOf(data.inputOpensS);
  const held = holds(data, false);
  core.act('menu.title.ride');
  let pageSteps = stepTo(core, HAND);
  expect(core.state()!.xp.handQueue.length, 'the first hand of this ride has none waiting behind it (a chain plays a swap, not a choice)').toBe(0);
  const from = gate(core);
  const first = momentOf(core);
  expect(first, 'the step that opened the hand is the entrance\'s step 0').toMatchObject({ name: 'entrance', step: 0, steps: opens, before: null, by: null, chosen: null });
  const entrance = [first!.parts.field];
  for (let step = 1; step < opens; step++) {
    expect(core.act(FIRST_CARD), `a press on step ${step - 1} of the entrance is not taken`).toBe('none');
    expect(core.step()).toBe(true);
    pageSteps += 1;
    expect(momentOf(core), `page step ${step} of the entrance`).toMatchObject({ name: 'entrance', step, steps: opens });
    // The rules are held for the entrance less their guard, and then the guard runs.
    expect(gate(core), `the rules' gate on page step ${step}`).toBe(from + Math.max(0, step - held.entrance));
    entrance.push(momentOf(core)!.parts.field);
  }
  expect(core.step()).toBe(true);
  pageSteps += 1;
  expect(momentOf(core), 'the gate opens: the hand at rest').toMatchObject({ name: 'rest', step: null, steps: null });
  // The rules' own guard is over by then (rule 10: "never taken before the rules' own `inputFrom`").
  expect(gate(core)).toBeGreaterThanOrEqual(handOf(core).inputFrom);
  expect(gate(core) - from).toBe(opens - held.entrance);

  const hand = structuredClone(handOf(core));
  const at = gate(core);
  expect(core.act(FIRST_CARD), 'the first press of the hand, on the step the gate opens').toBe('input');
  const choice: number[] = [];
  for (let step = 0; step < held.choice; step++) {
    expect(core.step()).toBe(true);
    pageSteps += 1;
    expect(momentOf(core), `page step ${step} of the choice`).toMatchObject({ name: 'choice', step, steps: held.choice, by: 'pick', chosen: 0 });
    expect(momentOf(core)!.before).toEqual(hand.cards);
    // The rules are held with the hand as it stood: the pick is not theirs yet.
    expect(handOf(core)).toEqual(hand);
    expect(gate(core)).toBe(at);
    expect(core.act(OTHER_CARD), 'no other card is taken in the choice').toBe('none');
    expect(core.act('pause'), 'Pause is not taken in the choice').toBe('none');
    choice.push(momentOf(core)!.parts.field);
  }
  expect(core.step()).toBe(true);
  pageSteps += 1;
  // The pick is the rules' now: this hand is gone, the ride goes on and no Pause was laid.
  expect(core.state()!.run.overlay).toBeNull();
  expect(core.state()!.run.pause).toBeNull();
  expect(momentOf(core)).toBeNull();
  expect(core.replay()!.inputs.filter((input) => input.type === 'pick')).toEqual([{ type: 'pick', position: 0, tick: at }]);
  return { core, entrance, choice, pageSteps };
}

describe('the page counts the Level Up moment in the steps of its loop', () => {
  it('the entrance holds the rules, the gate opens at level_up_input_opens_s, the choice holds them level_up_choice_s; the field dims to the setting and its light returns', () => {
    const { entrance, choice } = ride();
    const parts = partsData();
    const dim = ticksOf(parts.dimS);
    expect(entrance[0], 'the field is whole on the hand\'s first step').toBe(WHOLE);
    for (let i = 1; i < entrance.length; i++) expect(entrance[i], `the field's light on step ${i} of the entrance does not rise`).toBeLessThanOrEqual(entrance[i - 1]!);
    expect(dim).toBeLessThan(entrance.length);
    expect(entrance[dim - 1], 'one step before the dim\'s end the field is not yet at its light').toBeGreaterThan(parts.fieldLight);
    for (let i = dim; i < entrance.length; i++) expect(entrance[i], `from level_up_dim_s on (step ${i}) the field stands at level_up_field_light`).toBe(parts.fieldLight);
    expect(choice[0], 'the choice begins under the dim').toBe(parts.fieldLight);
    for (let i = 1; i < choice.length; i++) expect(choice[i], `the field's light on step ${i} of the choice does not fall`).toBeGreaterThanOrEqual(choice[i - 1]!);
    expect(choice[choice.length - 1], 'the dim has begun to lift by the choice\'s last step').toBeGreaterThan(parts.fieldLight);
  });

  it('a stored ride moves by nothing: the live ride\'s file plays to its hash on a page that counts the moment and on one that counts none, and the counting page shows the moment whole', () => {
    const live = ride();
    const file = live.core.replay()!;
    const data = momentData();
    const held = holds(data, false);
    const opens = ticksOf(data.inputOpensS);
    // The live ride took the rules' steps and the steps the moment held them.
    expect(live.pageSteps).toBe(file.steps + held.entrance + held.choice);
    for (const moment of [true, false]) {
      const again = page(moment);
      again.setPlayback(true);
      again.startRun(file.start, file.seed, file.capRow);
      again.queueInputs(file.inputs);
      const seen: string[] = [];
      let pageSteps = 0;
      while (rulesSteps(again) < file.steps) {
        expect(again.step()).toBe(true);
        pageSteps += 1;
        const now = momentOf(again);
        if (now !== null && now.step !== null) seen.push(`${now.name} ${now.step}`);
      }
      expect(again.stateHash(), `the hash of the ride played back, the moment ${moment ? 'counted' : 'not counted'}`).toBe(live.core.stateHash());
      expect(again.replay()!.inputs).toEqual(file.inputs);
      expect(pageSteps).toBe(moment ? live.pageSteps : file.steps);
      const whole = [...Array.from({ length: opens }, (_, step) => `entrance ${step}`), ...Array.from({ length: held.choice }, (_, step) => `choice ${step}`)];
      // The step that opened the hand is drawn by the step before the loop's first asking of it; every later one is seen here.
      expect(seen).toEqual(moment ? whole : []);
    }
  });
});

describe('a core given no word of the moment', () => {
  it('counts none: the hand stands at rest and its press is taken when the rules\' guard is over', () => {
    const core = page(false);
    core.act('menu.title.ride');
    stepTo(core, HAND);
    expect(momentOf(core)).toBeNull();
    const hand = handOf(core);
    const from = gate(core);
    let calls = 0;
    while (gate(core) < hand.inputFrom) {
      expect(core.act(FIRST_CARD)).toBe('none');
      core.step();
      calls += 1;
      expect(momentOf(core)).toBeNull();
    }
    // A step of the rules a call: none was held.
    expect(calls).toBeGreaterThan(0);
    expect(gate(core) - from).toBe(calls);
    expect(core.act(FIRST_CARD)).toBe('input');
    core.step();
    expect(core.state()!.run.overlay).toBeNull();
  });
});
