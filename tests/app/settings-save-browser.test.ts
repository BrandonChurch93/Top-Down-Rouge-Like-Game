// ON A BROWSER'S PAGE THE SETTINGS' SAVE STATUS SAYS "Saved in this browser" (the keeper's row O2811, found by
// floor reader 6 on row O2799: "the composed moment `save_browser_scope` of the Settings is opened by no line
// of src"; the app's builder's yes and PICK of Dec 10, 2026, 3:33 PM MT, by floor reader 1's reading A).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. He plays in a browser, his progress is kept in that browser's own
// storage, and the Settings tell him "Saved on this device": the word the plan keeps for the store's app.
//
// THE PLAN. game-plan/STORES.md l.932, the table "What holds in the showcase | What holds in the store build",
// the row of the Save status: the showcase, "`Saved in this browser` (`menu.settings.save_browser`) where it
// applies"; the store build, "`Saved on this device`". game-plan/GAME-PLAN-settings.md l.67, the row `Save
// status`: "Read-only status showing storage scope (`Saved on this device`, `Saved in this browser`
// (`menu.settings.save_browser`; LR396, LR460 (1)), ...)". game-plan/LEAD-RULINGS.md l.519 (LR396): the value
// "`Saved in this browser` ... takes the key `menu.settings.save_browser`, beside `menu.settings.save_ok`".
//
// THE READING (A, the app's builder's PICK, the easiest to undo). The plan tells the two words apart by the
// BUILD and by no fact of a page at run time: today's build is the showcase, and it is made with the browser's
// doorway alone (src/app/doorways/index.ts `createDoorways`: `browserPhone()`; src/app/doorways/phone.ts: "the
// store build fills them in behind this interface"); src/app/doorways/app-wordings.json keeps the same pair
// for the same key ("showcase": "Saved in this browser", "app": "Saved on this device", from STORES.md l.932).
// So no fact of the core is owed: on this build a page that saves is a browser's page. Reading B, that "where
// it applies" leaves some page of the showcase that is no browser's, was found in no line of STORES.md,
// GAME-PLAN-settings.md, GAME-PLAN-exact-rules.md or SCREENS-menus.md.
// To undo: the store build's doorway turns the first clause to the other word; strike the clause then.
//
// WHAT THE BUILD DOES (MEASURED by this file on the head it was written on, 46b9d954): the carried files hold a
// moment of the Settings composed for it, `save_browser_scope`, which differs from the plain `group_save` in
// ONE element of each of its 12 files (the status row's value: its key, in the same box), and no line of src
// opens it or names the key. The plain group says "Saved on this device".
//
// A RED, written before its cure: of the five clauses of each window the first, the fourth and the fifth fail;
// the second and the third hold what the cure must keep (the app's builder's word: "a page with a trouble or a
// paused ride keeps the form it has now").
// EVERY CLAUSE ASKS WHAT A PLAYER MEETS: the words composed on the Settings with the Save group open and the
// controls that take a press. No moment is named by hand, so the cure is free in how it reaches the composed look.
// THE FOURTH AND THE FIFTH CLAUSE (the app's builder's two PICKS of Dec 10, 2026, 3:43 PM MT, each the easiest to
// undo; asked by floor reader 1, who met them writing the first three):
// - OVER A PAUSED RIDE "the page says the same word as from the Title": the carried `save_from_pause` says
//   "Saved on this device", and so the Settings of one page would say one word from the Title and the other
//   from Pause. To undo: strike the fourth clause; the third still holds the form and that one word is said.
// - ONCE THE CODE IS COPIED, "the same word": the carried `save_export_done` says "Saved on this device" too,
//   and so the word would change under the player's hand at his press of Export. To undo: strike the fifth.
// NOT ASKED HERE (named to the app's builder, who said yes to a failing test of its own; it stands in
// tests/app/paused-save-reason.test.ts on the head agent/fr1-paused-reason):
// - the reason line on the SIDEWAYS PHONE. Its three carried files of the paused Save group hold no reason
//   line (MEASURED by this file's third clause: the line is said in the other three windows and not there);
//   the line stands in two more composed moments of that phone alone (a note over Import, a line beside
//   Delete), which no line of src/app or src/ui opens (READ). GAME-PLAN-settings.md l.70 asks "one reason line
//   under it". No clause here is red by it.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOT_IN_RUN } from '../../src/app/roads';
import type { Saves } from '../../src/app/save/index';
import { each } from '../../src/ui/bind';
import { OFFERS, SAYS } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, layoutFile, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

/** The limit of a test of this file: it reads carried files and rides no loop (the tools' own least for such a test). */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The word of a save kept in a browser, and the word of one kept by the store's app (STORES.md l.932). */
const IN_BROWSER = words('menu.settings.save_browser');
const ON_DEVICE = words('menu.settings.save_ok');
/** The Save group's own rows (src/app/core.ts: SETTINGS_EXPORT, SETTINGS_OPENS). */
const EXPORT = 'menu.settings.export';
const IMPORT = 'menu.settings.import';
const DELETE = 'menu.settings.delete';
/** The line under the rows that are not a run's, over a paused ride (GAME-PLAN-settings.md l.70). */
const NOT_NOW_KEY = 'menu.settings.not_in_run';
const NOT_NOW = words(NOT_NOW_KEY);
/** The line the Save group says once the page has laid the code on the clipboard (GAME-PLAN-text.md l.383, "After Export"). */
const COPIED = words('menu.save.export_done');
/** Every offer of a trouble's banner: a page that saves is offered none. */
const OFFERED = [...new Set(Object.values(OFFERS).flat())];
/** The made wallets, the test's own (tests/app/save/tabs.test.ts has the same). */
const STORED = 1;
const BEYOND = 2;

interface At { core: Core; saves: Saves; door: ReturnType<typeof faultyDoor>; store: ReturnType<typeof lastingStore>; web: ReturnType<typeof browser> }
/** A page that saves, made as tests/app/save/tabs.test.ts makes it, and its core. */
async function page(window: string): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  await a.saves.changeAccount((draft) => { draft.gold = STORED; });
  expect(a.saves.status()).toBe('saved');
  return { core: createCore({ window: windowOf(window), seed: SEED, saves: a.saves }), saves: a.saves, door, store, web };
}
/** The storage refuses from now on, and a change of the account is held in the page alone. */
async function refuse(at: At): Promise<void> {
  at.door.failWrites = true;
  expect((await at.saves.changeAccount((draft) => { draft.gold = BEYOND; })).saved).toBe(false);
  expect(at.saves.status()).toBe('cannotSave');
}
/** Another page takes the profile: this one reads only. */
async function taken(at: At): Promise<void> {
  const b = await openPage(at.store.door(), at.web.tab());
  expect((await within(b.saves.takeOver())).status).toBe('saved');
  expect(at.saves.status()).toBe('elsewhere');
}

/** The Save group of the Settings that stand: the tabs pressed until the group that holds Export is shown. */
function toSave(core: Core): void {
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
}
/** The Settings' Save group over a paused ride of this page. */
function pausedSave(core: Core): void {
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  expect(core.screen().id).toBe('pause');
  expect(core.act(PAUSE_SETTINGS)).toBe('screen');
  toSave(core);
  expect(core.state(), 'the ride is held under the Settings').not.toBeNull();
}
/** The Settings with the Save group open, reached from the gear of the screen that stands. */
function openSave(core: Core): void {
  expect(core.act(SETTINGS)).toBe('screen');
  toSave(core);
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const shown = (core: Core): string[] => composed(core).controls.map((c) => c.id);
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const among = <T>(all: readonly T[], asked: readonly T[]): T[] => asked.filter((one) => all.includes(one));

describe("on today's build, the browser's, the Settings' Save status says where a browser keeps the save (O2811; STORES.md l.932; GAME-PLAN-settings.md l.67)", () => {
  it('the two words are two', () => {
    expect(IN_BROWSER).not.toBe(ON_DEVICE);
    expect([IN_BROWSER, ON_DEVICE].every((word) => word.length > 0)).toBe(true);
  });

  for (const window of WINDOWS) {
    it(`${window}: a page that saves says "${IN_BROWSER}", once, and not "${ON_DEVICE}"; Export, Import and Delete take a press and no trouble is offered`, async () => {
      const at = await page(window);
      openSave(at.core);
      expect(among(texts(at.core), [IN_BROWSER, ON_DEVICE])).toEqual([IN_BROWSER]);
      expect(texts(at.core).filter((text) => text === IN_BROWSER)).toHaveLength(1);
      expect(among(live(at.core), [EXPORT, IMPORT, DELETE])).toEqual([EXPORT, IMPORT, DELETE]);
      expect(among(shown(at.core), OFFERED)).toEqual([]);
    }, TEST_MS);

    it(`${window}: a page with a trouble keeps the form it has: the trouble's own word, and neither word of a save that is kept`, async () => {
      // The storage refuses.
      const refused = await page(window);
      await refuse(refused);
      openSave(refused.core);
      expect(texts(refused.core)).toContain(words(SAYS.storage!));
      expect(among(texts(refused.core), [IN_BROWSER, ON_DEVICE]), 'H7: "avoid a saved check mark"').toEqual([]);
      // Another page writes: this one reads only.
      const beside = await page(window);
      await taken(beside);
      openSave(beside.core);
      expect(texts(beside.core)).toContain(words(SAYS.other_tab!));
      expect(among(texts(beside.core), [IN_BROWSER, ON_DEVICE]), 'l.67: one status of the four').toEqual([]);
      // It reads only and holds progress the store lacks: the plain group, which says the page reads only.
      const holding = await page(window);
      await refuse(holding);
      await taken(holding);
      openSave(holding.core);
      expect(texts(holding.core)).toContain(words(SAYS.other_tab!));
      expect(among(texts(holding.core), [IN_BROWSER, ON_DEVICE])).toEqual([]);
    }, TEST_MS);

    it(`${window}: over a paused ride the Save group keeps the form it has: Import and Delete stand and take no press, "${NOT_NOW}" stands where the carried form says it, Export takes a press, and the row says where the save is kept`, async () => {
      const at = await page(window);
      pausedSave(at.core);
      expect(among(shown(at.core), [EXPORT, IMPORT, DELETE])).toEqual([EXPORT, IMPORT, DELETE]);
      expect(among(live(at.core), [IMPORT, DELETE])).toEqual([]);
      for (const id of NOT_IN_RUN) expect(at.core.act(id), id).toBe('none');
      expect(live(at.core)).toContain(EXPORT);
      // The reason: said where the form the page stands on says it (the head of this file, the sideways phone).
      const stands = at.core.screen();
      const carries = [...each(layoutFile(stands.id, stands.moment!, at.core.layout().family).elements)].some((el) => el.text_key === NOT_NOW_KEY);
      expect(texts(at.core).includes(NOT_NOW), `${stands.moment}: the reason line`).toBe(carries);
      console.log(`settings-save-browser: ${window}, over a paused ride: the form ${stands.moment} ${carries ? 'says' : 'does not say'} the reason line`);
      // Which of the two words: the fourth clause's.
      expect(among(texts(at.core), [IN_BROWSER, ON_DEVICE])).toHaveLength(1);
      expect(among(shown(at.core), OFFERED)).toEqual([]);
    }, TEST_MS);

    it(`${window}: over a paused ride the row says the same word as from the Title: "${IN_BROWSER}", once, and not "${ON_DEVICE}"`, async () => {
      const at = await page(window);
      pausedSave(at.core);
      expect(among(texts(at.core), [IN_BROWSER, ON_DEVICE])).toEqual([IN_BROWSER]);
      expect(texts(at.core).filter((text) => text === IN_BROWSER)).toHaveLength(1);
    }, TEST_MS);

    it(`${window}: once the code is copied the group says "${COPIED}" and the row says the same word still: "${IN_BROWSER}", once, and not "${ON_DEVICE}"; Export, Import and Delete take a press`, async () => {
      const at = await page(window);
      openSave(at.core);
      const handed: string[] = [];
      at.core.onExport = (code) => { handed.push(code); };
      expect(at.core.act(EXPORT), 'the press is taken').toBe('screen');
      expect(handed, 'the code is given to the page once').toHaveLength(1);
      expect(texts(at.core), 'before the page answers').not.toContain(COPIED);
      at.core.exported(true);
      expect(texts(at.core).filter((text) => text === COPIED)).toHaveLength(1);
      expect(among(live(at.core), [EXPORT, IMPORT, DELETE])).toEqual([EXPORT, IMPORT, DELETE]);
      expect(among(shown(at.core), OFFERED)).toEqual([]);
      expect(among(texts(at.core), [IN_BROWSER, ON_DEVICE])).toEqual([IN_BROWSER]);
      expect(texts(at.core).filter((text) => text === IN_BROWSER)).toHaveLength(1);
    }, TEST_MS);
  }
});
