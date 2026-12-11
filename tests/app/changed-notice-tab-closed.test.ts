// AFTER A RETRY THAT FINDS THE STORED PROFILE CHANGED, THE PAGE SAYS "DUSK KNIGHT IS OPEN IN ANOTHER TAB" WHILE NO
// OTHER TAB IS OPEN (the keeper's row O2978, Dec 10, 2026, 11:00 PM MT, by the lead's pm233 (3): the tools
// builder's finding beside fault 3a on d4b7a400, "seen and judged by no one: the notice says another tab is open
// after that tab was closed", work/reports/tools_builder.md at cb50fcc4, MEASURED by him on the built page: Main
// turns to `main_menu/other_tab_not_approved`).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. The storage refused at launch. Meanwhile another tab had the profile,
// changed the wallet and WAS CLOSED. The storage answers again and the player presses Retry save: the page now
// shows the stored wallet under the words "Dusk Knight is open in another tab", with Take over. No other tab is
// open: the words are not so, and the player looks for a tab that is not there.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.129 (H6): "One browser tab can write and run against the
// profile. Other tabs show `Dusk Knight is open in another tab`": the words are a tab's beside one that writes.
// game-plan/LEAD-RULINGS.md l.447 (BN): the banner "stays while the condition holds". exact-rules l.131 (H7):
// "If shared progress changed while blocked, do not overwrite it automatically; offer export of temporary
// progress or return to the existing saved profile." The lead's ruling of fault 3a (Dec 10, 2026, 2:39 PM MT):
// "nothing offers the return to the existing saved profile and nothing says the progress changed".
//
// WHAT THE HEAD DOES (READ in src of d4b7a400 and of 249cff96, MEASURED by this file on both): src/app/save/saves.ts
// `standAside` makes the page one that reads only, whatever became of the other page, and its own comment says
// "NOT DONE, the words' owner's: the notice such a page shows is the other tab's (\"open in another tab\"), true
// only while that page lives; no line of src/data/text.json says that the progress changed."
//
// THE RULING (the lead's fr10o to floor reader 10, Dec 11, 2026, 1:06 AM MT; his sb47 to the scaffold builder):
// "Where a Retry finds the stored profile changed while the page could not save: (a) the store is not written
// over; (b) the page is not stood aside as a second tab, and the notice of another tab is not shown when no other
// tab holds the claim; (c) the banner reads the changed state: the working sentence (Saved progress changed. This
// page is not saved.) with two small buttons, Export code (the key menu.save.export_btn, the export of this pages
// temporary progress) and the return to the saved profile (working words: Load saved); (d) Retry save is not
// offered in that state; (e) the return reads the store again and drops this pages temporary progress; (f) where
// another tab is alive and holds the claim, H6 stands: the notice of another tab with Take over."
// SINCE (the lead's sb48 (a), Dec 11, 2026, 2:53 AM MT): the key menu.save.changed reads its first sentence alone; this file reads the key and types no words.
// READ before writing, as he asked: H7 (exact rules l.131) says the same and nothing other: "do not overwrite it
// automatically; offer export of temporary progress or return to the existing saved profile"; it does not itself
// say that Retry save goes (d is the ruling's: "With no conflicting save, Retry save can commit").
//
// THE TWO NEW KEYS are the scaffold builder's pick (his word of Dec 11, 2026, 1:09 AM MT): `menu.save.changed`,
// the banner's sentence, and `menu.save.load_saved`, the button of the return; "Neither key is in the data yet:
// the pipeline builder enters them through pipeline/words.picks.tsv, so read the words through the data by key in
// your test and type neither sentence." So no sentence is typed here: a clause asks that the key stands in the
// data and that the page says its words. NOT YET DECIDED by him: the name of the fact the core gives the page and
// of the control of the return. No clause reads a fact of the core; the control of the return is held in ONE
// const, RETURN, by the way of every offer of a banner (the control is the key of its words): one line turns it.
//
// THE CLAUSES, each window of the showcase, on the Title (where the made profile's page stands):
//   1. the other page CLOSED before the Retry: a to d, each its own line (every line is judged, none hides the next);
//   2. the same, Export code pressed: one code is handed, of what this page held in memory; the store is as the
//      other page left it (c, a);
//   3. the same, the return pressed: the page holds the stored wallet and saves, holds no temporary progress, and
//      the banner is gone (e);
//   4. THE CONTROL, the other page STILL OPEN at the Retry: the notice of another tab with Take over (f, H6).
// OWED, not written here, each waits on something that does not stand: that the new sentence and its two buttons
// FIT the banner's plate at every window and Text size (no words in the data, no layout of the changed banner);
// the same clauses on Main (a profile with no ride kept has no Main under Node; the tools builder read the notice
// on Main of the built page) and in the Settings; the built page in a browser; a page whose other tab closes
// AFTER the Retry (the banner "stays while the condition holds", BN: the ruling names no moment for it).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_DEED } from '../../src/app/trouble';
import { OFFERS, SAYS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { hasWords, words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until } from './save/web';
import type { Page } from './save/web';

/** The limit of a test of this file that reads carried files and rides no loop. */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The offer of a banner that asks a deed of the save, as the notices' own reducer answers it on the Title. */
const offerOf = (trouble: 'storage' | 'other_tab', deed: string): string => OFFERS[trouble].filter((id) => {
  const step = pressNotice({ trouble, ground: 'title' }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === deed;
})[0]!;
const RETRY = offerOf('storage', NOTICE_DEED.retry);
/** The standing Export code of the storage banner (the ruling's `menu.save.export_btn`, read from the notices). */
const EXPORT_CODE = offerOf('storage', NOTICE_DEED.exportCode);
const TAKE_OVER = offerOf('other_tab', NOTICE_DEED.takeOver);
/** The key of the banner's sentence of the changed state (the scaffold builder's pick; not yet in the data). */
const CHANGED = 'menu.save.changed';
/** The key of the words of the return to the saved profile (the scaffold builder's pick; not yet in the data). */
const LOAD_SAVED = 'menu.save.load_saved';
/** The control of the return: NOT YET DECIDED by the scaffold builder; by the way of every offer of a banner it is the key of its words. ONE LINE TURNS IT. */
const RETURN = LOAD_SAVED;
/** The words of the notices that stand, from the data by their key. */
const OTHER_TAB = words(SAYS.other_tab!);
const CANNOT_SAVE = words(SAYS.storage!);
/** The made wallets, the test's own (tests/app/changed-while-blocked.test.ts has the same shape): stored first, held in this page's memory alone, stored by the other page meanwhile. */
const FIRST = 1;
const MEMORY = 2;
const MEANWHILE = 3;

const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const offered = (core: Core): string[] => composed(core).controls.map((c) => c.id);

interface At { core: Core; b: Page; before: { live: string[]; texts: string[] }; stored(): Promise<number> }
/**
 * A page whose store took no write at launch and holds a wallet in memory alone; another page had the profile
 * meanwhile and changed the wallet; `closed`: that page is gone before the Retry. The storage answers again, and
 * Retry save has been pressed and answered (tests/app/changed-while-blocked.test.ts, `retried`). (a) is held
 * here for every clause: the store is as the other page left it.
 */
async function retried(window: string, closed: boolean): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const first = await openPage(store.door(), web.tab());
  expect((await first.saves.changeAccount((draft) => { draft.gold = FIRST; })).saved).toBe(true);
  first.tab.end();
  const door = faultyDoor(store.door());
  door.failWrites = true;
  const b = await openPage(door, web.tab());
  expect(b.saves.status()).toBe('cannotSave');
  expect((await b.saves.changeAccount((draft) => { draft.gold = MEMORY; })).saved).toBe(false);
  const core = createCore({ window: windowOf(window), seed: SEED, saves: b.saves, modules: quietField });
  const c = await openPage(store.door(), web.tab());
  expect((await c.saves.changeAccount((draft) => { draft.gold = MEANWHILE; })).saved).toBe(true);
  if (closed) c.tab.end();
  door.failWrites = false;
  const before = { live: live(core), texts: texts(core) };
  expect(before.live).toContain(RETRY);
  expect(before.texts, 'before the Retry the page says nothing of another tab').not.toContain(OTHER_TAB);
  /**
   * The wallet the store holds: read by a page opened now and ENDED after its read. A reading page left open
   * takes the claim this page let go, and is then another tab that lives: the return would rightly leave this
   * page beside it (H6), and clause 3 would be red for this file's fault (FOUND by the scaffold builder on his
   * cure, Dec 11, 2026, 1:31 AM MT: clause 3 red in 4 of 4 windows, "It never came", green with this line).
   */
  const stored = async (): Promise<number> => {
    const page = await openPage(store.door(), web.tab());
    const gold = page.saves.account().gold;
    page.tab.end();
    return gold;
  };
  expect(core.act(RETRY), 'the press is taken').toBe('screen');
  expect(await b.saves.retry(), '(a) the save did not write over the stored profile').toMatchObject({ saved: false });
  expect(await stored(), '(a) the store is as the other page left it').toBe(MEANWHILE);
  return { core, b, before, stored };
}

describe('O2978: a Retry finds the stored profile changed while the page could not save: the banner of the changed state, its export and its return; the notice of another tab only beside a tab that lives (the lead\'s fr10o a to f; exact rules H7 l.131, H6 l.129; BN)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the other page CLOSED before the Retry: the page is not stood aside and does not say "${OTHER_TAB}"; the banner says the changed state and offers the export and the return; no Retry save`, async () => {
      const at = await retried(window, true);
      expect.soft(at.b.saves.status(), '(b) the page is not stood aside as a second tab').not.toBe('elsewhere');
      expect.soft(texts(at.core), '(b) no other tab holds the claim').not.toContain(OTHER_TAB);
      expect.soft(offered(at.core), '(b) no other tab to take over from').not.toContain(TAKE_OVER);
      expect.soft(hasWords(CHANGED), `(c) the data holds the key ${CHANGED}`).toBe(true);
      expect.soft(texts(at.core), '(c) the banner reads the changed state').toContain(words(CHANGED));
      expect.soft(hasWords(LOAD_SAVED), `(c) the data holds the key ${LOAD_SAVED}`).toBe(true);
      expect.soft(live(at.core), '(c) the two buttons: the export of the temporary progress and the return').toEqual(expect.arrayContaining([EXPORT_CODE, RETURN]));
      expect.soft(offered(at.core), '(d) Retry save is not offered in that state').not.toContain(RETRY);
    }, TEST_MS);

    it(`${window}: the other page CLOSED before the Retry: Export code hands one code, of what this page held in memory, and the store is not written over`, async () => {
      const at = await retried(window, true);
      const handed: string[] = [];
      at.core.onExport = (code) => { handed.push(code); };
      expect(live(at.core), '(c) Export code stands live on the banner').toContain(EXPORT_CODE);
      expect(at.core.act(EXPORT_CODE), 'the press is taken').toBe('screen');
      expect(handed).toHaveLength(1);
      expect(at.b.saves.previewCode(handed[0]!), '(c) the export of this page\'s temporary progress').toMatchObject({ ok: true, preview: { gold: MEMORY } });
      expect(await at.stored(), '(a) the store is as the other page left it').toBe(MEANWHILE);
    }, TEST_MS);

    it(`${window}: the other page CLOSED before the Retry: the return reads the store again and drops this page's temporary progress; the banner goes`, async () => {
      const at = await retried(window, true);
      expect(live(at.core), '(c) the return stands live on the banner').toContain(RETURN);
      expect(at.core.act(RETURN), 'the press is taken').not.toBe('none');
      await until(() => at.b.saves.status() === 'saved', 'the page stands on the stored profile and saves');
      expect.soft(at.b.saves.account().gold, '(e) the page holds the stored wallet').toBe(MEANWHILE);
      expect.soft(at.b.saves.temporaryExport(), '(e) no temporary progress is kept').toBeNull();
      expect.soft(at.b.saves.previewCode(at.b.saves.exportCode()), '(e) an export now is of the stored profile').toMatchObject({ ok: true, preview: { gold: MEANWHILE } });
      expect.soft(await at.stored(), '(a) the store is as the other page left it').toBe(MEANWHILE);
      expect.soft(texts(at.core), 'the banner of the changed state is gone').not.toContain(words(CHANGED));
      expect.soft(texts(at.core), 'no banner of a store that refuses').not.toContain(CANNOT_SAVE);
      expect.soft(texts(at.core), 'no notice of another tab').not.toContain(OTHER_TAB);
      expect.soft(offered(at.core), 'the return is no longer offered').not.toContain(RETURN);
    }, TEST_MS);

    it(`${window}: THE CONTROL, the other page STILL OPEN at the Retry: the page says "${OTHER_TAB}" with Take over (f, H6)`, async () => {
      const at = await retried(window, false);
      expect(at.b.saves.status(), 'another tab holds the claim').toBe('elsewhere');
      expect(texts(at.core), 'another tab has the profile').toContain(OTHER_TAB);
      expect(live(at.core), 'Take over stands live').toContain(TAKE_OVER);
    }, TEST_MS);
  }
});
