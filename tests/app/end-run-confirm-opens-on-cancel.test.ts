// FLOOR READER 7'S FAULT 22 (Dec 10, 2026): ON THE UPRIGHT PHONE THE END THE RUN CONFIRM OPENS WITH THE FOCUS
// ON END THE RUN, NOT ON CANCEL.
//
// The rule (game-plan/SCREENS-run.md l.1104, of the End the run confirm): "buttons `END THE RUN`
// (`run.pause.leave_end_btn`) and `CANCEL` (`run.pause.leave_cancel`), with focus on `CANCEL` as it opens."
// (game-plan/GAME-PLAN-settings.md l.316): "Destructive modals (`End the run`, `Abandon`, `Delete save`,
// `Banish carried item`) default focus to `Cancel`". Where the two buttons are stacked (LR490 (5), read with
// LR354): "the confirm above and the cancel at the bottom; the focus rule does not change."
//
// What a player meets: on the upright phone, with a keyboard or a controller: Pause, LEAVE, END THE RUN: the
// confirm stands with the focus on END THE RUN, the upper of the two stacked buttons. One more Confirm, the
// same press that brought the player there, ends the run. On the other windows the focus is on CANCEL.
//
// Typed here: the run's own names of the rows and buttons (src/app/core.ts presses them by these names) and
// the name of the confirm's screen (src/ui/flow.ts).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CELLS, pausePage } from './pause-page';

const LEAVE = 'run.pause.leave', END = 'run.pause.leave_end_btn', CANCEL = 'run.pause.leave_cancel';
const END_CONFIRM = 'end_run_confirm';

describe('The End the run confirm opens with the focus on CANCEL (SCREENS-run.md l.1104; GAME-PLAN-settings.md l.316)', () => {
  for (const { window, device } of CELLS) {
    it(`${window}, ${device}: LEAVE, END THE RUN: the confirm stands with the focus on CANCEL, and a Confirm pressed at once ends nothing`, { timeout: RIDES_LOOP_MS }, () => {
      const at = `${window}, ${device}`;
      const page = pausePage(window, device, at);
      page.press(LEAVE);
      page.press(END);
      expect(page.screen(), `${at}: the End the run confirm stands`).toBe(END_CONFIRM);
      expect(page.live(), `${at}: the confirm holds both buttons`).toEqual(expect.arrayContaining([END, CANCEL]));
      expect(page.picture(), `${at}: the focus as the confirm opens`).toBe(CANCEL);
      page.confirm();
      expect(page.core.state()?.run.end ?? null, `${at}: a Confirm pressed at once ends nothing`).toBeNull();
    });
  }
});
