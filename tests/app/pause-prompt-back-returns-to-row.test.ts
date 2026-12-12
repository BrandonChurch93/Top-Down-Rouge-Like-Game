// FLOOR READER 7'S FAULT 20 (Dec 10, 2026): BACK FROM A PROMPT OF THE PAUSE LEAVES THE FOCUS ON THE FIRST TAB,
// NOT ON THE ROW THAT OPENED THE PROMPT.
//
// The rule (game-plan/GAME-PLAN-settings.md l.316): "opening any modal (Buy confirm, Refund confirm, Leave
// confirm, Import preview, Delete save confirm, Banish confirm) moves focus into the modal and traps focus
// inside until closed. ... Closing a modal restores focus to the exact button or grid tile that opened it."
// The Back table (game-plan/GAME-PLAN-exact-rules.md, I4): "Leave | Pause | Cancels and returns to Pause";
// "End the run or Restart confirm | Leave or Pause respectively | Cancels without banking or restarting".
//
// What a player meets: on the Pause the focus is brought down to RESTART or to LEAVE and Confirm is pressed;
// the prompt stands; Back (or CANCEL) closes it, and the Pause stands again with the focus on its first tab,
// BUILD. The place is lost: the player who cancelled must walk the list again, and a Confirm pressed at once
// switches a tab instead of asking again.
//
// Typed here: the run's own names of the rows and of CANCEL (src/app/core.ts presses them by these names) and
// the names of the two prompts' screens (src/ui/flow.ts).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CELLS, PAUSE, pausePage } from './pause-page';

const CANCEL = 'run.pause.leave_cancel';
/** The rows of the Pause that open a prompt, each with the screen it opens. */
const OPENERS = [
  { row: 'run.pause.restart', prompt: 'restart_confirm' },
  { row: 'run.pause.leave', prompt: 'leave_prompt' },
] as const;
/** The ways a prompt is closed with nothing done: the device's Back, and CANCEL pressed. */
const WAYS = ['Back', 'CANCEL'] as const;

describe('Back from a prompt of the Pause puts the focus on the row that opened it (GAME-PLAN-settings.md l.316)', () => {
  for (const { window, device } of CELLS) for (const { row, prompt } of OPENERS) for (const way of WAYS) {
    it(`${window}, ${device}: ${row} opens ${prompt}; ${way} closes it and the focus is on ${row}`, { timeout: RIDES_LOOP_MS }, () => {
      const at = `${window}, ${device}, ${row}, ${way}`;
      const page = pausePage(window, device, at);
      page.press(row);
      expect(page.screen(), `${at}: the prompt stands`).toBe(prompt);
      expect(page.live(), `${at}: the prompt holds CANCEL`).toContain(CANCEL);
      if (way === 'Back') page.back(); else page.press(CANCEL);
      expect(page.screen(), `${at}: the Pause stands again`).toBe(PAUSE);
      expect(page.core.state()?.run.end ?? null, `${at}: nothing ended`).toBeNull();
      expect(page.picture(), `${at}: the focus is on the row that opened the prompt`).toBe(row);
    });
  }
});
