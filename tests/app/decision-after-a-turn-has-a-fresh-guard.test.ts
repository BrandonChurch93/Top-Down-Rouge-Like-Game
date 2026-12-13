// OWED (the lead's ruling fr7r4 (B) of 4:36 PM MT, Dec 11, 2026, on floor reader 7's walks 263 and 264 of that
// day): AFTER A TURN OF THE WINDOW THE RESUME OF THE PAUSE LAYS A FRESH INPUT GUARD ON THE DECISION UNDER IT.
//
// THE RULING, whole: "YES, THE FRESH GUARD. Exact rules H3 l.123 names changing layout in the sentence before
// and says: Resume an open hand or chest at its exact decision state, with fresh input guard; B5 l.29 gives the
// guard its name, card_input_delay_s, with release plus a new press. So after a turn of the window the Resume
// of the Pause lays a fresh guard on the hand and on the chest by the letter, and on the revive prompt and the
// first lesson by MY PICK (l.269: no pick-through on a change of device), named as a pick in the head of the
// red."
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.123, H3: "Closing, changing layout, skipping animation or
// displaying from another route advances no draw. Resume an open hand or chest at its exact decision state,
// with fresh input guard and only unresolved choices active." l.29, B5: "Each new hand, reroll and refill
// resets the `card_input_delay_s` guard and needs release plus a new press." l.269: "Prevent steering and
// pick-through on device changes".
// BY THE LETTER: a hand, a chest's summary. BY THE LEAD'S PICK, named here as he orders: the Revive prompt.
// NOT HELD, and asked of the lead in one line: the first lesson. The lesson a turn was walked on (walk 265) is
// the ride's caption "Hold to ride", which bears no pick; what a fresh guard holds there is his to say.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. A hand, a chest's summary or the Revive prompt stands open and he
// has read it for a moment (its guard is over). He turns the phone, or the window changes its family. The game
// rests, and Pause stands in the new form. He presses RESUME, and the decision under it takes a press at the
// very next step of the game: the finger that pressed RESUME, come down again where a card now lies in the new
// form, picks a card he has not read there, or spends his revive.
//
// WHY, by reading. The guard is the rules': a decision's `inputFrom` is set where it opens, rerolls or refills
// (src/sim/cards/index.ts, src/sim/chests/index.ts, src/sim/rider/index.ts), counted on the gate's tick, which
// goes on under Pause. The turn (src/app/core.ts `setWindow`) rests the game and lays Pause; closing that
// Pause arms nothing anew, so a guard that was over stays over. THE CURE IS NOT THIS FILE'S AND NOT ITS
// WRITER'S. It may be one with the cure of O3188 (a decision taken up again from the save; its red is
// tests/app/decision-taken-up-has-a-fresh-guard.test.ts on 170a853e, the contract builder's row): he is told.
//
// WHAT IS HELD, under Node, from every window turned to a window of another family, for a hand, a chest's
// summary and the Revive prompt:
//   THE CONTROL, green today: at its opening the decision takes no pick pressed at once.
//   Then its guard is run out; the window turns; Pause stands in the new family; it is read for longer than the
//   guard and its RESUME is pressed; at the first step on which the decision stands again:
//     1. OWED: its pick, pressed at once, is NOT taken: the decision stands as it stood;
//     2. pressed again when card_input_delay_s has run from there, it is taken.
// A PICK OF THIS FILE, with its undo, the same as O3188's: the guard is asked from the step on which the
// decision stands on the screen again, since that is where a player can press it, and the Pause before it is
// held for longer than the guard. A cure that arms the guard at the turn alone, and lets it run out under
// Pause, fails here. UNDO, if the lead rules the guard runs from the turn: `READ_PAUSE_STEPS` becomes none.
// NOT HELD: a press during the rest before Pause stands (walk 264: swallowed, sound); the player's own row of
// Card input delay (O3146, O3164); the evolve or fuse choice and the Banish prompt; a chest's reveal; a turn
// inside one family; a built page.
// No number of the game is typed: the guard is the data's `card_input_delay_s` in the rules' own steps, the
// revive is the data's `revive_charges`, the controls are their binders' names. What is typed: the hand's
// first card and Pause's RESUME, as tests/app/hand-pause.test.ts types them, and the windows of
// config/showcase.json by their names.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { buildModules, stepHz } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { KEY_COLLECT } from '../../src/ui/binders/chest';
import { RISE } from '../../src/ui/binders/revive_prompt';
import { RIDE } from '../../src/ui/binders/title';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to a decision on one window, and turns it. */
const TURN_GUARD_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The window each window is turned to: the phone on its other side; the computer and the iPad to each other. */
const TURNS: Record<string, string> = { phoneUpright: 'phoneSideways', phoneSideways: 'phoneUpright', wide: 'ipad', ipad: 'wide' };
const HAND = 'level_up';
const PAUSE_SCREEN = 'pause';
const FIRST_CARD = 'card:0';
const PAUSE_RESUME = 'run.pause.resume';
/** None: no health left (the lethal hit), no chest dropped yet. */
const NONE = 0;

/**
 * The real registry whose field holds no foe and drops one chest at the rider, the only one of the ride
 * (tests/app/chest-summary-opens-on-collect.test.ts drops it the same way).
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
  /** By whose word the guard is owed here. */
  by: string;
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
    name: 'a hand', by: 'the letter of H3', kind: 'hand', pick: FIRST_CARD,
    reach: (core) => until(core, () => core.screen().id === HAND, 'the first hand'),
    stands: (core) => core.screen().id === HAND && open(core) === 'hand',
  },
  {
    name: "a chest's summary", by: 'the letter of H3', kind: 'chest', pick: KEY_COLLECT, modules: oneChest,
    reach: (core) => until(core, () => live(core, KEY_COLLECT), "the chest's summary"),
    stands: (core) => open(core) === 'chest' && live(core, KEY_COLLECT),
  },
  {
    name: 'the Revive prompt', by: "the lead's PICK of fr7r4 (B)", kind: 'revive', pick: RISE,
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

describe('exact-rules l.123, H3, after a change of layout: "Resume an open hand or chest at its exact decision state, with fresh input guard"', () => {
  for (const window of WINDOWS) for (const decision of DECISIONS) {
    const to = TURNS[window];
    it(`${window} turned to ${String(to)}, ${decision.name} (${decision.by}): after the Pause's RESUME it takes no pick at once, and takes it when the guard has run`, { timeout: TURN_GUARD_MS }, () => {
      expect(to, `this file names no turn for the window ${window}`).toBeDefined();
      const core = createCore({ window: windowOf(window), seed: SEED, ...(decision.modules === undefined ? {} : { modules: decision.modules }) });
      expect(core.act(RIDE)).toBe('screen');
      decision.reach(core);
      expect(decision.stands(core), 'the decision stands').toBe(true);
      // THE CONTROL, green before and after: at its opening the pick pressed at once is not taken.
      core.act(decision.pick);
      core.step();
      expect(open(core), 'at its opening the decision takes no pick at once').toBe(decision.kind);
      for (let n = 0; n <= guardSteps(core); n += 1) core.step();
      expect(open(core)).toBe(decision.kind);

      // The turn: the game rests and Pause stands in the new family, over the decision.
      const family = core.layout().family;
      core.setWindow(windowOf(to!));
      until(core, () => core.screen().id === PAUSE_SCREEN, 'Pause after the turn');
      expect(core.layout().family, 'the turn is to another family').not.toBe(family);
      expect(open(core), 'the decision is still open under Pause').toBe(decision.kind);
      // The player reads the Pause, then presses its RESUME.
      for (let n = 0; n < READ_PAUSE_STEPS(core); n += 1) core.step();
      expect(core.act(PAUSE_RESUME), 'Pause\'s RESUME is taken').not.toBe('none');
      until(core, () => decision.stands(core), `${decision.name} standing again`);

      // 1. The pick pressed at once is not taken.
      core.act(decision.pick);
      core.step();
      expect(open(core), `${decision.name} after a turn takes its pick (${decision.pick}) at the first step it stands again: no fresh guard`).toBe(decision.kind);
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
