// RETRY SAVE FINDS THAT THE STORED PROFILE CHANGED WHILE THIS PAGE COULD NOT SAVE: THE PAGE SAYS SO AND OFFERS THE
// RETURN TO THE STORED PROFILE (the lead's row of Dec 10, 2026, 2:39 PM MT, fault 3a of the tools builder's five:
// "changed while blocked, nothing offers the return to the saved profile and nothing says the progress changed").
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. The storage refused at launch; the banner says "Progress cannot be
// saved". Meanwhile another tab had the profile, changed the wallet and was closed. The storage answers again and
// the player presses Retry save: nothing happens, and it happens again at every press. The banner stays as it
// was, with a Retry save that can never save; no word says the stored profile moved on, and no control gives
// the stored profile back short of closing the page.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.131 (H7): "If shared progress changed while blocked, do not
// overwrite it automatically; offer export of temporary progress or return to the existing saved profile."
//
// WHAT THE HEAD DOES (READ in src of 0d591608, and MEASURED by this file on it): the save answers the Retry
// with `{ saved: false, why: 'moved' }` and writes nothing (src/app/save/saves.ts, RetryWhy: "three words, of
// the code alone; no screen shows them"; tests/app/save/tabs.test.ts holds that half); the core asks the Retry
// and drops the answer (src/app/core.ts: `void saves.retry()`), so the screen is the same before and after.
//
// EVERY CLAUSE ASKS WHAT A PLAYER MEETS, and names no control and no words of the cure: the plan gives the two
// offers and no sentence (src/data/text.json holds no line for it: READ), so the clauses ask that SOMETHING new
// is said, that a control which was not offered before the Retry is offered after it, and that its press gives
// the page the stored profile and writes nothing over it. ONE THING IS TAKEN AS GIVEN: the return is one press
// (a cure that asks a second, a confirm, says so and this clause moves with it).
// THE CURE NAMED BY THE SCAFFOLD BUILDER (2:49 PM MT, his to build): a Retry that finds the store moved makes
// the page read only on the stored profile, with what it held kept as the temporary code; Take over on the
// Title is then the return, and the Settings' own Export hands the code. The clauses hold over that and over
// any other cure that offers the two.
// A BUTTON THAT LOOKS LIVE DOES ITS WORK (the app's builder's word of 1:24 PM MT): where Retry save still
// stands live after that answer, a press of it saves.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_DEED } from '../../src/app/trouble';
import { OFFERS, SAYS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until } from './save/web';
import type { Page } from './save/web';

/** The limit of a test of this file that reads carried files and rides no loop. */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The storage banner's offer that asks a deed of the save, as the notices' own reducer answers it on the Title. */
const offerOf = (deed: string): string => OFFERS.storage.filter((id) => {
  const step = pressNotice({ trouble: 'storage', ground: 'title' }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === deed;
})[0]!;
const RETRY = offerOf(NOTICE_DEED.retry);
const EXPORT_CODE = offerOf(NOTICE_DEED.exportCode);
/** The Settings' Save group's own Export (src/app/core.ts, SETTINGS_EXPORT). */
const EXPORT = 'menu.settings.export';
/** The made wallets, the test's own (tests/app/save/tabs.test.ts has the same shape): stored first, held in this page's memory alone, stored by the other page meanwhile. */
const FIRST = 1;
const MEMORY = 2;
const MEANWHILE = 3;

const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** Everything asked of the store so far has been answered (tests/app/trouble.test.ts). */
const settled = (page: Page): Promise<unknown> => page.saves.retry();

interface At { core: Core; b: Page; store: ReturnType<typeof lastingStore>; web: ReturnType<typeof browser>; before: { live: string[]; texts: string[] } }
/**
 * A page whose store took no write at launch and holds a wallet in memory alone; another page had the profile
 * meanwhile, changed the wallet and is gone; the storage answers again, and Retry save has been pressed and
 * answered (tests/app/save/tabs.test.ts, `blockedAtLaunch` and the clause of H7 after it).
 */
async function retried(window: string): Promise<At> {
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
  c.tab.end();
  door.failWrites = false;
  const before = { live: live(core), texts: texts(core) };
  expect(before.live).toEqual(expect.arrayContaining([RETRY, EXPORT_CODE]));
  expect(core.act(RETRY), 'the press is taken').toBe('screen');
  expect(await b.saves.retry(), 'the save says the stored profile moved, and wrote nothing').toEqual({ saved: false, why: 'moved' });
  return { core, b, store, web, before };
}
/** The wallet the store holds: read by a page opened now. */
const stored = async (at: At): Promise<number> => (await openPage(at.store.door(), at.web.tab())).saves.account().gold;

describe('Retry save finds the stored profile changed while this page could not save (exact rules H7, l.131)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the page says it: words stand that did not stand before the Retry (beside "${words(SAYS.storage!)}", which stood)`, async () => {
      const at = await retried(window);
      expect(texts(at.core).filter((text) => !at.before.texts.includes(text)), 'what the page says now and did not say before').not.toEqual([]);
    }, TEST_MS);

    it(`${window}: the return to the stored profile is offered: a control that was not offered before; pressed, the page holds the stored wallet, saves again, and the store is as the other page left it`, async () => {
      const at = await retried(window);
      const offered = live(at.core).filter((id) => !at.before.live.includes(id));
      expect(offered, 'offered now and not before the Retry').not.toEqual([]);
      expect(at.core.act(offered[0]!), 'the press is taken').not.toBe('none');
      await until(() => at.b.saves.status() === 'saved', 'the page stands on the stored profile');
      expect(at.b.saves.account().gold).toBe(MEANWHILE);
      expect(await stored(at)).toBe(MEANWHILE);
      expect(texts(at.core)).not.toContain(words(SAYS.storage!));
    }, TEST_MS);

    it(`${window}: no Retry save stands live with nothing to do: where it is still offered after that answer, a press of it saves`, async () => {
      const at = await retried(window);
      if (!live(at.core).includes(RETRY)) return;
      expect(at.core.act(RETRY)).not.toBe('none');
      await settled(at.b);
      expect(at.b.saves.status(), 'a Retry save that is offered saves').toBe('saved');
    }, TEST_MS);

    it(`${window}: kept: the export of what this page held in memory is still offered, by the banner's Export code or by the Settings' own Export, and the store is not written over`, async () => {
      const at = await retried(window);
      const handed: string[] = [];
      at.core.onExport = (code) => { handed.push(code); };
      if (live(at.core).includes(EXPORT_CODE)) expect(at.core.act(EXPORT_CODE)).toBe('screen');
      else {
        expect(at.core.act(SETTINGS)).toBe('screen');
        for (const tab of composed(at.core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
          if (composed(at.core).controls.some((c) => c.id === EXPORT)) break;
          at.core.act(tab);
        }
        expect(live(at.core), 'H7: "Settings says what is available and can export the in-memory account snapshot"').toContain(EXPORT);
        expect(at.core.act(EXPORT)).toBe('screen');
      }
      expect(handed).toHaveLength(1);
      expect(at.b.saves.previewCode(handed[0]!)).toMatchObject({ ok: true, preview: { gold: MEMORY } });
      expect(await stored(at)).toBe(MEANWHILE);
    }, TEST_MS);
  }
});
