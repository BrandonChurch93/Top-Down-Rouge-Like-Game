// THE FACT OF THE FOCUS STANDS INSIDE THE HAND'S GUARD (the lead's sa123 (3) of Dec 12, 2026: the pick that
// took the strip of a focus away while the rules' guard holds a press off is undone).
//
// The rule, game-plan/GAME-PLAN-settings.md l.58, `card_input_delay_s`: "Focus still moves during the guard".
// kit/addenda/037-level-up-is-a-moment.md l.130, rule 4: "wherever a card or a tool has the focus".
//
// What stood before: the core kept the fact of the focus (`ui().handFocus`, from which the hand's strip of the
// thing in focus is drawn) only while the hand took a press (src/app/core.ts `restable`), so inside the guard
// the ring stood on a card and the strip did not come.
//
// Held here, on a page that does not count the hand's moment (a driven page: there the hand stands at rest
// from its first picture, the guard still on), in each judged window:
//   - as the hand opens: the keys' focus stands on a card, the guard holds a press off, and the fact of the
//     focus is told, the same fact that stands once the hand takes a press;
//   - after a Reroll (src/sim/cards/index.ts writes the guard anew): the same.
// NOT HELD HERE: the page that counts the moment. There the entrance and the swap of a Reroll hold the hand
// shut for longer than the guard on this tree, so no picture of it has the moment at rest and the guard on;
// where Resume writes the guard anew over a hand at rest (O3188, not under this line) that page has such
// pictures, and tests/app/turn-keeps-hand-focus.test.ts reads them.
//
// Typed here: the Title's road to a ride and the run's own names of the hand and its Reroll, as
// tests/app/turn-keeps-hand-focus.test.ts and tests/app/flow.test.ts type them.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, handLimit, stepTo, windowOf } from './helpers';
import { WINDOWS } from './pause-page';

const RIDE = 'menu.title.ride';
const HAND = 'level_up';
const REROLL = 'run.card.tool_reroll';
const CARD = /^card:\d+$/;

/** A driven page on the first hand of a ride as it opens, a keyboard attached, the app's own Focus beside it. */
function handPage(window: string, at: string) {
  const core: Core = createCore({ window: windowOf(window), seed: SEED });
  core.setAttached({ keyboard: true, controller: false });
  expect(core.act(RIDE), `${at}: the ride`).toBe('screen');
  stepTo(core, HAND);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** The page tells the core the control the focus stands on (src/app/game.ts, `tellHandFocus`). */
  const tell = (): void => {
    const id = focus.peek(core.screen(), controls());
    const on = id === null ? undefined : controls().find((c) => c.id === id);
    core.handFocus(on === undefined ? null : { id: on.id, name: on.name });
  };
  /** A picture of the page: the focus told to the core, a step, the screen told to the focus. */
  const picture = (): void => { tell(); core.step(); focus.on(core.screen(), controls()); };
  /** Whether the rules' guard holds a press off the open hand. */
  const guarded = (): boolean => { const open = core.state()!.run.overlay!; return core.state()!.run.gateTick < open.inputFrom; };
  /** What stands of the focus: the control it is on, and the fact of it the core holds. */
  const stands = () => ({ focus: focus.peek(core.screen(), controls()), fact: core.ui().handFocus ?? null });
  /** The guard stepped out, and one picture more, in which the page tells the core its focus. */
  const out = (): void => {
    for (let n = 0; n < handLimit() && guarded(); n += 1) picture();
    expect(guarded(), `${at}: the hand takes a press`).toBe(false);
    picture();
  };
  focus.on(core.screen(), controls());
  return { core, picture, guarded, stands, out };
}

describe('the fact of the focus stands inside the hand\'s guard (settings l.58; the lead\'s sa123 (3))', () => {
  for (const window of WINDOWS) {
    it(`${window}: as the hand opens, the guard on`, { timeout: RIDES_LOOP_MS }, () => {
      const at = `${window}, as the hand opens`;
      const page = handPage(window, at);
      page.picture();
      const inside = page.stands();
      expect(page.guarded(), `${at}: the guard holds a press off as the page is read`).toBe(true);
      expect(inside.focus, `${at}: the focus stands on a card`).toMatch(CARD);
      page.out();
      const after = page.stands();
      expect(after.focus, `${at}: the focus has not moved`).toBe(inside.focus);
      expect(after.fact, `${at}: the fact of the focus stands once the hand takes a press`).not.toBeNull();
      expect(inside.fact, `${at}: and it stood so inside the guard`).toEqual(after.fact);
    });

    it(`${window}: after a Reroll, the guard written anew`, { timeout: RIDES_LOOP_MS }, () => {
      const at = `${window}, after a Reroll`;
      const page = handPage(window, at);
      page.out();
      expect(page.core.act(REROLL), `${at}: the Reroll is taken`).toBe('input');
      page.picture();
      page.picture();
      const inside = page.stands();
      expect(page.guarded(), `${at}: the guard holds a press off as the page is read`).toBe(true);
      expect(inside.focus, `${at}: the focus stands on a card`).toMatch(CARD);
      page.out();
      const after = page.stands();
      expect(after.focus, `${at}: the focus has not moved`).toBe(inside.focus);
      expect(after.fact, `${at}: the fact of the focus stands once the hand takes a press`).not.toBeNull();
      expect(inside.fact, `${at}: and it stood so inside the guard`).toEqual(after.fact);
    });
  }
});
