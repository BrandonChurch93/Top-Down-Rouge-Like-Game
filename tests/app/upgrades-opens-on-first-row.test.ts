// THE UPGRADES OPEN WITH THE FOCUS ON THE FIRST ROW OF THEIR LIST, NOT ON BUY OR REFUND (the lead's order fr7m
// of Dec 10, 2026, 7:00 PM MT: "a failing test for each fault"; floor reader 7's fault 26).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller on a tablet or a phone.
// He opens the Upgrades from Main: the focus is on BUY, beside or under the list, and his Confirm opens the
// Buy prompt of a kind he has not looked at. Once a rank is bought the focus opens on REFUND, and his
// Confirm opens the prompt that gives every rank back. On the computer the focus opens on the first row.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.314: "Focus order: top-to-bottom, left-to-right matching
// visual layout. On tabbed screens ... focus starts on the active tab or category rail, moves right/down
// into the content list or grid, then into the primary action bar (Buy/Equip/Confirm), and finally Back."
//
// WHY, by reading (the tree of 46b9fc19): the focus first lands on the first control of a new screen that
// takes a press and is not of the header (src/app/inputs/intents.ts, `Focus.peek`); the carried files of
// the Upgrades name BUY, and REFUND, before the rows on the tablet and the two phones, where both are
// drawn lower than the first row.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Main of a player with gold for anything
// (./forge-page):
//  (1) the Upgrades opened from Main: the focus is on the control drawn highest among those that take a
//      press and are not of the header (the leftmost of those at one height), and that control is a row of
//      the forge, not BUY;
//  (2) a rank bought, Back to Main, the Upgrades opened again, REFUND taking a press now: the same.
// The first row is found by where it is drawn, not typed. RED TODAY on the tablet and the two phones.
// NOT HELD HERE: the order of the steps after the first (l.314, the list, then the action bar, then Back);
// the Store, which opens on its open tab (walked, sound); a pointer or a finger; the ring drawn on a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK } from '../../src/app/core';
import { CONFIRM } from '../../src/ui/binders/buy_confirm';
import { UPGRADES } from '../../src/ui/binders/main_menu';
import { BUY, KINDS, REFUND, SINGLES, rowControl, screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The rows of the forge: its kinds and its single purchases. */
const ROWS = new Set([...KINDS.map((kind) => kind.id), ...SINGLES].map(rowControl));

/** The control drawn highest among those that take a press and are not of the header; the leftmost of those at one height. */
function highest(p: ReturnType<typeof forgePage>): string | undefined {
  return p.live().filter((c) => c.aside !== true).sort((a, b) => a.drawn.y - b.drawn.y || a.drawn.x - b.drawn.x)[0]?.id;
}

describe('The Upgrades open with the focus on the first row of their list (GAME-PLAN-settings.md l.314; fault 26)', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: the Upgrades opened from Main: the focus is on the row drawn highest, not on BUY`, () => {
      const p = forgePage(window, device, at);
      p.press(UPGRADES);
      expect(UPGRADES_SCREENS, `${at}: the Upgrades stand`).toContain(p.screen());
      const first = highest(p);
      expect(ROWS.has(first ?? ''), `${at}: the control drawn highest, ${first}, is a row of the forge`).toBe(true);
      expect(p.live().some((c) => c.id === BUY), `${at}: BUY takes a press`).toBe(true);
      expect(p.picture(), `${at}: the focus as the Upgrades open`).toBe(first);
    }, TEST_MS);

    it(`${at}: a rank bought, the Upgrades opened again from Main: the focus is on the row drawn highest, not on REFUND`, () => {
      const p = forgePage(window, device, at);
      const main = p.screen();
      p.press(UPGRADES);
      p.press(rowControl(KINDS[0]!.id));
      p.press(BUY);
      p.press(CONFIRM);
      expect(UPGRADES_SCREENS, `${at}: the Upgrades stand after the purchase`).toContain(p.screen());
      expect(p.live().some((c) => c.id === REFUND), `${at}: REFUND takes a press after the purchase`).toBe(true);
      p.press(BACK);
      expect(p.screen(), `${at}: Back returns to Main`).toBe(main);
      p.press(UPGRADES);
      expect(UPGRADES_SCREENS, `${at}: the Upgrades stand again`).toContain(p.screen());
      const first = highest(p);
      expect(ROWS.has(first ?? ''), `${at}: the control drawn highest, ${first}, is a row of the forge`).toBe(true);
      expect(p.picture(), `${at}: the focus as the Upgrades open again`).toBe(first);
    }, TEST_MS);
  }
});
