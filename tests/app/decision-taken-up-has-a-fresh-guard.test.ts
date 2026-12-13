// OWED O3188: A DECISION TAKEN UP AGAIN FROM THE SAVE HAS A FRESH INPUT GUARD (floor reader 7's walk of
// Dec 11, 2026, on the lead's order fr7zy of that day: "Go on with your next lines"; the keeper's number of
// 3:23 PM MT that day).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.123, H3: "Resume an open hand or chest at its exact decision
// state, with fresh input guard and only unresolved choices active ... A valid lethal prompt resumes before
// any other decision." l.195, I6: "When visibility goes to background, save and pause live play every time;
// leave any open decision frozen." game-plan/BALANCE.md l.1054, `card_input_delay_s`: "A hand ignores taps this
// long after it opens." game-plan/GAME-PLAN-settings.md l.58: "Guard delay after a hand opens, rerolls or
// refills before a card commit is accepted".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. A hand, a chest's summary or the Revive prompt stands open and he
// has read it for a moment (its guard is over). He closes the game, or the phone takes the page away. He opens
// the game again, presses RESUME on the panel, and Pause stands, as the plan orders. He presses RESUME there,
// and the decision under it takes a press at the very next step of the game: no guard stands before it.
// Measured on this tree, RESUME's box on Pause lies over a live control of the decision under it: the first
// card on the computer and the iPad, the second card on the sideways phone, REROLL on the upright phone's
// hand and RISE AGAIN on the upright phone's Revive prompt. A double tap or a double click on RESUME therefore
// picks a card he did not read again, spends his Reroll, or spends his revive.
//
// WHY, by reading. The guard is the rules': a decision's `inputFrom` is set where it opens, rerolls or refills
// (src/sim/cards/index.ts, src/sim/chests/index.ts, src/sim/rider/index.ts `promptGuard`), counted on the
// gate's tick, which goes on under Pause. A ride taken up (src/sim/loop/sim.ts `resumeSim`, by src/app/core.ts
// `resume`) is the state the store holds and nothing is armed anew; nor is it when a Pause that stands over a
// decision is closed. A ride closed with a decision open whose LAST checkpoint is the decision's own opening
// (no page's end told) keeps the whole guard by that accident, and is not what is measured here: a page that
// ends tells it, the background's checkpoint is written with the Pause, and the guard that was over stays over.
// THE CURE IS NOT THIS FILE'S AND NOT ITS WRITER'S: the guards are the rules', the road is the app's core.
//
// WHAT IS HELD, under Node, on every window, for a hand, a chest's summary and the Revive prompt:
//   the decision stands open and its guard is run out; the page goes out of sight and its checkpoint is given
//   to the save (src/app/core.ts `away`, the save's `leave`); a second page is opened over the same bytes;
//   Main's card, the panel's RESUME; where Pause stands it is read for longer than the guard and its RESUME is
//   pressed; then, at the first step on which the decision stands again:
//     1. its pick, pressed at once, is NOT taken: the decision stands as it stood;
//     2. pressed again when card_input_delay_s has run from there, it is taken.
// A PICK OF THIS FILE, with its undo: the guard is asked from the step on which the decision stands on the
// screen again, since that is where a player can press it, and the Pause before it is held for longer than
// the guard. A cure that arms the guard at the taking up alone, and lets it run out under Pause, fails here.
// UNDO, if the lead rules the guard runs from the panel's RESUME: `READ_PAUSE_STEPS` becomes none.
// NOT HELD: the same page come back from the background without a second launch (I6 asks "a fresh press"
// there and names no guard: the lead's to rule); the player's own row of Card input delay (O3146, O3164); the
// evolve or fuse choice and the Banish prompt; a built page.
// No number of the game is typed: the guard is the data's `card_input_delay_s` in the rules' own steps, the
// revive is the data's `revive_charges`, the controls are their binders' names. What is typed: the hand's
// first card and Pause's RESUME, as tests/app/hand-pause.test.ts types them.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { buildModules, stepHz } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { KEY_COLLECT } from '../../src/ui/binders/chest';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { RISE } from '../../src/ui/binders/revive_prompt';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to a decision on one window, and takes the ride up on a second page. */
const TAKEN_UP_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HAND = 'level_up';
const PAUSE_SCREEN = 'pause';
const FIRST_CARD = 'card:0';
const PAUSE_RESUME = 'run.pause.resume';
/** None: no health left (the lethal hit), no chest dropped yet. */
const NONE = 0;

interface Page { saves: Saves; core: Core; map: Map<string, string> }
/** A page on a store: the save opened, and the app's core over it (tests/app/resume-road.test.ts). */
async function page(window: string, map: Map<string, string>, modules?: () => Modules): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf(window), seed: SEED, saves, ...(modules === undefined ? {} : { modules }) }) };
}
/**
 * The real registry whose field holds no foe and drops one chest at the rider, the only one of the ride
 * (tests/app/chest-summary-opens-on-collect.test.ts drops it the same way). Whether the ride has had its chest
 * is read from the ride's own state, which keeps every chest dropped (src/sim/chests/index.ts `drop`), so a
 * page that takes the ride up drops no second one.
 */
function oneChest(): Modules {
  const base = buildModules();
  return {
    ...base,
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (state.field.chests.length > NONE || state.run.overlay !== null) return;
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}
const live = (core: Core, id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);
const open = (core: Core): string | null => core.state()?.run.overlay?.kind ?? null;
/** The guard of a decision, in steps of the rules: the data's `card_input_delay_s`, rounded up. */
const guardSteps = (core: Core): number => Math.ceil(core.data.number('card_input_delay_s') * stepHz());
/** How long the player reads the Pause before its RESUME: longer than the guard (this file's PICK, see the head). */
const READ_PAUSE_STEPS = (core: Core): number => guardSteps(core) + 1;
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}

interface Decision {
  name: string;
  /** The rules' word of the decision open (src/sim/contract/types.ts, the overlay's kind). */
  kind: string;
  modules?: () => Modules;
  /** From a ride just begun: the decision stands open, and its pick could be pressed but for the guard. */
  reach(core: Core): void;
  /** The control that commits it. */
  pick: string;
  /** The decision stands on the screen and bears its pick. */
  stands(core: Core): boolean;
}
const DECISIONS: Decision[] = [
  {
    name: 'a hand', kind: 'hand', pick: FIRST_CARD,
    reach: (core) => until(core, () => core.screen().id === HAND, 'the first hand'),
    stands: (core) => core.screen().id === HAND && open(core) === 'hand',
  },
  {
    name: "a chest's summary", kind: 'chest', pick: KEY_COLLECT, modules: oneChest,
    reach: (core) => until(core, () => live(core, KEY_COLLECT), "the chest's summary"),
    stands: (core) => open(core) === 'chest' && live(core, KEY_COLLECT),
  },
  {
    name: 'the Revive prompt', kind: 'revive', pick: RISE,
    reach: (core) => {
      core.step();
      // The lethal hit by the test's hand, with the data's revive on him (tests/app/death-moment.test.ts).
      const state = core.state()!;
      state.rider.reviveLeft = core.data.number('revive_charges');
      state.rider.hp = NONE;
      until(core, () => open(core) === 'revive', 'the Revive prompt');
    },
    stands: (core) => open(core) === 'revive' && composed(core).controls.some((c) => c.id === RISE),
  },
];

describe('exact-rules l.123, H3: "Resume an open hand or chest at its exact decision state, with fresh input guard"', () => {
  for (const window of WINDOWS) for (const decision of DECISIONS) {
    it(`${window}, ${decision.name}: left open with its guard run out and taken up on a page opened again, it takes no pick at once, and takes it when the guard has run`, { timeout: TAKEN_UP_MS }, async () => {
      // The first page: the decision open, its guard run out, and the page gone out of sight.
      const first = await page(window, new Map(), decision.modules);
      expect(first.core.act(RIDE)).toBe('screen');
      decision.reach(first.core);
      expect(decision.stands(first.core), 'the decision stands on the first page').toBe(true);
      // THE CONTROL, green before and after: at its opening the pick pressed at once is not taken.
      first.core.act(decision.pick);
      first.core.step();
      expect(open(first.core), 'at its opening the decision takes no pick at once').toBe(decision.kind);
      for (let n = 0; n <= guardSteps(first.core); n += 1) first.core.step();
      expect(open(first.core)).toBe(decision.kind);
      const gone = first.core.away();
      expect(gone, 'the page out of sight gives its checkpoint to keep').not.toBeNull();
      await first.saves.leave(gone!.state, gone!.why);
      await first.saves.retry();

      // The second page, over what the store holds: Main's card, the panel's RESUME.
      const again = await page(window, new Map(first.map), decision.modules);
      const { core } = again;
      expect(core.act(TO_MAIN)).toBe('screen');
      expect(core.act(RESUME_CARD)).toBe('screen');
      expect(core.act(RESUME), 'the panel\'s RESUME takes the ride up').toBe('screen');
      expect(open(core), 'the ride taken up holds the decision open').toBe(decision.kind);
      // Where Pause stands over it (l.195, I6), the player reads it, then presses its RESUME.
      if (core.screen().id === PAUSE_SCREEN) {
        for (let n = 0; n < READ_PAUSE_STEPS(core); n += 1) core.step();
        expect(core.act(PAUSE_RESUME), 'Pause\'s RESUME is taken').not.toBe('none');
      }
      until(core, () => decision.stands(core), `${decision.name} standing again`);

      // 1. The pick pressed at once is not taken.
      core.act(decision.pick);
      core.step();
      expect(open(core), `${decision.name} taken up again takes its pick (${decision.pick}) at the first step it stands: no fresh guard`).toBe(decision.kind);
      // 2. Pressed again when the guard has run, it is taken.
      for (let n = 0; n <= guardSteps(core); n += 1) core.step();
      expect(open(core)).toBe(decision.kind);
      expect(core.act(decision.pick), 'the pick is taken when the guard has run').not.toBe('none');
      core.step();
      core.step();
      expect(open(core), 'the decision is made').not.toBe(decision.kind);
    });
  }
});
