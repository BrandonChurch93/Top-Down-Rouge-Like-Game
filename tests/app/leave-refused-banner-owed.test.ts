// ROW O2619, THE BANNER OWED (the keeper's rev 239; the scaffold builder's mail of Dec 10, 2026, 3:14 AM MT: "a
// refused Save and leave leaves the Leave screen standing with nothing said; no composed moment holds a banner
// there"). RED where it was laid (on 3393101c): the four windows, none says the banner.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.103, G6: "If that write fails, stay frozen on the Leave screen
// with the failure banner and a route back to Pause; do not claim the run is saved or discard it."
// game-plan/SCREENS-run.md l.1099: "If saving fails, the run stays frozen and shows the `Progress cannot be
// saved` banner". exact-rules l.131, H7: "On failure keep a persistent `Progress cannot be saved` banner ... it
// stays while the condition holds ... Over a prompt it stands outside the prompt, and it is not drawn over live
// play (LR408)".
// HELD HERE, through the page's own core and as drawn, with a store that refuses from before the Pause
// (tests/app/leave-refused.ts): on the Leave screen, once SAVE AND LEAVE has been pressed, the banner's words
// (`menu.save.cannot_save`, the data's) stand on the screen. WHERE they stand is the composer's and the
// planning's (H7: outside the prompt); this test asks that they are said.
// MEASURED where it was laid: the save says `cannotSave`; SAVE AND LEAVE is drawn dim and its press is none
// (src/ui/binders/pause.ts `bindPrompt`, the manager's ruling O10), on a store that refuses and on one that
// writes alike; the Leave screen says the banner nowhere before or after the press; the one composed moment of
// the screen (src/ui/layouts/leave_prompt/, twelve files) holds the key in no file.
// PICK (game-plan/GAME-PLAN-exact-rules.md l.103, G6, against l.131, H7): the banner is asked once SAVE AND
// LEAVE has been pressed (G6: "If that write fails"), not from the moment the Leave screen opens on a save that
// already says it cannot (H7: "it stays while the condition holds"): the lesser demand, which either reading
// owes. MEASURED beside it, not held: the Leave screen and the Pause behind it say the banner nowhere while
// the save says `cannotSave`.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { BANNER, LEAVE_SCREEN, SAVE_AND_LEAVE, leaveRefused, said, settled } from './leave-refused';

const NONE = [].length;

describe('a refused Save and leave says the failure banner on the Leave screen (row O2619, G6)', () => {
  for (const window of WINDOWS) {
    it(`${window}: after the press on a store that refuses, the Leave screen says the banner`, async () => {
      const { core, saves } = await leaveRefused(window);
      expect(saves.status()).toBe('cannotSave');
      core.act(SAVE_AND_LEAVE);
      for (const _ of WINDOWS) { core.step(); await settled(saves); }
      expect(core.screen().id).toBe(LEAVE_SCREEN);
      expect(said(core, BANNER()), `the Leave screen says "${BANNER()}"`).toBeGreaterThan(NONE);
    }, RIDES_REAL_LOOP_MS);
  }
});
