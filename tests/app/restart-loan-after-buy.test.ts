// A RESTART IS A NEW RIDE: ITS LOAN IS LAID ANEW, OF THE ACCOUNT AS IT STANDS.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.67 (E1): "If not bought at Ride, add only that level's loan";
// l.75 (E5): "Before purchase, every later Ride on this reveal level lends it again; no other level lends it.
// BUY ... unlocks the item in every new run's pool, ending its entry banner and guaranteed trial on the reveal
// level. ... A saved ride retains its run pool when resumed. Do not take a second payment or grant a bonus for
// finding an already owned weapon." l.103 (G6): "Restart is a fresh ride". l.199 (I8): "a new ride uses the
// changed account" (the lead's ruling of Dec 10, 2026, 10:25 PM MT, fr3r185).
//
// tests/app/restart-uses-account.test.ts holds the ranks, the single purchases and the pool's unlocks of a
// Restart's ride and says of the loan: NOT HELD HERE. This file holds the loan (the screens and app builder's
// lend of Dec 10, 2026, 10:40 PM MT: "say what start.loan does after a found weapon is bought between").
//
// HERE, on the road of src/app/core.ts over a save, in each window of the showcase, on the first level of the
// reveal schedule (src/sim/cards/pool.ts `REVEAL_SCHEDULE`), begun by the core's own door for a level (`rideAt`):
//  - THE CONTROL: the ride is lent the level's found weapon; saved, left and taken up it is lent it still; its
//    Restart with nothing bought between is lent it again ("every later Ride on this reveal level lends it again");
//  - THE CLAUSE: the ride saved and left, the weapon bought in the Store, the ride taken up: it keeps its own
//    loan ("A saved ride retains its run pool when resumed"); its Restart begins a ride whose pool holds the
//    weapon and which is lent NOTHING (BUY ends "its entry banner and guaranteed trial on the reveal level").
// The reveal flag of the weapon is laid in the account by the save's own door (`changeAccount`), not by a hand
// played to the loan's card: the Store shows a found weapon for sale only once it is revealed
// (src/ui/binders/store.ts `stockOf`), and this file asks about the loan, not about the reveal.
// RED AT ITS MAKING on the screens and app builder's line 5cd29e73 with the two cures before it: a FAILING TEST.
// No number of the game is typed: the level and the weapon are the schedule's, the purse the save's own bound.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/pool';
import { BUY, FOUND_TAB, tabControl, tileControl } from '../../src/ui/binders/store';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const RESTART = 'run.pause.restart';
const RESTART_YES = 'run.pause.restart_btn';
const RESUME_CARD = 'resume_card';
const RESUME = 'menu.resume.resume';
const TO_STORE = 'menu.main.store';
const BUY_YES = 'menu.store.buy.confirm';
const BACK = 'back';
const MAIN = 'main_menu';
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/restart-uses-account.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
/** The first level that lends a found weapon, and the weapon. */
const REVEAL = REVEAL_SCHEDULE[0]!;
const WEAPON = String(REVEAL.weapon);

interface Page { saves: Saves; core: Core }
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
const startOf = (core: Core) => structuredClone(core.state()!.meta.start);

/** A page on a new store with a full purse and the weapon revealed, riding the reveal level with no foe on the field. */
async function riding(window: string): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => { draft.gold = RICH; draft.revealed = [WEAPON]; });
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.rideAt(String(REVEAL.level));
  core.step();
  expect(startOf(core).level, 'the ride is of the reveal level').toBe(REVEAL.level);
  expect(startOf(core).loan, 'the control: the ride is lent the level\'s found weapon').toBe(REVEAL.weapon);
  expect(startOf(core).poolUnlocks, 'and the account has not bought it').not.toContain(REVEAL.weapon);
  return { saves, core };
}
function pause(core: Core): void {
  if (core.state()!.run.pause === null) { expect(core.act('pause')).toBe('input'); core.step(); }
  expect(core.screen().id).toBe('pause');
}
async function saveAndLeave({ core, saves }: Page): Promise<void> {
  pause(core);
  await settled(saves);
  press(core, LEAVE); core.step();
  press(core, SAVE_AND_LEAVE);
  await settled(saves); core.step();
  expect(core.screen()).toEqual({ id: MAIN, moment: 'saved' });
}
function takeUp(core: Core): void {
  press(core, RESUME_CARD);
  press(core, RESUME); core.step();
  expect(core.state(), 'the saved ride is on hand').not.toBeNull();
  pause(core);
}
async function restart({ core, saves }: Page): Promise<void> {
  pause(core);
  const seed = core.state()!.meta.seed;
  press(core, RESTART); core.step();
  expect(core.screen().id).toBe('restart_confirm');
  press(core, RESTART_YES); core.step();
  await settled(saves); core.step();
  expect(core.state()!.run.end, 'a ride stands after the confirm').toBeNull();
  expect(core.state()!.meta.seed, 'of a new seed (l.103, G6)').not.toBe(seed);
  expect(startOf(core).level, 'of the same level').toBe(REVEAL.level);
}

describe.each(WINDOWS)('%s: the loan of a Restart\'s ride on a reveal level (exact rules l.67 E1, l.75 E5, l.199 I8)', (window) => {
  it('the control: nothing bought between: the ride taken up is lent the weapon still, and its Restart is lent it again', async () => {
    const at = await riding(window);
    await saveAndLeave(at);
    takeUp(at.core);
    expect(startOf(at.core).loan).toBe(REVEAL.weapon);
    await restart(at);
    expect(startOf(at.core).loan, 'E5: "Before purchase, every later Ride on this reveal level lends it again"').toBe(REVEAL.weapon);
    expect(startOf(at.core).poolUnlocks).not.toContain(REVEAL.weapon);
  });

  it('the found weapon bought between: the ride taken up keeps its loan; its Restart\'s pool holds the weapon and the ride is lent nothing', async () => {
    const at = await riding(window);
    const { core, saves } = at;
    const own = startOf(core);
    await saveAndLeave(at);
    press(core, TO_STORE);
    // The tab of the found weapons: its press answers nothing where the Store opened on it.
    expect(FOUND_TAB, 'the Store has a tab of found weapons').toBeDefined();
    core.act(tabControl(FOUND_TAB!));
    press(core, tileControl(WEAPON)); press(core, BUY); press(core, BUY_YES);
    await settled(saves);
    press(core, BACK);
    expect(core.screen().id).toBe(MAIN);
    expect(saves.account().unlocks.weapons, 'the account holds the weapon bought').toContain(WEAPON);
    takeUp(core);
    expect(startOf(core).loan, 'E5: "A saved ride retains its run pool when resumed"').toBe(own.loan);
    expect(startOf(core).poolUnlocks).toEqual(own.poolUnlocks);
    await restart(at);
    expect(startOf(core).poolUnlocks, 'E5: BUY "unlocks the item in every new run\'s pool"').toContain(REVEAL.weapon);
    expect(startOf(core).loan, 'E5: BUY ends "its entry banner and guaranteed trial on the reveal level": a weapon owned is not lent').toBeNull();
  });
});
