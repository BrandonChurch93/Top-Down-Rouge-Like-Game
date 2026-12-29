// A PLAIN RESULT LEFT OPEN IS THE RESULT AGAIN WHEN THE PAGE IS OPENED AGAIN (the keeper's row O2973; floor
// reader 3's find of Dec 10, 2026, 10:34 PM MT; the lead's ruling of 11:04 PM MT, his pm235 (1), as the keeper
// gave it to me at 11:15 PM MT: "the letter of I1 and H5 holds for a plain result too").
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.141 (I1): "If a result was left open with no active ride,
// reopening returns to the saved result or unresolved presentation as in H5."; l.127 (H5): "If closed during
// the fly-in, on the result or in its pending presentation, reopen the committed result or unresolved
// presentation without replaying the payout. ... Closing on an already banked result never offers that run
// under Resume or repeats its gold, reveal or achievement entries."; game-plan/SCREENS-menus.md l.575 (the
// Title's row): "Application launch with an unresolved result follows that saved result instead (Exact Rules
// H5 and I1)."
// THE RULINGS READ FOR A LINE THAT SAYS OTHERWISE, as ordered: game-plan/LEAD-RULINGS.md,
// game-plan/LEAD-NOTES-ROUND2.md and game-plan/rulings/LR487.md to LR516.md, searched for the result left
// open, reopening, a launch, an unresolved or a banked result: none found. LR59 and LR364 speak of a ride
// saved and of a return from the background, not of a result.
//
// WHAT STANDS, MEASURED on main caf5e0f3 by a probe of mine through the app's core, in the four windows: a
// ride ended by a death, the Defeat standing (`defeat/defeat_standard`), and a first level won on a field with
// nothing in it, the Victory standing (`victory/victory_first_clear`); each settled once (one receipt, no
// ride left, nothing owed in the account's `pending`); the page opened again on the same store stands on the
// Title (`title/returning_main`) with MAIN MENU and the gear. What the save keeps of a result is the
// presentation a Victory still owes (src/app/save/account.ts `pending`; H5: "Save the result navigation when
// earned reveals or the ending remain unseen"), and src/app/core.ts says of it itself, at Main's VIEW VICTORY:
// "the saved Victory is not shown again from its receipt yet, NOT DONE". A plain result owes nothing, so
// nothing of it is kept to open.
//
// WHAT IS HELD, for the Defeat and for the plain Victory, in each window:
//   RED 1  the page opened again stands on that result, not on the Title;
//   RED 2  that result is left by its own MAIN MENU to Main, and nothing is paid by it.
//   GREEN, the borders a cure keeps: the result stood settled once with nothing owed (the control); opened
//   again, the wallet, the receipts and the count of rides are as they were closed and no ride is offered; a
//   result the rider LEFT by MAIN MENU before the page closed is no result left open: the Title opens.
// THE PAGE CLOSED IN THE DEATH MOMENT (the keeper's order of Dec 10, 2026, 11:32 PM MT, on my note of 11:29 PM:
// "the page closed in the death moment (the ride ended and settled, the Defeat not yet up) ... add that case
// to the red on the same branch"). MEASURED on main caf5e0f3 by a probe of mine in the wide window and on the
// upright phone, and by this file's own control in all four: the
// step that ends the ride by a death settles it (one receipt, no ride left) while the screen is still the
// ride's own and the moment counts down (src/app/core.ts `deathMomentLeft`); the page opened again stands on
// the Title. Held as the result left open is held: RED 1 the page opened again stands on the Defeat (H5:
// "reopen the committed result"), RED 2 that Defeat is left by MAIN MENU to Main with nothing paid; GREEN,
// the control and the account as it was closed. No press is taken in the moment (tests/app/
// defeat-fresh.test.ts), so there is no "left by MAIN MENU" border of it.
// WHAT IS NOT HELD HERE: whether the moment
// is played again before the Defeat opened again (the red asks the Defeat alone, the committed result);
// what the result opened again shows line by line (the text holds `run.result.banked` for it, and its form
// is its owner's); RETRY and NEXT of it; a page that reads only (H6); a Victory that owes a reveal (F6;
// tests/app/mount-road.test.ts).
//
// The store is the save's own door of memory: what a second save reads from a copy of it is what a page
// loaded again would read (tests/app/save-wiring.test.ts). No number of the game is typed.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { firstRideStart, hashState } from '../../src/sim/index';
import { widths } from '../../src/ui/own-words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, quietField, SEED, toDefeat, windowOf } from './helpers';

// A whole level is ridden once for each window: a test's patience, not a number of the game.
vi.setConfig({ testTimeout: RIDES_LOOP_MS, hookTimeout: RIDES_LOOP_MS });

const RIDE = 'menu.title.ride';
const MAIN_MENU = 'run.result.main_menu';
const TITLE = 'title';
const MAIN = 'main_menu';
/** No ride in the store (src/app/save/saves.ts, the kinds of `run()`). */
const NO_RIDE = 'none';

interface Page { saves: Saves; core: Core }
async function page(map: Map<string, string>, window: string): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  // The core is given the word to open on the result its save kept (CoreOptions.resultLeftOpen; off where absent,
  // the screens app builder's word of Dec 11, 2026, 12:39 AM MT: the page's own side is his).
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField, resultLeftOpen: true }) };
}
/** Everything asked of the store so far has been answered (tests/app/save-wiring.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

/** A ride of the first level ended by a real death (./helpers `toDefeat`): the Defeat. */
function fallen(core: Core): void {
  core.act(RIDE);
  core.step();
  toDefeat(core);
}
/** The first ride's level ridden to its end on a field with nothing in it, as tests/app/next-open.test.ts rides it: the Victory. */
function won(core: Core): void {
  core.act(RIDE);
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
}

/** A ride of the first level ended by a real death and NOT stepped on: the death moment, the Defeat not yet up (./helpers `toDefeat`, without its last line). */
function struck(core: Core): void {
  core.act(RIDE);
  core.step();
  const state = core.state()!;
  state.rider.reviveLeft = 0;
  state.rider.hp = 0;
  for (let n = 0; core.state()!.run.end === null && n < handLimit(); n += 1) core.step();
}

const DEFEAT = 'defeat';
/** The route of a ride ended by a death (src/sim, `run.end.route`). */
const DEATH = 'death';
const RESULTS: { name: string; id: string; ride: (core: Core) => void }[] = [
  { name: 'the Defeat', id: DEFEAT, ride: fallen },
  { name: 'a plain Victory', id: 'victory', ride: won },
];

/** What the account held when the page was closed. */
interface Held { gold: number; receipts: Record<string, unknown>; rides: number }
const heldOf = (saves: Saves): Held => ({ gold: saves.account().gold, receipts: structuredClone(saves.account().receipts) as unknown as Record<string, unknown>, rides: saves.rides() });

beforeAll(async () => { await widths(); });

it('H5: closing on the first fly-in frame reopens Victory, not a discardable ride, with the same single payout', async () => {
  const map = new Map<string, string>();
  const { core, saves } = await page(map, 'wide');
  core.act(RIDE);
  const state = core.state()!;
  const limit = core.data.level(firstRideStart().level).lengthS * core.data.stepHz * 2;
  for (let n = 0; n < limit && state.run.phase === 'live'; n++) core.step();
  expect(state.run.phase).toBe('settling');
  expect(state.run.end).toBeNull();
  expect(saves.hasRun()).toBe(false);
  // End the task without another game step or an explicit save retry.
  await new Promise<void>(resolve => setTimeout(resolve, 0));
  const reopened = await page(new Map(map), 'wide');
  expect(reopened.core.screen().id).toBe('victory');
  expect(reopened.saves.run().kind).toBe(NO_RIDE);
  const paid = reopened.saves.account();
  expect(Object.keys(paid.receipts)).toHaveLength(1);
  expect(paid.gold).toBeGreaterThan(0);
  // Let the original animation finish too. It must not pay again.
  const remaining = state.run.settleUntil - state.clock.tick;
  for (let i = 0; i < remaining; i++) {
    expect(state.run.phase).toBe('settling');
    core.step();
  }
  expect(state.run.end).toEqual(reopened.core.state()!.run.end);
  expect(state.run.end?.bankedGold).toBe(paid.gold);
  expect(saves.account()).toEqual(paid);
});

describe.each(WINDOWS)('%s: a plain result left open (O2973; exact-rules l.141, I1; l.127, H5)', (window) => {
  describe.each(RESULTS)('$name', ({ id, ride }) => {
    /** The store as the page left it with the result standing, and as it left it after MAIN MENU. */
    let closed = new Map<string, string>();
    let left = new Map<string, string>();
    let stood: { id: string; moment: string | null } = { id: '', moment: null };
    let held: Held = { gold: 0, receipts: {}, rides: 0 };
    let owed: unknown[] = [];
    let rideLeft = '';
    let door: string[] = [];
    let after = '';
    /** The state the page held at the result before it closed, by its hash: the page that never closed is the measure. */
    let stoodState = '';

    beforeAll(async () => {
      const map = new Map<string, string>();
      const { saves, core } = await page(map, window);
      ride(core);
      await settled(saves);
      stood = core.screen();
      stoodState = hashState(core.state()!);
      held = heldOf(saves);
      owed = [...saves.account().pending];
      rideLeft = saves.run().kind;
      door = live(core);
      closed = new Map(map);
      // The other border: the rider leaves the result by its own door, and then the page is closed.
      core.act(MAIN_MENU);
      await settled(saves);
      after = core.screen().id;
      left = new Map(map);
    });

    it('the control: the result stands, settled once, with nothing owed of it and no ride left; MAIN MENU is its own door', () => {
      expect(stood.id).toBe(id);
      expect(Object.keys(held.receipts), 'one receipt').toHaveLength(1);
      expect(owed, 'a plain result: the account owes no presentation of it').toEqual([]);
      expect(rideLeft).toBe(NO_RIDE);
      expect(door).toContain(MAIN_MENU);
      expect(after, 'MAIN MENU of the result leads to Main').toBe(MAIN);
    });

    it('RED 1: the page opened again stands on that result (I1: "reopening returns to the saved result")', async () => {
      const again = await page(new Map(closed), window);
      expect(again.core.screen().id, `closed on ${stood.id}/${stood.moment}, the page opened again stands on ${again.core.screen().id}/${again.core.screen().moment}`).toBe(id);
    });

    it('RED 2: the result opened again is left by its own MAIN MENU to Main, and nothing is paid by it (H5: "without replaying the payout")', async () => {
      const again = await page(new Map(closed), window);
      expect(live(again.core), `${again.core.screen().id}/${again.core.screen().moment}: the result's MAIN MENU takes a press`).toContain(MAIN_MENU);
      expect(again.core.act(MAIN_MENU)).not.toBe('none');
      await settled(again.saves);
      expect(again.core.screen().id).toBe(MAIN);
      expect(heldOf(again.saves)).toEqual(held);
    });

    it('opened again, the wallet, the receipts and the count of rides are as they were closed, and no ride is offered (H5: "never offers that run under Resume or repeats its gold")', async () => {
      const again = await page(new Map(closed), window);
      expect(heldOf(again.saves)).toEqual(held);
      expect(again.saves.run().kind).toBe(NO_RIDE);
      expect(again.saves.hasRun()).toBe(false);
      // TURNED Dec 11, 2026 (floor reader 3's own fault, the scaffold builder's word of 12:33 AM MT): this line
      // asked `core.state()` null, "no ride is under way". The result opened again is composed from the ended
      // state, and the page and ./helpers `composed` take it from `core.state()` alone, so a null state would lay
      // the result with the layout's sample figures. The strong form in its place: the state on hand EQUALS the
      // state the page held at the result before it closed, it is an ended one, no ride is offered, and a step
      // of the core leaves it as it stood.
      expect(again.saves.canResume()).toBe(false);
      const on = again.core.state();
      expect(on, 'the ended state is on hand for the result').not.toBeNull();
      expect(on!.run.end, 'no ride is under way: the state on hand is an ended one').not.toBeNull();
      expect(hashState(on!), 'the state the page held at the result before it closed').toBe(stoodState);
      again.core.step();
      expect(hashState(again.core.state()!), 'a step leaves it as it stood').toBe(stoodState);
      expect(heldOf(again.saves)).toEqual(held);
    });

    it('a result the rider left by MAIN MENU before the page closed is no result left open: the Title opens', async () => {
      const again = await page(new Map(left), window);
      expect(again.core.screen().id).toBe(TITLE);
      expect(heldOf(again.saves)).toEqual(held);
    });
  });

  describe('the page closed in the death moment, the Defeat not yet up', () => {
    let closed = new Map<string, string>();
    let stood: { id: string; moment: string | null } = { id: '', moment: null };
    let momentLeft = 0;
    let route: string | null = null;
    let held: Held = { gold: 0, receipts: {}, rides: 0 };
    let owed: unknown[] = [];
    let rideLeft = '';

    beforeAll(async () => {
      const map = new Map<string, string>();
      const { saves, core } = await page(map, window);
      struck(core);
      await settled(saves);
      stood = core.screen();
      momentLeft = core.ui().deathMomentLeft ?? 0;
      route = core.state()?.run.end?.route ?? null;
      held = heldOf(saves);
      owed = [...saves.account().pending];
      rideLeft = saves.run().kind;
      closed = new Map(map);
    });

    it('the control: the ride is ended by a death and settled once, no ride is left, the moment still counts and the Defeat is not up', () => {
      expect(route).toBe(DEATH);
      expect(momentLeft, 'steps of the death moment left').toBeGreaterThan(0);
      expect(stood.id).not.toBe(DEFEAT);
      expect(Object.keys(held.receipts), 'one receipt').toHaveLength(1);
      expect(owed, 'a Defeat: the account owes no presentation of it').toEqual([]);
      expect(rideLeft).toBe(NO_RIDE);
    });

    it('RED 1: the page opened again stands on the Defeat (H5: "reopen the committed result")', async () => {
      const again = await page(new Map(closed), window);
      expect(again.core.screen().id, `closed in the death moment on ${stood.id}/${stood.moment}, the page opened again stands on ${again.core.screen().id}/${again.core.screen().moment}`).toBe(DEFEAT);
    });

    it('RED 2: the Defeat opened again is left by its own MAIN MENU to Main, and nothing is paid by it (H5: "without replaying the payout")', async () => {
      const again = await page(new Map(closed), window);
      // Whatever a cure plays before the Defeat (the moment again or nothing) is stepped out; no step is taken where no ride stands.
      for (let n = 0; again.core.state() !== null && again.core.screen().id !== DEFEAT && n < handLimit(); n += 1) if (!again.core.step()) break;
      expect(live(again.core), `${again.core.screen().id}/${again.core.screen().moment}: the result's MAIN MENU takes a press`).toContain(MAIN_MENU);
      expect(again.core.act(MAIN_MENU)).not.toBe('none');
      await settled(again.saves);
      expect(again.core.screen().id).toBe(MAIN);
      expect(heldOf(again.saves)).toEqual(held);
    });

    it('opened again, the wallet, the receipts and the count of rides are as they were closed, and no ride is offered (H5: "never offers that run under Resume or repeats its gold")', async () => {
      const again = await page(new Map(closed), window);
      expect(heldOf(again.saves)).toEqual(held);
      expect(again.saves.run().kind).toBe(NO_RIDE);
      expect(again.saves.hasRun()).toBe(false);
    });
  });
});
