// THE RETURN TO THE SAVED PROFILE OVER RECORDS THAT DO NOT READ WHOLE: THE SAVE'S HALF (the keeper's LOT VM, rows
// O3130 and O3258; the road LOT UT named as not measured). A FINDER'S FILE: tests alone, no file of src. It asks
// nothing of the page's screens: the view of the damaged save that the page shows after the return is row
// O3258's own test, tests/app/unread-save-turned-damaged.test.ts, which is no file of this tree. Held here is
// what that view stands on: what the save itself says and does on the way to the return and after it.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.135 (H9): "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset"; l.131 (H7): "If shared progress changed while blocked, do not overwrite it automatically; offer export
// of temporary progress or return to the existing saved profile".
//
// WHERE IT IS RED AND WHERE GREEN. The road begins with a Retry save over torn records, and on a tree whose
// `movedSince` (src/app/save/saves.ts) takes a torn record for no record that Retry says saved: the red of
// tests/app/save/retry-over-torn.test.ts. There no return is offered, and this file is RED from its first
// clause. With the one line of row O3258's cure in `movedSince` it is GREEN.
//
// WHAT MAIN'S TESTS ALREADY HOLD, AND THIS FILE DOES NOT ASK AGAIN: tests/app/save/saves.test.ts l.821: a torn
// account AT LAUNCH is invalid, is kept and is not replaced; tests/app/save/tabs.test.ts l.949: the return to a
// stored profile this build reads.
//
// THE ROAD, once with a wallet of the page's own in memory and once with nothing of its own: a page whose store
// takes no write at launch; another page of the same browser writes a wallet to the store and is gone; the
// account's records are each cut short; the store takes writes again; Retry save; the return.
//  1. RETRY SAVE: says the profile moved and writes nothing; the page cannot save still, holds what it held,
//     and says the stored profile changed (the return is offered).
//  2. THE RETURN: gives up what the page held; the account is said invalid; no code is handed; the torn
//     account stands in the store; and a launch alone reads the account invalid, as before.
//  3. AFTER THE RETURN nothing is written by itself: a change of the wallet stays in memory, Retry save says
//     the record is held, the store stands letter for letter; the explicit reset alone replaces the torn
//     account, and a launch alone then reads a whole one.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS: under "Progress cannot be saved" the player presses Retry save and
// then Load saved, and the saved profile that could not be read is written over by an empty one with no word;
// or the reset the game offers for it does nothing.
// No number, name or word of the game is typed here but the wallets' test gold, which is the file's own.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { LocalAccount } from '../../../src/app/save/index';
import { faultyDoor, lastingStore } from './kit';
import { LONG, browser, openPage, rules } from './web';

vi.setConfig({ testTimeout: LONG });

/** The gold the stored wallet holds, and the gold the blocked page holds in memory: the test's own. */
const STORED = 3;
const OWN = 1;
const OWNS = [true, false];
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** What a page alone with a copy of the store reads of the account at launch. */
async function alone(kept: Map<string, string>): Promise<{ local: LocalAccount; gold: number }> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)), rules });
  return { local: (await saves.open()).local, gold: saves.account().gold };
}

/** A page whose store took no write at launch, a profile written meanwhile by a page that is gone and then torn, and the store taking writes again. */
async function blocked(own: boolean) {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  door.failWrites = true;
  const page = await openPage(door, web.tab());
  expect(page.saves.status()).toBe('cannotSave');
  if (own) expect((await page.saves.changeAccount((draft) => { draft.gold = OWN; })).saved).toBe(false);
  const held = page.saves.account().gold;
  const other = await openPage(store.door(), web.tab());
  expect((await other.saves.changeAccount((draft) => { draft.gold = STORED; })).saved).toBe(true);
  other.tab.end();
  // The account's records, each cut short: a text that does not read whole (tests/app/save/saves.test.ts l.824).
  const texts: string[] = [];
  for (const key of [...store.kept.keys()].filter((k) => k.startsWith('account'))) { store.kept.set(key, store.kept.get(key)!.slice(0, -2)); texts.push(store.kept.get(key)!); }
  expect(texts.length, 'a record was torn').toBeGreaterThan(0);
  const fresh = (await alone(new Map())).gold;
  expect(await alone(store.kept)).toEqual({ local: 'invalid', gold: fresh });
  door.failWrites = false;
  // The account's own record is the longest of the torn texts (the others say where it lies).
  const body = texts.reduce((a, b) => (b.length > a.length ? b : a));
  return { store, page, body, held, fresh };
}
/** Retry save, which must say the profile moved, and then the return to the saved profile. */
async function returned(own: boolean) {
  const road = await blocked(own);
  expect(await road.page.saves.retry(), 'Retry save over the torn records').toEqual({ saved: false, why: 'moved' });
  const opened = await road.page.saves.open();
  return { ...road, opened };
}

describe('LOT VM, rows O3130 and O3258: the return to the saved profile over records that do not read whole, the save\'s half', () => {
  for (const own of OWNS) {
    const who = own ? 'the page holding a wallet of its own' : 'the page holding nothing of its own';
    it(`${who}: 1. Retry save says the profile moved and writes nothing; the page cannot save still, holds what it held, and says the stored profile changed`, async () => {
      const { store, page, held } = await blocked(own);
      const stood = whole(store.kept);
      expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });
      expect(whole(store.kept), 'the store stands letter for letter').toEqual(stood);
      expect(page.saves.status()).toBe('cannotSave');
      expect(page.saves.changed(), 'the return is offered').toBe(true);
      expect(page.saves.account().gold, 'the page holds what it held').toBe(held);
    });

    it(`${who}: 2. the return gives up what the page held, says the account invalid and hands no code; the torn account stands, and a launch alone reads it invalid as before`, async () => {
      const { store, page, body, fresh, opened } = await returned(own);
      expect(opened.local).toBe('invalid');
      expect(page.saves.local()).toBe('invalid');
      expect(page.saves.changed(), 'the return is made').toBe(false);
      expect(page.saves.account().gold, 'what the page held is given up').toBe(fresh);
      expect(page.saves.readableExport(), 'a torn account hands no code').toBeNull();
      expect([...store.kept.values()], 'the torn account stands in the store').toContain(body);
      expect(await alone(store.kept)).toEqual({ local: 'invalid', gold: fresh });
    });

    it(`${who}: 3. after the return nothing is written by itself; the explicit reset alone replaces the torn account`, async () => {
      const { store, page, body, fresh } = await returned(own);
      const stood = whole(store.kept);
      expect((await page.saves.changeAccount((draft) => { draft.gold = OWN + OWN; })).saved, 'a change of the wallet is not written').toBe(false);
      expect(await page.saves.retry(), 'Retry save over a record that is not replaced').toEqual({ saved: false, why: 'held' });
      expect(whole(store.kept), 'the store stands letter for letter').toEqual(stood);
      expect([...store.kept.values()]).toContain(body);
      expect((await page.saves.reset()).saved, 'the explicit reset').toBe(true);
      expect([...store.kept.values()], 'the torn account is replaced').not.toContain(body);
      expect(await alone(store.kept)).toEqual({ local: 'loaded', gold: fresh });
    });
  }
});
