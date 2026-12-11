// THE SETTINGS' SAVE GROUP OPENS THE MOMENT COMPOSED FOR HOW THE SAVE STANDS (the lead's row sa62 (b), lent by
// the app's builder Dec 10, 2026, 1:24 PM MT; found by floor reader 6 while curing the keeper's row O2771).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. On a page whose storage refuses, the Settings name the trouble and
// offer nothing against it: no `Retry save`, no `Export code`; the player must go back to the Title to try again.
// On a page beside the one that writes, the Settings offer no `Take over`, and Export, Import and Delete stand
// lit and take no press.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.67, the row `Save status`: "Read-only status showing storage scope
// (`Saved on this device`, `Saved in this browser` ..., `Progress cannot be saved` with `Retry save`, or `Dusk
// Knight is open in another tab` read-only notice)". game-plan/GAME-PLAN-exact-rules.md l.131 (H7): "Settings
// says what is available and can export the in-memory account snapshot"; l.129 (H6): "Other tabs show `Dusk
// Knight is open in another tab` and can view the last saved menu and settings read-only", with Take over.
//
// WHAT MAIN DOES (READ in src/app/core.ts of 57b00891, and MEASURED by this file on the head it was written on,
// 4b3ce0af): the carried files hold a moment of Settings composed for each of these (`save_cannot_save`: the
// banner with Retry save and Export code; `save_read_only`: the banner with Take over, Export, Import and Delete
// dimmed), and no line of src opens either of them. The Save group is the plain `group_save` however the save
// stands.
//
// A RED, written before its cure: the seven clauses of each window fail on 4b3ce0af.
// EVERY CLAUSE ASKS WHAT A PLAYER MEETS: the controls composed on the Settings
// with the Save group open, whether each takes a press, what the press does to the save, and the words. No
// moment is named here, so the cure is free in how it reaches the composed look.
// A BUTTON THAT LOOKS LIVE DOES ITS WORK (the app's builder's word): Retry save is pressed twice, once while
// the storage still refuses and once after it takes writes again, and the store is read by a page opened after.
// NOT ASKED HERE: whether the group's own Export takes a press on a page that reads only. That is the scaffold
// builder's row O2531 (a page that reads only hands the temporary code), asked by its own file
// (tests/app/trouble-temporary.test.ts on his line), so this file holds over either answer.
// A PAGE THAT READS ONLY AND HOLDS PROGRESS THE STORE LACKS is not the page of the read-only form (the scaffold
// builder's word, Dec 10, 2026, 2:14 PM MT, the core being his): H6 shuts the export of NEW progress on a page
// that reads only; H7 (l.131) says "offer export of temporary progress or return to the existing saved profile",
// and his row O2531 lays that offer on the Settings' own Export. The read-only form composes Export dimmed, so
// there the plain group stands: no Take over in the Settings (it stays on the Title and on Main), the row still
// says the page reads only. The last describe asks it, and was red before its line of the cure.
// The plain group there says "Save code copied." as it does on a page that saves (the scaffold builder's word,
// 2:26 PM MT): the line gives way to a trouble's FORM alone, not to a trouble whose form does not stand.
// NOT ASKED HERE, AND NOT OPENED (the app's builder's word, Dec 10, 2026, 1:57 PM MT): `No saved run.`
// (game-plan/SCREENS-menus.md l.544: "`No saved run.` in Settings only"; the carried moment `save_no_run`). The
// form with "Save code copied." holds no such line, so on a profile with no ride kept the rows would step up
// under a press of Export (22 to 60 of the files' units, MEASURED in the 12 carried files): a row for the keeper
// and the sheets builder, whose cure is a composed form that holds both.
// NOT ASKED HERE: `Saved in this browser` (the fourth composed moment, `save_browser_scope`): no fact of the
// core or of the save says whether the page is a browser's or an app's (READ: src/app/save/doorway.ts,
// src/app/save/saves.ts), and none is made up for a test.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { Saves } from '../../src/app/save/index';
import { NOTICE_DEED } from '../../src/app/trouble';
import { OFFERS, SAYS, press as pressNotice } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until, within } from './save/web';

/** The limit of a test of this file that reads carried files and rides no loop (the tools' own least for such a test). */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The Save group's own rows that take a press on a page that saves (src/app/core.ts: SETTINGS_EXPORT, SETTINGS_OPENS, NOT_IN_RUN). */
const EXPORT = 'menu.settings.export';
const IMPORT = 'menu.settings.import';
const DELETE = 'menu.settings.delete';
/** The words of a save that is kept: the two storage scopes of l.67. */
const SAVED = ['menu.settings.save_ok', 'menu.settings.save_browser'].map((key) => words(key));
/** The offer of a trouble's banner that asks a deed of the save, as the notices' own reducer answers it on the Settings. */
function offerOf(trouble: Trouble, deed: string): string {
  const found = OFFERS[trouble].filter((id) => {
    const step = pressNotice({ trouble, ground: 'settings' }, id);
    return step !== null && step.kind === 'deed' && step.deed.type === deed;
  });
  expect(found, `${trouble}: one offer asks ${deed}`).toHaveLength(1);
  return found[0]!;
}
const RETRY = offerOf('storage', NOTICE_DEED.retry);
const EXPORT_CODE = offerOf('storage', NOTICE_DEED.exportCode);
const TAKE_OVER = offerOf('other_tab', NOTICE_DEED.takeOver);
/** The line the Save group says once the page tells it the code was copied (src/data/text.json; tests/app/no-dead-control.test.ts has the same). */
const COPIED = 'menu.save.export_done';
/** The made wallets, the test's own (tests/app/save/tabs.test.ts has the same). */
const STORED = 1;
const BEYOND = 2;

type Door = ReturnType<typeof faultyDoor>;
interface At { core: Core; saves: Saves; door: Door; store: ReturnType<typeof lastingStore>; web: ReturnType<typeof browser>; other: Saves | null }
/** A page that saves, made as tests/app/save/tabs.test.ts makes it, and its core. */
async function page(window: string): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  await a.saves.changeAccount((draft) => { draft.gold = STORED; });
  expect(a.saves.status()).toBe('saved');
  return { core: createCore({ window: windowOf(window), seed: SEED, saves: a.saves }), saves: a.saves, door, store, web, other: null };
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
  at.other = b.saves;
}
/** Everything asked of the store so far has been answered: the save answers its asks in their order (tests/app/trouble.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/** The Settings with the Save group open, reached from the gear of the screen that stands. */
function openSave(core: Core): void {
  expect(core.act(SETTINGS)).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const shown = (core: Core): string[] => composed(core).controls.map((c) => c.id);
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const among = <T>(all: readonly T[], asked: readonly T[]): T[] => asked.filter((one) => all.includes(one));

describe("a page whose storage refuses: the Settings' Save group offers Retry save and Export code, and each does its work (GAME-PLAN-settings.md l.67; exact rules H7)", () => {
  for (const window of WINDOWS) {
    it(`${window}: "${words(RETRY)}" and "${words(EXPORT_CODE)}" stand under the trouble's word and take a press; the group's own Export stays live`, async () => {
      const at = await page(window);
      await refuse(at);
      openSave(at.core);
      expect(texts(at.core)).toContain(words(SAYS.storage!));
      expect(among(texts(at.core), [words(RETRY), words(EXPORT_CODE)])).toEqual([words(RETRY), words(EXPORT_CODE)]);
      expect(among(live(at.core), [RETRY, EXPORT_CODE, EXPORT])).toEqual([RETRY, EXPORT_CODE, EXPORT]);
      expect(among(texts(at.core), SAVED), 'H7: "avoid a saved check mark"').toEqual([]);
    }, TEST_MS);

    it(`${window}: Retry save asks the save again: while the storage refuses the offer stays; once it takes writes the store holds what the page held, the offers go and the row says where it is saved`, async () => {
      const at = await page(window);
      await refuse(at);
      openSave(at.core);
      expect(at.core.act(RETRY), 'the press is taken').toBe('screen');
      await settled(at.saves);
      expect(at.saves.status()).toBe('cannotSave');
      expect(among(live(at.core), [RETRY, EXPORT_CODE])).toEqual([RETRY, EXPORT_CODE]);
      at.door.failWrites = false;
      expect(at.core.act(RETRY), 'the press is taken').toBe('screen');
      await settled(at.saves);
      expect(at.saves.status()).toBe('saved');
      // With no press after the save's answer: the screen follows the save.
      expect(among(shown(at.core), [RETRY, EXPORT_CODE])).toEqual([]);
      expect(texts(at.core)).not.toContain(words(SAYS.storage!));
      expect(among(texts(at.core), SAVED).length).toBeGreaterThan(0);
      expect(among(live(at.core), [EXPORT, IMPORT, DELETE])).toEqual([EXPORT, IMPORT, DELETE]);
      // The store holds it: a page opened after reads the wallet this one held in memory alone.
      const after = await openPage(at.store.door(), at.web.tab());
      expect(after.saves.account().gold).toBe(BEYOND);
    }, TEST_MS);

    it(`${window}: the banner's Export code hands the page the code of the account as the page holds it, and the banner stays when the page says it was copied`, async () => {
      const at = await page(window);
      await refuse(at);
      openSave(at.core);
      const handed: string[] = [];
      at.core.onExport = (code) => { handed.push(code); };
      expect(at.core.act(EXPORT_CODE), 'the press is taken').toBe('screen');
      expect(handed).toEqual([at.saves.exportCode()]);
      at.core.exported(true);
      expect(among(live(at.core), [RETRY, EXPORT_CODE]), 'Retry save does not leave a page that cannot save').toEqual([RETRY, EXPORT_CODE]);
      // The group's own Export does the same, and the banner stays there too.
      expect(at.core.act(EXPORT)).toBe('screen');
      expect(handed).toEqual([at.saves.exportCode(), at.saves.exportCode()]);
      at.core.exported(true);
      expect(among(live(at.core), [RETRY, EXPORT_CODE])).toEqual([RETRY, EXPORT_CODE]);
    }, TEST_MS);

    it(`${window}: the storage begins to refuse while the Save group stands: the offers come with no press`, async () => {
      const at = await page(window);
      openSave(at.core);
      expect(among(shown(at.core), [RETRY, EXPORT_CODE, TAKE_OVER]), 'a page that saves is offered nothing').toEqual([]);
      await refuse(at);
      expect(among(live(at.core), [RETRY, EXPORT_CODE])).toEqual([RETRY, EXPORT_CODE]);
      expect(texts(at.core)).toContain(words(SAYS.storage!));
    }, TEST_MS);
  }
});

describe("a page that reads only: the Settings' Save group offers Take over, and it does its work (GAME-PLAN-settings.md l.67; exact rules H6)", () => {
  for (const window of WINDOWS) {
    it(`${window}: "${words(TAKE_OVER)}" stands under the notice and takes a press; Export, Import and Delete stand, and Import and Delete take none`, async () => {
      const at = await page(window);
      await taken(at);
      openSave(at.core);
      expect(texts(at.core)).toContain(words(SAYS.other_tab!));
      expect(texts(at.core)).toContain(words(TAKE_OVER));
      expect(live(at.core)).toContain(TAKE_OVER);
      expect(among(shown(at.core), [EXPORT, IMPORT, DELETE])).toEqual([EXPORT, IMPORT, DELETE]);
      expect(among(live(at.core), [IMPORT, DELETE]), 'H6: "settings read-only"').toEqual([]);
      for (const id of [IMPORT, DELETE]) expect(at.core.act(id), id).toBe('none');
      expect(among(shown(at.core), [RETRY, EXPORT_CODE])).toEqual([]);
    }, TEST_MS);

    it(`${window}: Take over makes this page the one that writes: the notice and its offer go, the row says where it is saved, Export, Import and Delete take a press, and the other page reads only`, async () => {
      const at = await page(window);
      await taken(at);
      openSave(at.core);
      expect(at.core.act(TAKE_OVER), 'the press is taken').toBe('screen');
      await until(() => at.saves.status() === 'saved', 'the Take over answered');
      expect(at.other!.status()).toBe('elsewhere');
      // With no press after the save's answer: the screen follows the save.
      expect(shown(at.core)).not.toContain(TAKE_OVER);
      expect(texts(at.core)).not.toContain(words(SAYS.other_tab!));
      expect(among(texts(at.core), SAVED).length).toBeGreaterThan(0);
      expect(among(live(at.core), [EXPORT, IMPORT, DELETE])).toEqual([EXPORT, IMPORT, DELETE]);
    }, TEST_MS);

    it(`${window}: another page takes the profile while the Save group stands: the notice and Take over come with no press`, async () => {
      const at = await page(window);
      openSave(at.core);
      await taken(at);
      expect(live(at.core)).toContain(TAKE_OVER);
      expect(texts(at.core)).toContain(words(SAYS.other_tab!));
      expect(among(live(at.core), [IMPORT, DELETE])).toEqual([]);
    }, TEST_MS);
  }
});


describe("a page that reads only and holds progress the store lacks: the plain Save group stands, so that its own Export can offer that progress (exact rules H7; the scaffold builder's row O2531)", () => {
  for (const window of WINDOWS) {
    it(`${window}: the Settings offer no \"${words(TAKE_OVER)}\" there; the Title still does; the row says the page reads only, once; Import and Delete take no press; a press of \"${words(TAKE_OVER)}\" is taken there as on every ground`, async () => {
      const at = await page(window);
      await refuse(at);
      await taken(at);
      expect(at.saves.temporaryExport(), 'the page holds progress the store lacks').not.toBeNull();
      expect(live(at.core), 'the Title offers the return to the stored profile').toContain(TAKE_OVER);
      openSave(at.core);
      // HOLDS ONLY UNTIL THE SHELL LAYS THE BANNER ON THE SETTINGS (the lead's ruling sb34 (3) of Dec 10, 2026,
      // 7:11 PM MT: "Settings and what it opens ... carry it"): no Take over is composed here today, and its press
      // is taken below; that pair is not the plan, it is the core's half standing before the shell's.
      expect(among(shown(at.core), [TAKE_OVER, RETRY, EXPORT_CODE])).toEqual([]);
      await settled(at.saves);
      expect(at.saves.status()).toBe('elsewhere');
      // The banner's copy of the notice is gone with the banner; the Save status row says it still.
      // HOLDS ONLY UNTIL THE SHELL LAYS THE BANNER ON THE SETTINGS (sb34 (3)): the banner's copy stands beside the row's then.
      expect(texts(at.core).filter((text) => text === words(SAYS.other_tab!))).toHaveLength(1);
      expect(among(texts(at.core), SAVED)).toEqual([]);
      expect(among(shown(at.core), [EXPORT, IMPORT, DELETE])).toEqual([EXPORT, IMPORT, DELETE]);
      expect(among(live(at.core), [IMPORT, DELETE]), 'H6: \"settings read-only\"').toEqual([]);
      for (const id of [IMPORT, DELETE]) expect(at.core.act(id), id).toBe('none');
      // THE PRESS IS TAKEN ON THE SETTINGS AS ON EVERY GROUND (sb34 (3); `Core.banner`; turned Dec 10, 2026, by the
      // scaffold builder on floor reader 6's yes of 7:45 PM MT: it said `toBe('none')` by the scaffold builder's
      // own word of 2:14 PM MT, which the ruling overrules): the profile is this page's again.
      expect(at.core.act(TAKE_OVER)).not.toBe('none');
      // Pressed twice, as Retry save is above (a button that looks live does its work): while the storage still
      // refuses the save cannot take the profile and the page reads only still (the save's own answer); once the
      // storage takes writes the profile is this page's.
      await settled(at.saves);
      expect(at.saves.status()).toBe('elsewhere');
      at.door.failWrites = false;
      expect(at.core.act(TAKE_OVER)).not.toBe('none');
      await until(() => at.saves.status() === 'saved', 'the Take over answered');
      expect(at.other!.status()).toBe('elsewhere');
    }, TEST_MS);

    it(`${window}: another page takes the profile while the Save group stands over a storage that refuses: Retry save and Export code go with no press, and no \"${words(TAKE_OVER)}\" comes`, async () => {
      const at = await page(window);
      await refuse(at);
      openSave(at.core);
      expect(among(live(at.core), [RETRY, EXPORT_CODE])).toEqual([RETRY, EXPORT_CODE]);
      await taken(at);
      expect(at.saves.temporaryExport()).not.toBeNull();
      expect(among(shown(at.core), [TAKE_OVER, RETRY, EXPORT_CODE])).toEqual([]);
      expect(texts(at.core).filter((text) => text === words(SAYS.other_tab!))).toHaveLength(1);
      expect(among(live(at.core), [IMPORT, DELETE])).toEqual([]);
    }, TEST_MS);

    it(`${window}: the page says the code was copied: \"${words(COPIED)}\" stands there as on a page that saves, and stays over the next press`, async () => {
      const at = await page(window);
      await refuse(at);
      await taken(at);
      openSave(at.core);
      at.core.exported(true);
      expect(texts(at.core)).toContain(words(COPIED));
      expect(among(shown(at.core), [TAKE_OVER, RETRY, EXPORT_CODE])).toEqual([]);
      expect(at.core.act(IMPORT)).toBe('none');
      expect(texts(at.core), 'the line stays').toContain(words(COPIED));
      expect(among(live(at.core), [IMPORT, DELETE])).toEqual([]);
    }, TEST_MS);

    it(`${window}: under a trouble's form the line still gives way: copied on a page that saves, then the storage refuses, and Retry save and Export code stand with no \"${words(COPIED)}\"`, async () => {
      const at = await page(window);
      openSave(at.core);
      expect(at.core.act(EXPORT)).toBe('screen');
      at.core.exported(true);
      expect(texts(at.core)).toContain(words(COPIED));
      await refuse(at);
      expect(among(live(at.core), [RETRY, EXPORT_CODE])).toEqual([RETRY, EXPORT_CODE]);
      expect(texts(at.core)).not.toContain(words(COPIED));
    }, TEST_MS);
  }
});
