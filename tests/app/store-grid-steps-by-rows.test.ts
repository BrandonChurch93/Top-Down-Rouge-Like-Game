// ON THE STORE'S GRID, UP AND DOWN STEP BY ROWS AND LEFT AND RIGHT STOP AT THE GRID'S EDGES (the lead's order
// fr7m of Dec 10, 2026, 7:00 PM MT: "a failing test for each fault"; the lead's ruling fr7u of Dec 11, 2026,
// 12:06 AM MT, on floor reader 7's reading: "a fault against the plan (GAME-PLAN-settings.md l.315: grids
// clamp at the outer edges or step to the adjacent action column), not of tonight: one failing test on one
// grid, the Store; the cure is the app builder's after the fifth is on main").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. The Store's things
// stand in two columns. He presses Down on a thing to reach the thing under it: the focus goes to the thing
// beside it. He presses Right on a thing of the right column: the focus jumps to the left column of the
// row below. Every arrow steps the focus along ONE line, in the order the page's file lists its controls:
// Right is Down, Left is Up.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.314: "Focus order: top-to-bottom, left-to-right matching visual
// layout". l.315: "Looping: linear lists (Settings rows, Pause buttons, Upgrades rows, Main Menu buttons)
// loop from last to first; 2D grids (Store items, Bestiary portraits, World Map stops) clamp at outer edges
// or step to the adjacent action column."
//
// WHY, by reading (the tree of 43180fdb): a step of the focus is one place on in the list of the controls
// that take a press, whichever arrow gave it (src/app/inputs/intents.ts, `Focus.move`); where a thing is
// drawn is not read.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Main of a player with gold for anything
// (./forge-page), on the Store as it opens (its first tab), whose things stand in more than one row and
// more than one column, found by where they are drawn, none typed:
//  (1) Down on the first thing of the first row: the focus is on the thing drawn straight under it; Up
//      then: the focus is on the first thing again.                                        RED TODAY
//  (2) Right on the first thing of the first row: the focus is on the thing drawn beside it; Left then: on
//      the first thing again.                                                              green today
//  (3) Right on the last thing of the first row (the grid's outer edge): the focus is not on a thing of
//      another row: it stays, or goes to a control that is no thing of the grid.           RED TODAY
//  (4) Left on the first thing of the second row (the grid's outer edge): the same.        RED TODAY
// NO CURE OF FLOOR READER 7: the step of the focus is the app builder's, after the fifth is on main.
// NOT HELD HERE: Up on the first row and Down on the last (the tabs above, the action bar); the other
// tabs, whose grids scroll; the Bestiary's portraits and the World Map's stops, the other two grids of
// l.315; the Loadout's tiles; a pointer or a finger; the ring drawn on a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { STORE } from '../../src/ui/binders/main_menu';
import { ITEMS, screens as STORE_SCREENS, tileControl } from '../../src/ui/binders/store';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The tiles of the Store's things. */
const TILES = new Set(ITEMS.map((item) => tileControl(item.id)));

/** The Store as it opens from Main, and its things by rows: each row the things drawn at one height, left to right; the rows top to bottom. */
function store(window: string, device: (typeof CELLS)[number]['device'], at: string) {
  const p = forgePage(window, device, at);
  p.press(STORE);
  expect(STORE_SCREENS, `${at}: the Store stands`).toContain(p.screen());
  const tiles = p.live().filter((c) => TILES.has(c.id));
  const heights = [...new Set(tiles.map((c) => c.drawn.y))].sort((a, b) => a - b);
  const rows = heights.map((y) => tiles.filter((c) => c.drawn.y === y).sort((a, b) => a.drawn.x - b.drawn.x));
  expect(rows.length, `${at}: the Store's things stand in more than one row`).toBeGreaterThan(1);
  expect(rows[0]!.length, `${at}: the first row has more than one thing`).toBeGreaterThan(1);
  expect(rows[1]![0]!.drawn.x, `${at}: the first thing of the second row is drawn straight under the first of the first`).toBe(rows[0]![0]!.drawn.x);
  return { p, rows: rows.map((row) => row.map((c) => c.id)) };
}

describe('On the Store\'s grid Up and Down step by rows and Left and Right stop at the edges (GAME-PLAN-settings.md l.314, l.315; the lead\'s ruling fr7u)', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: Down on the first thing: the focus is on the thing drawn under it; Up: on the first thing again`, () => {
      const { p, rows } = store(window, device, at);
      p.to(rows[0]![0]!);
      p.step('down');
      expect(p.picture(), `${at}: the focus after Down on ${rows[0]![0]}`).toBe(rows[1]![0]);
      p.step('up');
      expect(p.picture(), `${at}: the focus after Up then`).toBe(rows[0]![0]);
    }, TEST_MS);

    it(`${at}: Right on the first thing: the focus is on the thing drawn beside it; Left: on the first thing again`, () => {
      const { p, rows } = store(window, device, at);
      p.to(rows[0]![0]!);
      p.step('right');
      expect(p.picture(), `${at}: the focus after Right on ${rows[0]![0]}`).toBe(rows[0]![1]);
      p.step('left');
      expect(p.picture(), `${at}: the focus after Left then`).toBe(rows[0]![0]);
    }, TEST_MS);

    it(`${at}: Right on the last thing of the first row: the focus is not on a thing of another row`, () => {
      const { p, rows } = store(window, device, at);
      const last = rows[0]![rows[0]!.length - 1]!;
      p.to(last);
      p.step('right');
      const on = p.picture() ?? '';
      expect(TILES.has(on) && on !== last ? on : null, `${at}: the thing of another row the focus went to by Right on ${last}`).toBeNull();
    }, TEST_MS);

    it(`${at}: Left on the first thing of the second row: the focus is not on a thing of another row`, () => {
      const { p, rows } = store(window, device, at);
      const first = rows[1]![0]!;
      p.to(first);
      p.step('left');
      const on = p.picture() ?? '';
      expect(TILES.has(on) && on !== first ? on : null, `${at}: the thing of another row the focus went to by Left on ${first}`).toBeNull();
    }, TEST_MS);
  }
});
