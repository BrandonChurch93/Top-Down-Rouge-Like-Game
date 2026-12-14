// BEHIND DELETE SAVE AND IMPORT SAVE THE PAGE SAYS WHERE IT KEEPS ITS SAVE, AS ITS SETTINGS SAID IT (the
// keeper's row O3951, the app's part; the binders' part is held by
// tests/ui/binders/save-scope-behind-prompts.test.ts).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. He plays in a browser, and the Settings' Save status tells him
// where his progress is kept (row O2811, tests/app/settings-save-browser.test.ts). He presses Delete Save or
// Import Save: the prompt opens over the Settings, and behind its dim the same row says the other word of a
// save that is kept. The word changes under his hand at the press, and changes back when the prompt closes.
//
// THE PLAN. game-plan/STORES.md l.932, the row of the Save status; game-plan/GAME-PLAN-settings.md l.67, the
// row `Save status`.
//
// WHERE THE CURE STANDS (the apps builder's place, his line of Dec 14, 2026, 12:36:52 PM MT): the door by which
// the page takes the view (src/app/core.ts, `view`) tells the two prompts of the save what it tells the
// Settings; the view a prompt keeps is not touched, so no reducer and no trail carries it. The prompts'
// binders lay the word from what they are told (src/ui/save-scope-behind.ts, PICK J116).
//
// WHAT IS ASKED (his terms): the road is walked by the page's own presses and the word is read off the screen
// composed as the page composes it. Delete Save is walked to its SECOND step and back to the first; Import
// Save to its preview, a code read by the save. At each stand the words of a kept save on the screen are the
// one word the Settings said, once.
// NOT HELD HERE: a page with a trouble of the save. Behind the prompts its carried files say the word of a
// kept save (named to the keeper as a find of its own); no clause here asks it either way.
// AT THE DOOR ITSELF (the apps builder's word of 12:49:08 PM MT): the view the page takes of a prompt holds,
// beyond the view the prompt keeps, what it is told of the save (`save`, `scope`) and nothing else. It asks
// what tests/app/import-through-save.test.ts no longer can once its helper gives the kept view alone.
// The setup is this file's own, made as tests/app/settings-save-browser.test.ts makes its page. No word of the
// game shown to a player and no number of the game is typed: the keys of the words are read from
// src/ui/save-status-row.ts, the controls from the road and the binders. TYPED, and each a name of the code:
// the status of a save that is kept ('saved', src/app/save), the key of the data's row the purse is read by
// ('first_clear_bonus'), and the fields of the views.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOT_IN_RUN, SETTINGS_OPENS } from '../../src/app/roads';
import type { Saves } from '../../src/app/save/index';
import { settingNumber } from '../../src/data/index';
import * as erase from '../../src/ui/binders/delete_save';
import * as bring from '../../src/ui/binders/import_save';
import { SCOPE_KEYS } from '../../src/ui/save-status-row';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { lastingStore } from './save/kit';
import { browser, openPage } from './save/web';

/** The limit of a test of this file: it reads carried files and rides no loop (the tools' own least for such a test). */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** Every word of a save that is kept (src/ui/save-status-row.ts). */
const KEPT = SCOPE_KEYS.map((key) => words(key));
/** The Settings' rows that open the two prompts, by the screen each opens (src/app/roads.ts). */
const opener = (screen: string): string => NOT_IN_RUN.find((control) => SETTINGS_OPENS[control] === screen)!;
const DELETE = erase.screens[0];
const IMPORT = bring.screens[0];
/** What the door tells a prompt of the save beyond its kept view, by the fields' names (src/ui/save-scope-behind.ts, SaveBehindView). */
const TOLD = ['save', 'scope'];
/** The fields of the view each prompt keeps: the type check holds that they are the view's own, all and no other. */
const KEEPS_DELETE = Object.keys({ step: erase.STEPS[0] } satisfies erase.DeleteView);
const KEEPS_IMPORT = Object.keys({ pasted: '', refusal: null, facts: null } satisfies bring.ImportView);
/** The fields of the view the page takes, in order. */
const fields = (core: Core): string[] => Object.keys(core.view() as object).sort();
/** A purse of the data's own, so the profile is one that was saved. */
const GOLD = settingNumber('first_clear_bonus');

/** A page that saves in a browser, and its core. */
async function page(window: string): Promise<{ core: Core; saves: Saves }> {
  const { saves } = await openPage(lastingStore().door(), browser().tab());
  await saves.changeAccount((draft) => { draft.gold = GOLD; });
  expect(saves.status()).toBe('saved');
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
/** The words of a kept save on the screen that stands, as the page composes it. */
const kept = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' && KEPT.includes(item.text) ? [item.text] : []));
/** The one word the Settings say of the save, with the row asked shown. */
function said(core: Core, row: string): string {
  toRow(core, row);
  const now = kept(core);
  expect(now, 'what the test stands on: the Settings say one word of a kept save, once').toHaveLength(1);
  return now[0]!;
}

describe('behind Delete Save and Import Save the page says where it keeps its save, as its Settings said it (O3951; STORES.md l.932; GAME-PLAN-settings.md l.67)', () => {
  it('what the test stands on: there are windows to walk, the words of a kept save are more than one, each some word, and each prompt has its row', () => {
    expect(WINDOWS.length).toBeGreaterThan(0);
    expect(new Set(KEPT).size).toBe(KEPT.length);
    expect(KEPT.length).toBeGreaterThan(1);
    expect(KEPT.every((word) => word.length > 0)).toBe(true);
    expect([DELETE, IMPORT].map(opener).every((row) => typeof row === 'string')).toBe(true);
  });

  for (const window of WINDOWS) {
    it(`${window}: Delete Save, on its first step, on its second and back on the first, says behind it the word the Settings said, once, and no other word of a kept save`, async () => {
      const { core } = await page(window);
      const word = said(core, opener(DELETE));
      expect(core.act(opener(DELETE))).toBe('screen');
      expect(core.screen()).toEqual({ id: DELETE, moment: erase.deleteMoment(erase.STEPS[0]) });
      expect(kept(core), 'the first step').toEqual([word]);
      expect(fields(core), 'the door: the kept view, and what it is told of the save').toEqual([...KEEPS_DELETE, ...TOLD].sort());
      expect(core.act(erase.GO_ON[erase.STEPS[0]])).toBe('screen');
      expect(core.screen()).toEqual({ id: DELETE, moment: erase.deleteMoment(erase.STEPS[1]) });
      expect(kept(core), 'the second step').toEqual([word]);
      expect(core.act(erase.CANCEL)).toBe('screen');
      expect(core.screen()).toEqual({ id: DELETE, moment: erase.deleteMoment(erase.STEPS[0]) });
      expect(kept(core), 'back on the first step').toEqual([word]);
      // Out of the prompt the Settings say the word they said.
      expect(core.act(erase.CANCEL)).toBe('screen');
      expect(core.screen().id).toBe(SETTINGS);
      expect(kept(core), 'the Settings again').toEqual([word]);
    }, TEST_MS);

    it(`${window}: Import Save, with its box empty, with a code in the box and on its preview, says behind it the word the Settings said, once, and no other word of a kept save`, async () => {
      const { core, saves } = await page(window);
      const word = said(core, opener(IMPORT));
      expect(core.act(opener(IMPORT))).toBe('screen');
      expect(core.screen().id).toBe(IMPORT);
      const empty = core.screen().moment;
      expect(kept(core), 'the box empty').toEqual([word]);
      expect(fields(core), 'the door: the kept view, and what it is told of the save').toEqual([...KEEPS_IMPORT, ...TOLD].sort());
      expect(core.paste(saves.exportCode())).toBe(true);
      const filled = core.screen().moment;
      expect(filled, 'what the test stands on: a code in the box is another moment').not.toBe(empty);
      expect(kept(core), 'a code in the box').toEqual([word]);
      expect(core.act(bring.CONTINUE)).toBe('screen');
      expect((core.view() as bring.ImportView).facts, 'what the test stands on: the save read the code, and the preview stands').not.toBeNull();
      expect(core.screen().moment).not.toBe(filled);
      expect(kept(core), 'the preview').toEqual([word]);
      expect(fields(core), 'the door, on the preview').toEqual([...KEEPS_IMPORT, ...TOLD].sort());
      // Out of the prompt the Settings say the word they said.
      expect(core.act(bring.CANCEL)).toBe('screen');
      expect(core.screen().id).toBe(SETTINGS);
      expect(kept(core), 'the Settings again').toEqual([word]);
    }, TEST_MS);
  }
});
