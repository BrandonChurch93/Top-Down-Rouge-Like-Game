// FLOOR READER 7'S FAULT 21 (Dec 10, 2026): CANCEL OF THE END THE RUN CONFIRM GOES TO THE PAUSE, NOT BACK TO
// THE LEAVE PROMPT IT WAS OPENED FROM.
//
// The rule (game-plan/LEAD-RULINGS.md, LR366): "The End the run confirm takes the Leave prompt's place over
// the dimmed Pause, and its `Cancel` returns to Leave. The Restart confirm stands over the dimmed Pause, and
// its `Cancel` returns to Pause (the Back table of the exact rules ... `Leave or Pause respectively`)."
// The Back table (game-plan/GAME-PLAN-exact-rules.md, I4): "End the run or Restart confirm | Leave or Pause
// respectively | Cancels without banking or restarting".
//
// What a player meets: Pause, LEAVE, END THE RUN: the confirm stands. The player thinks again and presses
// Back (or CANCEL) to choose SAVE AND LEAVE instead: the Leave prompt is gone and the Pause stands; LEAVE
// must be found and pressed again. (And a second Back, pressed to leave the Leave prompt, resumes the ride.)
//
// Typed here: the run's own names of the rows and buttons (src/app/core.ts presses them by these names) and
// the names of the prompts' screens (src/ui/flow.ts).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CELLS, pausePage } from './pause-page';

const LEAVE = 'run.pause.leave', END = 'run.pause.leave_end_btn', CANCEL = 'run.pause.leave_cancel';
const LEAVE_PROMPT = 'leave_prompt', END_CONFIRM = 'end_run_confirm';
/** The ways the confirm is closed with nothing done: the device's Back, and CANCEL pressed. */
const WAYS = ['Back', 'CANCEL'] as const;

describe("The End the run confirm's Cancel returns to the Leave prompt (LR366; exact-rules I4)", () => {
  for (const { window, device } of CELLS) for (const way of WAYS) {
    it(`${window}, ${device}: LEAVE, END THE RUN, then ${way}: the Leave prompt stands, the ride not ended`, { timeout: RIDES_LOOP_MS }, () => {
      const at = `${window}, ${device}, ${way}`;
      const page = pausePage(window, device, at);
      page.press(LEAVE);
      expect(page.screen(), `${at}: the Leave prompt stands`).toBe(LEAVE_PROMPT);
      page.press(END);
      expect(page.screen(), `${at}: the End the run confirm stands`).toBe(END_CONFIRM);
      if (way === 'Back') page.back(); else page.press(CANCEL);
      expect(page.core.state()?.run.end ?? null, `${at}: nothing ended`).toBeNull();
      expect(page.screen(), `${at}: Cancel of the confirm returns to Leave`).toBe(LEAVE_PROMPT);
    });
  }
});
