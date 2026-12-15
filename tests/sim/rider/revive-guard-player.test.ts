// ROW O3164 OF THE KEEPER'S LIST: THE REVIVE PROMPT'S GUARD AND THE PLAYER'S ROW "CARD INPUT DELAY".
//
// THE PLAN. game-plan/STORES.md l.637, of the prompt: "the input guard of the card hands applies, so a press
// meant for the fight starts nothing". game-plan/GAME-PLAN-settings.md l.58 is the player's row
// `card_input_delay_s` of that guard ("Guard delay after a hand opens, rerolls or refills before a card
// commit is accepted", with its choices, nothing among them); l.18: "Every setting takes effect immediately
// without restarting a run". No line says what the prompt's guard is where the player set the hand's to
// nothing or under the data's number (game-plan/GAME-PLAN-exact-rules.md l.123, H3, has "with fresh input
// guard" and no length).
// THE KIT, which goes before the plan: kit/addenda/037-level-up-is-a-moment.md, rule 10 (l.136):
// "`card_input_delay_s` stays 0.35 s: it is the rules' guard of the hand, of a chest's decisions and of the
// revive prompt, and a longer value would hold all three." So the prompt's guard IS the hand's, by the
// kit's own word, and a longer value holds the prompt too: the upper half of the ruling below. Of a
// player's row UNDER the data's number no addendum has a word (floor reader 7's search of 001 to 052,
// Dec 13, 2026, STATED): the lower half is the lead's working pick alone.
//
// THE RULING, a working pick of the lead where the plan has no line (his rf72 of Dec 11, 2026, by the
// keeper's row): the prompt's guard is THE GREATER of the data's `card_input_delay_s` and the player's row.
// A player who sets the row longer has the longer guard at his fall too; one who sets it shorter, or to
// nothing, keeps the data's guard there, so that a press meant for the fight starts nothing (l.637).
//
// WHAT STOOD BEFORE THIS FILE. The cure of row O3146 (fault 46) turned the hand's and the chest's guards to
// the player's number (the contract's `optionNumber`); the prompt's guard read the data's number alone
// (src/sim/rider/index.ts, promptGuard), whatever the player chose. ./life.test.ts holds the guard at the
// data's number on a fixture, for a run that gave none. tests/app/revive-guard-look.test.ts and
// tests/ui/binders/revive-guard-look.test.ts hold the LOOK of the two buttons inside the guard and read its
// length from the state: none of the three names the length where the player chose one.
// THE RED of this file, before the cure: clauses (2), (3), (5) and (6) at each value of the plan's row that
// is over the data's number.
//
// WHAT IS RIDDEN. The real loop with the registry's own modules (clause (1)), the first level, the bed's
// two seeds. The knight's fall is by this test's hand (his health set to nothing after the level's first
// step, with a charge left), as ./death-moment.test.ts has it: what he dies of is no matter here.
//
// One clause a test:
//   (1) the modules are the real ones; the plan's row holds a value over the data's number and one under
//       it, so that both halves of "the greater" are ridden;
//   (2) at each value of the plan's row, the prompt of a fall opens its guard by the greater of that value
//       and the data's number, counted from the gate's tick of the lethal step;
//   (3) at each value, a press of RISE AGAIN on every step inside that guard is refused (he lies, the
//       prompt stands, the charge is whole), and the same press on the first step past it raises him;
//   (4) a run that gave no value rides on the data's number;
//   (5) a value changed inside a run holds at the next prompt that opens (GAME-PLAN-settings.md l.18), at
//       each value of the plan's row;
//   (6) at each value, a press of FALL on every step inside that guard ends no run (he lies, the prompt
//       stands, the charge is whole), and the same press on the first step past it ends the run by his
//       death: the half of the harm that ends the run (floor reader 7's reading of Dec 13, 2026);
//   (7) a value changed while a prompt STANDS open does not move that prompt's guard: the rules hold the
//       new number (so the next prompt would be guarded by it), the standing prompt keeps the word it
//       opened with, a press inside it is still refused and the first press past it raises him. The
//       contract's own word for the hand and the chest is the ground (src/sim/contract/inputs.ts, the input
//       `options`: "a hand, a reroll, a refill or a chest's decision that begins after it is guarded by
//       it"); the prompt is read the same way, by the same input and with no Pause over it. At each value
//       of the plan's row. (My own piece by rule 24 (6), the keeper's yes of Dec 13, 2026, 12:08 AM MT.)
//
// NOT HELD HERE: the hand's and the chest's guards (tests/sim/cards/, tests/sim/chests/player-delay.test.ts,
// their owners'); the look of the buttons (the two files named above); the guard a Resume or a ride taken up
// lays anew on a prompt that stands open (the contract's `guardAnew`; the keeper's row O3540, the contract
// builder's); the teeth of clause (7), which lie in the loop's taking of the input `options` and in no file
// of the rider (it is seen green alone).
//
// None of these is a clause of the view: each is ridden at the data's own start of the view and at a view
// of 1 BY NAME (ZOOM_NONE). No number of the game is typed here: the values are the plan's own row (read
// from the carried table by ../cards/player-delay), the data's number and the charges are settings, and
// the ticks are the rules' own `ticksOf`.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { MODULE_NAMES, ZOOM_NONE, buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, Sim, SimEvent } from '../../../src/sim/index';
import { BY_DATA, changed, chosen, planValues } from '../cards/player-delay';
import { BED_SEEDS, realModules, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from './ride-limit';

// Every test of this file rides the real loop: its time limit is that kind's (./ride-limit.ts), not vitest's own.
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const NONE = 0;
const CHARGES = settingNumber('revive_charges');
const VALUES = planValues();

const RISE: InputBody = { type: 'prompt', prompt: 'revive', rise: true };
const FALL: InputBody = { type: 'prompt', prompt: 'revive', rise: false };
/** The road of a run that ends by his death (src/sim/contract: the event `runEnded` and the run's end). */
const DEATH = 'death';

/** The roads of the runs a step's events end: none while he lies at the prompt. */
const ended = (events: readonly SimEvent[]): string[] => events.flatMap((e) => (e.type === 'runEnded' ? [e.route] : []));

/** The two rows of the view these clauses are ridden at: none of them is a clause of the view. */
const VIEWS: readonly (readonly [string, Partial<RunStart>])[] = [
  ['the data\'s own start of the view', {}],
  ['a view of 1, by name (ZOOM_NONE)', { fieldZoomStart: ZOOM_NONE }],
];

/** The guard the ruling gives a player of this value, in ticks of the gate; null: a run that gave none. */
const guardOf = (seconds: number | null): number => ticksOf(seconds === null ? BY_DATA : Math.max(seconds, BY_DATA));

/** A run of the first level on the real loop, with a charge to rise by; `seconds` is the player's value at its start. */
function ride(seed: number, view: Partial<RunStart>, seconds: number | null): Sim {
  const options = seconds === null ? {} : { options: { ...start.options, ...chosen(seconds) } };
  const begun: RunStart = { ...start, ...view, ...options, purchases: { ...start.purchases, revive: true } };
  return createSim(begun, seed, 'computer', buildModules());
}

const has = (events: readonly SimEvent[], type: SimEvent['type']): boolean => events.some((e) => e.type === type);

/** A fall by the test's hand: the prompt it opens, and the gate's tick of the lethal step. */
function fall(sim: Sim): { gate: number; inputFrom: number } {
  const state = sim.state;
  state.rider.reviveLeft = CHARGES;
  state.rider.hp = NONE; // the test's hand: the hit that took the last of his health
  const gate = state.run.gateTick;
  const report = sim.step();
  expect(has(report.events, 'revivePrompt')).toBe(true);
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'revive') throw new Error(`No revive prompt stands after the lethal step: ${JSON.stringify(overlay)}`);
  return { gate, inputFrom: overlay.inputFrom };
}

describe('row O3164: the Revive prompt\'s guard is the greater of the data\'s number and the player\'s row, on the real loop', () => {
  it('(1) the modules are the real ones, and the plan\'s row holds a value over the data\'s number and one under it', () => {
    expect(realModules()).toEqual([...MODULE_NAMES]);
    expect(CHARGES).toBeGreaterThan(NONE);
    expect(VALUES.filter((v) => v > BY_DATA).length).toBeGreaterThan(NONE);
    expect(VALUES.filter((v) => v < BY_DATA).length).toBeGreaterThan(NONE);
    expect(VALUES).toContain(BY_DATA);
  });

  for (const [viewName, view] of VIEWS) {
    for (const seed of BED_SEEDS) {
      for (const seconds of VALUES) {
        const told = `at ${viewName}, seed ${seed}, the player's row at ${seconds} s`;

        it(`(2) ${told}: the prompt of a fall opens its guard by the greater of that value and the data's number`, () => {
          const sim = ride(seed, view, seconds);
          sim.step();
          const { gate, inputFrom } = fall(sim);
          expect(inputFrom - gate).toBe(guardOf(seconds));
        });

        it(`(3) ${told}: RISE AGAIN is refused on every step inside that guard and taken on the first step past it`, () => {
          const sim = ride(seed, view, seconds);
          const state = sim.state;
          sim.step();
          const { gate } = fall(sim);
          const end = gate + guardOf(seconds);
          // The gate has counted the lethal step itself: the steps left inside the guard are pressed one by one.
          const inside = end - state.run.gateTick;
          expect(inside).toBeGreaterThan(NONE);
          let refused = NONE;
          while (state.run.gateTick < end) {
            const report = sim.step([RISE]);
            expect(has(report.events, 'revived')).toBe(false);
            expect(report.worldTick).toBe(false);
            expect(state.run.overlay?.kind).toBe('revive');
            expect(state.rider.hp).toBe(NONE);
            expect(state.rider.reviveLeft).toBe(CHARGES);
            refused++;
          }
          expect(refused).toBe(inside);
          const report = sim.step([RISE]);
          expect(has(report.events, 'revived')).toBe(true);
          expect(state.rider.hp).toBeGreaterThan(NONE);
          expect(state.run.overlay).toBeNull();
        });

        it(`(6) ${told}: FALL is refused on every step inside that guard and ends the run on the first step past it`, () => {
          const sim = ride(seed, view, seconds);
          const state = sim.state;
          sim.step();
          const { gate } = fall(sim);
          const end = gate + guardOf(seconds);
          const inside = end - state.run.gateTick;
          expect(inside).toBeGreaterThan(NONE);
          let refused = NONE;
          while (state.run.gateTick < end) {
            const report = sim.step([FALL]);
            expect(ended(report.events)).toEqual([]);
            expect(state.run.end).toBeNull();
            expect(state.run.overlay?.kind).toBe('revive');
            expect(state.rider.reviveLeft).toBe(CHARGES);
            refused++;
          }
          expect(refused).toBe(inside);
          const report = sim.step([FALL]);
          expect(ended(report.events)).toEqual([DEATH]);
          expect(state.run.end?.route).toBe(DEATH);
          expect(state.rider.reviveLeft).toBe(CHARGES);
        });

        it(`(7) ${told}, chosen while the prompt stands: that prompt's guard does not move`, () => {
          const sim = ride(seed, view, null);
          const state = sim.state;
          sim.step();
          const { gate, inputFrom } = fall(sim);
          expect(inputFrom - gate).toBe(guardOf(null));
          const report = sim.step([changed(seconds)]);
          expect(report.worldTick).toBe(false);
          // The rules hold the new number, and the standing prompt keeps the word it opened with.
          expect(state.options?.cardInputDelayS).toBe(seconds);
          expect(state.run.overlay).toEqual({ kind: 'revive', inputFrom });
          while (state.run.gateTick < inputFrom) {
            const waited = sim.step([RISE]);
            expect(has(waited.events, 'revived')).toBe(false);
            expect(state.run.overlay).toEqual({ kind: 'revive', inputFrom });
            expect(state.rider.reviveLeft).toBe(CHARGES);
          }
          const risen = sim.step([RISE]);
          expect(has(risen.events, 'revived')).toBe(true);
          expect(state.rider.hp).toBeGreaterThan(NONE);
          expect(state.run.overlay).toBeNull();
        });

        it(`(5) ${told}, chosen inside the run: the next prompt that opens holds it`, () => {
          const sim = ride(seed, view, null);
          sim.step();
          sim.step([changed(seconds)]);
          const { gate, inputFrom } = fall(sim);
          expect(inputFrom - gate).toBe(guardOf(seconds));
        });
      }

      it(`(4) at ${viewName}, seed ${seed}: a run that gave no value rides on the data's number`, () => {
        const sim = ride(seed, view, null);
        sim.step();
        const { gate, inputFrom } = fall(sim);
        expect(inputFrom - gate).toBe(guardOf(null));
        expect(guardOf(null)).toBe(ticksOf(BY_DATA));
      });
    }
  }
});
