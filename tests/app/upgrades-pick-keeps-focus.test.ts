// ROW O3050 (the keeper's list, rev 298; the lead's pm247 of Dec 11, 2026, 2:53 AM MT, as the row gives it): "The
// SEEN of floor reader 6, Enter on an Upgrades row: A ROW, low, a find with no plan line, the app builders". The
// row's head: "on the Upgrades, with the focus on a row, Enter picks the row and the focus then stands on the
// first row, many presses from BUY". A FAILING TEST ALONE: no file of src is touched. The row's owner is the
// app's builder, whose yes was asked in one line at 10:30 AM MT, Dec 11, and not waited on (the lead's fr3h).
//
// WHAT IS ASKED, and by which line: no line of the plan names the Upgrades' focus, by the lead's own word on
// the row. The line held here is the Focus's own rule, the lead's YES of Dec 3, 2026, 4:12 PM MT
// (src/app/inputs/intents.ts `Focus.peek`): "a new moment of the same screen keeps the control if it still
// takes a press, else the first". A row of the Upgrades still takes a press after it is picked: so the focus
// stays on the row pressed.
//
// THE CAUSE AS READ (main 567ee9a4): a row's press is `stay` with a new `selected`
// (src/ui/binders/upgrades.ts `press`), and the moment of the screen changes only where the form of the detail
// card changes (`momentOf`: a rank the wallet pays, one it does not, a rank at its cap, a single purchase). A
// moment's layout file is asked for at its first laying and is not there yet (src/app/game.ts: "if (file ===
// null) { stale = true; return; }"); `controlsNow()` is the empty list while `stale`; the Focus told no
// control stores none, and at the picture after takes the screen's first stop: the first row. ONE CAUSE with
// row O3079 (the Store; tests/app/store-first-visit-focus.test.ts on a6321b9b, a head that is not main) and,
// by floor reader 8's read, with row O3099 (the Land view): a cure of that line of the page or of the Focus
// should turn all three.
//
// WHAT THIS FILE STANDS IN FOR, said plainly: the page cannot be run here (no test of this repository imports
// src/app/game.ts). The one picture painted while the file is on its way is given to the Focus as the page
// gives it: `focus.sees(screen)`, then `focus.on(screen, [])`. All else is the real core, the real composed
// controls and the real Focus. THE FIRST CASE OF EACH WINDOW HOLDS ON MAIN: with no such picture between, the
// focus stays on every row pressed. A cure laid in the page alone (no empty list ever told to the Focus) would
// leave the red case red while the page is cured: the row is then closed by the page's measure and this file
// mended with it.
//
// TURNED Dec 12, 2026 by the screens app builder, with the cure of the keeper's row O3264 (the lead's ruling
// fr7r7 of Dec 11, 2026, 7:44 PM MT: "with keys or a controller the thing in focus IS the selected thing";
// src/app/inputs/intents.ts `pickInFocus`): a row is picked by the step of the focus that comes to it, and a
// Confirm on the row picked is the press on BUY. So the press measured here is that step: the moment it lays,
// the one picture while its file is on its way, and the focus after. What is held is what was held: the focus
// stays on the row picked. The first row is left out: the focus stands on it as the Upgrades open and no step
// comes to it.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { UPGRADES } from '../../src/ui/binders/main_menu';
import { KINDS, SINGLES, newSaveView, priceOf, rowControl } from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => name !== 'note');
const ROWS = [...KINDS.map((k) => k.id), ...SINGLES];

/** The least price a first rank asks: a wallet that holds it pays some rows and not the others, where the prices differ. */
const LEAST = Math.min(...KINDS.map((k) => priceOf(newSaveView(), k.id) ?? Infinity));

/** The two wallets: a new save's, which pays nothing; and one that pays the cheapest first rank alone. */
const WALLETS: readonly { name: string; account: () => Kept }[] = [
  { name: 'a new save, no gold', account: () => emptyKept() },
  { name: `a wallet of ${LEAST}, the least first rank`, account: () => ({ ...emptyKept(), gold: LEAST }) },
];

/** The Upgrades of the account, come to from Main. */
function forge(window: string, account: Kept): Core {
  const core = makeCore(window, undefined, undefined, account);
  core.openScreen('title', 'returning_main');
  core.act('menu.title.main_menu');
  core.act(UPGRADES);
  expect(core.screen().id, `${window}: the Upgrades stand`).toBe('upgrades');
  return core;
}

/** One picture of the page (src/app/game.ts `showScreen`): the Focus is told the screen and the controls that take a press now. */
function picture(core: Core, focus: Focus, fileOnItsWay = false): string | null {
  focus.sees(core.screen());
  // `controlsNow()`: the empty list while the standing moment's file has not come.
  return focus.on(core.screen(), fileOnItsWay ? [] : composed(core).controls);
}

/** The rows that take a press on the Upgrades of the account, in the list's order. */
function rowsLive(window: string, account: Kept): string[] {
  const live = new Set(composed(forge(window, account)).controls.filter((c) => c.enabled).map((c) => c.id));
  return ROWS.filter((id) => live.has(rowControl(id)));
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
 * The focus brought to each row in turn by steps, each on a core of its own: the step that comes to the row
 * picks it. `firstVisits`: where that step lays a moment the walk has not laid before, one picture is painted
 * while its file is on its way, as the page paints it. Told: the rows picked, those whose pick laid another
 * moment, and those the focus left.
 */
function pressEach(window: string, account: () => Kept, firstVisits: boolean): { pressed: number; turned: string[]; left: string[] } {
  const turned: string[] = [], left: string[] = [];
  const rows = rowsLive(window, account());
  for (const row of rows) {
    const core = forge(window, account());
    const focus = new Focus();
    picture(core, focus);
    const id = rowControl(row);
    const before = comeTo(core, focus, id);
    if (before === null) continue;
    expect(focus.peek(core.screen(), composed(core).controls), `${window}: the focus comes to ${row}`).toBe(id);
    expect(core.screen().id, `${window}: the focus come to ${row} leaves the Upgrades standing`).toBe('upgrades');
    expect((core.view() as ForgeView).selected, `${window}: the focus come to ${row} picks it`).toBe(row);
    const after = String(core.screen().moment);
    if (after !== before) {
      turned.push(row);
      if (firstVisits) picture(core, focus, true);
    }
    const now = picture(core, focus);
    if (now !== id) left.push(`${row} (upgrades/${before} -> upgrades/${after}): the focus on ${now}`);
  }
  return { pressed: rows.length, turned, left };
}

describe.each(WINDOWS)('O3050, %s: the Upgrades, the keys\' focus after a row is picked', (window) => {
  it.each(WALLETS)('HOLDS ON MAIN, $name: the new moment laid at once (its file held): the focus stays on every row picked', ({ account }) => {
    const { pressed, turned, left } = pressEach(window, account, false);
    expect(pressed, 'rows that take a press').toBeGreaterThan(1);
    expect(turned.length, 'rows whose pick lays another moment: the case below is not empty').toBeGreaterThan(0);
    expect(left, 'the focus stays on the row picked').toEqual([]);
  });

  it.each(WALLETS)('$name: a row whose pick lays a moment at its first visit (one picture while its file is on its way): the focus stays on the row, not on the first row', ({ name, account }) => {
    const { pressed, turned, left } = pressEach(window, account, true);
    console.log(`O3050 ${window}, ${name}: ${pressed} rows that take a press, ${turned.length} laid another moment as the focus came, ${left.length} left the focus elsewhere${left.length > 0 ? `: ${left.join('; ')}` : ''}`);
    expect(turned.length, 'rows whose pick lays another moment').toBeGreaterThan(0);
    expect(left, 'the lead\'s YES of Dec 3, 2026, 4:12 PM MT: "a new moment of the same screen keeps the control if it still takes a press"').toEqual([]);
  });
});
