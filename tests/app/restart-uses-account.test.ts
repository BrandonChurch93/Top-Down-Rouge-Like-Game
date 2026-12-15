// A RESTART IS A NEW RIDE, AND A NEW RIDE USES THE ACCOUNT AS IT STANDS (the lead's ruling of Dec 10, 2026,
// 10:25 PM MT, fr3r185: "I8 HOLDS ... a saved ride keeps its snapshot; a new ride uses the changed account;
// my ruling of Dec 9, 12:32 AM yields on that one point").
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.199 (I8): "A future ride receives the added charge; no
// purchase changes the charges in an existing or saved ride. ... If a ride is saved, it keeps its original
// upgrade and charge snapshot, including uses already spent; a new ride uses the changed account. Do not
// restore or add uses to the saved ride when refunding or buying back an upgrade (`LR61`)." l.103 (G6):
// "Restart is a fresh ride, never a rewind or replay of the seed". l.114: "Restart | ... | Fresh ride on the
// same level and selected loadout". l.13 (A3): "Admission is fixed at Ride". l.75 (E5): BUY "unlocks the item
// in every new run's pool".
//
// ON MAIN (caf5e0f3) a Restart lays the start of the ride before again, whole but for three things
// (src/app/core.ts, `afterEnd`: `structuredClone(last.start)`; tests/app/restart-begins.test.ts holds those
// three on a page whose account does not change). No shop opens from Pause, so the two differ only for a
// ride that was saved and left, and taken up again after the account changed at Main. Then the Restart's
// new ride holds the OLD purchases: what was bought since is not in it, and what was refunded since still is
// (the gold is back in the wallet and the ranks ride on, Restart after Restart).
//
// HERE, on the road of src/app/core.ts over a save, in each window of the showcase:
//  - a ride saved and left, a rank and a single purchase bought at Main, the ride taken up: it keeps its own
//    start (a guard, green on main); its Restart begins a ride that holds what the account holds;
//  - a ride begun with a rank and a single purchase, saved and left, REFUND at Main, the ride taken up: it
//    keeps its own start (a guard); its Restart begins a ride with no rank and no single purchase;
//  - a ride saved and left, a weapon bought in the Store, the ride taken up: its Restart's pool holds it.
// What a ride of the account holds is read by the app's own reading of an account (src/app/bought.ts,
// `boughtOf`, as `startOf` lays it for a ride a screen begins). No number of the game is typed: the purse is
// the save's own bound, the kinds and the things are the first the screens show for sale.
// NOT HELD HERE: the level's loan after a found weapon is bought between; what a Restart shows as kept; the
// seed, the view and the cap row (tests/app/restart-begins.test.ts).
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { boughtOf } from '../../src/app/bought';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import type { RunStart } from '../../src/sim/index';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { WITH_RECORD } from '../../src/ui/binders/main_menu';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const RIDE = 'menu.title.ride';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const END = 'run.pause.leave_end_btn';
const RESTART = 'run.pause.restart';
const RESTART_YES = 'run.pause.restart_btn';
const RESUME_CARD = 'resume_card';
const RESUME = 'menu.resume.resume';
const TO_UPGRADES = 'menu.main.upgrades';
const TO_STORE = 'menu.main.store';
const KIND = 'menu.upgrades.up_';
const SINGLE = 'menu.upgrades.single_';
const BUY_RANK = 'menu.upgrades.buy';
const REFUND = 'menu.upgrades.refund';
const REFUND_YES = 'menu.upgrades.refund.confirm';
const STORE_ITEM = 'menu.store.item.';
const BUY_ITEM = 'menu.store.buy';
const BUY_YES = 'menu.store.buy.confirm';
const BACK = 'back';
const MAIN = 'main_menu';
/** The road from Main to the Loadout of the level the map opens on (tests/app/land-gate.test.ts walks the same). */
const TO_LOADOUT = ['level_select', 'menu.map.enter', 'menu.land.start'];
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/save-wiring.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;

interface Page { saves: Saves; core: Core }
/** A page on a new store with a full purse: the save opened, the app's core over it, no foe on the field. */
async function page(window: string): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => { draft.gold = RICH; });
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }) };
}
/** Everything asked of the store so far has been answered. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
/** What a start holds of the account's purchases, as the app reads an account (src/app/bought.ts). */
type Bought = Pick<RunStart, 'permanentRanks' | 'purchases' | 'poolUnlocks'>;
const boughtIn = (core: Core): Bought => {
  const start = structuredClone(core.state()!.meta.start);
  return { permanentRanks: start.permanentRanks, purchases: start.purchases, poolUnlocks: start.poolUnlocks };
};
const ofAccount = (saves: Saves): Bought => structuredClone(boughtOf(saves.account()));

/** The ride on hand under Pause. */
function pause(core: Core): void {
  if (core.state()!.run.pause === null) { expect(core.act('pause')).toBe('input'); core.step(); }
  expect(core.screen().id).toBe('pause');
}
/** The ride on hand saved and left: Main stands with its card, and with the record of the open level where a ride of it has ended (`record`; row O3220). */
async function saveAndLeave(at: Page, record = false): Promise<void> {
  const { core, saves } = at;
  pause(core);
  await settled(saves);
  press(core, LEAVE); core.step();
  press(core, SAVE_AND_LEAVE);
  await settled(saves); core.step();
  expect(core.screen()).toEqual({ id: MAIN, moment: record ? `saved${WITH_RECORD}` : 'saved' });
}
/** At Main: Upgrades, the first kind of rank and the first single purchase bought, and Main again. */
async function buyRankAndSingle(at: Page): Promise<void> {
  const { core, saves } = at;
  press(core, TO_UPGRADES);
  for (const head of [KIND, SINGLE]) {
    const thing = live(core).find((id) => id.startsWith(head));
    expect(thing, `Upgrades shows a thing of "${head}"`).toBeDefined();
    press(core, thing!); press(core, BUY_RANK); press(core, BUY_YES);
    await settled(saves);
  }
  press(core, BACK);
  expect(core.screen().id).toBe(MAIN);
  const held = ofAccount(saves);
  expect(Object.keys(held.permanentRanks), 'the account holds a rank').toHaveLength(1);
  expect(Object.values(held.purchases).filter(Boolean), 'and one single purchase').toHaveLength(1);
}
/** At Main: the saved ride taken up from its card. It stands under Pause. */
function takeUp(core: Core): void {
  press(core, RESUME_CARD);
  press(core, RESUME); core.step();
  expect(core.state(), 'the saved ride is on hand').not.toBeNull();
  pause(core);
}
/** Pause's Restart and its confirm: a new ride stands. */
async function restart(at: Page): Promise<void> {
  const { core, saves } = at;
  pause(core);
  const tick = core.state()!.clock.tick, seed = core.state()!.meta.seed;
  press(core, RESTART); core.step();
  expect(core.screen().id).toBe('restart_confirm');
  press(core, RESTART_YES); core.step();
  await settled(saves); core.step();
  expect(core.state()!.run.end, 'a ride stands after the confirm').toBeNull();
  expect(core.state()!.clock.tick, 'it is a new one').toBeLessThanOrEqual(tick);
  expect(core.state()!.meta.seed, 'of a new seed (l.103, G6)').not.toBe(seed);
}

describe.each(WINDOWS)('%s: a Restart of a saved ride taken up begins a ride of the account as it stands (exact rules l.199, I8)', (window) => {
  it('bought since the ride was saved: the ride taken up keeps its own start; the Restart\'s ride holds the rank and the single purchase', async () => {
    const at = await page(window);
    const { core, saves } = at;
    press(core, RIDE); core.step();
    const own = boughtIn(core);
    expect(own, 'the first ride begins with what the new account holds').toEqual(ofAccount(saves));
    await saveAndLeave(at);
    await buyRankAndSingle(at);
    takeUp(core);
    expect(boughtIn(core), 'I8: "If a ride is saved, it keeps its original upgrade and charge snapshot"').toEqual(own);
    await restart(at);
    expect(boughtIn(core), 'I8: "a new ride uses the changed account"').toEqual(ofAccount(saves));
  });

  it('refunded since the ride was saved: the ride taken up keeps its own start; the Restart\'s ride holds no rank and no single purchase', async () => {
    const at = await page(window);
    const { core, saves } = at;
    // The first ride, ended from Pause; then at Main the rank and the single purchase, and a ride with them.
    press(core, RIDE); core.step();
    pause(core);
    for (const id of [LEAVE, END, END]) { press(core, id); core.step(); await settled(saves); core.step(); }
    expect(core.screen().id).toBe(MAIN);
    await buyRankAndSingle(at);
    for (const id of TO_LOADOUT) press(core, id);
    press(core, RIDE_OUT); core.step();
    const own = boughtIn(core);
    expect(own, 'the ride begins with what was bought').toEqual(ofAccount(saves));
    // A first ride was ended from the Pause: the save keeps a record of the open level.
    await saveAndLeave(at, true);
    // REFUND at Main, over the saved ride.
    press(core, TO_UPGRADES); press(core, REFUND); press(core, REFUND_YES);
    await settled(saves);
    press(core, BACK);
    expect(core.screen().id).toBe(MAIN);
    const none = ofAccount(saves);
    expect(none.permanentRanks, 'the Refund left no rank').toEqual({});
    expect(Object.values(none.purchases).filter(Boolean), 'and no single purchase').toHaveLength(0);
    takeUp(core);
    expect(boughtIn(core), 'I8: "Do not restore or add uses to the saved ride when refunding"; it keeps its snapshot').toEqual(own);
    await restart(at);
    expect(boughtIn(core), 'I8: "a new ride uses the changed account": what was refunded rides no more').toEqual(none);
  });

  it('a weapon bought since the ride was saved: the Restart\'s ride holds it among its pool\'s unlocks (l.75, E5: "in every new run\'s pool")', async () => {
    const at = await page(window);
    const { core, saves } = at;
    press(core, RIDE); core.step();
    const own = boughtIn(core);
    await saveAndLeave(at);
    press(core, TO_STORE);
    // The first thing of the Store's first tab whose BUY is live.
    const things = live(core).filter((id) => id.startsWith(STORE_ITEM));
    const thing = things.find((id) => { press(core, id); return live(core).includes(BUY_ITEM); });
    expect(thing, 'the Store sells a weapon').toBeDefined();
    press(core, BUY_ITEM); press(core, BUY_YES);
    await settled(saves);
    press(core, BACK);
    expect(core.screen().id).toBe(MAIN);
    const held = ofAccount(saves);
    expect(held.poolUnlocks, 'the account holds the weapon bought').toEqual([thing!.slice(STORE_ITEM.length)]);
    takeUp(core);
    expect(boughtIn(core), 'the saved ride keeps its own pool (l.75, E5: "A saved ride retains its run pool when resumed")').toEqual(own);
    await restart(at);
    expect(boughtIn(core).poolUnlocks, 'the new ride\'s pool holds it').toEqual(held.poolUnlocks);
  });
});
