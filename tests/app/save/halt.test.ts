// The manager's BUILD-55, point 2 (9:44 AM MT, Dec 4, 2026), on a page whose loop has thrown in a ride:
// "From the throw on, that page changes no record of the ride and none of the account. That the leaving
// today writes the thrown state over the last good checkpoint is a fault whatever is shown; mended red
// first. What the page must still do to let go of its claim is the saves' builder's." The plan's own sense
// of it, game-plan/GAME-PLAN-exact-rules.md l.121, H2: "An interrupted write keeps the last valid commit."
// The save's part is one door, `halt()` (src/app/save/saves.ts); the catch in the loop that calls it is
// the app's (src/app/game.ts). The pages of a test share one store and one stand-in of the browser's locks
// and channel (./web), as in ./tabs.test.ts.
import { describe, expect, it, vi } from 'vitest';
import { settingRules } from '../../../src/app/save/index';
import type { Settlement } from '../../../src/app/save/index';
import { catalogue, levels } from '../../../src/data/index';
import { hashState } from '../../../src/sim/index';
import { STRETCH, haltingDoor, lastingStore } from './kit';
import { LONG, browser, openPage, within } from './web';
import type { Page, Web } from './web';

// THE TIME LIMIT of every test of this file is LONG, a number of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT: at least 240,000 ms for a test that rides the real loop; none stands on vitest's own 5,000).
vi.setConfig({ testTimeout: LONG });

const firstLevel = `${levels[0]!.code!}.${levels[0]!.levels[0]!.level}`;
const firstMount = catalogue['Stable']!.order[0]!;
const settlement = (gold: number): Settlement => ({ level: firstLevel, route: 'cleared', gold, mountUsedId: firstMount, end: { route: 'cleared', bankedGold: gold } });
/** A setting the account keeps (the plan's table: one that goes with the export). */
const kept = settingRules().find((r) => r.portable && typeof r.initial === 'boolean')!;
/** A setting the device keeps (one that does not go with the export). */
const local = settingRules().find((r) => !r.portable && typeof r.initial === 'boolean')!;
const whole = (store: Map<string, string>): string[] => [...store.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** A wallet of the test, and another: counts of a test, no number of the game. */
const WALLET = 2;
const OTHER = 9;

type Halting = ReturnType<typeof haltingDoor>;
interface Ridden { store: ReturnType<typeof lastingStore>; web: Web; a: Page; door: Halting; good: string }

/**
 * A page that holds the claim, with a wallet and a ride whose last good checkpoint the store holds (`good`,
 * by its hash); the ride then goes on in memory, past that checkpoint, as far as the step that throws.
 */
async function ridden(): Promise<Ridden> {
  const store = lastingStore();
  const web = browser();
  const door = haltingDoor(store.door());
  const a = await openPage(door, web.tab());
  expect(a.saves.status()).toBe('saved');
  expect((await a.saves.changeAccount((draft) => { draft.gold = WALLET; })).saved).toBe(true);
  await a.begin();
  await a.ride(STRETCH + Math.floor(STRETCH / 2));
  expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(true);
  const good = hashState(a.sim!.saved());
  // The state the throw leaves: the rules stepped on, and no checkpoint of it was given.
  a.sim!.step([{ type: 'background' }]);
  a.steps += 1;
  expect(a.sim!.hash()).not.toBe(good);
  return { store, web, a, door, good };
}

/** What a launch after it is offered, on a new tab, when the page before is gone. */
async function launched(at: Ridden): Promise<{ ride: string | null; gold: number }> {
  at.a.tab.end();
  const next = await openPage(at.store.door(), at.web.tab());
  const seen = await next.saves.open();
  expect(seen.status).toBe('saved');
  return { ride: seen.run.kind === 'ready' ? hashState(seen.run.state) : null, gold: next.saves.account().gold };
}

describe('halt(): a page whose loop has thrown changes no record of the ride and none of the account (BUILD-55, point 2; exact-rules l.121, H2)', () => {
  it('each door that writes the ride answers saved false from the call on, and the storage stands letter for letter: a checkpoint, the leaving, a settlement, a discard, a new ride', async () => {
    const at = await ridden();
    const before = whole(at.store.kept);
    const wrote = at.door.changes();
    at.a.saves.halt();
    const thrown = at.a.sim!.saved();
    expect((await at.a.saves.checkpoint(thrown, 'pick')).saved).toBe(false);
    expect((await at.a.saves.leave(thrown, 'background')).saved).toBe(false);
    expect(await at.a.saves.settle(settlement(OTHER))).toMatchObject({ saved: false, paid: false });
    expect((await at.a.saves.discardRun()).saved).toBe(false);
    expect((await at.a.saves.beginRun(thrown)).saved).toBe(false);
    expect(at.door.changes()).toBe(wrote);
    expect(whole(at.store.kept)).toEqual(before);
  });

  it('each door that writes the account answers saved false from the call on, memory stands as it stood and the storage letter for letter: a change of the wallet, a setting the account keeps, an import, Delete save, the reset, Retry save', async () => {
    const at = await ridden();
    const code = at.a.saves.exportCode();
    const before = whole(at.store.kept);
    const wrote = at.door.changes();
    const flag = at.a.saves.setting(kept.name);
    at.a.saves.halt();
    expect((await at.a.saves.changeAccount((draft) => { draft.gold = OTHER; })).saved).toBe(false);
    expect((await at.a.saves.setSetting(kept.name, !flag)).saved).toBe(false);
    expect(await at.a.saves.confirmImport(code)).toMatchObject({ saved: false });
    expect((await at.a.saves.deleteAll()).saved).toBe(false);
    expect((await at.a.saves.reset()).saved).toBe(false);
    expect((await at.a.saves.retry()).saved).toBe(false);
    expect(at.a.saves.account().gold).toBe(WALLET);
    expect(at.a.saves.setting(kept.name)).toBe(flag);
    expect(at.door.changes()).toBe(wrote);
    expect(whole(at.store.kept)).toEqual(before);
  });

  it('a setting the device keeps is not written either from the call on (the lead, 9:56 AM MT: "NOTHING IS WRITTEN AFTER THE FAULT"): saved false, memory as it stood, the storage letter for letter', async () => {
    const at = await ridden();
    const before = whole(at.store.kept);
    const wrote = at.door.changes();
    const flag = at.a.saves.setting(local.name);
    at.a.saves.halt();
    expect((await at.a.saves.setSetting(local.name, !flag)).saved).toBe(false);
    expect(at.a.saves.setting(local.name)).toBe(flag);
    expect(at.door.changes()).toBe(wrote);
    expect(whole(at.store.kept)).toEqual(before);
  });

  it('the leaving of the page after the call writes nothing, and the next launch is offered the last good checkpoint and the wallet: not the state the throw left', async () => {
    const at = await ridden();
    at.a.saves.halt();
    expect((await at.a.saves.leave(at.a.sim!.saved(), 'background')).saved).toBe(false);
    expect(await launched(at)).toEqual({ ride: at.good, gold: WALLET });
  });

  it('a write handed before the call is finished: a checkpoint the store was still taking when the loop threw is whole in the store, and the next launch is offered it', async () => {
    const at = await ridden();
    const handed = hashState(at.a.sim!.saved());
    const stalled = at.door.stallAt((key) => key.startsWith('run.'));
    const taking = at.a.saves.checkpoint(at.a.sim!.saved(), 'pick');
    await stalled;
    at.a.saves.halt();
    at.door.go();
    expect((await taking).saved).toBe(true);
    // And nothing after it.
    at.a.sim!.step([{ type: 'background' }]);
    expect((await at.a.saves.checkpoint(at.a.sim!.saved(), 'pick')).saved).toBe(false);
    expect(await launched(at)).toEqual({ ride: handed, gold: WALLET });
  });

  it('asked by another page (Take over), the page lets go with no write, whatever its listener hands the save: the other page is answered without the wait, holds the claim and is offered the last good checkpoint and the wallet', async () => {
    const at = await ridden();
    at.a.saves.halt();
    const wrote = at.door.changes();
    const b = await openPage(at.store.door(), at.web.tab());
    expect(b.saves.status()).toBe('elsewhere');
    const taken = await within(b.saves.takeOver());
    // The page was asked; its listener stepped the rules and handed a checkpoint, as the app's does today.
    expect(at.a.events).toEqual(['asked']);
    expect(at.door.changes()).toBe(wrote);
    expect(taken).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready', why: 'pick' } });
    expect(taken.run.kind === 'ready' && hashState(taken.run.state)).toBe(at.good);
    expect(b.saves.account().gold).toBe(WALLET);
    expect(at.a.saves.status()).toBe('elsewhere');
    // The other page writes on.
    expect((await b.saves.changeAccount((draft) => { draft.gold = OTHER; })).saved).toBe(true);
    expect((await at.a.saves.changeAccount((draft) => { draft.gold = WALLET; })).saved).toBe(false);
  });
});
