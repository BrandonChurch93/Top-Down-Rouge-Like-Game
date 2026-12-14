// A RESULT LEFT OPEN, AND THE PAGE THAT SETTLED IT IS GONE (row O3601 of work/OWED.md;
// game-plan/GAME-PLAN-exact-rules.md l.141, I1; game-plan/SCREENS-menus.md l.575; the keeper's row O2973).
//
// THE FAULT THE BUILT PAGE SHOWS (MEASURED, Dec 13, 2026, tests/app/result-left-open-page-check.mjs, B1: a
// page rides, falls and stands on Defeat, its record in the browser's storage; the page is closed; the page
// opened again in the same browser stands on its Title). The built page's save is made with the browser's
// claim (src/app/main.ts `pageTabs`: Web Locks and a channel), and a page opened after another TAKES the
// profile from the holder before (src/app/save/saves.ts `seize`). tests/app/save/result-kept.test.ts opens its
// second page with no claim (`again`), so it does not ride that way; this file does, on the same kit
// (tests/app/save/web.ts `browser`, `openPage`: the browser's locks and line under Node).
//
// WHAT IS ASKED: a page settles an ended ride with its state and is GONE (its tab closed: the browser takes
// its claim back); the next page of that browser, which the claim is given at once, is given that ended ride
// as its result left open, the same state by its hash, and the store still holds the ride's record.
// THE CONTROL, green before and after: the same with no claim on either page.
// NOT ASKED HERE, held where it stands (tests/app/save/result-kept.test.ts, "a take over"): a page that takes
// the profile from a page still standing on its result is given none.
//
// The ride is a real ride of the first level ended by the rules (a death with no revive left); the settlement
// is the app's own (src/app/settle.ts). No number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createSaves } from '../../src/app/save/index';
import type { Settlement } from '../../src/app/save/index';
import { settlementOf } from '../../src/app/settle';
import { hashState } from '../../src/sim/index';
import type { Sim, State } from '../../src/sim/index';
import { SEED, STRETCH, lastingStore, newRide, rideOn } from './save/kit';
import { LONG, browser, openPage, rules } from './save/web';

vi.setConfig({ testTimeout: LONG });

/** The ride's records lie under names that begin so (src/app/save/saves.ts `KEY.run`; tests/app/save/result-kept.test.ts reads them the same way). */
const RIDE_KEY = 'run';
const rideKeys = (kept: Map<string, string>): string[] => [...kept.keys()].filter((key) => key.startsWith(RIDE_KEY)).sort();
/** The steps ridden before the fall: a count of the test, no number of the game. */
const A_LITTLE = 2;

/** The ride ended by the rules: the rider struck down with no revive left, stepped until the rules end it (tests/app/save/result-kept.test.ts `fall`). */
function fall(sim: Sim): State {
  sim.state.rider.reviveLeft = 0;
  sim.state.rider.hp = 0;
  for (let n = 0; sim.state.run.end === null && n < STRETCH; n += 1) sim.step();
  if (sim.state.run.end === null) throw new Error('the ride did not end');
  return sim.state;
}
/** The app's own settlement of an ended ride, the state with it. */
const ended = (state: State): Settlement => ({ ...settlementOf(state, state.run.end!), state });

describe('O3601: the ended ride of a page that is gone is the next page\'s result left open (exact-rules l.141, I1)', () => {
  it('the control, no claim on either page: the page opened again is given the ended ride, the same state', async () => {
    const store = lastingStore();
    const first = createSaves({ door: store.door(), rules });
    await first.open();
    const sim = newRide(SEED + first.rides());
    await first.beginRun(sim.saved());
    rideOn(sim, 0, A_LITTLE);
    const state = fall(sim);
    const paid = await first.settle(ended(state));
    expect(paid.paid).toBe(true);
    const next = createSaves({ door: store.door(), rules });
    await next.open();
    const result = next.result();
    expect(result).not.toBeNull();
    expect(result!.runId).toBe(paid.receipt.run_id);
    expect(hashState(result!.state as State)).toBe(hashState(state));
  });

  it('with the browser\'s claim, as the built page is made: the page that settled is gone, and the next page, given the claim at once, is given the ended ride, the same state, its record still in the store', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    expect(a.saves.status()).toBe('saved');
    await a.begin();
    await a.ride(A_LITTLE);
    const state = fall(a.sim!);
    const paid = await a.saves.settle(ended(state));
    expect(paid.paid).toBe(true);
    // The page that settled holds its own result, and the record lies in the store.
    expect(a.saves.result()).not.toBeNull();
    expect(rideKeys(store.kept)).not.toEqual([]);
    a.tab.end();
    const b = await openPage(store.door(), web.tab());
    expect(b.saves.status()).toBe('saved');
    expect(b.saves.run()).toEqual({ kind: 'none' });
    const result = b.saves.result();
    expect(result).not.toBeNull();
    expect(result!.runId).toBe(paid.receipt.run_id);
    expect(hashState(result!.state as State)).toBe(hashState(state));
    expect(rideKeys(store.kept)).not.toEqual([]);
  });
});
