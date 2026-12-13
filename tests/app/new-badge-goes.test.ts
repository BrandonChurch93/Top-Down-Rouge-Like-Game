// ROW O3063, THE NEW THAT NEVER GOES. A FAILING TEST ALONE (no file of src is written here).
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR430 (l.553), its point (1) as LR511 (17)(ae) amends it: "a thing is
// NEW from the moment it is revealed, won or granted until it has stood whole in view once in its own place, a
// tile in its tab or a row in its list, and a focus or a tap on it counts as that; the tag keeps its place
// until that tab is left or the screen is closed"; (2) the badge "stands on the thing, on a tab that holds one
// ... and on Main's entry to that screen"; (3) "Each clears when nothing under it is new."
// src/app/save/account.ts, of the save's key `fresh`: "The save keeps the list; who shows a thing takes its id
// out."
//
// WHAT STANDS: no line of src takes an id out of `fresh` (src/app/core.ts `revealLoan` adds; the Store's
// `press` picks the thing and writes nothing). SEEN on the built page of trial/t65 48134a75 (Dec 11, 2026,
// 3:35 AM MT, wide window, real clicks, the account's `revealed` and `fresh` laid by a tool): the found
// weapon's tile brought whole into view by the wheel, pressed and picked, the tab left and come back to, the
// Store closed, the page loaded again: `fresh` held the weapon at every one of them, and NEW stood on Main and
// on the tab still.
//
// HELD HERE, by a tap alone (the rule's own word: "a tap on it counts as that"): what stands whole in view on
// the page is the page's to tell (the core knows no scroll), and is not asked here.
// The store is the save's own door of memory (as tests/app/resume-road.test.ts lays it); the found weapon is
// the Store's own first of its found kind, made NEW through the save's own door of change as `revealLoan`
// writes it. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import type { MainView } from '../../src/ui/binders/main_menu';
import { ITEMS, TABS, tabControl, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { quietField, SEED, windowOf } from './helpers';
import { MAIN, STORE, STORE_SCREEN, badges } from './main-new-badge';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const NONE = [].length;
const BACK = 'back';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** A found weapon of the Store's own list (tests/app/main-new-badge.ts takes the same). */
const FOUND = ITEMS.find((item) => item.lock.kind === 'reveal')!;
/** A tab of the Store that is not the found weapon's. */
const OTHER = TABS.find((tab) => tab !== FOUND.tab)!;

interface Page { saves: Saves; core: Core; map: Map<string, string> }
async function page(map: Map<string, string>): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField }) };
}
/** Everything asked of the store so far has been answered. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/**
 * A returning profile whose found weapon is revealed and not yet seen, in the Store on that weapon's tab, the
 * weapon pressed: a first ride ended by its own presses, the weapon made NEW in the save, the page opened
 * again, MAIN MENU, STORE, the weapon's tile. Each step of the way is held as it is walked.
 */
async function tapped(): Promise<Page> {
  const first = await page(new Map());
  expect(first.core.act(RIDE)).toBe('screen');
  first.core.step();
  for (const id of END) { first.core.act(id); first.core.step(); }
  await settled(first.saves);
  first.core.step();
  expect(first.core.screen().id).toBe(MAIN);
  await first.saves.changeAccount((draft) => { draft.revealed.push(FOUND.id); draft.fresh.push(FOUND.id); });
  await settled(first.saves);
  const at = await page(new Map(first.map));
  expect(at.saves.account().fresh).toEqual([FOUND.id]);
  expect(at.core.act(TO_MAIN)).toBe('screen');
  expect(at.core.screen().id).toBe(MAIN);
  expect((at.core.view() as MainView).fresh, 'Main is told the Store holds a new thing').toBe(true);
  expect(badges(at.core).length, 'Main draws NEW').toBeGreaterThan(NONE);
  expect(at.core.act(STORE)).toBe('screen');
  expect(at.core.screen().id).toBe(STORE_SCREEN);
  if ((at.core.view() as StoreView).tab !== FOUND.tab) expect(at.core.act(tabControl(FOUND.tab))).not.toBe('none');
  expect(badges(at.core).length, 'the Store draws NEW').toBeGreaterThan(NONE);
  expect(at.core.act(tileControl(FOUND.id)), 'the tile takes the tap').not.toBe('none');
  expect((at.core.view() as StoreView).picked).toBe(FOUND.id);
  return at;
}

describe('row O3063, LR430 (1) as LR511 (17)(ae) amends it: a thing is NEW until it is tapped once, and its tag goes when its tab is left or the screen is closed', () => {
  it('"the tag keeps its place until that tab is left": the found weapon tapped, its tab left and come back to: the Store draws no NEW, and neither the Store nor the save holds the weapon as new', async () => {
    const at = await tapped();
    expect(badges(at.core).length, 'the tag keeps its place while the tab stands').toBeGreaterThan(NONE);
    expect(at.core.act(tabControl(OTHER))).not.toBe('none');
    expect(at.core.act(tabControl(FOUND.tab))).not.toBe('none');
    expect((at.core.view() as StoreView).tab).toBe(FOUND.tab);
    expect((at.core.view() as StoreView).fresh, 'the Store holds the weapon as new no longer').not.toContain(FOUND.id);
    expect(badges(at.core).length, 'no NEW on the tile nor on its tab').toBe(NONE);
    await settled(at.saves);
    expect(at.saves.account().fresh, 'the save keeps the list').not.toContain(FOUND.id);
    expect(at.saves.account().revealed, 'the reveal is a permanent fact').toContain(FOUND.id);
  });

  it('"or the screen is closed", and (3) "Each clears when nothing under it is new": the found weapon tapped and the Store closed: Main draws no NEW, and the save holds the weapon as new no longer', async () => {
    const at = await tapped();
    expect(at.core.act(BACK)).toBe('screen');
    expect(at.core.screen().id).toBe(MAIN);
    expect((at.core.view() as MainView).fresh, 'Main is told nothing new').toBe(false);
    expect(badges(at.core).length, 'Main draws no NEW').toBe(NONE);
    await settled(at.saves);
    expect(at.saves.account().fresh).not.toContain(FOUND.id);
    expect(at.saves.account().revealed).toContain(FOUND.id);
  });

  it('"until it has stood ... once": the page opened again after the tap and the close draws NEW nowhere on Main: once seen, a thing is not NEW again', async () => {
    const at = await tapped();
    expect(at.core.act(BACK)).toBe('screen');
    await settled(at.saves);
    const again = await page(new Map(at.map));
    expect(again.saves.account().fresh).not.toContain(FOUND.id);
    expect(again.core.act(TO_MAIN)).toBe('screen');
    expect((again.core.view() as MainView).fresh).toBe(false);
    expect(badges(again.core).length).toBe(NONE);
  });
});
