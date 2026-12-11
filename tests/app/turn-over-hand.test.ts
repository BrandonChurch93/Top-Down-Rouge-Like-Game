// A CHANGE OF THE WINDOW OVER AN OPEN HAND LOSES NOTHING (a guard, green on main caf5e0f3).
// game-plan/rulings/LR515.md l.21, (h): "When the size or the insets start to change during a run, the run
// freezes at once ... When the size has rested for 200 ms ... the build reads the insets, chooses the family,
// works out s and lays out. Then, if the family changed or either side of the window changed by more than 15%
// since the last layout, the game's own Pause shows in the new layout and the player resumes; otherwise the
// run goes on by itself. No restart, no lost run, and nothing lost on an open hand or prompt: an open page is
// laid again in the new family at the same moment and focus."
//
// tests/app/store-seams.test.ts (M12.10) holds the change over the HUD. HELD HERE, on the app's core, in each
// window of the showcase, over the hand of a level-up at rest, inside the pick step of Banish and of Hold,
// and on the Banish confirm:
//  - a change that asks Pause (the next shape of the showcase): the run freezes, the screen is laid by the
//    window rule, Pause shows over the hand, and at Resume the same screen stands at the same moment in the
//    new family: the same hand, cards, charges, tool step and card asked, the same controls live;
//  - a change that asks none (one side less by half the rule's share, the family the same): the same stands
//    with no Pause between.
// NOT HELD HERE: "and focus". The focus is the page's own (src/app/inputs/intents.ts `Focus`, kept by
// src/app/game.ts), which the core does not hold; a built page would have to show it.
// No number of the game is typed here: the rest is the app's own length at the data's rate, the share is the
// rule's own.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { WindowSpec } from '../../src/core/window';
import { windowRestS, windowSideChangeShare } from '../../src/app/open';
import { stepHz } from '../../src/sim/index';
import { changeAsksPause, layoutWindow } from '../../src/ui/window-rule';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, stepTo, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const HAND = 'level_up';
const PROMPT = 'banish_confirm';
const PAUSE = 'pause';
const BANISH = 'run.card.tool_banish';
const HOLD = 'run.card.tool_hold';
const FIRST_CARD = 'card:0';
const HALF = 1 / 2; // a unit: half the share the rule asks Pause above

/** The steps of the rest after a change of the window, by the app's own length and the data's rate. */
const rest = (): number => Math.round(windowRestS() * stepHz());
/** The hand, open and taking presses (tests/app/hand-back.test.ts opens it so). */
function atRest(window: string): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.act('menu.title.ride');
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}
/** Where the change finds the hand, and how it is brought there. */
const STANDS: readonly [string, (core: Core) => void, string][] = [
  ['the hand at rest', () => {}, HAND],
  ['the pick step of Banish', (core) => { expect(core.act(BANISH)).toBe('screen'); }, HAND],
  ['the pick step of Hold', (core) => { expect(core.act(HOLD)).toBe('screen'); }, HAND],
  ['the Banish confirm', (core) => { core.act(BANISH); core.act(FIRST_CARD); expect(core.step()).toBe(true); }, PROMPT],
];
/** What must stand as it stood: the screen and its moment, the hand whole, the charges, the tool step, the controls live. */
function kept(core: Core): string {
  const state = core.state()!;
  const live = [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))].sort();
  return JSON.stringify({ screen: core.screen(), overlay: state.run.overlay, charges: state.charges, step: core.ui().handMode, live, tick: state.clock.tick, end: state.run.end });
}
const types = (core: Core, from: number): string[] => core.replay()!.inputs.slice(from).map((i) => i.type);

/** The next shape of the showcase (another family), and the same window with one side less by half the rule's share. */
const far = (window: string): WindowSpec => windowOf(WINDOWS[(WINDOWS.indexOf(window) + 1) % WINDOWS.length]!);
const near = (window: string): WindowSpec => { const win = windowOf(window); return { ...win, name: null, width: Math.round(win.width * (1 - windowSideChangeShare() * HALF)) }; };

describe('LR515 (h): a change of the window over an open hand or its prompt loses nothing', () => {
  for (const window of WINDOWS) {
    for (const [name, bring, screen] of STANDS) {
      it(`${window}, ${name}, a change that asks Pause: Pause shows in the new layout, and at Resume the same screen stands at the same moment`, () => {
        const core = atRest(window);
        bring(core);
        expect(core.screen().id).toBe(screen);
        const before = kept(core);
        const was = core.layout();
        const to = far(window);
        expect(changeAsksPause(was, layoutWindow(to), windowSideChangeShare()), 'the change asks Pause').toBe(true);
        const sent = core.replay()!.inputs.length;
        core.setWindow(to);
        core.step();
        expect(types(core, sent), 'the run freezes at once').toEqual(['freeze']);
        expect(core.layout(), 'the old layout stands through the rest').toEqual(was);
        expect(kept(core), 'the hand stands through the rest').toBe(before);
        for (let n = 0; n <= rest(); n += 1) core.step();
        core.step();
        expect(core.layout()).toEqual(layoutWindow(to));
        expect(types(core, sent)).toEqual(['freeze', 'view', 'thaw', 'pause']);
        expect(core.screen().id, 'the game\'s own Pause shows').toBe(PAUSE);
        expect(core.act('run.pause.resume')).toBe('input');
        core.step();
        expect(core.state()!.run.pause).toBeNull();
        expect(core.layout().family).not.toBe(was.family);
        expect(kept(core), 'the same screen at the same moment, the hand whole').toBe(before);
      });

      it(`${window}, ${name}, a change that asks no Pause: the same screen stands at the same moment, with no Pause between`, () => {
        const core = atRest(window);
        bring(core);
        const before = kept(core);
        const was = core.layout();
        const to = near(window);
        expect(changeAsksPause(was, layoutWindow(to), windowSideChangeShare()), 'the change asks no Pause').toBe(false);
        const sent = core.replay()!.inputs.length;
        core.setWindow(to);
        core.step();
        expect(types(core, sent)).toEqual(['freeze']);
        for (let n = 0; n <= rest(); n += 1) { core.step(); expect(core.screen().id).toBe(screen); }
        core.step();
        expect(core.layout()).toEqual(layoutWindow(to));
        expect(core.layout()).not.toEqual(was);
        expect(types(core, sent)).toEqual(['freeze', 'view', 'thaw']);
        expect(core.state()!.run.pause).toBeNull();
        expect(kept(core)).toBe(before);
      });
    }
  }
});
