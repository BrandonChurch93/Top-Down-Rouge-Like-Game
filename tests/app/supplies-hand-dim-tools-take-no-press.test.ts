// HELD (row O3225; found by floor reader 7's walks 274 to 276 of Dec 11, 2026, named to the keeper at 4:58 PM MT):
// ON A HAND OF SUPPLIES ALONE THE TOOLS BANISH AND HOLD STAND DIM AND TAKE NO PRESS.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.33, C1: "On a fallback-only hand show all four dimmed, leave
// counts unchanged, and require a fallback pick." game-plan/SCREENS-run.md l.1049, the fallback hand's
// controls: "dimmed tools ignore input". C3 l.37 and C4 l.39: Hold and Banish target "one currently displayed
// legal item, never a fallback".
//
// WHAT A PLAYER MET, AND MEETS AGAIN WHERE THIS FILE FAILS. Every item he may still be dealt is gone (banished, closed, at its
// cap), so a hand comes with Heal and Gold alone; its four tools stand dim. He still holds a Banish, or a Hold.
// He presses B (the hand's own shortcut of Banish), or the dim plate itself: the hand turns to the pick step
// and says "Choose a card to banish." over two cards of which neither can be banished; a press on either does
// nothing. The same for Hold: "Choose a card to hold.", and a press on a card puts the hand back. Nothing is
// spent; but a dim control has taken his press and asked him for a choice that cannot be made.
//
// WHY IT WAS SO, by reading. src/app/core.ts, the hand's tools (l.2530 to l.2537 at 02dfdff0; l.1844 to l.1851
// at 9fa3fcf9, where the walks were): Hold and Banish opened their pick step when a charge was left, and asked
// nothing else. The rules knew better: src/sim/cards/told.ts `toolTold` tells `noItem` for all four on such a
// hand, and the screen dims them by it.
// THE CURE (row O3225, by this file's writer on the loan of the file's owner, the screens and app builder):
// src/app/core.ts opens the two pick steps where `toolTold` tells the tool `ready` and nowhere else, the word
// the screen dims by. This file was red before it (12 of 16 on 9fa3fcf9) and is held by it.
//
// WHAT IS HELD, under Node, on each window of config/showcase.json:
//   THE HAND OF SUPPLIES ALONE. Its four tools stand dim, each with its charge (the control, green today).
//     1. Banish's plate pressed, Hold's plate pressed, and the key B ("Keyboard B is the dedicated
//        Banish shortcut in the hand", C6 l.43) change nothing: the same screen and moment, the same charges.
//     2. A card of supplies pressed is taken and the hand closes ("require a fallback pick"). Green today.
//   THE CONTROL, green today and after: a hand that holds one item beside its supplies: Banish's plate opens
//     its pick step there (the tool is not dead where it has a target).
// THE RIG, named: no ride of a test comes to such a hand by play. Before the first hand opens, every legal
// pick of the rules (src/sim/cards/hand.ts `legalPicks`) is flagged banished on the state by this file's hand
// (all of them; or all but the first, for the control), as the rules' own Banish flags one
// (src/sim/cards/index.ts: `state.build.banished.push(item)`). The hand is then drawn by the rules, at its
// own time, by its own cost.
// NOT HELD: the reasons the dim tools show (a row of its own); the controller's buttons; Reroll and Skip
// (MEASURED in walk 275: they change nothing); a built page.
// No number of the game is typed. What is typed: the names of the tools' controls and of the hand's moment,
// as tests/app/card-share.test.ts types the moment, and the key of C6.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { legalPicks } from '../../src/sim/cards/hand';
import { toolTold } from '../../src/sim/cards/told';
import { RIDE } from '../../src/ui/binders/title';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to the first hand. */
const DIM_TOOLS_MS = RIDES_REAL_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SUPPLIES_MOMENT = 'hand_fallback_only';
const PICK_BANISH_MOMENT = 'hand_pick_banish';
const TOOLS = ['run.card.tool_reroll', 'run.card.tool_hold', 'run.card.tool_banish', 'run.card.tool_skip'];
const BANISH = 'run.card.tool_banish';
const HOLD = 'run.card.tool_hold';
const FIRST_CARD = 'card:0';
/** Exact rules C6 l.43: "Keyboard B is the dedicated Banish shortcut in the hand". */
const KEY_OF_BANISH = 'KeyB';
/** How many legal picks the rig leaves: none (supplies alone), or the first (the control). */
const NONE = 0;
const ONE = 1;

/** The first hand of a ride on which the rig left `kept` legal picks, standing with its guard run out. */
function handWith(window: string, kept: number): Core {
  const core = createCore({ window: windowOf(window), seed: SEED });
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  const state = core.state()!;
  for (const item of legalPicks(state).slice(kept)) state.build.banished.push(item);
  for (let n = 0; n < handLimit() && state.run.overlay?.kind !== 'hand'; n += 1) core.step();
  expect(state.run.overlay?.kind, 'the first hand').toBe('hand');
  for (let n = 0; n < handLimit() && state.run.gateTick < state.run.overlay!.inputFrom; n += 1) core.step();
  return core;
}
const dim = (core: Core): string[] => TOOLS.filter((id) => composed(core).controls.some((c) => c.id === id) && !composed(core).controls.some((c) => c.id === id && c.enabled));
const stands = (core: Core): string => JSON.stringify({ screen: core.screen(), charges: core.state()!.charges, overlay: core.state()!.run.overlay?.kind ?? null });

const PRESSES: readonly { name: string; press: (core: Core) => void }[] = [
  { name: "Banish's plate", press: (core) => { core.act(BANISH); } },
  { name: "Hold's plate", press: (core) => { core.act(HOLD); } },
  { name: 'the key B', press: (core) => { const intent = keyIntent(KEY_OF_BANISH, 'hand', false, core.bindings()); if (intent !== null) takeIntent(core, new Focus(), composed(core).controls, intent); } },
];

describe('exact-rules l.33, C1: "On a fallback-only hand show all four dimmed, leave counts unchanged, and require a fallback pick"; SCREENS-run.md l.1049: "dimmed tools ignore input"', () => {
  for (const window of WINDOWS) {
    for (const { name, press } of PRESSES) {
      it(`${window}, a hand of supplies alone: ${name} pressed changes nothing, and a card of supplies is then taken`, { timeout: DIM_TOOLS_MS }, () => {
        const core = handWith(window, NONE);
        expect(core.screen().moment).toBe(SUPPLIES_MOMENT);
        const told = toolTold(core.state()!, core.state()!.run.overlay as Parameters<typeof toolTold>[1]);
        expect(Object.values(told).every((word) => word === 'noItem'), 'the rules tell: no item to work on').toBe(true);
        expect(dim(core), 'all four tools stand dim').toEqual(TOOLS);
        expect(core.state()!.charges.banish > NONE && core.state()!.charges.hold > NONE, 'a charge of each is left').toBe(true);
        // 1. The press of a dim tool changes nothing.
        const before = stands(core);
        press(core);
        core.step();
        expect(stands(core), `${name}, dim on a hand of supplies alone, takes the press`).toBe(before);
        // 2. A card of supplies is taken.
        expect(core.act(FIRST_CARD)).not.toBe('none');
        core.step();
        core.step();
        expect(core.state()!.run.overlay?.kind ?? null, 'the fallback pick closes the hand').not.toBe('hand');
      });
    }
    it(`${window}, THE CONTROL, a hand with one item beside its supplies: Banish's plate opens its pick step`, { timeout: DIM_TOOLS_MS }, () => {
      const core = handWith(window, ONE);
      expect(dim(core)).not.toContain(BANISH);
      expect(core.act(BANISH)).toBe('screen');
      core.step();
      expect(core.screen().moment).toBe(PICK_BANISH_MOMENT);
    });
  }
});
