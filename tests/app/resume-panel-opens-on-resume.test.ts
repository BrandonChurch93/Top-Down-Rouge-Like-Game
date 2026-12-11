// THE RESUME PANEL OPENS WITH THE FOCUS ON THE GOLD `RESUME` (a WORKING PICK of the lead, fr7t (4) of Dec 10,
// 2026, 10:39 PM MT, on floor reader 7's question: "it opens on the gold RESUME in all four windows; the one
// press of a returning player takes up his ride and does not open the prompt that throws it out. Undone by
// one change").
//
// The plan names no opening focus for the panel (game-plan/SCREENS-menus.md l.545: "`RESUME` (gold) and
// `ABANDON`"; l.578: "`RESUME` continues the saved state"; game-plan/GAME-PLAN-exact-rules.md I7: "confirm
// returns to the correct screen"); the gap goes to the planning side with the lead's list.
//
// What a player meets today, by a keyboard or a controller: a ride saved by SAVE AND LEAVE; on Main the
// Resume card; its panel opens with the focus on `ABANDON` on the wide window, the tablet and the upright
// phone (the first control the carried files of the panel name), and on the first weapon's tile on the
// sideways phone. The Confirm that opened the panel, pressed once more, opens the prompt that throws the ride
// out, or does nothing.
//
// Held here, in every cell (a keyboard alone on the four windows, a controller alone on the three with touch):
// the panel opens with the focus on `RESUME`; one Confirm more and the saved ride stands, taken up on the
// screen it was saved on (game-plan/GAME-PLAN-exact-rules.md H4; tests/app/resume-road.test.ts): the Pause
// here, where SAVE AND LEAVE was pressed.
// TO UNDO THE PICK: this file out, and the line of the cure in src/app/inputs/intents.ts.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME, screens as PANEL_SCREENS } from '../../src/ui/binders/resume_panel';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CELLS, PAUSE } from './pause-page';
import { savedPage } from './saved-page';

const [PANEL] = PANEL_SCREENS;

describe('the Resume panel opens with the focus on RESUME (the lead\'s working pick, fr7t (4))', () => {
  for (const { window, device } of CELLS) {
    it(`${window}, ${device}: the Resume card, Confirm: the panel stands with the focus on RESUME; Confirm again: the saved ride stands, on its Pause`, { timeout: RIDES_LOOP_MS }, async () => {
      const at = `${window}, ${device}`;
      const page = await savedPage(window, device, at);
      await page.press(RESUME_CARD);
      expect(page.screen(), `${at}: the Resume panel stands`).toBe(PANEL);
      expect(page.picture(), `${at}: the panel opens with the focus on RESUME`).toBe(RESUME);
      expect(page.core.state(), `${at}: no ride stands under the panel`).toBeNull();
      await page.confirm();
      expect(page.core.state(), `${at}: one Confirm more takes the saved ride up`).not.toBeNull();
      expect(page.screen(), `${at}: on the screen it was saved on, the Pause`).toBe(PAUSE);
    });
  }
});
