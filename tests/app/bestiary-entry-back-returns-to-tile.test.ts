// BACK FROM A BODY'S PAGE OF THE BESTIARY RETURNS THE FOCUS TO THE TILE THAT OPENED IT (the lead's order fr7m
// of Dec 10, 2026, 7:00 PM MT: "a failing test for each fault"; the lead's ruling fr7w of Dec 11, 2026, 2:53
// AM MT, (b): where a page is laid "in the place of the index when an entry is selected: there it IS a detail
// that opens, and Back closes it first to the same tab and scroll (l.586, I4)").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a phone, with the keys or a controller, he walks the Bestiary's
// grid to a body far down the list and opens it: its page takes the place of the grid. He presses Back: the
// grid stands again, and the focus is on a tab of the rail, not on the tile he opened. To read the next body
// he walks the whole way down again.
//
// THE RULE. game-plan/GAME-PLAN-settings.md l.316: "Closing a modal restores focus to the exact button or grid
// tile that opened it"; game-plan/SCREENS-menus.md l.586: "Back from a detail restores the same tab and
// scroll"; exact rules I4, the table: "Codex | Main menu | Returns to Main from the tab shell; entry Back
// returns to exact tab and scroll".
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase where a body's page stands alone
// (`pagedIn`: the two phones), with a keyboard alone and with a controller alone, on the Bestiary of a
// player who has earned the doors of Main (./forge-page), for the first tile of the grid and for one in the
// middle of it:
//  (1) CONTROL: Confirm on the tile opens the body's page, and the tile takes no press under it.
//  (2) CONTROL: Back closes the page: the Bestiary stands, with no body open.
//  (3) OWED: the focus then stands on the tile that opened the page. RED TODAY.
//  (4) OWED: the same after the focus has moved on the page before Back. RED TODAY.
// NOT HELD HERE: the windows where the page stands beside the grid (the tile keeps the focus and Back leaves
// the Codex: no detail opens there, the lead's ruling fr7w (b)); the scroll; the ring drawn; a page.
// No tile is typed here: a tile is the control that bears a body's id (`bodyIds`).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { TABS as CODEX_TABS } from '../../src/ui/binders/codex_armoury';
import { bodyIds, pagedIn, screens as BESTIARY_SCREENS } from '../../src/ui/binders/codex_bestiary';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { makeCore } from './helpers';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes the grid at each step (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** Main's door to the Codex (src/ui/binders/main_menu.ts keeps it unnamed). */
const CODEX = 'menu.main.codex';
/** The tab of the Bestiary, the build's own. */
const TAB = Object.entries(CODEX_TABS).find(([, screen]) => BESTIARY_SCREENS.some((id) => id === screen))![0];
const BODIES = bodyIds();
const isTile = (id: string): boolean => BODIES.some((body) => id.endsWith(`_${body}`));

describe('Back from a body\'s page of the Bestiary returns the focus to the tile that opened it (l.316, l.586, I4)', () => {
  for (const { window, device } of CELLS) {
    if (!pagedIn(makeCore(window).layout().family)) continue;
    for (const [which, moved] of [['the first tile', false], ['a tile in the middle', false], ['a tile in the middle', true]] as const) {
      const at = `${window}, a ${device} alone, ${which}${moved ? ', the focus moved on the page' : ''}`;
      it(`OWED, ${at}: after Back the focus stands on the tile`, () => {
        const p = forgePage(window, device, at);
        p.press(CODEX);
        p.press(TAB);
        expect(BESTIARY_SCREENS, `${at}: the Bestiary stands`).toContain(p.screen());
        const opened = (): string | undefined => (p.core.view() as { opened?: string } | undefined)?.opened;
        const tiles = p.live().map((c) => c.id).filter(isTile);
        expect(tiles.length, `${at}: the tiles of the grid`).toBeGreaterThan(1);
        const tile = which === 'the first tile' ? tiles[0]! : tiles[Math.floor(tiles.length / 2)]!;
        p.press(tile);
        expect(opened(), `${at}: a body's page is open after Confirm on ${tile}`).toBeDefined();
        expect(p.live().some((c) => c.id === tile), `${at}: ${tile} takes a press under the page`).toBe(false);
        if (moved) {
          // Onto another control of the page, by steps, as a player reads it.
          const other = p.live().map((c) => c.id).find((id) => id !== p.picture());
          expect(other, `${at}: the page has a second control that takes a press`).toBeDefined();
          p.to(other!);
        }
        p.back();
        expect(BESTIARY_SCREENS, `${at}: the Bestiary stands after Back`).toContain(p.screen());
        expect(opened(), `${at}: no body's page is open after Back`).toBeUndefined();
        expect(p.live().some((c) => c.id === tile), `${at}: ${tile} takes a press again`).toBe(true);
        expect(p.picture(), `${at}: the focus after Back`).toBe(tile);
      }, TEST_MS);
    }
  }
});
