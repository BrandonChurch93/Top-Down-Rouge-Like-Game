// BEHIND DELETE SAVE AND IMPORT SAVE A PAGE WHOSE STORAGE REFUSES SAYS THE TROUBLE, AS ITS SETTINGS SAID IT
// (the keeper's row O4007, the road's part; the binders' part is held by
// tests/ui/binders/save-trouble-behind-prompts.test.ts).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. His storage refuses a write. The Settings' Save status tells him
// so in the trouble's own word and says nothing of a save that is kept (row O2771,
// tests/app/settings-save-status.test.ts). He presses Delete Save or Import Save: the prompt opens over the
// Settings, and behind its dim the same row says his progress is saved. The word changes under his hand at
// the press, and changes back when the prompt closes.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.131 (H7), of a page whose storage refuses: "avoid a saved
// check mark ... Settings says what is available"; game-plan/GAME-PLAN-settings.md l.67, the row
// `Save status`.
//
// WHERE THE CURE STANDS. The door by which the page takes the view (src/app/core.ts, `view`) tells the two
// prompts of the save what it tells the Settings (the apps builder's cure of row O3951): the trouble among
// it (`save`). The prompts' binders lay the trouble's word from what they are told
// (src/ui/save-scope-behind.ts, PICK J117). tests/app/save-scope-behind-prompts-road.test.ts walks the same
// road on a page that saves and says of this page "NOT HELD HERE".
//
// WHAT IS ASKED: the road is walked by the page's own presses and the words are read off the screen composed
// as the page composes it. Delete Save is walked to its SECOND step and back to the first; Import Save to its
// preview, a code read by the save. At each stand the screen says the trouble's word as often as the Settings
// said it, and no word of a kept save.
// NOT ASKED HERE: where the word stands (the binders' test holds the rows box for box), and a page that reads
// only: its Settings open neither prompt (src/app/core.ts, the rows of NOT_IN_RUN take no press there), so no
// press of that page leads behind them.
// The setup is this file's own, made as tests/app/settings-save-status.test.ts makes its page. No word of the
// game shown to a player and no number of the game is typed: the keys of the words are read from
// src/ui/save-status-row.ts, the controls from the road and the binders. TYPED, and each a name of the code:
// the status of a save whose storage refuses ('cannotSave', src/app/save), the key of the data's row the
// purse is read by ('first_clear_bonus'), and the fields of the views.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOT_IN_RUN, SETTINGS_OPENS } from '../../src/app/roads';
import type { Saves, SaveStatus } from '../../src/app/save/index';
import { bannerOf } from '../../src/app/trouble';
import { settingNumber } from '../../src/data/index';
import * as erase from '../../src/ui/binders/delete_save';
import * as bring from '../../src/ui/binders/import_save';
import { SCOPE_KEYS, STATUS_SAYS } from '../../src/ui/save-status-row';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage } from './save/web';

/** The limit of a test of this file: it reads carried files and rides no loop (the tools' own least for such a test). */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** How the save of this file's page stands: its storage refuses (src/app/save). */
const REFUSES: SaveStatus = 'cannotSave';
/** The trouble's own word, by the banner the app names for that standing (src/app/trouble.ts; src/ui/save-status-row.ts). */
const TROUBLE = words(STATUS_SAYS[bannerOf(REFUSES)!]);
/** Every word of a save that is kept (src/ui/save-status-row.ts). */
const KEPT = SCOPE_KEYS.map((key) => words(key));
/** The Settings' rows that open the two prompts, by the screen each opens (src/app/roads.ts). */
const opener = (screen: string): string => NOT_IN_RUN.find((control) => SETTINGS_OPENS[control] === screen)!;
const DELETE = erase.screens[0];
const IMPORT = bring.screens[0];
/** A purse of the data's own, stored; and another, the one the storage refuses. */
const GOLD = settingNumber('first_clear_bonus');
const REFUSED = GOLD + GOLD;

/** A page whose storage refuses, made as tests/app/settings-save-status.test.ts makes it, and its core. */
async function page(window: string): Promise<{ core: Core; saves: Saves }> {
  const door = faultyDoor(lastingStore().door());
  const { saves } = await openPage(door, browser().tab());
  await saves.changeAccount((draft) => { draft.gold = GOLD; });
  door.failWrites = true;
  expect((await saves.changeAccount((draft) => { draft.gold = REFUSED; })).saved).toBe(false);
  expect(saves.status()).toBe(REFUSES);
  return { core: createCore({ window: windowOf(window), seed: SEED, saves }), saves };
}
const shown = (core: Core): string[] => composed(core).controls.map((c) => c.id);
/** The Settings from the screen that stands, the tabs pressed until the group that holds the row asked is shown. */
function toRow(core: Core, row: string): void {
  expect(core.act(SETTINGS)).toBe('screen');
  for (const tab of shown(core).filter((id) => SETTINGS_TAB.test(id))) {
    if (shown(core).includes(row)) break;
    core.act(tab);
  }
  expect(shown(core), 'the group that holds the row').toContain(row);
}
/** The words of the save on the screen that stands, as the page composes it: the trouble's, and those of a kept save. */
const says = (core: Core): { trouble: string[]; kept: string[] } => {
  const texts = composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
  return { trouble: texts.filter((text) => text === TROUBLE), kept: texts.filter((text) => KEPT.includes(text)) };
};
/** What the Settings say of the save, with the row asked shown: the trouble's word, and no word of a kept save. */
function said(core: Core, row: string): { trouble: string[]; kept: string[] } {
  toRow(core, row);
  const now = says(core);
  expect(now.trouble.length, 'what the test stands on: the Settings say the trouble').toBeGreaterThan(0);
  expect(now.kept, 'what the test stands on: the Settings say no word of a kept save').toEqual([]);
  return now;
}

describe('behind Delete Save and Import Save a page whose storage refuses says the trouble, as its Settings said it (O4007; exact rules H7; GAME-PLAN-settings.md l.67)', () => {
  it('what the test stands on: there are windows to walk, the trouble has a word that is no word of a kept save, and each prompt has its row', () => {
    expect(WINDOWS.length).toBeGreaterThan(0);
    expect(TROUBLE.length).toBeGreaterThan(0);
    expect(KEPT.length).toBeGreaterThan(0);
    expect(KEPT).not.toContain(TROUBLE);
    expect([DELETE, IMPORT].map(opener).every((row) => typeof row === 'string')).toBe(true);
  });

  for (const window of WINDOWS) {
    it(`${window}: Delete Save, on its first step, on its second and back on the first, says behind it the trouble as the Settings said it, and no word of a kept save`, async () => {
      const { core } = await page(window);
      const word = said(core, opener(DELETE));
      expect(core.act(opener(DELETE))).toBe('screen');
      expect(core.screen()).toEqual({ id: DELETE, moment: erase.deleteMoment(erase.STEPS[0]) });
      expect(says(core), 'the first step').toEqual(word);
      expect(core.act(erase.GO_ON[erase.STEPS[0]])).toBe('screen');
      expect(core.screen()).toEqual({ id: DELETE, moment: erase.deleteMoment(erase.STEPS[1]) });
      expect(says(core), 'the second step').toEqual(word);
      expect(core.act(erase.CANCEL)).toBe('screen');
      expect(core.screen()).toEqual({ id: DELETE, moment: erase.deleteMoment(erase.STEPS[0]) });
      expect(says(core), 'back on the first step').toEqual(word);
      // Out of the prompt the Settings say what they said.
      expect(core.act(erase.CANCEL)).toBe('screen');
      expect(core.screen().id).toBe(SETTINGS);
      expect(says(core), 'the Settings again').toEqual(word);
    }, TEST_MS);

    it(`${window}: Import Save, with its box empty, with a code in the box and on its preview, says behind it the trouble as the Settings said it, and no word of a kept save`, async () => {
      const { core, saves } = await page(window);
      const word = said(core, opener(IMPORT));
      expect(core.act(opener(IMPORT))).toBe('screen');
      expect(core.screen().id).toBe(IMPORT);
      const empty = core.screen().moment;
      expect(says(core), 'the box empty').toEqual(word);
      expect(core.paste(saves.exportCode())).toBe(true);
      const filled = core.screen().moment;
      expect(filled, 'what the test stands on: a code in the box is another moment').not.toBe(empty);
      expect(says(core), 'a code in the box').toEqual(word);
      expect(core.act(bring.CONTINUE)).toBe('screen');
      expect((core.view() as bring.ImportView).facts, 'what the test stands on: the save read the code, and the preview stands').not.toBeNull();
      expect(core.screen().moment).not.toBe(filled);
      expect(says(core), 'the preview').toEqual(word);
      // Out of the prompt the Settings say what they said.
      expect(core.act(bring.CANCEL)).toBe('screen');
      expect(core.screen().id).toBe(SETTINGS);
      expect(says(core), 'the Settings again').toEqual(word);
    }, TEST_MS);
  }
});
