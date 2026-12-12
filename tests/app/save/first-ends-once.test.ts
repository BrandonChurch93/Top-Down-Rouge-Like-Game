// THE FIRST LEAVE, THE FIRST DEFEAT AND THE FIRST VICTORY OF A NEW SAVE: EACH SETTLES ONCE (the keeper's LOT UG,
// clause 4: "the first Leave, the first Defeat and the first Victory of that save: each settles once"). A
// FINDER'S FILE: tests alone, no file of src.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.127 (H5): "Settle a run with a single durable receipt keyed by
// run ID"; "Commit the receipt, wallet, tallies, result, unlocks and active-run removal together before the
// fly-in or banked result appears"; "Closing on an already banked result never offers that run under Resume or
// repeats its gold, reveal or achievement entries"; l.103 (G6): "Save and leave writes the current paused
// checkpoint and opens Main without banking or ending anything".
//
// WHAT MAIN'S TESTS ALREADY HOLD, AND THIS FILE DOES NOT ASK AGAIN:
//  - THE FIRST LEAVE BY SAVE AND LEAVE: tests/app/resume-road.test.ts l.160 (nothing banked, nothing ended, no
//    receipt, the ride in the store as it stood under Pause) and l.184 (a page opened again shows the card);
//  - THE FIRST LEAVE BY END THE RUN: tests/app/save-wiring.test.ts l.84 (settled once: one receipt of the level,
//    the route and the mount ridden, the wallet the gold banked, no ride left; the page opened again is the
//    returning profile's, with the same receipts);
//  - A DEFEAT'S RETRY: tests/app/save-wiring.test.ts l.109 (one receipt, and another ride of the profile begins);
//  - A LEVEL WON: tests/app/save-wiring.test.ts l.149 (cleared in the account once, its gold in the wallet), in
//    the page that won it;
//  - THE SAVE'S OWN HALF: tests/app/save/saves.test.ts l.130 (a ride settled is never offered again and never
//    paid twice, though its record was still in the store when the page ended) and l.151 (a page ended after the
//    last checkpoint and before the settlement settles once from the ride taken up).
//
// WHAT THIS FILE ADDS, on the app's own page over the save, a profile that never rode:
//  1. THE FIRST DEFEAT, a real death on the REAL field, and the tab closed ON the Defeat: launch after launch
//     the wallet holds the receipt's gold once, the one receipt stands as it was written, and no ride is offered.
//  2. THE FIRST VICTORY, the first level ridden whole on a quiet field, and the tab closed ON the Victory:
//     launch after launch the wallet holds the receipt's gold once, the level is cleared once, and no ride is
//     offered.
//  3. END THE RUN'S CONFIRM PRESSED TWICE BEFORE A FRAME: one receipt, the wallet its gold once.
//
// NOT ASKED HERE, AND NAMED: what the launch after a result left open SHOWS (l.141, I1: "If a result was left
// open with no active ride, reopening returns to the saved result or unresolved presentation as in H5"). The
// build opens the returning profile's Title there (MEASURED Dec 12, 2026, after the first Defeat and after the
// first plain Victory). That is the keeper's row O2973 (work/OWED.md), ruled a fault by the lead; its failing
// test is its finder's and none is written here. This file asks only that nothing is paid or offered twice.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS: a new player dies or wins the first level, the tab is closed on the
// result, and on coming back the gold of that ride is there twice, or not at all, or the ended ride is offered
// under Resume.
// No number, name or word of the game is typed here: the controls and screens are the code's own names.
import '../../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { landCode } from '../../../src/app/save/index';
import type { Saves } from '../../../src/app/save/index';
import { firstRideStart } from '../../../src/sim/index';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { RESUME_CARD } from '../../../src/ui/binders/main_menu';
import { screens as RESULTS } from '../../../src/ui/binders/results';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';
import { composed, quietField, SEED, toDefeat, windowOf } from '../helpers';
import { STRETCH, lastingStore } from './kit';
import { browser, openPage } from './web';
import type { Page, Web } from './web';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const END = 'run.pause.leave_end_btn';
/** The results' two screens, in the binder's own order (src/ui/binders/results.ts, `screens`). */
const [VICTORY, DEFEAT] = RESULTS;
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** Everything asked of the store so far has been answered (tests/app/resume-road.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

interface At { store: ReturnType<typeof lastingStore>; web: Web; page: Page; core: Core }
async function launch(on?: At, quiet = false): Promise<At> {
  const store = on?.store ?? lastingStore();
  const web = on?.web ?? browser();
  const page = await openPage(store.door(), web.tab());
  return { store, web, page, core: createCore({ window: windowOf('wide'), seed: SEED, saves: page.saves, ...(quiet ? { modules: quietField } : {}) }) };
}
/** One step of a player who stands still and takes the first card of any hand that opens. */
function stepOn(core: Core): void {
  const run = core.state()!.run;
  if (run.overlay !== null && run.gateTick >= run.overlay.inputFrom) {
    const first = live(core)[0];
    if (first !== undefined) core.act(first);
  }
  core.step();
}
/** What the account holds of the settled ride. */
const paid = (saves: Saves): { gold: number; receipts: unknown; clears: unknown } => structuredClone({ gold: saves.account().gold, receipts: saves.account().receipts, clears: saves.account().clears });
/** The tab closed on the result, and launch after launch: what was paid stands once, and no ride is offered. */
async function launchedAgain(at: At, was: ReturnType<typeof paid>): Promise<void> {
  await settled(at.page.saves);
  at.page.tab.end();
  let on = at;
  // Two launches: the second reads what the first left.
  for (const _launch of RESULTS) {
    const again = await launch(on);
    on = again;
    expect(again.page.saves.local()).toBe('loaded');
    expect(paid(again.page.saves), 'what was paid stands once').toEqual(was);
    expect(again.page.saves.run().kind, 'no ride is offered').toBe('none');
    expect(again.page.saves.canResume()).toBe(false);
    expect(again.page.saves.rides()).toBe(emptyKept().rides + 1);
    expect(again.core.banner()).toBeNull();
    expect(again.core.act(TO_MAIN)).toBe('screen');
    expect(live(again.core), 'Main holds no Resume card').not.toContain(RESUME_CARD);
    await settled(again.page.saves);
    expect(paid(again.page.saves)).toEqual(was);
    again.page.tab.end();
  }
}

describe('LOT UG (4): the first Leave, the first Defeat and the first Victory of a new save each settle once', () => {
  it('the first Defeat, a real death on the real field, the tab closed on the Defeat: launch after launch the wallet holds the receipt\'s gold once, the receipt stands, and no ride is offered', async () => {
    const at = await launch();
    expect(at.core.act(RIDE)).toBe('screen');
    while ((at.core.state()!.clock.tick < STRETCH || at.core.state()!.run.overlay !== null) && at.core.state()!.run.end === null) stepOn(at.core);
    toDefeat(at.core);
    expect(at.core.screen().id).toBe(DEFEAT);
    const end = at.core.state()!.run.end!;
    const receipts = Object.values(at.page.saves.account().receipts);
    expect(receipts.map((r) => [r.route, r.gold])).toEqual([[end.route, end.bankedGold]]);
    expect(at.page.saves.account().gold).toBe(emptyKept().gold + end.bankedGold);
    expect(end.bankedGold, 'the Defeat pays something, so that a second paying would show').toBeGreaterThan(0);
    // The result stands a while: nothing more is paid.
    const was = paid(at.page.saves);
    for (let n = 0; n < STRETCH; n += 1) at.core.step();
    expect(paid(at.page.saves)).toEqual(was);
    await launchedAgain(at, was);
  });

  it('the first Victory, the first level ridden whole, the tab closed on the Victory: launch after launch the wallet holds the receipt\'s gold once, the level is cleared once, and no ride is offered', async () => {
    const at = await launch(undefined, true);
    expect(at.core.act(RIDE)).toBe('screen');
    const level = at.core.data.level(firstRideStart().level);
    const limit = level.lengthS * at.core.data.stepHz * 2;
    for (let n = 0; at.core.state()!.run.end === null && n < limit; n += 1) if (!at.core.step()) break;
    expect(at.core.screen().id).toBe(VICTORY);
    const state = at.core.state()!;
    const end = state.run.end!;
    const receipts = Object.values(at.page.saves.account().receipts);
    expect(receipts.map((r) => [r.route, r.gold])).toEqual([[end.route, end.bankedGold]]);
    expect(at.page.saves.account().gold).toBe(emptyKept().gold + end.bankedGold);
    expect(end.bankedGold).toBeGreaterThan(0);
    expect(at.page.saves.account().clears).toEqual({ [landCode(state.meta.level.land)!]: [state.meta.level.level] });
    const was = paid(at.page.saves);
    for (let n = 0; n < STRETCH; n += 1) at.core.step();
    expect(paid(at.page.saves)).toEqual(was);
    await launchedAgain(at, was);
  });

  it('the first Leave by End the run, its confirm pressed twice before a frame: one receipt, and the wallet its gold once, in the page and in the page opened again', async () => {
    const at = await launch();
    expect(at.core.act(RIDE)).toBe('screen');
    while ((at.core.state()!.clock.tick < STRETCH || at.core.state()!.run.overlay !== null) && at.core.state()!.run.end === null) stepOn(at.core);
    expect(at.core.state()!.run.end, 'the rider lives').toBeNull();
    for (const id of [PAUSE, LEAVE, END]) {
      expect(at.core.act(id), id).toBe('input');
      at.core.step();
    }
    // The confirm, and the same press again before any step.
    expect(at.core.act(END)).toBe('input');
    at.core.act(END);
    at.core.step();
    at.core.act(END);
    at.core.step();
    await settled(at.page.saves);
    expect(at.core.state(), 'no ride stands').toBeNull();
    const receipts = Object.values(at.page.saves.account().receipts);
    expect(receipts, 'one receipt').toHaveLength(1);
    // End the run keeps no bonus (game-plan/SCREENS-run.md: "No survival or clear bonuses"): where its gold is none the count
    // of receipts is what this test holds, and the wallet is asked all the same.
    expect(at.page.saves.account().gold).toBe(emptyKept().gold + receipts[0]!.gold);
    expect(at.page.saves.hasRun()).toBe(false);
    await launchedAgain(at, paid(at.page.saves));
  });
});
