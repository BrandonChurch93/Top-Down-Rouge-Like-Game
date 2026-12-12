// A STORE THAT TURNS UNREAD IN THE MIDDLE OF A SESSION: THE SAVE'S HALF (the keeper's LOT UT, clause 1, row O3130:
// "a store that turns unread in the middle of a session (after Load saved or a take-over)"). A FINDER'S FILE:
// tests alone, no file of src. It asks nothing of the page's screens: what the page shows there (the storage
// banner and no view) is row O3130's own failing test, tests/app/unread-save-other-tab.test.ts, which is no file
// of this tree. Held here is what that page stands on: what the save itself says and does when a Take over, or
// the return to the saved profile, reads the store again and finds a profile this build may not read.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.135 (H9): "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset"; l.129 (H6): "A deliberate Take over asks the old tab to checkpoint and release"; l.131 (H7): "If shared
// progress changed while blocked, do not overwrite it automatically; offer export of temporary progress or
// return to the existing saved profile".
//
// WHAT MAIN'S TESTS ALREADY HOLD, AND THIS FILE DOES NOT ASK AGAIN: tests/app/save/saves.test.ts l.713 and l.821:
// a page ALONE with a newer or a torn account AT LAUNCH plays in memory, offers what can be read and writes
// nothing; tests/app/save/tabs.test.ts l.949: the return to a stored profile this build reads.
//
// WHAT THIS FILE ADDS, each on two pages of one browser over one store:
//  1. A TAKE OVER THAT FINDS THE PROFILE WRITTEN BY A NEWER BUILD: the save answers that it holds the claim and
//     that the account is a newer build's; it hands as a code what a page of this build alone reads of that
//     store; a change of the wallet is kept in memory and not written; Retry save writes nothing; and the newer
//     build, opened on the store afterwards, reads its own wallet.
//  2. A TAKE OVER THAT FINDS THE ACCOUNT'S RECORDS TORN: the same with the account said invalid and no code to
//     hand; the torn account stands in the store still, and a launch alone reads it invalid as before.
//  3. THE RETURN TO THE SAVED PROFILE THAT FINDS IT WRITTEN BY A NEWER BUILD: Retry save says the profile moved
//     and writes nothing; the return gives up what the page held, takes the claim, says newer, hands what can be
//     read; nothing is written after it, and the newer build reads its own wallet.
// NOT HELD HERE, AND NAMED: the return over TORN records. The road to it is a Retry save over those records, and
// that Retry is the finder's own red file tests/app/save/retry-over-torn.test.ts.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS: after Take over, or after Load saved, in a tab of an older build, the
// progress a newer build saved is written over by an empty profile, or the code offered is not the one the
// store's progress can be had back from.
// No number, name or word of the game is typed here but the wallet's test gold, which is the file's own.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { Opened, SaveRules } from '../../../src/app/save/index';
import { faultyDoor, lastingStore } from './kit';
import { LONG, browser, openPage, rules, unanswered, until } from './web';
import type { Page } from './web';

vi.setConfig({ testTimeout: LONG });

/** The rules of a build one account version under this one: the store this build writes is a newer one to it. */
const OLDER: SaveRules = { ...rules, accountVersion: rules.accountVersion - 1 };
/** The gold a made wallet holds, the test's own. */
const MADE = 3;
type Trouble = 'newer' | 'invalid';
const underOf = (trouble: Trouble): SaveRules => (trouble === 'newer' ? OLDER : rules);
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** The account's records, each cut short: a text that does not read whole (tests/app/save/saves.test.ts l.824). */
function tear(kept: Map<string, string>): string[] {
  const keys = [...kept.keys()].filter((k) => k.startsWith('account'));
  for (const key of keys) kept.set(key, kept.get(key)!.slice(0, -2));
  return keys.map((key) => kept.get(key)!);
}
/** What a page alone with a copy of the store reads of it at launch, under the rules given. */
async function alone(kept: Map<string, string>, under: SaveRules): Promise<{ opened: Opened; gold: number; readable: string | null }> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)), rules: under });
  const opened = await saves.open();
  return { opened, gold: saves.account().gold, readable: saves.readableExport() };
}
/** After the store was read again and found unread: nothing the page then does is written. */
async function writesNothing(page: Page, kept: Map<string, string>): Promise<void> {
  const stood = whole(kept);
  expect((await page.saves.changeAccount((draft) => { draft.gold = MADE + 1; })).saved, 'a change of the wallet is not written').toBe(false);
  expect(page.saves.account().gold, 'and is kept in memory').toBe(MADE + 1);
  expect(whole(kept)).toEqual(stood);
  expect(await page.saves.retry(), 'Retry save has nothing to do there').toEqual({ saved: false, why: 'held' });
  expect(whole(kept)).toEqual(stood);
  expect(page.saves.status()).toBe('saved');
}

/** A page on a first launch, the profile taken over by a page of this build that writes a wallet and stays open. */
async function takenFrom(trouble: Trouble) {
  const store = lastingStore();
  const web = browser();
  const page = await openPage(store.door(), web.tab(), underOf(trouble));
  expect({ status: page.saves.status(), local: page.saves.local() }).toEqual({ status: 'saved', local: 'new' });
  const other = await openPage(store.door(), web.tab());
  expect((await unanswered(web, other.saves.takeOver())).status).toBe('saved');
  expect((await other.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
  await until(() => page.saves.status() === 'elsewhere', 'the page stands aside');
  return { store, web, page, other };
}

describe('LOT UT (1), row O3130: a store that turns unread in the middle of a session, the save\'s half', () => {
  it('a Take over that finds the profile written by a newer build: the claim is the page\'s, the account is said newer, what can be read is handed, nothing is written, and the newer build reads its own wallet after', async () => {
    const { store, web, page } = await takenFrom('newer');
    const readable = (await alone(store.kept, OLDER)).readable;
    expect(readable, 'a page of the older build alone reads a code of that store').not.toBeNull();
    expect(await unanswered(web, page.saves.takeOver())).toEqual({ status: 'saved', local: 'newer', run: { kind: 'none' } });
    expect(page.saves.local()).toBe('newer');
    expect(page.saves.readableExport(), 'what can be read is what the store holds').toBe(readable);
    await writesNothing(page, store.kept);
    expect(page.saves.readableExport()).toBe(readable);
    const newer = await alone(store.kept, rules);
    expect(newer.opened.local, 'the newer build reads its own profile').toBe('loaded');
    expect(newer.gold).toBe(MADE);
  });

  it('a Take over that finds the account\'s records torn: the account is said invalid, no code is handed, nothing is written, and the torn account stands in the store still', async () => {
    const { store, web, page } = await takenFrom('invalid');
    const torn = tear(store.kept);
    expect(torn.length, 'a record was torn').toBeGreaterThan(0);
    expect((await alone(store.kept, rules)).opened.local).toBe('invalid');
    expect(await unanswered(web, page.saves.takeOver())).toEqual({ status: 'saved', local: 'invalid', run: { kind: 'none' } });
    expect(page.saves.readableExport()).toBeNull();
    await writesNothing(page, store.kept);
    // The account's own record is the longest of the torn texts (the others say where it lies).
    const body = torn.reduce((a, b) => (b.length > a.length ? b : a));
    expect([...store.kept.values()], 'the torn account stands in the store').toContain(body);
    const after = await alone(store.kept, rules);
    expect(after.opened.local, 'a launch alone reads it as before').toBe('invalid');
    expect(after.gold).not.toBe(MADE + 1);
  });

  it('the return to the saved profile that finds it written by a newer build: Retry save says it moved and writes nothing; the return takes the claim, says newer, hands what can be read; nothing is written after', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const page = await openPage(door, web.tab(), OLDER);
    expect(page.saves.status()).toBe('cannotSave');
    expect((await page.saves.changeAccount((draft) => { draft.gold = MADE + 1; })).saved).toBe(false);
    const other = await openPage(store.door(), web.tab());
    expect((await other.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
    other.tab.end();
    const readable = (await alone(store.kept, OLDER)).readable;
    expect(readable).not.toBeNull();
    door.failWrites = false;
    const stood = whole(store.kept);
    expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(whole(store.kept), 'Retry save wrote nothing').toEqual(stood);
    expect(page.saves.changed()).toBe(true);
    expect(page.saves.account().gold, 'the page holds what it held').toBe(MADE + 1);
    // The return: the store read again, what the page held dropped.
    expect(await page.saves.open()).toEqual({ status: 'saved', local: 'newer', run: { kind: 'none' } });
    expect(page.saves.changed()).toBe(false);
    expect(page.saves.account().gold, 'what the page held is dropped').not.toBe(MADE + 1);
    expect(page.saves.readableExport()).toBe(readable);
    await writesNothing(page, store.kept);
    const newer = await alone(store.kept, rules);
    expect(newer.opened.local).toBe('loaded');
    expect(newer.gold).toBe(MADE);
  });
});
