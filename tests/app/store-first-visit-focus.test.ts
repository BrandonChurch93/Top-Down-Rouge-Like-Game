// ROW O3079 (the keeper's order of Dec 11, 2026, 4:19 AM MT, with the fold of 4:48 AM MT): "in the Store, Confirm
// on a tab that is not the first opens it and leaves the focus on WEAPONS", and "Enter on a Store item also
// throws the focus to the first tab: ... one cause until a measure says two". A FAILING TEST ALONE: no file of
// src is touched. The row's owner is the app's builder (the lead's pm254 (ix)), whose yes was given at 4:22 AM MT.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.314: "On tabbed screens (Settings, Store, Outfitter, Codex, Pause),
// focus starts on the active tab or category rail, moves right/down into the content list or grid". The tab
// just opened IS the active tab; WEAPONS is not. And the Focus's own rule, the lead's YES of Dec 3, 2026,
// 4:12 PM MT (src/app/inputs/intents.ts `Focus.peek`): "a new moment of the same screen keeps the control if
// it still takes a press, else the first".
//
// MEASURED on the built page (floor reader 6 on main caf5e0f3, four windows; floor reader 3 on trial/t65
// 48134a75, the computer's window, by real presses of Enter, the focus read once 700 ms after each by
// `window.game.focus()`): Enter on DYES, the tab's FIRST visit: the tab opens, the focus reads
// `menu.store.tab_weapons`, and a second Enter lays WEAPONS again. Enter on the same tab at its SECOND visit:
// the focus stays on the tab. A tile the same: `menu.store.item.dye_steel`, the first visit of the moment its
// press lays: the focus on `menu.store.tab_weapons`; a tile whose moment was laid before: the focus stays.
//
// THE CAUSE AS READ (src/app/game.ts on main): a moment's layout file is asked for at its first laying and is
// not there yet (`layScreen`: "if (file === null) { stale = true; return; }"); every picture ends in
// `showScreen`, which tells the Focus the screen and `controlsNow()`; and `controlsNow()` is the empty list
// while `stale` ("The picture of the screen before stays until the new one is laid; its controls do not").
// `Focus.on` given no control stores no control; at the picture after, with the file come, it takes the
// screen's first stop: WEAPONS.
//
// WHAT THIS FILE STANDS IN FOR, said plainly: the page cannot be run here (no test of this repository imports
// src/app/game.ts). The one picture painted while the file is on its way is given to the Focus as the page
// gives it: `focus.sees(screen)`, then `focus.on(screen, [])`. All else is the real core, the real composed
// controls and the real Focus. THE FIRST CASE OF EACH WINDOW HOLDS ON MAIN: with no such picture between, the
// focus stays. A cure laid in the page alone (no empty list ever told to the Focus) would leave the two red
// cases red while the page is cured: the row is then closed by the page's measure and this file mended with it.
//
// ASKED GREEN OVER floor reader 7's head ff644a972d6ffee2861c946604ccc64ed511ef2a (the app builder's line of
// 4:22 AM MT: it "keeps the focus on the tab"; which commit cures it UNKNOWN).
//
// TURNED Dec 12, 2026 by the screens app builder, with the cure of the keeper's row O3268 (the lead's ruling
// fr7r7 of Dec 11, 2026, 7:44 PM MT: "with keys or a controller the thing in focus IS the selected thing";
// src/app/inputs/intents.ts `pickInFocus`): a tile is picked by the step of the focus that comes to it, and a
// Confirm on the tile of the thing picked is the press on BUY. So for a TILE the press measured here is that
// step: the moment it lays, the one picture while its file is on its way, and the focus after. What is held
// is what was held: the focus stays on the tile. The tabs are as they were: opened by Confirm.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { STORE } from '../../src/ui/binders/main_menu';
import { TABS, tabControl, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => name !== 'note');
const FIRST = tabControl(TABS[0]!);
const OTHERS = TABS.slice(1);
const TILE = tileControl('');

/** The Store of a new save (no gold, nothing bought), come to from Main. */
function store(window: string): Core {
  const core = makeCore(window, undefined, undefined, emptyKept());
  core.openScreen('title', 'returning_main');
  core.act('menu.title.main_menu');
  core.act(STORE);
  expect(core.screen().id, `${window}: the Store stands`).toBe('store');
  return core;
}

/** One picture of the page (src/app/game.ts `showScreen`): the Focus is told the screen and the controls that take a press now. */
function picture(core: Core, focus: Focus, fileOnItsWay = false): string | null {
  focus.sees(core.screen());
  // `controlsNow()`: the empty list while the standing moment's file has not come.
  return focus.on(core.screen(), fileOnItsWay ? [] : composed(core).controls);
}

/**
 * The focus stepped on until it stands on the control; false where a whole round does not come to it. The step
 * is Tab's (`tab`): the list's order, which comes to every stop; a step without that word is an arrow's, and on
 * the Store's grid goes by rows and never to the other column (the keeper's row O3024).
 */
function walkTo(core: Core, focus: Focus, id: string): boolean {
  const round = composed(core).controls.length + 1;
  for (let n = 0; n <= round; n += 1) {
    if (focus.peek(core.screen(), composed(core).controls) === id) return true;
    takeIntent(core, focus, composed(core).controls, { kind: 'focus', step: 1, tab: true });
  }
  return false;
}

/** Confirm on the tab: the tab opens. The moment it lays, for the telling. */
function openTab(core: Core, focus: Focus, tab: string, window: string): string {
  expect(walkTo(core, focus, tabControl(tab)), `${window}: the focus comes to ${tab}`).toBe(true);
  expect(takeIntent(core, focus, composed(core).controls, { kind: 'confirm' }), `${window}: Confirm on ${tab}`).toBe('screen');
  expect((core.view() as StoreView).tab, `${window}: the tab open`).toBe(tab);
  return String(core.screen().moment);
}

/**
 * The focus stepped on until it stands on the control. The moment that stood before the step that came to it;
 * null where the focus stood on it with no step, or a whole round does not come to it.
 */
function comeTo(core: Core, focus: Focus, id: string): string | null {
  const round = composed(core).controls.length + 1;
  let before: string | null = null;
  for (let n = 0; n <= round; n += 1) {
    if (focus.peek(core.screen(), composed(core).controls) === id) return before;
    before = String(core.screen().moment);
    takeIntent(core, focus, composed(core).controls, { kind: 'focus', step: 1 });
  }
  return null;
}

/**
 * The first tile of the open tab that lays another moment of the Store as the focus comes to it by steps (the
 * thing in focus is the thing picked: src/app/inputs/intents.ts `pickInFocus`), by a trial on a core of its
 * own; null where none does.
 */
function tileThatTurns(window: string, tab: string): string | null {
  const tiles = (() => { const core = store(window); openTab(core, new Focus(), tab, window); return composed(core).controls.filter((c) => c.enabled && c.id.startsWith(TILE)).map((c) => c.id); })();
  for (const id of [...new Set(tiles)]) {
    const core = store(window);
    const focus = new Focus();
    picture(core, focus);
    openTab(core, focus, tab, window);
    picture(core, focus);
    const before = comeTo(core, focus, id);
    if (before !== null && core.screen().id === 'store' && core.screen().moment !== before && composed(core).controls.some((c) => c.id === id && c.enabled)) return id;
  }
  return null;
}

describe.each(WINDOWS)('O3079, %s: the Store, the keys\' focus after Confirm on a tab and after a tile is picked', (window) => {
  it('HOLDS ON MAIN: the new moment laid at once (its file held): the focus stays on each tab pressed, and on a tile picked', () => {
    for (const tab of OTHERS) {
      const core = store(window);
      const focus = new Focus();
      expect(picture(core, focus), 'the first focus of the Store').toBe(FIRST);
      openTab(core, focus, tab, window);
      expect(picture(core, focus), `${tab}: the focus after Confirm`).toBe(tabControl(tab));
    }
    const tab = OTHERS.find((t) => tileThatTurns(window, t) !== null);
    expect(tab, 'a tab with a tile whose pick lays another moment').toBeDefined();
    const tile = tileThatTurns(window, tab!)!;
    const core = store(window);
    const focus = new Focus();
    picture(core, focus);
    openTab(core, focus, tab!, window);
    picture(core, focus);
    expect(walkTo(core, focus, tile), `the focus comes to ${tile}`).toBe(true);
    expect(picture(core, focus), `${tile}: the focus after the tile is picked`).toBe(tile);
  });

  it('a tab that is not the first, at its first visit (one picture while its file is on its way): the focus is on the tab opened, not on the first tab', () => {
    const thrown: string[] = [];
    for (const tab of OTHERS) {
      const core = store(window);
      const focus = new Focus();
      expect(picture(core, focus), 'the first focus of the Store').toBe(FIRST);
      const moment = openTab(core, focus, tab, window);
      picture(core, focus, true);
      const after = picture(core, focus);
      if (after !== tabControl(tab)) thrown.push(`${tab} (store/${moment}): the focus on ${after}`);
    }
    console.log(`O3079 ${window}: ${OTHERS.length} tabs opened at their first visit, ${thrown.length} left the focus elsewhere${thrown.length > 0 ? `: ${thrown.join('; ')}` : ''}`);
    expect(thrown, 'GAME-PLAN-settings.md l.314: "focus starts on the active tab"').toEqual([]);
  });

  it('a tile whose pick lays a moment at its first visit (one picture while its file is on its way): the focus stays on the tile', () => {
    const tab = OTHERS.find((t) => tileThatTurns(window, t) !== null);
    expect(tab, 'a tab with a tile whose pick lays another moment').toBeDefined();
    const tile = tileThatTurns(window, tab!)!;
    const core = store(window);
    const focus = new Focus();
    picture(core, focus);
    openTab(core, focus, tab!, window);
    // The tab's own moment has come before the tile is walked to: the tile's press alone is measured.
    picture(core, focus);
    const before = comeTo(core, focus, tile);
    expect(focus.peek(core.screen(), composed(core).controls), `the focus comes to ${tile}`).toBe(tile);
    expect(before, 'a step brought the focus to the tile').not.toBeNull();
    expect((core.view() as StoreView).picked, 'the tile the focus came to is the thing picked').toBe(tile.slice(TILE.length));
    expect(core.screen().moment, 'the pick laid another moment').not.toBe(before);
    picture(core, focus, true);
    const after = picture(core, focus);
    console.log(`O3079 ${window}: the focus come to ${tile} (tab ${tab}; store/${before} -> store/${core.screen().moment}): the focus on ${after}`);
    expect(after, 'the lead\'s YES of Dec 3, 2026, 4:12 PM MT: "a new moment of the same screen keeps the control if it still takes a press"').toBe(tile);
  });
});
