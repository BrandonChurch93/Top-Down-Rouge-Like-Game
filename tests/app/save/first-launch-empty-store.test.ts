// THE FIRST LAUNCH ON AN EMPTY STORE (the keeper's LOT UG, clause 1: "the first launch on an empty store: what
// is written, when, and that nothing reads as a lost or unread save"; the lead: "a fault a player meets there
// outranks every other row"). A FINDER'S FILE: tests alone, no file of src.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.141 (I1): "A fresh profile opens at Title with the default
// rider and horse, primary Ride, and a visible Settings gear. Do not show Resume if no usable run exists. Do
// not demand a tutorial tap, storage permission or sign-in before the player can set sound, flashing and
// controls"; l.119 (H1): "Keep one local profile and at most one active run"; l.131 (H7): "avoid a saved check
// mark" where nothing was saved, and no banner where nothing failed.
//
// WHAT MAIN'S TESTS ALREADY HOLD, AND THIS FILE DOES NOT ASK AGAIN:
//  - tests/app/save/saves.test.ts l.120: the save's own answer at a first launch and at a later one;
//  - tests/app/save-wiring.test.ts l.57: RIDE at the Title counts the ride and keeps it, and a page opened on the
//    store finds it; tests/app/save/saves.test.ts l.1195 (H2, "Checkpoint at Ride start") and l.506 (the
//    browser's storage has the save begun in a task before that task ends): WHEN the first ride is written;
//  - tests/app/resume-road.test.ts l.771: RIDE on a fresh profile begins the first ride with no prompt between;
//  - tests/app/save-wiring.test.ts l.233: after Delete Save the Title is a first launch's.
//
// WHAT THIS FILE ADDS, each on the app's own page over the save, the store the browser's as the tests stand it in:
//  1. WHAT IS WRITTEN by a first launch: nothing of a profile. The store holds no account and no ride after it,
//     in each window, and the page says neither a trouble nor a profile.
//  2. LAUNCHED AND LEFT WITH NOTHING DONE, launch after launch: each is a first launch again and the store
//     never grows a profile.
//  3. A SETTING SET BEFORE ANY RIDE (I1), and the page left: the next launch holds the setting, and is still
//     the first ride's Title: RIDE and the gear, no MAIN MENU, no ride offered. Once for a setting of the
//     account (the account is then in the store, and the launch reads it) and once for a setting of the
//     device (no profile is in the store: the launch is a first launch that holds the setting).
//  4. NOTHING READS AS LOST OR UNREAD on the road of the first minute on the real field: on the Title, under the
//     first caption, in live play, at the first Pause, and at the launch after a tab closed with no word: the
//     save says saved, no banner stands, and no offer of any notice is among the controls that take a press.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS: a player who has never played opens the game and meets a banner of
// a save in trouble, or MAIN MENU where RIDE belongs; or sets the sound first, comes back, and is no longer
// offered the first ride.
// No number, name or word of the game is typed here: the controls, screens and settings are the code's own names.
import '../../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { SETTINGS, createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { settingRules } from '../../../src/app/save/index';
import type { Saves } from '../../../src/app/save/index';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { CHANGED_OFFERS, OFFERS, TROUBLES } from '../../../src/ui/binders/save_notices';
import { MAIN_MENU, RIDE, screens as TITLE } from '../../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from '../helpers';
import { lastingStore } from './kit';
import { browser, openPage } from './web';
import type { Page, Web } from './web';
import showcase from '../../../config/showcase.json';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

/** The windows of the showcase: the rows that hold a size (tests/app/banner-grounds.test.ts). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The store's names of a profile's records (tests/app/save/delete.test.ts). */
const PROFILE = ['account.', 'run.'];
const PAUSE = 'pause';
const profileKeys = (kept: Map<string, string>): string[] => [...kept.keys()].filter((key) => PROFILE.some((p) => key.startsWith(p))).sort();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** Every offer a notice of the save makes (src/ui/binders/save_notices.ts). */
const NOTICE_OFFERS = [...new Set([...TROUBLES.flatMap((t) => [...OFFERS[t]]), ...CHANGED_OFFERS])];
/** Everything asked of the store so far has been answered (tests/app/resume-road.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

interface At { store: ReturnType<typeof lastingStore>; web: Web; page: Page; core: Core }
async function launch(window: string, on?: { store: ReturnType<typeof lastingStore>; web: Web }): Promise<At> {
  const store = on?.store ?? lastingStore();
  const web = on?.web ?? browser();
  const page = await openPage(store.door(), web.tab());
  return { store, web, page, core: createCore({ window: windowOf(window), seed: SEED, saves: page.saves }) };
}
/** The page says no trouble: the save is saved, no banner stands, no offer of a notice takes a press. */
function untroubled(at: At, where: string): void {
  expect(at.page.saves.status(), `${where}: the save's state`).toBe('saved');
  expect(at.page.saves.changed(), `${where}: no profile moved under the page`).toBe(false);
  expect(at.core.banner(), `${where}: no banner`).toBeNull();
  expect(live(at.core).filter((id) => NOTICE_OFFERS.includes(id)), `${where}: no offer of a notice`).toEqual([]);
}
/** The Title of a first launch: RIDE and the gear take a press, MAIN MENU does not, and no ride is offered. */
function firstTitle(at: At, where: string): void {
  expect(at.core.screen().id, where).toBe(TITLE[0]);
  expect(live(at.core), where).toEqual(expect.arrayContaining([RIDE, SETTINGS]));
  expect(live(at.core), where).not.toContain(MAIN_MENU);
  expect(at.core.state(), where).toBeNull();
  expect(at.page.saves.rides(), where).toBe(emptyKept().rides);
  expect(at.page.saves.hasRun(), where).toBe(false);
  expect(at.page.saves.canResume(), where).toBe(false);
  expect(at.page.saves.run().kind, where).toBe('none');
}

describe('LOT UG (1): the first launch on an empty store', () => {
  for (const window of WINDOWS) {
    it(`${window}: nothing of a profile is written by the launch: no account and no ride in the store; the Title is the first ride's and says no trouble`, async () => {
      const at = await launch(window);
      await settled(at.page.saves);
      expect(profileKeys(at.store.kept)).toEqual([]);
      expect(at.page.saves.local()).toBe('new');
      expect(at.page.saves.account()).toMatchObject(emptyKept());
      firstTitle(at, 'the first launch');
      untroubled(at, 'the first launch');
    });
  }

  it('launched and left with nothing done, launch after launch: each is a first launch again, and the store never grows a profile', async () => {
    let on: { store: ReturnType<typeof lastingStore>; web: Web } | undefined;
    for (const window of [...WINDOWS, ...WINDOWS]) {
      const at = await launch(window, on);
      on = at;
      await settled(at.page.saves);
      expect(at.page.saves.local(), window).toBe('new');
      expect(profileKeys(at.store.kept), window).toEqual([]);
      firstTitle(at, window);
      untroubled(at, window);
      at.page.tab.end();
    }
  });

  for (const portable of [true, false]) {
    it(`I1, a setting ${portable ? 'of the account' : 'of the device'} set before any ride and the page left: the next launch holds it, ${portable ? 'the account is in the store' : 'no profile is in the store'}, and the Title is still the first ride's, with RIDE and no MAIN MENU`, async () => {
      const first = await launch(WINDOWS[0]!);
      const flag = settingRules().find((rule) => rule.unit === 'flag' && rule.portable === portable)!;
      const set = flag.initial !== true;
      expect((await first.page.saves.setSetting(flag.name, set)).saved, flag.name).toBe(true);
      untroubled(first, 'the setting set');
      expect(profileKeys(first.store.kept).length > 0, 'a profile in the store').toBe(portable);
      first.page.tab.end();
      const again = await launch(WINDOWS[0]!, first);
      expect(again.page.saves.local()).toBe(portable ? 'loaded' : 'new');
      expect(again.page.saves.setting(flag.name)).toBe(set);
      firstTitle(again, 'the launch after the setting');
      untroubled(again, 'the launch after the setting');
      // And the first ride is still one press away.
      expect(again.core.act(RIDE)).toBe('screen');
      expect(again.core.state()!.meta.start.firstRun).toBe(true);
      expect(again.page.saves.setting(flag.name)).toBe(set);
    });
  }

  it('the first minute on the real field: on the Title, under the first caption, in live play, at the first Pause and at the launch after a tab closed with no word, nothing reads as a save lost or unread', async () => {
    const at = await launch(WINDOWS[0]!);
    untroubled(at, 'the Title');
    expect(at.core.act(RIDE)).toBe('screen');
    at.core.step();
    await settled(at.page.saves);
    const caption = at.core.screen().id;
    untroubled(at, 'under the first caption');
    // To live play with no caption: the caption's own time, unsteered.
    for (let n = 0; at.core.screen().id === caption && n < at.core.data.stepHz * at.core.data.number('run_checkpoint_s'); n += 1) at.core.step();
    expect(at.core.screen().id, 'the caption has gone').not.toBe(caption);
    expect(at.core.state()!.run.end, 'the rider lives').toBeNull();
    await settled(at.page.saves);
    untroubled(at, 'live play');
    expect(at.core.act(PAUSE)).toBe('input');
    at.core.step();
    await settled(at.page.saves);
    expect(at.core.state()!.run.pause, 'the ride is paused').not.toBeNull();
    untroubled(at, 'the first Pause');
    at.page.tab.end();
    const again = await launch(WINDOWS[0]!, at);
    untroubled(again, 'the next launch');
    expect(again.page.saves.local()).toBe('loaded');
    expect(again.page.saves.run().kind, 'the ride left is one this build reads').toBe('ready');
    expect(again.page.saves.canResume()).toBe(true);
    expect(again.page.saves.account().receipts).toEqual({});
  });
});
