// ROW O2418, WHERE THE NEW BADGE IS DRAWN ON MAIN (the keeper's list: "the NEW badge is bound to nothing").
// What the badge is owed to tell is a test that stands red, 24 of 24, in the commit 690020eb and comes back
// with its cure (LR430: Main's STORE wears NEW while the Store holds a new thing, and only then). This
// file holds what stands and is right whatever binds it: WHERE the badge is drawn when Main draws it, on the
// four windows at every Text size, through the page's own core and as drawn.
//
// THE PLAN: game-plan/SCREENS-menus.md l.113: "Chest and `STORE`, gold `NEW` over Store"; game-plan/
// LEAD-RULINGS.md LR430 (2) (l.553): "The gold `badge` ... stands on the thing ... and on Main's entry to that
// screen."
// HELD HERE: where Main draws the badge's word it draws it once, on its own plate (the kit's part `tag.new`,
// the word's box the plate's box), on Main's entry to the Store: between STORE's two sides, its middle to the
// right of STORE's middle, across STORE's upper edge (its top above the edge and its foot below it). And the
// Main of a profile with nothing owed and nothing new draws no badge.
// The Main that draws it here is the one of an account with BOTH a presentation owed and a found weapon revealed
// and not yet seen (tests/app/main-new-badge.ts `ACCOUNTS.both`; the second screens' helper's word of Dec 10,
// 2026, 7:55 AM MT, passed by the screens and app builder at 9:30 AM: the account of this line is `fresh` or
// `both` under his `MainView.fresh` of O2418). `both` is taken since it draws the badge on either side of that
// cure: before it Main holds the badge where a presentation is owed (the only Main the core reached then that
// held it), after it where the Store holds a new thing.
// PICK (game-plan/SCREENS-menus.md l.113, "gold `NEW` over Store"): "over" is held as the place the carried
// files give it in every window and at every Text size (across STORE's upper edge, right of its middle), no
// distance of it; the mark itself stays Brandon's to pass (LR430 (4), LR382, LEAD-RULINGS.md l.553 and l.505).
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { WINDOWS, foot, middle, partOf } from './hand-head';
import { composed } from './helpers';
import { ACCOUNTS, NEW, READS_CARRIED_MS, STORE, badges, mainOf } from './main-new-badge';

const [NONE, ONE] = [[].length, [NEW].length];
/** The kit's part the badge's plate is (public/assets/ui/kit/register.json). */
const PLATE = 'tag.new';

describe('where Main draws NEW it stands on the upper right of STORE, once, on its plate (row O2418, LR430 (2))', () => {
  for (const window of WINDOWS) {
    for (const scale of textScales()) {
      it(`${window} at Text size ${pctOf(scale)}: the badge is on STORE, across its upper edge, right of its middle`, () => {
        const core = mainOf(window, ACCOUNTS.both, pctOf(scale));
        const screen = composed(core);
        const store = screen.controls.find((control) => control.id === STORE)!.drawn;
        const said = badges(core);
        expect(said.length, `the badge's word "${NEW()}" is drawn once`).toBe(ONE);
        const badge = said[NONE]!.rect;
        const plates = screen.items.filter((item) => partOf(item) === PLATE);
        expect(plates.map((plate) => plate.rect), 'the word stands on its plate, box on box').toEqual([badge]);
        expect(badge.x, 'inside STORE\'s left side').toBeGreaterThanOrEqual(store.x);
        expect(badge.x + badge.width, 'inside STORE\'s right side').toBeLessThanOrEqual(store.x + store.width);
        expect(middle(badge), 'right of STORE\'s middle').toBeGreaterThan(middle(store));
        expect(badge.y, 'its top is above STORE\'s upper edge').toBeLessThan(store.y);
        expect(foot(badge), 'its foot is below STORE\'s upper edge').toBeGreaterThan(store.y);
        expect(foot(badge), 'and above STORE\'s foot').toBeLessThan(foot(store));
      }, READS_CARRIED_MS);
      it(`${window} at Text size ${pctOf(scale)}: nothing owed and nothing new: Main draws no badge`, () => {
        const core = mainOf(window, ACCOUNTS.neither, pctOf(scale));
        expect(badges(core).length).toBe(NONE);
        expect(composed(core).items.filter((item) => partOf(item) === PLATE).length).toBe(NONE);
      }, READS_CARRIED_MS);
    }
  }
});
