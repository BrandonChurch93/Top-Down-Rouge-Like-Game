// ROW O2418, THE NEW BADGE ON MAIN'S STORE IS BOUND TO NOTHING (the keeper's list; the lead's line of Dec 9, 2026,
// 4:37 PM MT: "the NEW badge is bound to nothing"; from the second screens helper's record of the receipt on
// Main, work/reports/screens_helper_2.md: "the `NEW` badge over STORE stands on every Main with the Resume card
// and on none without: the card files compose it and the binder binds it to nothing").
// RED where it was laid (on 3393101c), the four windows at every Text size: 24 of 24.
//
// WHAT A PLAYER EXPECTS IT TO TELL, BY THE PLAN:
// - game-plan/SCREENS-menus.md l.113: "Chest and `STORE`, gold `NEW` over Store ... `NEW` is earned, not a sale tag".
// - game-plan/LEAD-RULINGS.md LR430 (l.553): "(1) A thing is NEW from the moment it is revealed, won or granted
//   until the player has focused it once. (2) The gold `badge` (LR247 (20)) stands on the thing, on a tab that
//   holds one ..., and on Main's entry to that screen. (3) Each clears when nothing under it is new."
// - LR382 (l.505): the mark is Brandon's to pass; "Until he answers, both are drawn as the plan has them".
// So Main's STORE wears NEW exactly while the Store holds a thing that is new: the save's `fresh`
// (src/app/save/account.ts; a found weapon is put there at its reveal, src/app/core.ts `revealLoan`), which the
// Store's own binder reads for its tab and its tile (src/ui/binders/store.ts `view.fresh`).
// WHAT STANDS (MEASURED where this was laid): `MainView` (src/ui/binders/main_menu.ts) carries nothing of
// `fresh`; the badge is a piece of five of Main's sixteen composed moments in every window and at every Text
// size (`saved`, `cannot_save_saved_not_approved`, `view_victory`, `view_victory_not_approved`,
// `cannot_save_view_victory_not_approved`) and of none of the other eleven, and the binder neither shows nor
// hides it. Through the core Main holds no ride kept (src/app/core.ts `account`: Resume is on no road yet), so
// today the badge is drawn exactly where a presentation is owed (VIEW VICTORY stands), whatever is new, and
// never on the Main of a profile whose Store holds a new thing.
// HELD HERE, through the page's own core and as drawn: the Store opened from Main is the witness (it wears NEW
// where a thing of it is new and none where none is); Main's badge stands where the Store's does and nowhere else.
// PICK (game-plan/LEAD-RULINGS.md l.553, LR430 (2) and (3)): what "holds a new thing" means is not read from the
// account by this test; the Store as drawn is asked (its own NEW standing or not), so that the two screens are
// held to agree whatever the binder reads.
// PICK (LR430 (1), l.553: "revealed, won or granted"): the new thing made here is a found weapon revealed, the
// one road the page's own core writes `fresh` by today; a thing won or granted is not made here.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { WINDOWS } from './hand-head';
import { ACCOUNTS, READS_CARRIED_MS, STORE, STORE_SCREEN, badges, mainOf } from './main-new-badge';

const NONE = [].length;

describe('Main\'s STORE wears NEW while the Store holds a new thing, and only then (row O2418, LR430)', () => {
  for (const window of WINDOWS) {
    for (const scale of textScales()) {
      const at = `${window} at Text size ${pctOf(scale)}`;
      it(`${at}: a found weapon is new and no presentation is owed: the Store wears NEW, and Main's STORE wears it`, () => {
        const core = mainOf(window, ACCOUNTS.fresh, pctOf(scale));
        const onMain = badges(core).length;
        expect(core.act(STORE)).toBe('screen');
        expect(core.screen().id).toBe(STORE_SCREEN);
        expect(badges(core).length, 'the Store wears NEW on what is new: the witness').toBeGreaterThan(NONE);
        expect(onMain, 'Main\'s entry to the Store wears NEW (LR430 (2))').toBeGreaterThan(NONE);
      }, READS_CARRIED_MS);
      it(`${at}: nothing is new and a presentation is owed: the Store wears no NEW, and Main's STORE wears none`, () => {
        const core = mainOf(window, ACCOUNTS.owed, pctOf(scale));
        const onMain = badges(core).length;
        expect(core.act(STORE)).toBe('screen');
        expect(core.screen().id).toBe(STORE_SCREEN);
        expect(badges(core).length, 'the Store wears no NEW: the witness').toBe(NONE);
        expect(onMain, 'Main\'s badge clears when nothing under it is new (LR430 (3))').toBe(NONE);
      }, READS_CARRIED_MS);
    }
  }
});
