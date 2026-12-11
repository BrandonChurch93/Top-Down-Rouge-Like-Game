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
// WHAT IS NOT HELD HERE: a page closed in the death moment or in the result's rise (H5, "during the fly-in");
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
import { firstRideStart } from '../../src/sim/index';
import { widths } from '../../src/ui/own-words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, toDefeat, windowOf } from './helpers';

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
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }) };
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

const RESULTS: { name: string; id: string; ride: (core: Core) => void }[] = [
  { name: 'the Defeat', id: 'defeat', ride: fallen },
  { name: 'a plain Victory', id: 'victory', ride: won },
];

/** What the account held when the page was closed. */
interface Held { gold: number; receipts: Record<string, unknown>; rides: number }
const heldOf = (saves: Saves): Held => ({ gold: saves.account().gold, receipts: structuredClone(saves.account().receipts) as unknown as Record<string, unknown>, rides: saves.rides() });

beforeAll(async () => { await widths(); });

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

    beforeAll(async () => {
      const map = new Map<string, string>();
      const { saves, core } = await page(map, window);
      ride(core);
      await settled(saves);
      stood = core.screen();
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
      expect(again.core.state(), 'no ride is under way').toBeNull();
    });

    it('a result the rider left by MAIN MENU before the page closed is no result left open: the Title opens', async () => {
      const again = await page(new Map(left), window);
      expect(again.core.screen().id).toBe(TITLE);
      expect(heldOf(again.saves)).toEqual(held);
    });
  });
});
