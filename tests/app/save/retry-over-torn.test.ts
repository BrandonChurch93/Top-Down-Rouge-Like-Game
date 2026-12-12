// RETRY SAVE OVER A STORED PROFILE WHOSE RECORDS DO NOT READ WHOLE (found in the keeper's LOT UT, clause 1, row
// O3130, on the road to "a store that turns unread in the middle of a session (after Load saved ...)"). A
// FINDER'S FILE: A RED TEST WITHOUT ITS CURE, no file of src. Whether it is a row is the keeper's and the lead's
// word: clauses 2 and 3 say ONE reading of the plan and are RED where the save does otherwise.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.135 (H9): "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset"; l.131 (H7): "With no conflicting save, Retry save can commit the complete current state. If shared
// progress changed while blocked, do not overwrite it automatically; offer export of temporary progress or
// return to the existing saved profile".
//
// THE CODE (READ, src/app/save/saves.ts): `retry` of a page whose store could not be READ at launch answers
// `moved` over a record that does not read whole ("Over a record that does not read whole the banner stays as it
// was and a launch is the return"); `retry` of a page whose store took no WRITE at launch asks `movedSince`,
// which compares the body of the account's whole record alone: a torn record is no record to it, the taking
// carries the torn text under the page's name, and the commit of memory then writes over it.
//
// WHAT MAIN'S TESTS ALREADY HOLD: tests/app/save/saves.test.ts l.821: a torn account AT LAUNCH is invalid, is
// kept and is not replaced; tests/app/save/tabs.test.ts l.949: Retry save over a WHOLE profile another page wrote
// meanwhile writes nothing and says it moved (clause 1 here, the control); l.1038: the same on a page whose store
// could not be read at launch.
//
// THE ROAD: a page whose store takes no write at launch; another page of the same browser writes a wallet to the
// store and is gone; the account's records are each cut short; the store takes writes again; Retry save.
//  1. CONTROL, the records whole: Retry save says the profile moved, and the store stands letter for letter.
//  2. The records torn, the page holding a wallet of its own in memory: Retry save does not say saved; the torn
//     account stands in the store still; and a launch alone reads the account invalid, as before the Retry.
//  3. The records torn, the page holding nothing of its own: the same, and after a change of the wallet too.
//
// WHAT A PLAYER SEES WHERE 2 OR 3 FAILS: under "Progress cannot be saved" the player presses Retry save; the
// banner goes; and a saved profile that could not be read, which the game owes a view, an export and an explicit
// reset, is gone for the tab's own, with no word.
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
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** What a page alone with a copy of the store reads of the account at launch. */
async function alone(kept: Map<string, string>): Promise<{ local: LocalAccount; gold: number }> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)), rules });
  return { local: (await saves.open()).local, gold: saves.account().gold };
}

/** A page whose store took no write at launch, a profile written meanwhile by a page that is gone, and the store taking writes again. */
async function blocked(own: boolean, torn: boolean) {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  door.failWrites = true;
  const page = await openPage(door, web.tab());
  expect(page.saves.status()).toBe('cannotSave');
  if (own) expect((await page.saves.changeAccount((draft) => { draft.gold = OWN; })).saved).toBe(false);
  const other = await openPage(store.door(), web.tab());
  expect((await other.saves.changeAccount((draft) => { draft.gold = STORED; })).saved).toBe(true);
  other.tab.end();
  // The account's records, each cut short: a text that does not read whole (tests/app/save/saves.test.ts l.824).
  const texts: string[] = [];
  if (torn) for (const key of [...store.kept.keys()].filter((k) => k.startsWith('account'))) { store.kept.set(key, store.kept.get(key)!.slice(0, -2)); texts.push(store.kept.get(key)!); }
  expect(await alone(store.kept)).toEqual(torn ? { local: 'invalid', gold: (await alone(new Map())).gold } : { local: 'loaded', gold: STORED });
  door.failWrites = false;
  return { store, page, texts };
}
/** The torn profile is the player's still: the torn account stands, and a launch alone reads the account invalid. */
async function stands(kept: Map<string, string>, texts: string[]): Promise<void> {
  // The account's own record is the longest of the torn texts (the others say where it lies).
  const body = texts.reduce((a, b) => (b.length > a.length ? b : a));
  expect([...kept.values()], 'the torn account stands in the store').toContain(body);
  expect((await alone(kept)).local, 'a launch alone reads the account as before the Retry').toBe('invalid');
}

describe('LOT UT (1): Retry save over a stored profile whose records do not read whole (exact rules l.135, H9; l.131, H7)', () => {
  it('1. CONTROL, the records whole: Retry save says the profile moved, and the store stands letter for letter', async () => {
    const { store, page } = await blocked(true, false);
    const stood = whole(store.kept);
    expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(whole(store.kept)).toEqual(stood);
    expect(await alone(store.kept)).toEqual({ local: 'loaded', gold: STORED });
  });

  it('2. the records torn, the page holding a wallet of its own: Retry save does not say saved, the torn account stands, and a launch alone reads the account invalid still', async () => {
    const { store, page, texts } = await blocked(true, true);
    expect(texts.length, 'a record was torn').toBeGreaterThan(0);
    const said = await page.saves.retry();
    await stands(store.kept, texts);
    expect(said.saved, 'Retry save does not say saved').toBe(false);
    expect(page.saves.account().gold, 'the page holds what it held').toBe(OWN);
  });

  it('3. the records torn, the page holding nothing of its own: the same, and after a change of the wallet too', async () => {
    const { store, page, texts } = await blocked(false, true);
    expect(texts.length, 'a record was torn').toBeGreaterThan(0);
    const said = await page.saves.retry();
    await stands(store.kept, texts);
    expect(said.saved, 'Retry save does not say saved').toBe(false);
    expect((await page.saves.changeAccount((draft) => { draft.gold = OWN; })).saved, 'a change of the wallet is not written').toBe(false);
    await stands(store.kept, texts);
  });
});
