// THE FIRST LAUNCH WHERE THE STORE CANNOT BE WRITTEN AT ALL (the keeper's LOT UG, clause 3: "the first launch
// where the store cannot be written at all: the one banner, and play still goes"). A FINDER'S FILE: tests
// alone, no file of src.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.131 (H7): "On failure keep a persistent `Progress cannot be
// saved` banner, keep playing in memory, retain the last known good save and avoid a saved check mark. The
// banner has no X: it stays while the condition holds and goes when a save succeeds. Over a prompt it stands
// outside the prompt, and it is not drawn over live play (LR408)"; "With no conflicting save, Retry save can
// commit the complete current state and its run receipts. If the session ends without export or a successful
// write, the new temporary progress can be lost. Do not require a sign-in or storage permission to start";
// l.127 (H5): "If storage is not currently available, use the same one-receipt rule in memory, mark nothing as
// saved and retry only under H7"; l.218 (J12): "LA1.1 plays normally. No fake saved indicator".
//
// WHAT MAIN'S TESTS ALREADY HOLD, AND THIS FILE DOES NOT ASK AGAIN:
//  - tests/app/trouble.test.ts l.60: in each window the Title shows the banner with its two offers and RIDE
//    rides under it; l.71: Retry save on the Title commits what memory holds and the banner goes;
//  - tests/app/banner-grounds.test.ts l.161: a ride paused under it: Pause says it with its two offers;
//    tests/app/banner-laid.test.ts l.115: the Pause under it loses nothing of its own; l.169: the Victory;
//  - tests/app/resume-road.test.ts l.198: a store that refuses Save and leave: the Leave screen stands;
//  - tests/app/save/saves.test.ts l.578, l.599, l.633: the save's own half: it opens, rides and settles once in
//    memory, says it cannot save, and Retry save puts the settings and the ride into the store.
//
// WHAT THIS FILE ADDS: the app's own page on the REAL field, a profile that never rode, a store that takes no
// write from the launch on, and the whole road of the first ride to its end:
//  1. THE ONE BANNER: on the Title, at the first Pause, on the Leave prompt, on the first Defeat and on Main
//     after it, the banner's words stand ONCE among the words composed and both its offers take a press; in
//     live play no word of it stands; the save never says saved and the store holds nothing.
//  2. PLAY STILL GOES, TO ITS END: the first Defeat is settled once in memory (one receipt, the wallet its
//     gold); the page left so, the next launch is a first launch (H7: the temporary progress is lost, and
//     nothing reads as a save in trouble where the storage answers again).
//  3. RETRY SAVE AFTER THAT DEFEAT, once the storage answers: the account goes into the store with its one
//     receipt, the banner goes, and the next launch is a profile that has ridden, with the same wallet, the
//     one receipt and no ride.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS: a player in a private window or with a full disk rides the first
// ride; the warning is doubled or missing on the Defeat; or the gold of that Defeat is paid twice, or is lost
// though Retry save was pressed and answered.
// No number, name or word of the game is typed here: the controls, screens and words are the code's own names.
import '../../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import type { Saves } from '../../../src/app/save/index';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { screens as PAUSE_SCREENS } from '../../../src/ui/binders/pause';
import { screens as RESULTS } from '../../../src/ui/binders/results';
import { OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import { MAIN_MENU as TO_MAIN, RIDE, STORAGE } from '../../../src/ui/binders/title';
import { words } from '../../../src/ui/words';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';
import { composed, SEED, toDefeat, windowOf } from '../helpers';
import { STRETCH, faultyDoor, lastingStore } from './kit';
import { browser, openPage, until } from './web';
import type { Page, Web } from './web';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const LEAVE_CANCEL = 'run.pause.leave_cancel';
const PAUSE_RESUME = 'run.pause.resume';
const RESULT_MAIN = 'run.result.main_menu';
/** The storage banner's first offer is Retry save (src/ui/binders/save_notices.ts, `OFFERS`). */
const RETRY_SAVE = OFFERS[STORAGE][0]!;
/** The results' two screens, in the binder's own order (src/ui/binders/results.ts, `screens`). */
const [, DEFEAT] = RESULTS;
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
/** Everything asked of the store so far has been answered (tests/app/resume-road.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const SAID = words(SAYS[STORAGE]!);

interface At { store: ReturnType<typeof lastingStore>; web: Web; door: ReturnType<typeof faultyDoor>; page: Page; core: Core }
/** A first launch on a store that takes no write. */
async function refused(): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  door.failWrites = true;
  const page = await openPage(door, web.tab());
  return { store, web, door, page, core: createCore({ window: windowOf('wide'), seed: SEED, saves: page.saves }) };
}
/** The banner stands once, with both its offers, and nothing says saved. */
function oneBanner(at: At, where: string): void {
  expect(at.core.banner(), `${where}: the banner`).toBe(STORAGE);
  expect(texts(at.core).filter((text) => text === SAID), `${where}: its words, once`).toEqual([SAID]);
  expect(live(at.core).filter((id) => OFFERS[STORAGE].includes(id)), `${where}: its offers, each once`).toEqual([...OFFERS[STORAGE]]);
  nothingSaved(at, where);
}
function nothingSaved(at: At, where: string): void {
  expect(at.page.saves.status(), `${where}: the save's state`).toBe('cannotSave');
  expect([...at.store.kept.keys()], `${where}: the store holds nothing`).toEqual([]);
}
/** The first ride under the banner, to its first Defeat by a real death, the looks of the road taken on the way. */
async function toFirstDefeat(at: At, look: boolean): Promise<void> {
  if (look) oneBanner(at, 'the Title');
  expect(at.core.act(RIDE)).toBe('screen');
  expect(at.page.saves.rides()).toBe(emptyKept().rides + 1);
  // Live play past the rules' own checkpoint, the first card of any hand taken: no word of the banner over
  // live play, and still nothing saved.
  while ((at.core.state()!.clock.tick < STRETCH || at.core.state()!.run.overlay !== null) && at.core.state()!.run.end === null) {
    const run = at.core.state()!.run;
    if (run.overlay !== null && run.gateTick >= run.overlay.inputFrom) at.core.act(live(at.core)[0]!);
    at.core.step();
    if (look && at.core.state()!.run.overlay === null && at.core.state()!.run.end === null) {
      expect(at.core.banner(), 'live play: no banner').toBeNull();
      expect(texts(at.core), 'live play: no word of it').not.toContain(SAID);
    }
  }
  expect(at.core.state()!.run.end, 'the rider lives').toBeNull();
  await settled(at.page.saves);
  nothingSaved(at, 'the ride');
  if (look) {
    expect(at.core.act(PAUSE)).toBe('input');
    at.core.step();
    expect(at.core.screen().id).toBe(PAUSE_SCREENS[0]);
    oneBanner(at, 'the first Pause');
    expect(at.core.act(LEAVE)).toBe('input');
    at.core.step();
    expect(at.core.screen().id).toBe(PAUSE_SCREENS[1]);
    oneBanner(at, 'the Leave prompt');
    expect(at.core.act(LEAVE_CANCEL)).toBe('input');
    at.core.step();
    expect(at.core.act(PAUSE_RESUME)).toBe('input');
    at.core.step();
  }
  toDefeat(at.core);
  await settled(at.page.saves);
  expect(at.core.screen().id).toBe(DEFEAT);
}

describe('LOT UG (3): the first launch where the store cannot be written at all', () => {
  it('the one banner: on the Title, at the first Pause, on the Leave prompt, on the first Defeat and on Main after it its words stand once with both offers; in live play none; nothing says saved and the store holds nothing', async () => {
    const at = await refused();
    expect(at.page.saves.local()).toBe('new');
    await toFirstDefeat(at, true);
    oneBanner(at, 'the first Defeat');
    expect(at.core.act(RESULT_MAIN)).toBe('screen');
    oneBanner(at, 'Main after the Defeat');
  });

  it('play still goes, to its end: the first Defeat settles once in memory, one receipt and the wallet its gold; left so, the next launch is a first launch that says no trouble', async () => {
    const at = await refused();
    await toFirstDefeat(at, false);
    const receipts = Object.values(at.page.saves.account().receipts);
    expect(receipts.map((r) => r.route)).toEqual([at.core.state()!.run.end!.route]);
    expect(receipts[0]!.gold).toBe(at.core.state()!.run.end!.bankedGold);
    expect(at.page.saves.account().gold).toBe(emptyKept().gold + receipts[0]!.gold);
    expect(at.page.saves.hasRun()).toBe(false);
    // The result stands and Main opens: nothing more is paid.
    for (let n = 0; n < STRETCH; n += 1) at.core.step();
    expect(at.core.act(RESULT_MAIN)).toBe('screen');
    await settled(at.page.saves);
    expect(Object.values(at.page.saves.account().receipts)).toEqual(receipts);
    expect(at.page.saves.account().gold).toBe(emptyKept().gold + receipts[0]!.gold);
    nothingSaved(at, 'after the Defeat');
    at.page.tab.end();
    // The storage answers the next page: H7, "the new temporary progress can be lost".
    const again = await openPage(at.store.door(), at.web.tab());
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves: again.saves });
    expect(again.saves.status()).toBe('saved');
    expect(again.saves.local()).toBe('new');
    expect(again.saves.rides()).toBe(emptyKept().rides);
    expect(again.saves.account().gold).toBe(emptyKept().gold);
    expect(core.banner()).toBeNull();
    expect(live(core)).toContain(RIDE);
    expect(live(core)).not.toContain(TO_MAIN);
  });

  it('Retry save after that Defeat, once the storage answers: the account goes into the store with its one receipt and the banner goes; the next launch has ridden, with the same wallet, the one receipt and no ride', async () => {
    const at = await refused();
    await toFirstDefeat(at, false);
    const receipts = structuredClone(at.page.saves.account().receipts);
    const gold = at.page.saves.account().gold;
    expect(gold).toBeGreaterThan(emptyKept().gold);
    // While the storage refuses, Retry save changes nothing.
    expect(at.core.act(RETRY_SAVE)).not.toBe('none');
    await settled(at.page.saves);
    oneBanner(at, 'the Defeat, Retry save refused');
    at.door.failWrites = false;
    expect(at.core.act(RETRY_SAVE)).not.toBe('none');
    // The press alone is waited for: nothing here asks the save to try again beside it.
    await until(() => at.page.saves.status() === 'saved', 'the save, saved by the press of Retry save');
    expect(at.page.saves.status()).toBe('saved');
    expect(at.core.banner()).toBeNull();
    expect(texts(at.core)).not.toContain(SAID);
    expect(at.core.screen().id, 'the Defeat stands').toBe(DEFEAT);
    expect(at.page.saves.account().receipts).toEqual(receipts);
    expect(at.page.saves.account().gold).toBe(gold);
    at.page.tab.end();
    const again = await openPage(at.store.door(), at.web.tab());
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves: again.saves });
    expect(again.saves.local()).toBe('loaded');
    expect(again.saves.account().receipts).toEqual(receipts);
    expect(again.saves.account().gold).toBe(gold);
    expect(again.saves.rides()).toBe(emptyKept().rides + 1);
    expect(again.saves.run().kind).toBe('none');
    expect(core.banner()).toBeNull();
    expect(live(core)).toContain(TO_MAIN);
    expect(live(core)).not.toContain(RIDE);
  });
});
