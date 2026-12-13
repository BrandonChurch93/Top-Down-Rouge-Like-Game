// THE BORDERS OF THE RESULT LEFT OPEN (the keeper's row O2973; the scaffold builder's bounds on src/app/core.ts
// of Dec 11, 2026, 12:00 AM MT and on the store of 12:04 AM and 12:33 AM MT; the screens app builder's word of
// 12:39 AM MT: "an option of `createCore`, off by default").
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.141 (I1): "If a result was left open with no active ride,
// reopening returns to the saved result or unresolved presentation as in H5."; l.127 (H5): "reopen the
// committed result ... without replaying the payout. ... Closing on an already banked result never offers
// that run under Resume or repeats its gold"; l.129 (H6), the page that reads only; l.113 to l.115, the routes
// that end a ride and leave no result standing (End the run: "Main menu with terminal receipt"; Restart:
// "Fresh ride on the same level"; Abandon: "Main menu with receipt").
//
// tests/app/result-left-open.test.ts holds the rule itself (the page opened again stands on the result). This
// file holds what the cure must leave as it was, one clause a test:
//   THE WORD   a core not given `resultLeftOpen` hands the save no ended ride and opens as before; on a store
//              where another page kept one, it opens as before and the ended ride goes.
//   NO RESULT  a page that reads only, and a page that cannot save, open as they open on a store that holds
//              none, and the store is as it stood.
//   THE ROUTES End the run, a Restart, the Abandon of a saved ride and a result left by RETRY leave no ended
//              ride in the store; the page opened again is given none. The core holds no list of those routes:
//              each lets the ended ride go by the step it already takes (`leaveRun`, or the ride it begins), and
//              these tests are the guard of that.
//   FROM OUTSIDE  a moment shown from outside (`openScreen`) and a ride begun by a tool's door and played back
//              (`startRun`, `setPlayback`) stand on a store that holds a result as on one that holds none.
// WHAT IS NOT HELD HERE: the page (src/app/game.ts) and what it paints; NEXT and CONTINUE of a Victory opened
// again; a Victory that owes a reveal; the Upgrades opened over a result and the page closed there.
//
// The store is the save's own door of memory, as in tests/app/result-left-open.test.ts. No number of the game is typed.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { firstRideStart, hashState } from '../../src/sim/index';
import { ACTION as ABANDON_GO } from '../../src/ui/binders/abandon_confirm';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { ABANDON } from '../../src/ui/binders/resume_panel';
import { widths } from '../../src/ui/own-words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, quietField, SEED, toDefeat, windowOf } from './helpers';
import { faultyDoor } from './save/kit';
import { browser } from './stand-ins';

vi.setConfig({ testTimeout: RIDES_LOOP_MS, hookTimeout: RIDES_LOOP_MS });

/** The window of these clauses: they read the store and the screen's name, not a layout. */
const WINDOW = WINDOWS[0]!;
const RIDE = 'menu.title.ride';
const MAIN_MENU = 'run.result.main_menu';
const RETRY = 'run.result.retry';
const DEFEAT = 'defeat';
const MAIN = 'main_menu';
/** No ride in the store (src/app/save/saves.ts, the kinds of `run()`). */
const NO_RIDE = 'none';
/** Pause, Leave, End the run, Confirm (exact-rules l.224, J18; tests/app/records-written.test.ts walks the same). */
const END_THE_RUN = ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** Pause, Restart, Confirm (exact-rules l.114). */
const RESTART = ['run.pause.restart', 'run.pause.restart_btn'];
/** Pause, Leave, Save and leave (exact-rules l.112). */
const SAVE_AND_LEAVE = ['run.pause.leave', 'run.pause.leave_save_btn'];
/** The ride's records lie under names that begin so (src/app/save/saves.ts `KEY.run`; tests/app/save/saves.test.ts reads them the same way). */
const RIDE_KEY = 'run';
const rideKeys = (map: Map<string, string>): string[] => [...map.keys()].filter((key) => key.startsWith(RIDE_KEY)).sort();
const whole = (map: Map<string, string>): string[] => [...map.entries()].map(([k, v]) => `${k}=${v}`).sort();

type Tabs = ReturnType<ReturnType<typeof browser>['tab']>;
interface Page { saves: Saves; core: Core; map: Map<string, string> }
/** A page on a store: the save opened, and the app's core over it, given the word or not. */
async function page(map: Map<string, string>, word: boolean, with_: { tabs?: Tabs; failWrites?: boolean } = {}): Promise<Page> {
  const door = faultyDoor(memoryDoor(map));
  door.failWrites = with_.failWrites === true;
  const saves = createSaves({ door, ...(with_.tabs === undefined ? {} : { tabs: with_.tabs }) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField, ...(word ? { resultLeftOpen: true } : {}) }) };
}
/** Everything asked of the store so far has been answered (tests/app/save-wiring.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry().catch(() => undefined);
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

/** A ride of the first level ended by a real death (./helpers `toDefeat`): the Defeat. */
function fallen(core: Core): void {
  core.act(RIDE);
  core.step();
  toDefeat(core);
}
/** A ride of the first level under way, a step in. */
function riding(core: Core): void {
  if (core.act(RIDE) !== 'screen' || core.state() === null) throw new Error(`the test's own road: the Title's Ride began no ride; the screen is ${JSON.stringify(core.screen())}`);
  core.step();
}
/** Pause, then the presses of a road of Pause, a step after each. */
function fromPause(core: Core, road: string[]): void {
  core.act('pause');
  core.step();
  for (const press of road) { core.act(press); core.step(); }
}

/** What the account held. */
interface Held { gold: number; receipts: string[]; rides: number }
const heldOf = (saves: Saves): Held => ({ gold: saves.account().gold, receipts: Object.keys(saves.account().receipts).sort(), rides: saves.rides() });

/** The store as a page given the word left it with its Defeat standing, and as it left it after MAIN MENU. */
let closed = new Map<string, string>();
let left = new Map<string, string>();
let held: Held = { gold: 0, receipts: [], rides: 0 };
let stoodState = '';

beforeAll(async () => {
  await widths();
  const at = await page(new Map(), true);
  fallen(at.core);
  await settled(at.saves);
  if (at.core.screen().id !== DEFEAT) throw new Error(`the test's own road: the Defeat does not stand; the screen is ${JSON.stringify(at.core.screen())}`);
  held = heldOf(at.saves);
  stoodState = hashState(at.core.state()!);
  closed = new Map(at.map);
  at.core.act(MAIN_MENU);
  await settled(at.saves);
  left = new Map(at.map);
});

describe('O2973, the control of these borders', () => {
  it('the store closed on the Defeat holds the ended ride and one receipt, and a page given the word opens on that Defeat; the store of the result left holds no ride', async () => {
    expect(rideKeys(closed), 'the ended ride lies in the ride\'s place').not.toEqual([]);
    expect(held.receipts).toHaveLength(1);
    expect(rideKeys(left)).toEqual([]);
    const again = await page(new Map(closed), true);
    expect(again.core.screen().id).toBe(DEFEAT);
    expect(hashState(again.core.state()!)).toBe(stoodState);
  });
});

describe('O2973, the word (CoreOptions.resultLeftOpen): off where absent', () => {
  it('a core not given the word hands the save no ended ride: closed on its Defeat, the store holds no record of the ride and no result, as before', async () => {
    const at = await page(new Map(), false);
    fallen(at.core);
    await settled(at.saves);
    expect(at.core.screen().id).toBe(DEFEAT);
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(1);
    expect(at.saves.result()).toBeNull();
    expect(rideKeys(at.map)).toEqual([]);
    // And a page given the word finds nothing to open on there.
    const again = await page(new Map(at.map), true);
    expect(again.saves.result()).toBeNull();
    expect(again.core.state()).toBeNull();
    expect(again.core.screen().id).not.toBe(DEFEAT);
  });

  it('a core not given the word, on a store where another page kept a result, opens as on the store of a result left; nothing is paid, no ride is offered, and the ended ride goes from the store', async () => {
    const before = await page(new Map(left), false);
    const again = await page(new Map(closed), false);
    expect(again.core.screen()).toEqual(before.core.screen());
    expect(again.core.state()).toBeNull();
    await settled(again.saves);
    expect(heldOf(again.saves)).toEqual(held);
    expect(again.saves.run().kind).toBe(NO_RIDE);
    expect(again.saves.canResume()).toBe(false);
    expect(again.saves.result()).toBeNull();
    expect(rideKeys(again.map)).toEqual([]);
    // The page opened after it, given the word, is given none.
    const third = await page(new Map(again.map), true);
    expect(third.core.screen()).toEqual(before.core.screen());
    expect(heldOf(third.saves)).toEqual(held);
  });
});

describe('O2973, no result where the page reads only or cannot save (exact-rules l.129, H6; l.131, H7)', () => {
  /** The first tab rides and falls with the word given; the second opens on the same store while the first lives. */
  async function two(first: Map<string, string>): Promise<{ a: Page; b: Page }> {
    const web = browser();
    const a = await page(first, true, { tabs: web.tab() });
    fallen(a.core);
    await settled(a.saves);
    if (a.core.screen().id !== DEFEAT) throw new Error('the test\'s own road: the first tab does not stand on its Defeat');
    const b = await page(first, true, { tabs: web.tab() });
    return { a, b };
  }

  it('a page that reads only opens as it opens on a store that holds no result, is given no state, and writes nothing: the store is as it stood', async () => {
    // The measure: the second tab of a store whose first tab left its result.
    const plainWeb = browser();
    const plainFirst = await page(new Map(), true, { tabs: plainWeb.tab() });
    fallen(plainFirst.core);
    plainFirst.core.act(MAIN_MENU);
    await settled(plainFirst.saves);
    const plainSecond = await page(plainFirst.map, true, { tabs: plainWeb.tab() });
    expect(plainSecond.saves.status()).toBe('elsewhere');

    const { a, b } = await two(new Map());
    expect(a.saves.result(), 'the first tab holds the result').not.toBeNull();
    const stood = whole(a.map);
    expect(b.saves.status()).toBe('elsewhere');
    expect(b.saves.result()).toBeNull();
    expect(b.core.state()).toBeNull();
    expect(b.core.screen()).toEqual(plainSecond.core.screen());
    b.core.step();
    await settled(b.saves);
    expect(whole(a.map)).toEqual(stood);
    // The first tab still stands on its Defeat, and leaves it by its own door.
    expect(a.core.screen().id).toBe(DEFEAT);
  });

  it('a page that cannot save opens as it opens on a store that holds no result, is given no state, and the store is as it stood', async () => {
    const plain = await page(new Map(left), true, { failWrites: true });
    expect(plain.saves.status()).toBe('cannotSave');
    const map = new Map(closed);
    const stood = whole(map);
    const again = await page(map, true, { failWrites: true });
    expect(again.saves.status()).toBe('cannotSave');
    expect(again.saves.result()).toBeNull();
    expect(again.core.state()).toBeNull();
    expect(again.core.screen()).toEqual(plain.core.screen());
    again.core.step();
    await settled(again.saves);
    expect(whole(map)).toEqual(stood);
  });
});

describe('O2973, the routes that leave no result standing leave no ended ride in the store (exact-rules l.113 to l.115)', () => {
  it('End the run: Main stands with the receipt paid, the store holds no record of the ride, and the page opened again is given no result', async () => {
    const at = await page(new Map(), true);
    riding(at.core);
    await settled(at.saves);
    fromPause(at.core, END_THE_RUN);
    await settled(at.saves);
    expect(at.core.screen().id).toBe(MAIN);
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(1);
    expect(at.saves.result()).toBeNull();
    expect(rideKeys(at.map)).toEqual([]);
    const again = await page(new Map(at.map), true);
    expect(again.saves.result()).toBeNull();
    expect(again.core.state()).toBeNull();
    expect(heldOf(again.saves)).toEqual(heldOf(at.saves));
  });

  it('a Restart: the ride begun anew is the one ride of the store, not an ended one; the page opened again is given no result and is offered that ride', async () => {
    const at = await page(new Map(), true);
    riding(at.core);
    await settled(at.saves);
    const before = at.core.state();
    fromPause(at.core, RESTART);
    await settled(at.saves);
    expect(at.core.state(), 'a ride anew').not.toBeNull();
    expect(at.core.state()).not.toBe(before);
    expect(at.core.state()!.run.end).toBeNull();
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(1);
    expect(at.saves.result()).toBeNull();
    const again = await page(new Map(at.map), true);
    expect(again.saves.result()).toBeNull();
    expect(again.core.state()).toBeNull();
    expect(again.saves.canResume()).toBe(true);
    const offered = again.saves.run();
    expect(offered.kind).toBe('ready');
    if (offered.kind === 'ready') expect(offered.state.run.end).toBeNull();
  });

  it('the Abandon of a saved ride from its Resume panel: Main stands with the receipt, the store holds no record of the ride, and the page opened again is given no result', async () => {
    const at = await page(new Map(), true);
    riding(at.core);
    await settled(at.saves);
    fromPause(at.core, SAVE_AND_LEAVE);
    for (let n = 0; at.core.screen().id !== MAIN; n += 1) {
      if (n >= handLimit()) throw new Error(`the test's own road: Save and leave did not reach Main; the screen is ${JSON.stringify(at.core.screen())}`);
      await settled(at.saves);
      at.core.step();
    }
    if (!at.saves.canResume()) throw new Error('the test\'s own road: Save and leave kept no ride');
    expect(at.core.act(RESUME_CARD)).toBe('screen');
    expect(at.core.act(ABANDON)).toBe('screen');
    expect(at.core.act(ABANDON_GO)).toBe('screen');
    await settled(at.saves);
    expect(at.core.screen().id).toBe(MAIN);
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(1);
    expect(at.saves.hasRun()).toBe(false);
    expect(at.saves.result()).toBeNull();
    expect(rideKeys(at.map)).toEqual([]);
    const again = await page(new Map(at.map), true);
    expect(again.saves.result()).toBeNull();
    expect(again.core.state()).toBeNull();
  });

  it('the Defeat opened again and left by its RETRY is no result left open: nothing is paid by it, and the page opened after it is given no result', async () => {
    const again = await page(new Map(closed), true);
    expect(again.core.screen().id).toBe(DEFEAT);
    expect(live(again.core)).toContain(RETRY);
    expect(again.core.act(RETRY)).toBe('screen');
    await settled(again.saves);
    expect(again.core.screen().id).not.toBe(DEFEAT);
    expect(again.saves.result()).toBeNull();
    expect(again.saves.account().gold).toBe(held.gold);
    expect(Object.keys(again.saves.account().receipts).sort()).toEqual(held.receipts);
    const third = await page(new Map(again.map), true);
    expect(third.saves.result()).toBeNull();
    expect(third.core.screen().id).not.toBe(DEFEAT);
    expect(third.saves.account().gold).toBe(held.gold);
  });
});

describe('O2973, what is shown or begun from outside stands as on a store that holds no result', () => {
  it('a moment shown from outside (`openScreen`) is that moment, with no state under it and no step taken, and the store is as it stood', async () => {
    const plain = await page(new Map(left), true);
    const map = new Map(closed);
    const again = await page(map, true);
    await settled(again.saves);
    const stood = whole(map);
    // A moment of the layouts that is no result's: the one the page of a result left stands on.
    const { id, moment } = plain.core.screen();
    plain.core.openScreen(DEFEAT);
    again.core.openScreen(DEFEAT);
    expect(again.core.fixed()).toBe(plain.core.fixed());
    expect(again.core.screen()).toEqual(plain.core.screen());
    expect(again.core.state()).toBeNull();
    expect(again.core.step()).toBe(false);
    plain.core.openScreen(id, moment ?? undefined);
    again.core.openScreen(id, moment ?? undefined);
    expect(again.core.screen()).toEqual(plain.core.screen());
    expect(again.core.state()).toBeNull();
    await settled(again.saves);
    expect(whole(map)).toEqual(stood);
  });

  it('a ride begun by a tool\'s door and played back (`setPlayback`, `startRun`) is that ride, step for step as on a store that holds no result', async () => {
    const plain = await page(new Map(left), true);
    const again = await page(new Map(closed), true);
    await settled(again.saves);
    const stood = whole(again.map);
    for (const at of [plain, again]) {
      at.core.setPlayback(true);
      at.core.startRun(firstRideStart(), SEED, at.core.capRow());
    }
    const second = again.core.data.stepHz;
    for (let n = 0; n < second; n += 1) {
      expect(again.core.step()).toBe(plain.core.step());
    }
    expect(again.core.state()!.run.end).toBeNull();
    expect(again.core.stateHash()).toBe(plain.core.stateHash());
    expect(again.core.screen()).toEqual(plain.core.screen());
    // The save is told nothing of a ride begun by that door (src/app/core.ts `startRun`), so the store is as it stood.
    await settled(again.saves);
    expect(whole(again.map)).toEqual(stood);
    expect(again.saves.account().gold).toBe(held.gold);
  });
});
