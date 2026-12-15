// ROW O3063, THE ROADS OF THE NEW THING SEEN (the cure's own edges; the row's red is
// tests/app/new-badge-goes.test.ts, the floor reader's, and is not changed here).
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR430 (l.553), its point (1) as LR511 (17)(ae) amends it: "a focus or a
// tap on it counts as that"; (3) "Each clears when nothing under it is new." game-plan/GAME-PLAN-exact-rules.md
// l.129, H6: a page that reads only writes nothing.
//
// HELD HERE, three roads the red does not walk (asked by the owner of src/app/core.ts, the app's builder, at
// his read of the cure, Dec 12, 2026, 11:21 AM MT):
//   1. THE KEYS AND THE CONTROLLER: the focus that comes to the tile takes the road of the tap (one branch: the
//      Store's `press`, through `takeIntent`), so the thing is new no longer in the Store and in the save; a
//      Confirm on the tile is taken and leaves all of it as the focus left it.
//      THIS CLAUSE WAS TURNED on Dec 14, 2026 (the lead's lb295 (3), the second of its three; floor reader 5's
//      word of 8:54 AM MT). It held that the Confirm on the tile in focus did the deed and, as its control, that
//      under a focus resting on the tile the weapon was new still. It rests now on game-plan/rulings/LR511.md
//      l.174, (17)(ae), "a focus or a tap on it counts as that", and on the lead's ruling fr7r7 as
//      src/app/inputs/intents.ts builds it (`pickInFocus`: the tile the focus comes to by a step is pressed as a
//      tap presses it). The control stands where it can still fail: at every stop before the tile.
//   2. A PAGE THAT READS ONLY: the tap is answered (the tile is picked), and nothing is written: the page's
//      own account, the other page's, and every text of the store stand as they stood.
//   3. A PAGE WITHOUT A SAVE (the account kept in memory): the tap is answered and Main is told nothing new.
// HELD HERE TOO, THE MARKS ABOVE THE TILE (the lead's pr343 (3) of Dec 14, 2026, dealt as its (b) by the sandbox
// prober at 9:15 AM MT: what the focus does is asked after the focus alone, with no Confirm and no tap on the
// tile, of the marks above it too, where nothing else under them is new; game-plan/LEAD-RULINGS.md LR430 (3),
// "Each clears when nothing under it is new."). The account is the one kept in memory, where the found weapon
// is the one new thing by its making (tests/app/main-new-badge.ts, ACCOUNTS.fresh):
//   4. MAIN'S MARK: the focus has come to the tile, Back is pressed: Main is told the Store holds nothing new
//      and draws no NEW. Its control: Main of the same account draws the NEW where the Store was never opened.
//   5. THE TAB'S MARK, as far as the game does it today (the lead's pr345 (3) of Dec 14, 2026): the focus has
//      come to the tile; the tab is left by the tabs' own controls and stands again: no NEW lies on its
//      control. Its controls: before the walk a NEW stands above the tile, and one lies on the tab's control.
//      That the tab's NEW is gone at the focus alone, the tab still standing, is the plan's too (pr345 (1))
//      and waits as the failing test of row O3937; nothing here asks that it stays while the tab stands.
// NOT HELD of the marks: the tag on the tile itself, which keeps its place until the tab is left (pr343 (3)).
// NOT HELD HERE: a thing that stood whole in view and was not pressed (the cure does not do it; the keeper's row
// names it), and a focus that rests on a tile where it first landed as the screen opened and came by no step
// (src/app/inputs/intents.ts, `tileIn`: "NOT HERE: where the focus first lands as a screen opens").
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
import { ACCOUNTS, MAIN, STORE, STORE_SCREEN, badges } from './main-new-badge';
import { lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const BACK = 'back';
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const WINDOW = 'wide';
/** A found weapon of the Store's own list (tests/app/main-new-badge.ts takes the same). */
const FOUND = ITEMS.find((item) => item.lock.kind === 'reveal')!;
const TILE = tileControl(FOUND.id);
const NONE = [].length;
/** A tab of the Store that is not the found weapon's: where its tab is left to. */
const AWAY = ITEMS.find((item) => item.tab !== FOUND.tab)!.tab;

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
/**
 * The focus walked to the found weapon's tile by steps alone, a stop a step, no further than once round the
 * screen's controls, as the first case walks it: no Confirm and no tap on the tile.
 */
function focusToTile(core: Core): void {
  const focus = new Focus();
  const controls = () => composed(core).controls;
  let left = controls().length;
  while (focus.peek(core.screen(), controls()) !== TILE && left > NONE) {
    takeIntent(core, focus, controls(), { kind: 'focus', step: 1 });
    left -= 1;
  }
  expect(focus.peek(core.screen(), controls()), 'the focus reaches the tile').toBe(TILE);
  expect((core.view() as StoreView).picked, 'the thing in focus is the thing picked').toBe(FOUND.id);
  expect((core.view() as StoreView).fresh, 'by the focus alone the Store holds the weapon as new no longer').not.toContain(FOUND.id);
}
/**
 * The NEW the Store draws above the found weapon's tile: each place the badge's word stands with its foot at
 * the tile's top or higher. The tile's own tag stands inside the tile and is none of them.
 */
function above(core: Core): ReturnType<typeof badges> {
  const tile = composed(core).controls.find((control) => control.id === TILE);
  expect(tile, 'the found weapon\'s tile is a control of the Store').toBeDefined();
  return badges(core).filter((badge) => badge.rect.y + badge.rect.height <= tile!.drawn.y);
}
/**
 * The NEW the Store draws on the found weapon's tab, by the tab's own control: each place the badge's word
 * stands with a part of its box on the box of that control.
 */
function onTab(core: Core): ReturnType<typeof badges> {
  const tab = composed(core).controls.find((control) => control.id === tabControl(FOUND.tab));
  expect(tab, 'the found weapon\'s tab is a control of the Store').toBeDefined();
  const { x, y, width, height } = tab!.drawn;
  return badges(core).filter((badge) => badge.rect.x < x + width && badge.rect.x + badge.rect.width > x && badge.rect.y < y + height && badge.rect.y + badge.rect.height > y);
}

describe('row O3063, the roads of the new thing seen (LR430 (1) as LR511 (17)(ae) amends it; exact-rules l.129, H6)', () => {
  it('the keys and the controller: the focus that comes to the tile takes the road of the tap: the weapon is picked, and neither the Store nor the save holds it as new; a Confirm on the tile is taken and undoes none of it', async () => {
    const saves = createSaves({ door: memoryDoor(await returning()) });
    await saves.open();
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, modules: quietField });
    toStore(core);
    const focus = new Focus();
    const controls = () => composed(core).controls;
    // The focus walked to the tile, a stop a step, no further than once round the screen's controls.
    // THE CONTROL, at every stop before the tile: the focus has not come to the weapon, and it is new still.
    const round = controls().length;
    let left = round;
    while (focus.peek(core.screen(), controls()) !== TILE && left > [].length) {
      expect((core.view() as StoreView).fresh, 'the focus has not come to the tile: the weapon is new still').toContain(FOUND.id);
      takeIntent(core, focus, controls(), { kind: 'focus', step: 1 });
      left -= 1;
    }
    expect(focus.peek(core.screen(), controls()), 'the focus reaches the tile').toBe(TILE);
    expect(left, 'the walk made a stop at least before the tile: the control was asked').toBeLessThan(round);
    // THE FOCUS THAT HAS COME TO THE TILE COUNTS ((17)(ae)), by the road of the tap (fr7r7): asked before any Confirm.
    expect((core.view() as StoreView).picked, 'the thing in focus is the thing picked').toBe(FOUND.id);
    expect((core.view() as StoreView).fresh, 'a focus that has come to the tile counts: the Store holds the weapon as new no longer').not.toContain(FOUND.id);
    await settled(saves);
    expect(saves.account().fresh, 'the save keeps the list, by the focus alone').not.toContain(FOUND.id);
    expect(saves.account().revealed, 'the reveal is a permanent fact, under the focus too').toContain(FOUND.id);
    // THE CONFIRM ON THE TILE: taken, and it opens nothing over the Store and undoes nothing of what the focus did.
    expect(takeIntent(core, focus, controls(), { kind: 'confirm' }), 'the tile takes the Confirm').not.toBe('none');
    expect((core.view() as StoreView).picked).toBe(FOUND.id);
    // WHAT THE THREE BELOW ASK NOW (the lead's pr342 (1)): that the Confirm does not bring the NEW back. They can
    // no longer fail on the Confirm alone: the focus has done the deed, asked above before the Confirm.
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

  it('the marks above the tile, Main\'s: the focus alone has come to the tile, with no Confirm and no tap on it, and nothing else is new: back on Main the Store is told to hold nothing new, and Main draws no NEW', () => {
    // THE CONTROL: Main of the same account, where the Store was never opened, draws the NEW.
    const unopened = makeCore(WINDOW, undefined, undefined, ACCOUNTS.fresh);
    unopened.openScreen('title', 'returning_main');
    expect(unopened.act(TO_MAIN)).toBe('screen');
    expect(unopened.screen().id).toBe(MAIN);
    expect(badges(unopened).length, 'the weapon is not seen: Main draws the NEW').toBeGreaterThan(NONE);
    const core = makeCore(WINDOW, undefined, undefined, ACCOUNTS.fresh);
    core.openScreen('title', 'returning_main');
    toStore(core);
    expect((core.view() as StoreView).fresh, 'nothing else under the marks is new').toEqual([FOUND.id]);
    focusToTile(core);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN);
    expect((core.view() as MainView).fresh, 'Main is told nothing new, by the focus alone').toBe(false);
    expect(badges(core), 'Main draws no NEW').toEqual([]);
  });

  it('the marks above the tile, the tab\'s: the focus alone has come to the tile, with no Confirm and no tap on it, and nothing else under the tab is new: once the tab is left no NEW lies on it', () => {
    const core = makeCore(WINDOW, undefined, undefined, ACCOUNTS.fresh);
    core.openScreen('title', 'returning_main');
    toStore(core);
    expect((core.view() as StoreView).fresh, 'nothing else under the marks is new').toEqual([FOUND.id]);
    // THE CONTROL: while the weapon is new a NEW stands above its tile, the tab's.
    expect(above(core).length, 'the weapon is not seen: its tab wears the NEW').toBeGreaterThan(NONE);
    expect(onTab(core).length, 'the weapon is not seen: the NEW lies on its tab\'s own control').toBeGreaterThan(NONE);
    focusToTile(core);
    expect((core.view() as StoreView).tab, 'the tab still stands').toBe(FOUND.tab);
    // ROW O3937 holds the stricter expect as its failing test (the lead's pr345 (1), (2)): no NEW on the tab here already.
    // THE TAB IS LEFT, by the tabs' own controls, and stands again: true by both readings (pr345 (3)).
    expect(core.act(tabControl(AWAY)), 'another tab takes the press').not.toBe('none');
    expect((core.view() as StoreView).tab, 'the found weapon\'s tab is left').toBe(AWAY);
    expect(core.act(tabControl(FOUND.tab)), 'the found weapon\'s tab takes the press').not.toBe('none');
    expect((core.view() as StoreView).tab, 'the tab stands again').toBe(FOUND.tab);
    expect(onTab(core), 'the tab was left and nothing under it is new: no NEW lies on it').toEqual([]);
  });
});
