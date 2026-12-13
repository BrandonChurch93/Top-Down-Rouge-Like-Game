// THE RESTART CONFIRM OPENS WITH THE FOCUS ON CANCEL IN EVERY WINDOW (beside floor reader 7's fault 22).
//
// The rule is the lead's working pick of Dec 10, 2026, 10:05 PM MT (fr7s), on floor reader 7's question: "it
// opens on CANCEL in all four windows, as it does on three today (a Restart throws the ride out as End the run
// does; the plan names no opening focus for it; undone by one change)". The plan's lines beside it:
// game-plan/GAME-PLAN-settings.md l.316, "Destructive modals (`End the run`, `Abandon`, `Delete save`, `Banish
// carried item`) default focus to `Cancel`"; game-plan/GAME-PLAN-exact-rules.md G6, "End the run and Restart
// require a separate explicit Confirm".
//
// What a player meets: on the upright phone, with a keyboard or a controller: Pause, RESTART: the confirm
// stands with the focus on RESTART, the upper of the two stacked buttons. One more Confirm, the same press
// that brought the player there, throws the ride out. On the other windows the focus is on CANCEL.
//
// Typed here: the run's own names of the row and the buttons (src/app/core.ts presses them by these names) and
// the name of the confirm's screen (src/ui/flow.ts).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CELLS, pausePage } from './pause-page';

const RESTART_ROW = 'run.pause.restart', RESTART = 'run.pause.restart_btn', CANCEL = 'run.pause.leave_cancel';
const RESTART_CONFIRM = 'restart_confirm';

describe('The Restart confirm opens with the focus on CANCEL (the lead\'s pick of Dec 10, 2026, fr7s)', () => {
  for (const { window, device } of CELLS) {
    it(`${window}, ${device}: RESTART: the confirm stands with the focus on CANCEL, and a Confirm pressed at once restarts nothing`, { timeout: RIDES_LOOP_MS }, () => {
      const at = `${window}, ${device}`;
      const page = pausePage(window, device, at);
      const ride = page.core.state();
      page.press(RESTART_ROW);
      expect(page.screen(), `${at}: the Restart confirm stands`).toBe(RESTART_CONFIRM);
      expect(page.live(), `${at}: the confirm holds both buttons`).toEqual(expect.arrayContaining([RESTART, CANCEL]));
      expect(page.picture(), `${at}: the focus as the confirm opens`).toBe(CANCEL);
      page.confirm();
      expect(page.core.state(), `${at}: a Confirm pressed at once leaves the same ride standing`).toBe(ride);
      expect(page.core.state()?.run.end ?? null, `${at}: and ends nothing`).toBeNull();
    });
  }
});
