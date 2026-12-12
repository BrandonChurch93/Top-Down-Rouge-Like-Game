// RETRY SAVE ON A PAGE THAT LAUNCHED ON A STORED ACCOUNT WHOSE RECORDS DO NOT READ WHOLE (the keeper's pick 1262,
// row O3130: the half that tests/app/save/retry-over-torn.test.ts leaves, READ and not ridden at its cure).
// TESTS ALONE, no file of src: it holds what the save does on that road.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.135 (H9): "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset"; l.131 (H7): "With no conflicting save, Retry save can commit the complete current state". RULED by the
// lead, sb84 of Dec 12, 2026, 8:33 AM MT: "a torn stored account is a conflicting save, so a press of Retry save
// does not write over it"; the keeper's pick 1262: "a press of Retry save is not an explicit reset".
//
// WHAT MAIN'S TESTS ALREADY HOLD: tests/app/save/retry-why.test.ts l.192: a save with ONE page only (no tab's
// claim), launched on a store whose every record is cut short, answers `held` to a Retry and the store stands
// letter for letter. tests/app/save/retry-over-torn.test.ts: a page of a browser's tab that did NOT launch on the
// torn account. Here: a page of a browser's tab that DID.
//
// THE ROAD: a page of the browser writes a wallet to the store and is gone; the account's records are each cut
// short; a second page is launched on that store, which takes its writes or does not; the store takes writes;
// Retry save.
//  1. to 4. The store taking writes at the launch or not, the page holding a wallet of its own in memory or not:
//     the launch reads the account invalid; Retry save does not say saved and answers `held`, twice; the torn
//     account stands in the store; a launch alone reads the account invalid still; the page holds what it held.
//  5. and 6. THE EXPLICIT RESET (H9), the control that the road above is not a page that can never write: after
//     reset() the profile of memory is in the store: at once where the store takes writes, and by Retry save
//     where it took none at the reset.
// No number, name or word of the game is typed here but the wallets' test gold, which is the file's own.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { LocalAccount } from '../../../src/app/save/index';
import { faultyDoor, lastingStore } from './kit';
import { LONG, browser, openPage, rules } from './web';

vi.setConfig({ testTimeout: LONG });

/** The gold the stored wallet holds, and the gold the launched page puts in memory: the test's own. */
const STORED = 3;
const OWN = 1;
/** What a page alone with a copy of the store reads of the account at launch. */
async function alone(kept: Map<string, string>): Promise<{ local: LocalAccount; gold: number }> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)), rules });
  return { local: (await saves.open()).local, gold: saves.account().gold };
}
/** The gold of a first launch: the plan's, read through the save. */
const first = async (): Promise<number> => (await alone(new Map())).gold;

/** A profile written by a page that is gone, its account's records each cut short, and a page launched on it. */
async function launched(blocked: boolean) {
  const store = lastingStore();
  const web = browser();
  const other = await openPage(store.door(), web.tab());
  expect((await other.saves.changeAccount((draft) => { draft.gold = STORED; })).saved).toBe(true);
  other.tab.end();
  // The account's records, each cut short: a text that does not read whole (tests/app/save/saves.test.ts l.824).
  const texts: string[] = [];
  for (const key of [...store.kept.keys()].filter((k) => k.startsWith('account'))) { store.kept.set(key, store.kept.get(key)!.slice(0, -2)); texts.push(store.kept.get(key)!); }
  expect(texts.length, 'a record was torn').toBeGreaterThan(0);
  expect(await alone(store.kept)).toEqual({ local: 'invalid', gold: await first() });
  const door = faultyDoor(store.door());
  door.failWrites = blocked;
  const page = await openPage(door, web.tab());
  expect(page.saves.local(), 'the launch reads the account invalid').toBe('invalid');
  if (blocked) expect(page.saves.status()).toBe('cannotSave');
  return { store, door, page, texts };
}
/** The torn profile is the player's still: the torn account stands, and a launch alone reads the account invalid. */
async function stands(kept: Map<string, string>, texts: string[]): Promise<void> {
  // The account's own record is the longest of the torn texts (the others say where it lies).
  const body = texts.reduce((a, b) => (b.length > a.length ? b : a));
  expect([...kept.values()], 'the torn account stands in the store').toContain(body);
  expect((await alone(kept)).local, 'a launch alone reads the account as before the Retry').toBe('invalid');
}

describe('pick 1262: Retry save on a page that launched on a stored account that does not read whole (exact rules l.135, H9; l.131, H7)', () => {
  const ROADS = [
    { blocked: false, own: false },
    { blocked: false, own: true },
    { blocked: true, own: false },
    { blocked: true, own: true },
  ];
  it.each(ROADS)('the store taking no write at the launch: $blocked; a wallet of the page\'s own: $own: Retry save does not say saved, and the torn account stands', async ({ blocked, own }) => {
    const { store, door, page, texts } = await launched(blocked);
    if (own) await page.saves.changeAccount((draft) => { draft.gold = OWN; });
    await stands(store.kept, texts);
    const held = page.saves.account().gold;
    door.failWrites = false;
    const said = await page.saves.retry();
    await stands(store.kept, texts);
    expect(said, 'Retry save does not say saved, and says the store holds a record that is not replaced').toEqual({ saved: false, why: 'held' });
    expect(page.saves.account().gold, 'the page holds what it held').toBe(held);
    // A second press is no explicit reset either.
    expect(await page.saves.retry(), 'a second Retry save says the same').toEqual({ saved: false, why: 'held' });
    await stands(store.kept, texts);
  });

  it.each([{ blocked: false }, { blocked: true }])('THE EXPLICIT RESET, the store taking no write at the launch and at the reset: $blocked: the profile of memory is in the store after it, by Retry save where the reset could not write', async ({ blocked }) => {
    const { store, door, page } = await launched(blocked);
    const reset = await page.saves.reset();
    expect(reset.saved, 'the reset is written where the store takes writes').toBe(!blocked);
    if (blocked) {
      expect((await alone(store.kept)).local, 'a reset that could not write leaves the torn account').toBe('invalid');
      door.failWrites = false;
      expect(await page.saves.retry()).toEqual({ saved: true });
    }
    expect((await page.saves.changeAccount((draft) => { draft.gold = OWN; })).saved).toBe(true);
    expect(await alone(store.kept)).toEqual({ local: 'loaded', gold: OWN });
  });
});
