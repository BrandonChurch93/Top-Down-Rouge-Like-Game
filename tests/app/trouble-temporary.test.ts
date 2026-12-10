// A PAGE THAT READS ONLY AND HOLDS TEMPORARY PROGRESS OFFERS ITS EXPORT (the keeper's row O2531, found by the
// scaffold's builder: "today no control of the page reaches the kept code"; src/app/trouble.ts,
// src/app/core.ts `offered` and `actInMenu`).
//
// THE PLAN (game-plan/GAME-PLAN-exact-rules.md l.131, H7): "If shared progress changed while blocked, do not
// overwrite it automatically; offer export of temporary progress or return to the existing saved profile."
// And l.129, H6, of the pages beside the one that writes: "can view the last saved menu and settings read-only;
// starting, resuming, buying, importing, exporting new progress or deleting is disabled there."
//
// THE PAGE OF THE ROW is both: it could not save (H7's banner stood on it), it changed in memory, and then its
// profile went to another page (a Take over). The save's half is built and held (row O1131;
// src/app/save/saves.ts `lose`, `temporaryExport`; tests/app/save/tabs.test.ts, "keeps what the store lacks
// as a code, for the export (H7)"): the page reads only, shows the stored profile (the lead's ruling of 11:44 PM
// MT, Dec 9, 2026: "the stored wallet shows") and keeps what it held beyond the store as a code. THE APP'S
// HALF IS NOT: READ on main 57b00891, the banner of a page that reads only offers Take over alone
// (src/ui/binders/save_notices.ts OFFERS.other_tab), the Settings' Export is shut on such a page
// (src/app/core.ts `shut`, `actInMenu`), and no line of src outside src/app/save names `temporaryExport`.
// And Take over, the one offer, is the return to the saved profile: the code is gone with it.
//
// RULED (the lead, Dec 10, 2026, 12:15 PM MT, as the app's builder gave it: "Export shut on every page that
// reads only but the one that holds progress the store lacks; plan H6 and H7 both kept"): H7 holds for the
// progress this page made while blocked, H6 for everything else of the page (its Export of the stored account
// stays shut, as tests/app/no-dead-control.test.ts has it).
// PICK (game-plan/GAME-PLAN-exact-rules.md l.131, H7, names the offer and no place for it; it stands until
// the lead's word): the Settings' own Export. The first describe leaves the place open (it presses every offer of the banner but the return, and
// the Settings' Export, and asks that one of them hands the page the temporary code); the second holds the
// place picked.
//
// THE TEST ALONE: this file holds no line of src. The lines of src/app/core.ts (`shut`, the Settings' Export of
// `actInMenu`) are the scaffold builder's, on his head; without them the clause THE RED and the four windows'
// live clause fail (5 of 12), and they pass with them. Every clause asks what a player meets: what is composed
// (a control drawn live or dead, a line on the screen), what a press answers, and the code the page is handed.
// The second describe, in the four windows: on that page Export is drawn live on the Save group and works,
// the page says the text plan's line after the hand-over, Import and Delete stay dead; and on a page with
// nothing beyond the store Export is drawn dead and does nothing (the app's builder's word: "no button that
// looks live and does nothing, none that looks dead and works").
// No number of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { exportCode } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { NOT_IN_RUN } from '../../src/app/roads';
import { bannerOf, NOTICE_DEED } from '../../src/app/trouble';
import { OFFERS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, rules, within } from './save/web';

/** The limit of a test of this file, in milliseconds: it reads carried files and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The window of the test: the trouble's own tests ride this one (tests/app/trouble.test.ts). */
const WINDOW = 'wide';
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The line the page says after an Export (GAME-PLAN-text.md l.383, `menu.save.export_done`; tests/app/no-dead-control.test.ts has the same). */
const EXPORT_DONE = 'menu.save.export_done';
/** The Settings' own Export, by its control (game-plan/SCREENS-menus.md l.577; tests/app/no-dead-control.test.ts has the same). */
const EXPORT = 'menu.settings.export';
/** The made wallets, the test's own (tests/app/save/tabs.test.ts has the same): what the store holds, and what memory held beyond it. */
const STORED = 1;
const BEYOND = 2;

const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** The deed an offer of the banner asks, on the Title. */
const deedOf = (banner: keyof typeof OFFERS, offer: string): unknown => {
  const step = pressNotice({ trouble: banner, ground: 'title' }, offer);
  return step !== null && step.kind === 'deed' ? step.deed.type : null;
};

interface Lost { a: Saves; b: Saves; core: Core; given: string[] }

/**
 * A page that could not save, changed in memory, and whose profile then went to another page (as
 * tests/app/save/tabs.test.ts makes it): with `beyond` it held more than the store when the claim went.
 */
async function lost(beyond: boolean, window: string = WINDOW): Promise<Lost> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  await a.saves.changeAccount((draft) => { draft.gold = STORED; });
  if (beyond) {
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = BEYOND; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
  }
  const b = await openPage(store.door(), web.tab());
  expect((await within(b.saves.takeOver())).status).toBe('saved');
  expect(a.saves.status()).toBe('elsewhere');
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves });
  const given: string[] = [];
  core.onExport = (code) => given.push(code);
  return { a: a.saves, b: b.saves, core, given };
}

describe('a page that reads only and holds temporary progress (O2531; exact rules H7, l.131, beside H6, l.129)', () => {
  it('THE PAGE: it reads only, shows the stored wallet under the other tab\'s banner, and holds what it had beyond the store as a code', async () => {
    const { a, b, core } = await lost(true);
    expect(a.account().gold).toBe(STORED);
    expect(a.exportCode()).toBe(b.exportCode());
    expect(a.temporaryExport()).toBe(exportCode({ ...b.account(), gold: BEYOND }, rules));
    expect(a.temporaryExport()).not.toBe(a.exportCode());
    const banner = bannerOf(a.status())!;
    for (const offer of OFFERS[banner]) expect(live(core), offer).toContain(offer);
  }, TEST_MS);

  it('THE RED, H7 "offer export of temporary progress": an offer of the banner other than the return, or the Settings\' Export, hands the page the temporary code', async () => {
    const { a, core, given } = await lost(true);
    const temporary = a.temporaryExport();
    expect(temporary).not.toBeNull();
    const banner = bannerOf(a.status())!;
    // Every offer of the banner the page shows but the return to the saved profile (Take over: the code goes with it).
    const pressed: string[] = [];
    for (const offer of OFFERS[banner]) {
      if (deedOf(banner, offer) === NOTICE_DEED.takeOver) continue;
      core.act(offer);
      pressed.push(offer);
    }
    // The Settings' own Export, from the gear.
    expect(core.act(SETTINGS)).toBe('screen');
    core.act(EXPORT);
    pressed.push(EXPORT);
    expect(given, `the codes handed to the page by ${JSON.stringify(pressed)}; the temporary progress is still held: ${a.temporaryExport() !== null}`).toContain(temporary);
  }, TEST_MS);

  it('H7 "or return to the existing saved profile": the banner\'s Take over is that return: the page writes again, holds the stored wallet, and the temporary code is gone', async () => {
    const { a, core } = await lost(true);
    const banner = bannerOf(a.status())!;
    const back = OFFERS[banner].filter((offer) => deedOf(banner, offer) === NOTICE_DEED.takeOver);
    expect(back.length, 'the offers of the banner that take over').toBeGreaterThan(0);
    for (const offer of back) expect(core.act(offer), offer).toBe('screen');
    await vi.waitFor(() => expect(a.status()).not.toBe('elsewhere'));
    expect(a.account().gold).toBe(STORED);
    expect(a.temporaryExport()).toBeNull();
  }, TEST_MS);

  it('H6 "exporting new progress ... is disabled there": a page that reads only and holds nothing beyond the store hands no code, and its Settings\' Export is shut', async () => {
    const { a, core, given } = await lost(false);
    expect(a.temporaryExport()).toBeNull();
    const banner = bannerOf(a.status())!;
    for (const offer of OFFERS[banner]) if (deedOf(banner, offer) !== NOTICE_DEED.takeOver) core.act(offer);
    expect(core.act(SETTINGS)).toBe('screen');
    expect(core.act(EXPORT)).toBe('none');
    expect(given).toEqual([]);
  }, TEST_MS);
});

describe("the Settings' Save group on a page that reads only (O2531): Export is live where the page holds temporary progress, and dead where it holds none", () => {
  /** The Settings from the Title's gear, on the group that holds Export (as tests/app/no-dead-control.test.ts walks to it). */
  const toSave = (core: Core): void => {
    expect(core.act(SETTINGS)).toBe('screen');
    for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) { if (composed(core).controls.some((c) => c.id === EXPORT)) break; core.act(tab); }
    expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
  };
  const said = (core: Core): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(EXPORT_DONE));

  for (const window of WINDOWS) {
    it(`${window}: with temporary progress Export is drawn live and hands that code, the page then says the text plan's line, and Import and Delete stay dead`, async () => {
      const { a, core, given } = await lost(true, window);
      const temporary = a.temporaryExport();
      toSave(core);
      // Drawn live, and it works.
      expect(live(core)).toContain(EXPORT);
      expect(core.act(EXPORT)).toBe('screen');
      expect(given).toEqual([temporary]);
      // The code is the temporary one, not the stored account's (H6), and it is still held: exporting discards nothing.
      expect(temporary).not.toBe(a.exportCode());
      expect(a.temporaryExport()).toBe(temporary);
      expect(a.status()).toBe('elsewhere');
      // The rest of the group stays as a page that reads only has it: drawn dead, and dead.
      for (const id of NOT_IN_RUN) {
        for (const control of composed(core).controls.filter((c) => c.id === id)) expect(control.enabled, id).toBe(false);
        expect(core.act(id), id).toBe('none');
      }
      // After the hand-over the page says the copy was made (src/app/game.ts answers `exported`): the line stands.
      expect(said(core)).toBe(false);
      core.onExport = () => core.exported(true);
      expect(core.act(EXPORT)).toBe('screen');
      expect(core.screen().id).toBe(SETTINGS);
      expect(said(core), 'the line of menu.save.export_done is on the screen').toBe(true);
      expect(live(core)).toContain(EXPORT);
    }, TEST_MS);

    it(`${window}: with nothing beyond the store Export is drawn dead and does nothing`, async () => {
      const { core, given } = await lost(false, window);
      toSave(core);
      const drawn = composed(core).controls.filter((c) => c.id === EXPORT);
      expect(drawn.length).toBeGreaterThan(0);
      for (const control of drawn) expect(control.enabled).toBe(false);
      expect(core.act(EXPORT)).toBe('none');
      expect(given).toEqual([]);
      expect(said(core)).toBe(false);
    }, TEST_MS);
  }
});
