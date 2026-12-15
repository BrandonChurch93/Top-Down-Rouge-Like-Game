// ON THE STORE'S GRID TAB KEEPS THE LIST'S ORDER, WHILE THE ARROWS STEP BY ROWS (the keeper's row O3024; the
// app builder's ruling of Dec 12, 2026, 6:53 PM MT, on the cure of floor reader 7's
// tests/app/store-grid-steps-by-rows.test.ts: "Tab keeps the list's order; a player who tabs must come to
// every thing of the Store, and by rows he would never stand on the right column", and his order: "A clause
// for it in the red first (Tab from the left thing of a row comes to the thing beside it, Shift+Tab back)").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keyboard and walks the Store by Tab alone. Tab on
// a thing of the left column takes him to the thing under it, as Down does, and he never comes to stand on a
// thing of the right column: half of the Store is out of his reach by that key.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.291, the row of the Title and Main: "Arrows/`Tab`"; l.314:
// "Focus order: top-to-bottom, left-to-right matching visual layout".
//
// GREEN BEFORE THE CURE AND HELD THROUGH IT: before the cure every step of the focus, Tab's too, is one place
// on in the list, so this file passes on the tree of the failing test; it is the cure of the grid that could
// turn it, where Tab's intent is told apart from Down's by no word (src/app/inputs/keyboard.ts, `tab`).
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone (a
// controller has no Tab), on the Store as it opens, whose things are found by where they are drawn, none typed:
//  (1) Tab on the first thing of a row: the focus is on the thing drawn beside it; Shift and Tab then: on the
//      first thing again. On each row that has a thing beside its first.
//  (2) From the first thing of the grid, Tab as many times as the grid has things less one: the focus has
//      stood on every thing of the grid, each once, row by row, left to right.
// NOT HELD HERE: where Tab goes from the last thing and Shift and Tab from the first (the list's own order,
// tests/app/store-grid-steps-by-rows.test.ts says the same of Up and Down); the other tabs of the Store.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { STORE } from '../../src/ui/binders/main_menu';
import { ITEMS, screens as STORE_SCREENS, tileControl } from '../../src/ui/binders/store';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS, KEYBOARD } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The tiles of the Store's things. */
const TILES = new Set(ITEMS.map((item) => tileControl(item.id)));

/** The Store as it opens from Main, and its things by rows, as tests/app/store-grid-steps-by-rows.test.ts finds them: each row the things drawn at one height, left to right; the rows top to bottom. */
function store(window: string, at: string) {
  const p = forgePage(window, KEYBOARD, at);
  p.press(STORE);
  expect(STORE_SCREENS, `${at}: the Store stands`).toContain(p.screen());
  const tiles = p.live().filter((c) => TILES.has(c.id));
  const heights = [...new Set(tiles.map((c) => c.drawn.y))].sort((a, b) => a - b);
  const rows = heights.map((y) => tiles.filter((c) => c.drawn.y === y).sort((a, b) => a.drawn.x - b.drawn.x).map((c) => c.id));
  expect(rows.length, `${at}: the Store's things stand in more than one row`).toBeGreaterThan(1);
  expect(rows[0]!.length, `${at}: the first row has more than one thing`).toBeGreaterThan(1);
  return { p, rows };
}

describe('On the Store\'s grid Tab keeps the list\'s order: it comes to the thing beside, and by Tab alone to every thing (the row O3024; the app builder\'s ruling of Dec 12, 2026)', () => {
  for (const { window } of CELLS.filter((cell) => cell.device === KEYBOARD)) {
    const at = `${window}, a ${KEYBOARD} alone`;

    it(`${at}: Tab on the first thing of a row: the focus is on the thing drawn beside it; Shift and Tab: on the first thing again`, () => {
      const { rows } = store(window, at);
      for (const row of rows.filter((r) => r.length > 1)) {
        const { p } = store(window, at);
        const [first, beside] = row;
        p.to(first!);
        p.tab();
        expect(p.picture(), `${at}: the focus after Tab on ${first}`).toBe(beside);
        p.tab(true);
        expect(p.picture(), `${at}: the focus after Shift and Tab then`).toBe(first);
      }
    }, TEST_MS);

    it(`${at}: by Tab alone from the first thing the focus stands on every thing of the grid, row by row, left to right`, () => {
      const { p, rows } = store(window, at);
      const things = rows.flat();
      p.to(things[0]!);
      const stood = [p.picture()];
      things.slice(1).forEach(() => { p.tab(); stood.push(p.picture()); });
      expect(stood, `${at}: the things the focus stood on by Tab`).toEqual(things);
    }, TEST_MS);
  }
});
