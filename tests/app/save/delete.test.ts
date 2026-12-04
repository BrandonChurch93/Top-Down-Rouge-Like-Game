// Delete save, game-plan/GAME-PLAN-settings.md l.70: "Confirm twice clears local profile, active run and
// receipts without touching other devices (Exact Rules H8)." Beside kit/addenda/021, rule 1 (the account
// lies under its holder's own name) and kit/addenda/015, rule 5 (a taking removes the names of the holders
// before it; src/app/save/saves.ts says of that step: "A removal that fails leaves a name no page reads;
// the next taking removes it"). The case here: a taking whose removals failed, so that the name of the
// holder before still holds the profile as that holder last wrote it; then Delete save in the page that
// holds the claim; then a launch. A launch whose holder's own name holds no account looks for the account
// under the name of a holder before (addendum 021, rule 7). What it must not find is the deleted profile.
// The pages of a test share one store and one stand-in of the browser's locks and channel (./web).
import { describe, expect, it, vi } from 'vitest';
import { settingRules } from '../../../src/app/save/index';
import type { SaveDoor } from '../../../src/app/save/index';
import { STRETCH, lastingStore } from './kit';
import { LONG, browser, openPage, within } from './web';
import type { Page, Web } from './web';

// THE TIME LIMIT of every test of this file is LONG, a number of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT: at least 240,000 ms for a test that rides the real loop; none stands on vitest's own 5,000).
vi.setConfig({ testTimeout: LONG });

/** A wallet of the test: a count of a test, no number of the game. */
const WALLET = 7;
const CLAIM_KEY = 'claim';
const DEVICE_KEY = 'device';
/** The keys of an account under a holder's token begin so, and of a ride so (src/app/save/saves.ts). */
const ACCOUNT = 'account.';
const RIDE = 'run.';
/** A setting the device keeps (one that does not go with the export). */
const local = settingRules().find((r) => !r.portable && typeof r.initial === 'boolean')!;
/** The keys of a store that hold an account or a ride, under whatever name. */
const profileKeys = (kept: Map<string, string>): string[] => [...kept.keys()].filter((key) => key.startsWith(ACCOUNT) || key.startsWith(RIDE)).sort();
/** Whether a key holds an account or a ride under the token of one holder. */
const under = (token: string) => (key: string): boolean => key.startsWith(ACCOUNT + token + '.') || key.startsWith(RIDE + token + '.');
/** A doorway that cannot list its keys (src/app/save/doorway.ts: `names` is left out). */
const bare = (door: SaveDoor): SaveDoor => ({ read: (key) => door.read(key), write: (key, text) => door.write(key, text), remove: (key) => door.remove(key) });

/** Whether a key holds an account or a ride, under whatever name. */
const ofProfile = (key: string): boolean => key.startsWith(ACCOUNT) || key.startsWith(RIDE);
/** A doorway whose removals of the keys `failing` names fail while it is set; its writes and its reads go through. */
function removalsFail(inner: SaveDoor): SaveDoor & { failing: ((key: string) => boolean) | null; refused: string[] } {
  const door: SaveDoor & { failing: ((key: string) => boolean) | null; refused: string[] } = {
    failing: null,
    refused: [],
    read: (key) => inner.read(key),
    write: (key, text) => inner.write(key, text),
    remove(key) {
      if (door.failing === null || !door.failing(key)) return inner.remove(key);
      door.refused.push(key);
      return Promise.reject(new Error('the store did not answer a removal'));
    },
    ...(inner.names === undefined ? {} : { names: () => inner.names!() }),
  };
  return door;
}

interface Left { store: ReturnType<typeof lastingStore>; web: Web; b: Page; door: ReturnType<typeof removalsFail>; before: string }

/**
 * A page with a wallet and a ride holds the claim; a second page takes over while the store answers no
 * removal: it holds the claim, the wallet and the ride, and the name of the holder before (`before`, its
 * token) still holds that holder's account and its ride. The first page is then gone and the store
 * answers removals again.
 */
async function leftBehind(lists: boolean): Promise<Left> {
  const store = lastingStore();
  const web = browser();
  const through = (): SaveDoor => (lists ? store.door() : bare(store.door()));
  const a = await openPage(through(), web.tab());
  expect(a.saves.status()).toBe('saved');
  expect((await a.saves.changeAccount((draft) => { draft.gold = WALLET; })).saved).toBe(true);
  await a.begin();
  await a.ride(STRETCH + Math.floor(STRETCH / 2));
  expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(true);
  const before = store.kept.get(CLAIM_KEY)!;
  const door = removalsFail(through());
  const b = await openPage(door, web.tab());
  expect(b.saves.status()).toBe('elsewhere');
  door.failing = ofProfile;
  expect(await within(b.saves.takeOver())).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready' } });
  expect(door.refused.length).toBeGreaterThan(0);
  door.failing = null;
  door.refused.length = 0;
  expect(b.saves.account().gold).toBe(WALLET);
  // What the case stands on: removals were refused, and the name of the holder before still holds its account and its ride.
  expect(store.kept.get(CLAIM_KEY)).not.toBe(before);
  expect(profileKeys(store.kept).some((key) => key.startsWith(ACCOUNT + before + '.'))).toBe(true);
  expect(profileKeys(store.kept).some((key) => key.startsWith(RIDE + before + '.'))).toBe(true);
  a.tab.end();
  return { store, web, b, door, before };
}

describe('Delete save after a taking whose removals failed (GAME-PLAN-settings.md l.70; addendum 021, rules 1 and 7; addendum 015, rule 5)', () => {
  it('the launch after Delete save is a first launch: a new profile, wallet 0, no ride; the profile the holder before left under its name does not come back', async () => {
    const at = await leftBehind(true);
    expect((await at.b.saves.deleteAll()).saved).toBe(true);
    expect(at.b.saves.account().gold).toBe(0);
    at.b.tab.end();
    const next = await openPage(at.store.door(), at.web.tab());
    const seen = await next.saves.open();
    expect(seen).toMatchObject({ status: 'saved', local: 'new', run: { kind: 'none' } });
    expect(next.saves.account().gold).toBe(0);
  });

  it('Delete save leaves no name of an account and none of a ride in the store, under whatever holder; the device\'s settings stay', async () => {
    const at = await leftBehind(true);
    const flag = at.b.saves.setting(local.name);
    expect((await at.b.saves.setSetting(local.name, !flag)).saved).toBe(true);
    const device = at.store.kept.get(DEVICE_KEY);
    expect(device).toBeDefined();
    expect((await at.b.saves.deleteAll()).saved).toBe(true);
    expect(profileKeys(at.store.kept)).toEqual([]);
    expect(at.store.kept.get(DEVICE_KEY)).toBe(device);
    expect(at.b.saves.setting(local.name)).toBe(!flag);
  });

  it('a second page that reads beside the page that deleted shows a first launch too, and its Take over brings a new profile', async () => {
    const at = await leftBehind(true);
    expect((await at.b.saves.deleteAll()).saved).toBe(true);
    const c = await openPage(at.store.door(), at.web.tab());
    expect(c.saves.status()).toBe('elsewhere');
    expect(c.saves.account().gold).toBe(0);
    const taken = await within(c.saves.takeOver());
    expect(taken).toMatchObject({ status: 'saved', run: { kind: 'none' } });
    expect(c.saves.account().gold).toBe(0);
  });

  it('a removal that fails at the Delete itself: Delete save answers "not saved", and the launch after it finds the wiped account, wallet 0, not the profile of the holder before; that launch removes the name left behind', async () => {
    const at = await leftBehind(true);
    at.door.failing = under(at.before);
    expect((await at.b.saves.deleteAll()).saved).toBe(false);
    expect(at.door.refused.length).toBeGreaterThan(0);
    expect(at.b.saves.status()).toBe('cannotSave');
    expect(profileKeys(at.store.kept).some(under(at.before))).toBe(true);
    at.b.tab.end();
    const next = await openPage(at.store.door(), at.web.tab());
    const seen = await next.saves.open();
    expect(seen).toMatchObject({ status: 'saved', run: { kind: 'none' } });
    expect(next.saves.account().gold).toBe(0);
    expect(profileKeys(at.store.kept).some(under(at.before))).toBe(false);
  });

  it('on a store that cannot list its keys the launch after Delete save is a first launch as well', async () => {
    const at = await leftBehind(false);
    expect((await at.b.saves.deleteAll()).saved).toBe(true);
    at.b.tab.end();
    const next = await openPage(bare(at.store.door()), at.web.tab());
    const seen = await next.saves.open();
    expect(seen).toMatchObject({ status: 'saved', local: 'new', run: { kind: 'none' } });
    expect(next.saves.account().gold).toBe(0);
  });
});
