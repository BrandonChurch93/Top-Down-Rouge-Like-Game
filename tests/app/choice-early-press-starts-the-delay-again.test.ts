// OWED O3190: ON THE EVOLVE OR FUSE CHOICE A PRESS INSIDE THE DELAY STARTS THE DELAY AGAIN
// (floor reader 7's walk of Dec 11, 2026, on the lead's order fr7zy of that day: "Go on with your next lines"; the keeper's
// number of 3:48 PM MT that day).
//
// THE PLAN. game-plan/LEAD-RULINGS.md l.482, LR359: "The evolve or fuse choice opens with the first card in
// focus, as the hand does. On this choice only, a press that lands inside `card_input_delay_s` is ignored and
// starts the delay again, so the choice arms only after 0.35 s without a press. The summary keeps the plain
// delay." Its why, the same row: "`A` and a tap both skip the reveal (LR358), so a player who hammers through
// the reveal arrives here still pressing; the plain delay lets the next press through". The same words stand in
// game-plan/SCREENS-run.md l.1079.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He presses A, Space or the glass again and again to pass the
// chest's reveal. The choice of a change opens under his presses; the first press that falls after the delay
// counted from the OPENING takes the card in focus, though he pressed a moment before it. A change he did not
// choose is made, and it may close the other for the run.
//
// WHY, by reading. The rules hold the ruling (src/sim/chests/index.ts, `if (early) overlay.inputFrom =
// guard(state, ctx)`; tests/sim/chests), but the app sends the rules no press before `inputFrom`
// (src/app/core.ts, "card_input_delay_s: the rules take no press on an overlay before its inputFrom; the app
// sends none"), so the rules never hear the early press and the delay runs on from the opening. THE CURE IS
// NOT THIS FILE'S AND NOT ITS WRITER'S.
//
// WHAT IS HELD, under Node, on every window, with two changes ready (an evolution and a fusion) and the chest's
// reveal skipped, for each of the choice's three controls (the first card, the second card, Not now):
//   THE CONTROL, green today: no press falls inside the delay; the press on the step the delay ends is taken.
//   OWED: a press falls half the delay in. A second press on the step the delay counted from the opening would
//     have ended, less than a whole delay after the first, is NOT taken: the choice stands. With a whole delay
//     and no press after it, the next press is taken.
// NOT HELD: the summary's plain delay (the ruling's last sentence; the app plays its show over the summary,
// tests/app/chest-show/wiring.test.ts); what a press inside the delay answers to its caller; a keyboard, a
// controller and a finger each by its own reader (every one of them comes to `core.act`, the seam pressed
// here; walk 255 measured the controller's A through the reader on the four windows); a built page.
// No number of the game is typed: the delay is the data's `card_input_delay_s`, the recipes are the data's,
// found as tests/app/reveal.test.ts finds them. What is typed: the controls of the choice and the Skip of the
// reveal, as that file types them.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules, ticksOf } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { chestOf } from '../../src/ui/binders/chest';
import { SKIP } from '../../src/ui/binders/fusion';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { WINDOW_NAMES, handLimit, makeCore } from './helpers';

/** This file's own time limit: a ride to its first chest, on each of the windows. */
const CHOICE_DELAY_MS = RIDES_REAL_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const FIRST = 1;
const CAP = settingNumber('rank_cap');
/** The delay of the ruling, in steps of the rules. */
const DELAY = ticksOf(settingNumber('card_input_delay_s'));
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const READY: Recipe[] = [
  { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] },
  { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] },
];
/** The choice's controls: a card for each change ready, and Not now. */
const CONTROLS = [...READY.map((_, i) => `card:${i}`), 'run.chest.not_now'];
const CHOICE = 'evolve_fuse_choice';

/** The rules with both changes ready and a chest under the rider at the first tick (tests/app/reveal.test.ts). */
function modules(): Modules {
  const base = buildModules();
  return {
    ...base,
    weapons: { ...base.weapons, readyRecipes: () => structuredClone(READY) },
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (state.clock.tick !== FIRST) return;
        for (const parent of [PARENT_A, PARENT_B]) {
          for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? 0; r < CAP; r++) ctx.modules.cards.grant(state, ctx, parent);
          ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
        }
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}
const run = (core: Core) => core.state()!.run;
/** The choice stands: the chest waits for its answer. */
const stands = (core: Core): boolean => chestOf(core.state()!)?.stage === 'choice';
/** A press as a player's: the control, then the step that takes it or does not. */
function press(core: Core, control: string): void {
  core.act(control);
  core.step();
}
/** Steps until the delay the state holds is over, with no press. */
function waited(core: Core): void {
  for (let n = 0; n < handLimit(); n++) {
    const overlay = run(core).overlay;
    if (overlay === null || run(core).gateTick >= overlay.inputFrom) return;
    core.step();
  }
}
/** A ride whose chest has just opened its choice, the reveal skipped; the delay runs. */
function atChoice(window: string): Core {
  const core = makeCore(window, undefined, modules);
  if (core.options().quickChests) core.setQuickChests(false);
  core.act('menu.title.ride');
  for (let n = 0; n < handLimit() && core.screen().id !== CHOICE; n++) {
    if (core.screen().id === 'chest') core.act(SKIP);
    core.step();
  }
  expect(core.screen().id).toBe(CHOICE);
  expect(stands(core)).toBe(true);
  expect(run(core).gateTick).toBeLessThan(run(core).overlay!.inputFrom);
  return core;
}

describe('the evolve or fuse choice arms only after a whole delay without a press (LR359)', () => {
  it('the data holds a delay long enough to press inside it', () => {
    expect(Math.floor(DELAY / (FIRST + FIRST))).toBeGreaterThanOrEqual(FIRST);
  });
  for (const window of WINDOWS) for (const control of CONTROLS) {
    it(`THE CONTROL: ${window}, ${control}: with no press inside the delay, the press on the step it ends is taken`, { timeout: CHOICE_DELAY_MS }, () => {
      const core = atChoice(window);
      waited(core);
      press(core, control);
      expect(stands(core), 'the choice still stands after a press on an armed choice').toBe(false);
    });
    it(`${window}, ${control}: a press half the delay in starts the delay again, and a press less than a delay after it is not taken`, { timeout: CHOICE_DELAY_MS }, () => {
      const core = atChoice(window);
      /** The step the delay counted from the opening ends on. */
      const fromOpening = run(core).overlay!.inputFrom;
      for (let n = 0; n < Math.floor(DELAY / (FIRST + FIRST)); n++) core.step();
      expect(run(core).gateTick, 'the first press falls inside the delay').toBeLessThan(fromOpening);
      const first = run(core).gateTick;
      press(core, control);
      expect(stands(core), 'a press inside the delay took the choice').toBe(true);
      while (run(core).gateTick < fromOpening) core.step();
      expect(run(core).gateTick - first, 'the second press falls less than a whole delay after the first').toBeLessThan(DELAY);
      press(core, control);
      expect(stands(core), `a press ${run(core).gateTick - FIRST - first} steps after the press before it (the delay is ${DELAY}) took the choice`).toBe(true);
      // A whole delay with no press: the choice is armed, and the press is taken.
      waited(core);
      for (let n = 0; n < DELAY; n++) core.step();
      press(core, control);
      expect(stands(core), 'the choice still stands after a whole delay without a press').toBe(false);
    });
  }
});
