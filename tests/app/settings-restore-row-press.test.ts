// ROWS O65 AND O470 (2) OF THE KEEPER'S LIST, THE ROW'S COMING AND ITS PRESS (the app's builder's files; written
// by the cards' builder on his word of Dec 12, 2026, 1:34 PM MT: "a NEW tests/app/settings-restore-row-press.test.ts
// is yours to lay").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. In a build that sells packs he opens Settings, comes to the rows of
// the save and waits: the row RESTORE PURCHASES never comes unless he presses something else; or it is there
// and his press on it does nothing; or a press lands on a row that is not drawn yet and a restore runs he did
// not ask for.
//
// THE PLAN. game-plan/PACKS.md l.178: "the row `RESTORE PURCHASES` in Settings (S22)", "Both are drawn only with
// `packs` on."; l.179: "It runs only on the player's press."; l.184: "While a restore runs, the row is dimmed
// and takes no second press."; l.70, of a build with `packs` off: "Settings shows no `RESTORE PURCHASES` row."
//
// THE OWNER'S BOUNDS, held here (the app's builder, Dec 12, 2026, 1:24 PM and 1:34 PM MT): "`packsFile()` is null
// and `packsReady()` resolves at once where no pack option is given"; "the row's control takes its press only
// while the file stands"; "the row must come BY ITSELF when the file stands, with no press of the player's".
// The pack pages give the Save group with the row by a Promise (src/app/doorways/pack-pages.ts `settingsLayout`);
// until it has come the carried group stands, which holds no row.
//
// WHAT THIS FILE HOLDS: the real pack pages on the test adapter's store behind the real core, as
// tests/app/settings-restore-row.test.ts wires them, the screen read as the page composes it (tests/app/helpers.ts
// `composed`), in the four windows.
// NOT ASKED: the row's place and plate, the answer's words in the tooltip, the row opened from Pause and in the
// second tab (the seam's own tests hold its states: tests/packs/settings-row.test.ts), the page's own picture
// (src/app/game.ts asks the core for the file at every picture; no test of this file stands a page up).
//
// No number of the game is typed here: the windows are config/showcase.json's, the words are the text table's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { RESTORE_ROW_TEXT } from '../../src/packs/pages';
import { words } from '../../src/ui/words';
import { HERE, SHAPES, launched } from '../packs/helpers';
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
/** Whether a Promise is settled already: asked one turn of the waiting work after it. */
async function settledNow(waited: Promise<void>): Promise<boolean> {
  let settled = false;
  void waited.then(() => { settled = true; });
  await Promise.resolve();
  return settled;
}

describe('O65, O470 (2): the row RESTORE PURCHASES comes by itself and takes its press only while it stands (game-plan/PACKS.md l.178, l.179, l.184)', () => {
  for (const window of WINDOWS) {
    it(`${window}, packs off: the core holds no file of the pages, waits for none, and a press by the row's name runs nothing`, async () => {
      const core = createCore({ window: windowOf(window), seed: SEED });
      openSave(core);
      expect(core.packsFile()).toBeNull();
      expect(await settledNow(core.packsReady())).toBe(true);
      const before = composed(core).controls.map((c) => c.id);
      core.act(RESTORE_ROW_TEXT);
      expect(core.packsFile()).toBeNull();
      expect(composed(core).controls.map((c) => c.id)).toEqual(before);
      expect(rowsShown(core)).toEqual({ controls: 0, words: 0 });
    }, TEST_MS);

    it(`${window}, packs on: the group stands with no row until the pages' file has come, then the row is there with no press taken`, async () => {
      const p = await launched();
      const core = createCore({ window: windowOf(window), seed: SEED, packs: p.pages });
      openSave(core);
      // The gap: the file is asked for and has not come; the carried group stands.
      expect(core.packsFile()).toBeNull();
      expect(rowsShown(core)).toEqual({ controls: 0, words: 0 });
      // The Promise settled, and nothing pressed: the row stands.
      await core.packsReady();
      expect(core.packsFile()).not.toBeNull();
      expect(rowsShown(core)).toEqual({ controls: 1, words: 1 });
    }, TEST_MS);

    it(`${window}, packs on: a press by the row's name while its file is on the way runs no restore`, async () => {
      const p = await launched();
      const core = createCore({ window: windowOf(window), seed: SEED, packs: p.pages });
      openSave(core);
      expect(core.packsFile()).toBeNull();
      expect(core.act(RESTORE_ROW_TEXT)).toBe('none');
      expect(p.pages.restoreRow(HERE).dim).toBe(false);
      await p.pages.settled();
      expect(p.pages.restoreRow(HERE).answer).toBeNull();
    }, TEST_MS);

    it(`${window}, packs on: a press on the row that stands runs the pages' restore, a second press while it runs is not taken, and its answer goes when the Settings are left`, async () => {
      const p = await launched();
      const core = createCore({ window: windowOf(window), seed: SEED, packs: p.pages });
      openSave(core);
      await core.packsReady();
      expect(p.pages.restoreRow(HERE)).toEqual({ textKey: RESTORE_ROW_TEXT, dim: false, answer: null });
      expect(core.act(RESTORE_ROW_TEXT)).toBe('screen');
      // l.184: "While a restore runs, the row is dimmed and takes no second press."
      expect(p.pages.restoreRow(HERE).dim).toBe(true);
      expect(core.act(RESTORE_ROW_TEXT)).toBe('none');
      await p.pages.settled();
      expect(p.pages.restoreRow(HERE).dim).toBe(false);
      expect(p.pages.restoreRow(HERE).answer).not.toBeNull();
      // The row stands again once the file of its answer has come, with no press taken.
      await core.packsReady();
      expect(rowsShown(core).controls).toBe(1);
      // The Settings left: the pages are told, and the answer is gone (src/app/doorways/pack-pages.ts `leftSettings`).
      expect(core.act(BACK)).toBe('screen');
      expect(core.screen().id).not.toBe(SETTINGS);
      expect(core.packsFile()).toBeNull();
      expect(p.pages.restoreRow(HERE).answer).toBeNull();
    }, TEST_MS);
  }
});
