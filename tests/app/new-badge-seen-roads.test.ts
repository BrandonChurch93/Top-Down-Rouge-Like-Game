// ROW O3063, THE ROADS OF THE NEW THING SEEN (the cure's own edges; the row's red is
// tests/app/new-badge-goes.test.ts, the floor reader's, and is not changed here).
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR430 (l.553), its point (1) as LR511 (17)(ae) amends it: "a focus or a
// tap on it counts as that"; (3) "Each clears when nothing under it is new." game-plan/GAME-PLAN-exact-rules.md
// l.129, H6: a page that reads only writes nothing.
//
// HELD HERE, three roads the red does not walk (asked by the owner of src/app/core.ts, the app's builder, at
// his read of the cure, Dec 12, 2026, 11:21 AM MT):
//   1. THE KEYS AND THE CONTROLLER: a Confirm on the tile in focus takes the road of the tap (one branch: the
//      Store's `press`, through `takeIntent`), so the thing is new no longer in the Store and in the save.
//   2. A PAGE THAT READS ONLY: the tap is answered (the tile is picked), and nothing is written: the page's
//      own account, the other page's, and every text of the store stand as they stood.
//   3. A PAGE WITHOUT A SAVE (the account kept in memory): the tap is answered and Main is told nothing new.
// NOT HELD HERE: a thing that stood whole in view and was not pressed, and a focus that only rests on a tile
// (the cure does neither; the keeper's row names them).
// The found weapon is the Store's own first of its found kind; the accounts are the ones
// tests/app/main-new-badge.ts lays. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import type { MainView } from '../../src/ui/binders/main_menu';
import { ITEMS, tabControl, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, quietField, SEED, windowOf } from './helpers';
import { ACCOUNTS, MAIN, STORE, STORE_SCREEN } from './main-new-badge';
import { lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const BACK = 'back';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const WINDOW = 'wide';
/** A found weapon of the Store's own list (tests/app/main-new-badge.ts takes the same). */
const FOUND = ITEMS.find((item) => item.lock.kind === 'reveal')!;
const TILE = tileControl(FOUND.id);

/** Everything asked of the store so far has been answered. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/**
 * The store of a returning profile whose found weapon is revealed and not yet seen: a first ride ended by its
 * own presses, the weapon made NEW through the save's own door of change (as tests/app/new-badge-goes.test.ts
 * makes it).
 */
async function returning(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField });
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  await settled(saves);
  core.step();
  expect(core.screen().id).toBe(MAIN);
  await saves.changeAccount((draft) => { draft.revealed.push(FOUND.id); draft.fresh.push(FOUND.id); });
  await settled(saves);
  return map;
}
/** From the Title to the Store on the found weapon's tab, the weapon still new there. */
function toStore(core: Core): void {
  expect(core.act(TO_MAIN)).toBe('screen');
  expect(core.screen().id).toBe(MAIN);
  expect((core.view() as MainView).fresh, 'Main is told the Store holds a new thing').toBe(true);
  expect(core.act(STORE)).toBe('screen');
  expect(core.screen().id).toBe(STORE_SCREEN);
  if ((core.view() as StoreView).tab !== FOUND.tab) expect(core.act(tabControl(FOUND.tab))).not.toBe('none');
  expect((core.view() as StoreView).fresh).toContain(FOUND.id);
}

describe('row O3063, the roads of the new thing seen (LR430 (1) as LR511 (17)(ae) amends it; exact-rules l.129, H6)', () => {
  it('the keys and the controller: a Confirm on the tile in focus takes the road of the tap: the weapon is picked, and neither the Store nor the save holds it as new', async () => {
    const saves = createSaves({ door: memoryDoor(await returning()) });
    await saves.open();
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField });
    toStore(core);
    const focus = new Focus();
    const controls = () => composed(core).controls;
    // The focus walked to the tile, a stop a step, no further than once round the screen's controls.
    let left = controls().length;
    while (focus.peek(core.screen(), controls()) !== TILE && left > [].length) { takeIntent(core, focus, controls(), { kind: 'focus', step: 1 }); left -= 1; }
    expect(focus.peek(core.screen(), controls()), 'the focus reaches the tile').toBe(TILE);
    expect((core.view() as StoreView).fresh, 'a focus that rests on the tile is not held here: the weapon is new still').toContain(FOUND.id);
    expect(takeIntent(core, focus, controls(), { kind: 'confirm' }), 'the tile takes the Confirm').not.toBe('none');
    expect((core.view() as StoreView).picked).toBe(FOUND.id);
    expect((core.view() as StoreView).fresh, 'the Store holds the weapon as new no longer').not.toContain(FOUND.id);
    await settled(saves);
    expect(saves.account().fresh, 'the save keeps the list').not.toContain(FOUND.id);
    expect(saves.account().revealed, 'the reveal is a permanent fact').toContain(FOUND.id);
  });

  it('a page that reads only: the tap on the tile is answered and nothing is written: its account, the other page\'s and every text of the store stand as they stood', async () => {
    const store = lastingStore();
    for (const [key, text] of await returning()) store.kept.set(key, text);
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: a.saves, modules: quietField });
    toStore(core);
    const b = await openPage(store.door(), web.tab());
    expect((await within(b.saves.takeOver())).status).toBe('saved');
    expect(a.saves.status(), 'the first page reads only').toBe('elsewhere');
    await settled(b.saves);
    const before = [...store.kept];
    expect(core.screen().id, 'the Store stands on the page that reads only').toBe(STORE_SCREEN);
    expect(core.act(TILE), 'the tile takes the tap').not.toBe('none');
    expect((core.view() as StoreView).picked).toBe(FOUND.id);
    await settled(a.saves);
    await settled(b.saves);
    expect(a.saves.account().fresh, 'the page that reads only changes nothing of its account').toContain(FOUND.id);
    expect(b.saves.account().fresh, 'nor of the page that writes').toContain(FOUND.id);
    expect([...store.kept], 'no text of the store is written').toEqual(before);
  });

  it('a page without a save, the account kept in memory: the tap is answered, the Store holds the weapon as new no longer, and Main is told nothing new', () => {
    const core = makeCore(WINDOW, undefined, undefined, ACCOUNTS.fresh);
    core.openScreen('title', 'returning_main');
    toStore(core);
    expect(core.act(TILE), 'the tile takes the tap').not.toBe('none');
    expect((core.view() as StoreView).picked).toBe(FOUND.id);
    expect((core.view() as StoreView).fresh).not.toContain(FOUND.id);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN);
    expect((core.view() as MainView).fresh, 'Main is told nothing new').toBe(false);
  });
});
