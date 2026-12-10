// THE SETTINGS' SAVE STATUS ROW SAYS HOW THE SAVE STANDS (the keeper's row O2771, found by floor reader 6 on a
// built page, Dec 10, 2026: "the Save group's status row says "Saved on this device" on a page that does not
// save").
//
// THE PLAN (game-plan/GAME-PLAN-settings.md l.67, the row `Save status`, shown "Always"): "Read-only status
// showing storage scope (`Saved on this device`, `Saved in this browser` (`menu.settings.save_browser`; LR396,
// LR460 (1)), `Progress cannot be saved` with `Retry save`, or `Dusk Knight is open in another tab` read-only
// notice)". And game-plan/GAME-PLAN-exact-rules.md l.131 (H7), of a page whose storage refuses: "avoid a saved
// check mark ... Settings says what is available"; l.129 (H6), of a page beside the one that writes: "Other
// tabs show `Dusk Knight is open in another tab` and can view the last saved menu and settings read-only".
//
// WHAT MAIN DOES (57b00891, MEASURED by this file): the row's value is a word of the carried files
// (`menu.settings.save_ok`) and nothing binds it: no .ts file of src but the text's own list names the key
// (src/data/text.ts), and the trouble's banner lies on the Title and on Main alone (src/app/trouble.ts GROUND_OF). So in the
// four windows the Settings of a page that cannot save, and of a page that reads only, say "Saved on this
// device" and say nothing of the trouble.
//
// A RED, written before its cure: of the three clauses of each window the first holds what the cure must keep
// (a page that saves says where it is saved), the other two fail on main.
// EVERY CLAUSE ASKS WHAT A PLAYER MEETS: the words composed on the Settings with the Save group open. Where
// on that screen the word stands is not asked, so the cure is free to lay it in the row as l.67 writes it.
// NOT ASKED HERE, and no pick made: l.67's "with `Retry save`". LR489 (a) calls the Save status rows "a
// read-only fact row ... nothing to press", and no line read says what form a Retry takes there: the owner's
// or the lead's to say; a clause follows the word.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { SaveStatus } from '../../src/app/save/index';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

/** The limit of a test of this file: it reads carried files and rides no loop (the tools' own least for such a test). */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** A control of the Save group, by which the group is known to be open (tests/app/no-dead-control.test.ts has the same). */
const EXPORT = 'menu.settings.export';
/** The words of a save that is kept: the two storage scopes of l.67. */
const SAVED = ['menu.settings.save_ok', 'menu.settings.save_browser'].map((key) => words(key));
/** The word l.67 gives each way the save can fail. */
const TROUBLE: Readonly<Record<Exclude<SaveStatus, 'saved'>, string>> = {
  cannotSave: words('menu.save.cannot_save'),
  elsewhere: words('menu.save.other_tab'),
};
/** The made wallets, the test's own (tests/app/save/tabs.test.ts has the same). */
const STORED = 1;
const BEYOND = 2;

/** A page whose save stands as named, made as tests/app/save/tabs.test.ts makes it, and its core. */
async function page(status: SaveStatus, window: string): Promise<Core> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  await a.saves.changeAccount((draft) => { draft.gold = STORED; });
  if (status === 'cannotSave') {
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = BEYOND; })).saved).toBe(false);
  }
  if (status === 'elsewhere') {
    const b = await openPage(store.door(), web.tab());
    expect((await within(b.saves.takeOver())).status).toBe('saved');
  }
  expect(a.saves.status()).toBe(status);
  return createCore({ window: windowOf(window), seed: SEED, saves: a.saves });
}

/** The words on the Settings with the Save group open, reached from the Title's gear. */
function said(core: Core): string[] {
  expect(core.act(SETTINGS)).toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
  return composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
}
const among = (texts: readonly string[], asked: readonly string[]): string[] => asked.filter((word) => texts.includes(word));

describe("the Settings' Save status says how the save stands (O2771; GAME-PLAN-settings.md l.67; exact rules H6, H7)", () => {
  for (const window of WINDOWS) {
    it(`${window}: a page that saves says where it is saved, and names no trouble`, async () => {
      const texts = said(await page('saved', window));
      expect(among(texts, SAVED).length).toBeGreaterThan(0);
      expect(among(texts, Object.values(TROUBLE))).toEqual([]);
    }, TEST_MS);

    it(`${window}: a page whose storage refuses says "${TROUBLE.cannotSave}", and does not say it is saved`, async () => {
      const texts = said(await page('cannotSave', window));
      expect(among(texts, SAVED), 'H7: "avoid a saved check mark"').toEqual([]);
      expect(texts).toContain(TROUBLE.cannotSave);
    }, TEST_MS);

    it(`${window}: a page that reads only says "${TROUBLE.elsewhere}", and does not say it is saved`, async () => {
      const texts = said(await page('elsewhere', window));
      expect(among(texts, SAVED), 'l.67: one status of the four').toEqual([]);
      expect(texts).toContain(TROUBLE.elsewhere);
    }, TEST_MS);
  }
});
