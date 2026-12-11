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
// WHAT THE HEAD DOES (READ in src of d4b7a400, and MEASURED by this file on it): src/app/save/saves.ts
// `standAside` makes the page one that reads only, whatever became of the other page, and its own comment says
// "NOT DONE, the words' owner's: the notice such a page shows is the other tab's (\"open in another tab\"), true
// only while that page lives; no line of src/data/text.json says that the progress changed."
//
// THE CLAUSES name no words and no control of the cure (the plan gives no sentence for it: the words are the
// lead's to give). They ask, with the other page CLOSED before the Retry: that something new is said and a
// return is offered (both hold on d4b7a400 and must hold on after a cure), and that what is said is not the
// other tab's notice. THE CONTROL, green on d4b7a400: with the other page STILL OPEN at the Retry the notice
// stands, as H6 asks; so the clause tells the two apart and is not red for words that cannot be found.
// THE SCREEN is the Title, where the made profile's page stands (a profile with no ride kept has no Main); the
// tools builder read the same notice on Main of the built page, and the banner is one part on both (BN).
// NOT HELD here: Main; the export of the temporary progress after the Retry (held, green, by
// tests/app/changed-while-blocked.test.ts `kept:` and tests/app/temporary-export.test.ts: the Settings' own
// Export hands it); a page whose other tab closes AFTER the Retry.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_DEED } from '../../src/app/trouble';
import { OFFERS, SAYS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage } from './save/web';

/** The limit of a test of this file that reads carried files and rides no loop. */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The storage banner's offer that asks the Retry of the save, as the notices' own reducer answers it on the Title. */
const RETRY = OFFERS.storage.filter((id) => {
  const step = pressNotice({ trouble: 'storage', ground: 'title' }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.retry;
})[0]!;
/** The words of the other tab's notice, from the data by their key. */
const OTHER_TAB = words(SAYS.other_tab!);
/** The made wallets, the test's own (tests/app/changed-while-blocked.test.ts has the same shape). */
const FIRST = 1;
const MEMORY = 2;
const MEANWHILE = 3;

const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

/**
 * A page whose store took no write at launch and holds a wallet in memory alone; another page had the profile
 * meanwhile and changed the wallet; `closed`: that page is gone before the Retry. The storage answers again, and
 * Retry save has been pressed and answered (tests/app/changed-while-blocked.test.ts, `retried`).
 */
async function retried(window: string, closed: boolean): Promise<{ core: Core; before: { live: string[]; texts: string[] } }> {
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
  expect(core.act(RETRY), 'the press is taken').toBe('screen');
  expect(await b.saves.retry(), 'the save did not write over the stored profile').toMatchObject({ saved: false });
  expect((await openPage(store.door(), web.tab())).saves.account().gold, 'the store is as the other page left it').toBe(MEANWHILE);
  return { core, before };
}

describe('O2978: after a Retry that finds the stored profile changed, the notice of another tab stands only while another tab is open (exact rules H6, l.129; BN)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the other page CLOSED before the Retry: something new is said and a return is offered, and the page does not say "${OTHER_TAB}"`, async () => {
      const at = await retried(window, true);
      expect(texts(at.core).filter((text) => !at.before.texts.includes(text)), 'what the page says now and did not say before').not.toEqual([]);
      expect(live(at.core).filter((id) => !at.before.live.includes(id)), 'offered now and not before the Retry').not.toEqual([]);
      expect(texts(at.core), 'no other tab is open').not.toContain(OTHER_TAB);
    }, TEST_MS);

    it(`${window}: THE CONTROL, the other page STILL OPEN at the Retry: the page says "${OTHER_TAB}"`, async () => {
      const at = await retried(window, false);
      expect(texts(at.core), 'another tab has the profile').toContain(OTHER_TAB);
    }, TEST_MS);
  }
});
