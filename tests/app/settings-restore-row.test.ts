// ROW O470 OF THE KEEPER'S LIST, ITS CLAUSE (2) ALONE (work/OWED.md rev 304; the app's builder's): the row
// RESTORE PURCHASES in the Settings THE APP OPENS, with `packs` on.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. In a build that sells packs, a player who opens Settings finds no
// RESTORE PURCHASES among the rows of the save: the one place outside the packs' list where the plan lets him
// bring back what he bought is not there.
//
// THE PLAN. game-plan/PACKS.md l.178: "Two controls (P2C-184 g): `RESTORE PURCHASES` at the foot of the list,
// and the row `RESTORE PURCHASES` in Settings (S22)"; "Both are drawn only with `packs` on." l.70, of the build
// with `packs` off: "Settings shows no `RESTORE PURCHASES` row."
//
// WHAT STANDS ON MAIN 567ee9a4 (READ by me, Dec 11, 2026): the seam declares `settingsLayout`
// (src/app/doorways/pack-pages.ts l.76) and src/packs/pages.ts makes it (l.253); no file of src/app calls it.
// tests/packs/settings-row.test.ts and tests/ui/binders/settings-packs.test.ts hold the seam and the binder;
// no test opens the Settings of the app with the pages behind the core.
//
// WHAT THIS FILE HOLDS, by the owner's yes of 5:42 PM MT, Dec 11, 2026 (the app's builder's): the real pack
// pages on the test adapter's store behind the real core, as tests/app/pack-notice-on-menus.test.ts wires
// them, the Settings opened by its gear and brought to the group that holds Export, and the screen read as the
// page composes it (tests/app/helpers.ts `composed`). Asked in the four windows: the row's control stands once
// and its words stand once. The control of the file: with no pages handed to the core (`packs` off) neither
// stands, in the same group.
// A RED, written before its cure: on 567ee9a4 the four of `packs on` fail (no control and no words of the row).
// NOT ASKED: a place, a plate, a size, the row's states (dimmed, running, its answer), the press. They are the
// seam's (tests/packs/settings-row.test.ts) until the row stands in the app.
//
// THE PICKS OF THIS TEST (mine; the owner may turn each):
// PICK 1: what stands on the screen is read by tests/app/helpers.ts `composed`, the core's view through the
//   screen's binder and the composer. A row laid by the page over the core (src/app/game.ts) and not through
//   the core's view is not seen by this file.
// PICK 2: the row stands in the group that holds Export (game-plan/PACKS.md l.185 names it with
//   `IMPORT SAVE CODE` and `DELETE SAVE`); the group is reached as tests/app/settings-save-moments.test.ts
//   reaches it.
//
// No number of the game is typed here: the windows are config/showcase.json's, the words are the text table's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { RESTORE_ROW_TEXT } from '../../src/packs/pages';
import { words } from '../../src/ui/words';
import { SHAPES, launched } from '../packs/helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, windowOf } from './helpers';

/** The limit of every test of this file, by its name: it opens a core and rides no loop longer than the least of a loop. */
const TEST_MS = RIDES_LOOP_MS;
/** The four windows by their names in config/showcase.json. */
const WINDOWS = SHAPES.map((shape) => shape.window);
/** The Save group's own Export, by which the group is known (tests/app/settings-save-moments.test.ts). */
const EXPORT = 'menu.settings.export';

/** The Settings with the group that holds Export open, reached from the gear of the screen that stands. */
function openSave(core: Core): void {
  expect(core.act(SETTINGS)).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
}
/** How many controls of the screen are the row's, and how many of its words are the row's words. */
const rowsShown = (core: Core): { controls: number; words: number } => {
  const now = composed(core);
  return {
    controls: now.controls.filter((c) => c.id === RESTORE_ROW_TEXT).length,
    words: now.items.filter((item) => item.kind === 'text' && item.text === words(RESTORE_ROW_TEXT)).length,
  };
};

describe('O470 (2): the row RESTORE PURCHASES in the Settings the app opens (game-plan/PACKS.md l.178, l.70)', () => {
  it('the control: the row has words of its own in the text table', () => {
    expect(words(RESTORE_ROW_TEXT)).not.toBe('');
    expect(words(RESTORE_ROW_TEXT)).not.toBe(RESTORE_ROW_TEXT);
    expect(words(RESTORE_ROW_TEXT)).not.toBe(words(EXPORT));
  }, TEST_MS);

  for (const window of WINDOWS) {
    it(`${window}, packs off: the Settings show no row "${words(RESTORE_ROW_TEXT)}" (l.70)`, () => {
      const core = createCore({ window: windowOf(window), seed: SEED });
      openSave(core);
      expect(rowsShown(core)).toEqual({ controls: 0, words: 0 });
    }, TEST_MS);

    it(`${window}, packs on: the Settings show the row "${words(RESTORE_ROW_TEXT)}" once, a control with its words (l.178)`, async () => {
      const p = await launched();
      const pages = p.pages;
      const core = createCore({ window: windowOf(window), seed: SEED, packs: pages });
      openSave(core);
      await core.packsReady();
      expect(rowsShown(core)).toEqual({ controls: 1, words: 1 });
    }, TEST_MS);
  }
});
