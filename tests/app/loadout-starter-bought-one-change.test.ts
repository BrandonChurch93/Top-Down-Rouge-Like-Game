// THE BORDERS OF "A STARTER BOUGHT AT THE LOADOUT IS PUT ON AT ONCE" (the keeper's row O3000; the lead's ruling
// fr3r187 (2) of Dec 10, 2026, 11:56 PM MT; the scaffold builder's bounds on src/app/core.ts of Dec 11, 2026,
// 1:37 AM MT: "(1) ONE `changeAccount`: the buy and the putting on in the same draft, one write, nothing put on
// where the buy is refused or the page reads only; on a page that cannot save, in memory as the buy is today.").
//
// tests/app/loadout-starter-bought-put-on.test.ts holds the rule (bought at the Loadout it is on, bought in the
// Store it is not). This file holds the bounds, one a test:
//   ONE WRITE   the purchase at the Loadout asks the store to write as often as the same purchase in the Store,
//               and the account the store holds after that purchase names the starter: the buy and the putting
//               on are one change;
//   THE MOUNT   stays the one that was;
//   REFUSED     a wallet that does not pay: nothing is bought and nothing is put on;
//   READS ONLY  a page whose claim is taken while its prompt stands buys nothing and puts nothing on, and the
//               store is as the page that took over holds it;
//   CANNOT SAVE in memory the starter is bought and on, as a purchase is today; the store is as it stood.
// WHAT IS NOT HELD HERE: what the sound is told of the press (the purchase's own signal is told as before; no
// signal of an equipping is added: read, not held); a found weapon's BUY outside the starters' tray; a mount.
//
// By the app's own doors. No number of the game is typed: the purse is the save's own bound, the starters the data's.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { SaveDoor, Saves } from '../../src/app/save/index';
import { firstRideStart } from '../../src/sim/index';
import { CONFIRM as BUY_YES } from '../../src/ui/binders/buy_confirm';
import { START } from '../../src/ui/binders/land_view';
import { LEVEL_SELECT, STORE } from '../../src/ui/binders/main_menu';
import { BUY as STORE_BUY, tileControl } from '../../src/ui/binders/store';
import { ENTER } from '../../src/ui/binders/world_map';
import { widths } from '../../src/ui/own-words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';
import { faultyDoor } from './save/kit';
import { browser } from './stand-ins';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

/** The window of these clauses: they read the account and the store, not a layout. */
const WINDOW = WINDOWS[0]!;
const RIDE = 'menu.title.ride';
const LEAVE = 'run.pause.leave';
const END = 'run.pause.leave_end_btn';
const STARTER_TILE = 'tile_starter_';
const MAIN = 'main_menu';
const LOADOUT = 'loadout';
const BUY_CONFIRM = 'buy_confirm';
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/save-wiring.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;

type Tabs = ReturnType<ReturnType<typeof browser>['tab']>;
interface Page { saves: Saves; core: Core; map: Map<string, string>; door: ReturnType<typeof faultyDoor>; writes: () => number }
/** A page on a store, its purse laid; the door counts what it is asked to write. */
async function page(map = new Map<string, string>(), gold: number | null = RICH, tabs?: Tabs): Promise<Page> {
  let asked = 0;
  const inner = memoryDoor(map);
  const counting: SaveDoor = { ...inner, read: (key) => inner.read(key), remove: (key) => inner.remove(key), write: (key, text) => { asked += 1; return inner.write(key, text); } };
  const door = faultyDoor(counting);
  const saves = createSaves({ door, ...(tabs === undefined ? {} : { tabs }) });
  await saves.open();
  if (gold !== null) await saves.changeAccount((draft) => { draft.gold = gold; });
  return { saves, door, map, writes: () => asked, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField }) };
}
const settled = (saves: Saves): Promise<unknown> => saves.retry().catch(() => undefined);
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
/** The first ride of a new profile ended from Pause: Main stands with no ride kept (tests/app/loadout-starter-bought-put-on.test.ts walks the same). */
async function toMainWithNoRide({ core, saves }: Page): Promise<void> {
  press(core, RIDE); core.step();
  expect(core.act('pause')).toBe('input'); core.step();
  for (const id of [LEAVE, END, END]) { press(core, id); core.step(); await settled(saves); core.step(); }
  expect(core.screen().id).toBe(MAIN);
}
function toLoadout(core: Core): void {
  for (const id of [LEVEL_SELECT, ENTER, START]) press(core, id);
  expect(core.screen().id).toBe(LOADOUT);
}
/** What the Loadout reads (src/ui/binders/loadout.ts `LoadoutView`), as far as is asked here. */
interface Picker { gold: number; starter: string; mount: string; starters: string[] }
const picker = (core: Core): Picker => structuredClone(core.view() as Picker);
/** At the Loadout: the first starter tile whose press asks to buy stands under its prompt. The starter asked, and what the picker held before. */
function askToBuy(core: Core): { thing: string; was: Picker } {
  const was = picker(core);
  const tile = live(core).filter((id) => id.startsWith(STARTER_TILE)).find((id) => { core.act(id); return core.screen().id === BUY_CONFIRM; });
  expect(tile, 'the control: the Loadout sells a starter').toBeDefined();
  const thing = (core.view() as { thing: string }).thing;
  expect(was.starters, 'the control: it is not owned before').not.toContain(thing);
  return { thing, was };
}
/** A page at the Loadout, its prompt of a starter standing. */
async function asking(gold: number | null = RICH, map = new Map<string, string>(), tabs?: Tabs): Promise<Page & { thing: string; was: Picker }> {
  const at = await page(map, gold, tabs);
  await toMainWithNoRide(at);
  await settled(at.saves);
  toLoadout(at.core);
  return { ...at, ...askToBuy(at.core) };
}
const bytes = (map: Map<string, string>): string => JSON.stringify([...map.entries()].sort());

beforeAll(async () => { await widths(); }, READS_FILES_MS);

describe('O3000, the bounds of the starter put on at the Loadout', () => {
  it('ONE WRITE: the purchase at the Loadout asks the store to write as often as the same purchase in the Store, and the account another page reads from the store names the starter', async () => {
    // The same purchase in the Store, on a page of its own: how often the store is asked to write for it.
    const which = await asking();
    const shop = await page();
    await toMainWithNoRide(shop);
    await settled(shop.saves);
    press(shop.core, STORE);
    press(shop.core, tileControl(which.thing));
    press(shop.core, STORE_BUY);
    expect(shop.core.screen().id).toBe(BUY_CONFIRM);
    const shopBefore = shop.writes();
    press(shop.core, BUY_YES);
    await settled(shop.saves);
    const forTheStore = shop.writes() - shopBefore;
    expect(forTheStore, 'the control: the purchase is written').toBeGreaterThan(0);
    expect(shop.saves.account().unlocks.weapons).toContain(which.thing);

    const before = which.writes();
    press(which.core, BUY_YES);
    await settled(which.saves);
    expect(which.writes() - before, 'the buy and the putting on are one change of the account').toBe(forTheStore);
    // What the store holds after that one change: bought AND on.
    const read = createSaves({ door: memoryDoor(new Map(which.map)) });
    await read.open();
    expect(read.account().unlocks.weapons).toContain(which.thing);
    expect(read.account().loadout?.starter).toBe(which.thing);
  });

  it('THE MOUNT stays the one that was, in the account and on the Loadout', async () => {
    const at = await asking();
    press(at.core, BUY_YES);
    await settled(at.saves);
    expect(at.core.screen().id).toBe(LOADOUT);
    expect(picker(at.core).starter).toBe(at.thing);
    expect(picker(at.core).mount).toBe(at.was.mount);
    expect(at.saves.account().loadout?.mount).toBe(at.was.mount);
    expect(at.was.mount, 'the control: the first ride\'s mount').toBe(String(firstRideStart().loadout.mount));
  });

  it('REFUSED: where the wallet does not pay, nothing is bought and nothing is put on', async () => {
    const at = await asking(null);
    const loadout = structuredClone(at.saves.account().loadout);
    const gold = at.saves.account().gold;
    const stood = bytes(at.map);
    expect(at.core.act(BUY_YES)).toBe('none');
    await settled(at.saves);
    expect(at.saves.account().unlocks.weapons).not.toContain(at.thing);
    expect(at.saves.account().loadout).toEqual(loadout);
    expect(at.saves.account().gold).toBe(gold);
    expect(bytes(at.map)).toBe(stood);
  });

  it('READS ONLY: a page whose claim is taken while its prompt stands buys nothing and puts nothing on; the store is as the page that took over holds it', async () => {
    const web = browser();
    const map = new Map<string, string>();
    const a = await asking(RICH, map, web.tab());
    const b = await page(map, null, web.tab());
    expect(b.saves.status()).toBe('elsewhere');
    void b.saves.takeOver();
    await vi.waitFor(() => expect(b.saves.status()).toBe('saved'));
    await vi.waitFor(() => expect(a.saves.status()).toBe('elsewhere'));
    await settled(b.saves);
    const stood = bytes(map);
    const loadout = structuredClone(b.saves.account().loadout);
    a.core.screen();
    a.core.act(BUY_YES);
    a.core.step();
    await settled(a.saves);
    await settled(b.saves);
    expect(bytes(map)).toBe(stood);
    expect(a.saves.account().unlocks.weapons).not.toContain(a.thing);
    expect(a.saves.account().loadout).toEqual(loadout);
    expect(b.saves.account().unlocks.weapons).not.toContain(a.thing);
    expect(b.saves.account().loadout).toEqual(loadout);
  });

  it('CANNOT SAVE: in memory the starter is bought and on, as a purchase is today; the store is as it stood', async () => {
    const at = await asking();
    const stood = bytes(at.map);
    at.door.failWrites = true;
    press(at.core, BUY_YES);
    await settled(at.saves);
    expect(at.saves.status()).toBe('cannotSave');
    expect(at.saves.account().unlocks.weapons).toContain(at.thing);
    expect(at.saves.account().loadout?.starter).toBe(at.thing);
    expect(picker(at.core).starter).toBe(at.thing);
    expect(bytes(at.map)).toBe(stood);
  });
});
