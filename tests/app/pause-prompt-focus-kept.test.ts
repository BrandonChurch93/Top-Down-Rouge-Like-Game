// THE FOCUS OF THE PAUSE'S PROMPTS, WHERE THE PAGE AND THE PLAN GO PAST WHAT A PRESS AND A STEP SHOW
// (beside floor reader 7's faults 20 and 22; tests/app/pause-prompt-back-returns-to-row.test.ts).
//
// (1) A PICTURE BETWEEN THE PRESS AND THE STEP. A press on a row of the Pause is an input of the rules' next
// step (src/sim/loop/sim.ts, `pausePrompt`): the prompt stands after that step, not at the press. The page
// paints by the display and steps by its own clock (src/app/game.ts, `loop`: "the accumulator says how many
// steps this picture runs"), so on a display faster than the clock a picture is painted with the Pause still
// standing between the press and the prompt. The row pressed must have the focus back all the same
// (game-plan/GAME-PLAN-settings.md l.316: "Closing a modal restores focus to the exact button or grid tile
// that opened it").
//
// (2) THE WAY BACK AS THE PLAN HAS IT (LR366: "The End the run confirm takes the Leave prompt's place over the
// dimmed Pause, and its `Cancel` returns to Leave"; floor reader 7's fault 21 is that the rules send it to the
// Pause today, the contract builder's to cure). The Focus is told the screens in the plan's order, with
// controls made here: the confirm opens on CANCEL (game-plan/SCREENS-run.md l.1104), the Leave prompt that
// stands again has the focus on END THE RUN, and the Pause after it on LEAVE. No page shows this until fault
// 21 is cured; this holds the Focus ready for it.
//
// Typed here: the run's own names of the rows and buttons (src/app/core.ts presses them by these names), the
// names of the prompts' screens (src/ui/flow.ts), and the keyboard's own name of Enter (KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import type { ControlLike } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed } from './helpers';
import { KEYBOARD, PAUSE, WINDOWS, pausePage } from './pause-page';

const LEAVE = 'run.pause.leave', RESTART_ROW = 'run.pause.restart';
const SAVE = 'run.pause.leave_save_btn', END = 'run.pause.leave_end_btn', CANCEL = 'run.pause.leave_cancel';
const LEAVE_PROMPT = 'leave_prompt', END_CONFIRM = 'end_run_confirm', RESTART_CONFIRM = 'restart_confirm';
const ENTER = 'Enter';
const OPENERS = [{ row: RESTART_ROW, prompt: RESTART_CONFIRM }, { row: LEAVE, prompt: LEAVE_PROMPT }] as const;

describe('A picture painted between the press and the step loses no opener (GAME-PLAN-settings.md l.316)', () => {
  for (const window of WINDOWS) for (const { row, prompt } of OPENERS) {
    it(`${window}, keyboard: ${row}, a picture of the Pause, the step: ${prompt}; CANCEL, a picture of the prompt, the step: the focus is on ${row}`, { timeout: RIDES_LOOP_MS }, () => {
      const at = `${window}, ${row}`;
      const page = pausePage(window, KEYBOARD, at);
      page.to(row);
      const core = page.core;
      // The page's own Focus from here (the helper's has stood on the row; this one is told the same pictures).
      const focus = new Focus();
      const controls = () => composed(core).controls;
      const picture = (): string | null => focus.on(core.screen(), controls());
      const enter = () => takeIntent(core, focus, controls(), keyIntent(ENTER, listens(core) ? 'listen' : 'page', false, core.bindings())!);
      picture();
      while (picture() !== row) expect(focus.move(core.screen(), controls(), 1), `${at}: a step of the focus`).toBe(true);
      enter();
      expect(core.screen().id, `${at}: the press is an input of the next step: the Pause still stands`).toBe(PAUSE);
      picture(); // the display paints before the clock steps
      picture();
      core.step();
      expect(core.screen().id, `${at}: the prompt stands`).toBe(prompt);
      picture();
      while (picture() !== CANCEL) expect(focus.move(core.screen(), controls(), 1), `${at}: a step to CANCEL`).toBe(true);
      enter();
      expect(core.screen().id, `${at}: the prompt still stands at the press`).toBe(prompt);
      picture();
      core.step();
      expect(core.screen().id, `${at}: the Pause stands again`).toBe(PAUSE);
      expect(picture(), `${at}: the focus is on the row that opened the prompt`).toBe(row);
    });
  }
});

describe('The Focus told the screens in the order of LR366: Leave, End the run, Cancel to Leave, Cancel to the Pause', () => {
  const live = (...ids: string[]): ControlLike[] => ids.map((id) => ({ id, enabled: true }));
  const at = (id: string) => ({ id, moment: null });
  /** The Pause's rows a page of today shows, by pausePage; the prompts' controls with SAVE AND LEAVE live, as on a ride of a profile that is written. */
  const leave = live(SAVE, END, CANCEL);
  /** The confirm's two buttons, in the two orders the windows lay them (side by side: CANCEL left; stacked: the confirm above, LR490 (5)). */
  const ORDERS = [live(CANCEL, END), live(END, CANCEL)];

  it.each(ORDERS.map((order) => [order.map((c) => c.id).join(', '), order] as const))('the confirm laid %s', { timeout: RIDES_LOOP_MS }, (_name, confirm) => {
    const page = pausePage(WINDOWS[0]!, KEYBOARD, 'the Pause');
    const pause = composed(page.core).controls;
    const focus = new Focus();
    focus.on(at(PAUSE), pause);
    while (focus.on(at(PAUSE), pause) !== LEAVE) expect(focus.move(at(PAUSE), pause, 1)).toBe(true);
    focus.press(at(PAUSE), LEAVE);
    expect(focus.on(at(LEAVE_PROMPT), leave), 'the Leave prompt opens on its first button').toBe(SAVE);
    while (focus.on(at(LEAVE_PROMPT), leave) !== END) expect(focus.move(at(LEAVE_PROMPT), leave, 1)).toBe(true);
    focus.press(at(LEAVE_PROMPT), END);
    expect(focus.on(at(END_CONFIRM), confirm), 'the End the run confirm opens on CANCEL').toBe(CANCEL);
    focus.press(at(END_CONFIRM), CANCEL);
    expect(focus.on(at(LEAVE_PROMPT), leave), 'the Leave prompt stands again with the focus on END THE RUN').toBe(END);
    while (focus.on(at(LEAVE_PROMPT), leave) !== CANCEL) expect(focus.move(at(LEAVE_PROMPT), leave, 1)).toBe(true);
    focus.press(at(LEAVE_PROMPT), CANCEL);
    expect(focus.on(at(PAUSE), pause), 'the Pause stands again with the focus on LEAVE').toBe(LEAVE);
  });
});
