// BACK FROM THE OUTFITTER RETURNS THE FOCUS TO OUTFITTER, THE CONTROL PRESSED (the lead's order fr7m of Dec 10,
// 2026, 7:00 PM MT: "a failing test for each fault"; the lead's ruling of Dec 4, 2026, 6:56 PM MT, (2), which
// his fr7v of Dec 11, 2026, 12:36 AM MT says stands: after Back the focus returns to the control pressed).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. On the Loadout he
// presses OUTFITTER, picks a look or none, and presses Back: the Loadout stands, but the focus is on RIDE
// OUT, not on OUTFITTER: one Confirm begins the ride he was still dressing for.
//
// THE RULE. The ruling above (src/app/inputs/intents.ts names it over `RETURNS_TO_OPENER`).
// game-plan/GAME-PLAN-exact-rules.md I4: "Outfitter | Loadout | Returns with the chosen look applied".
//
// WHY, by reading (the tree of 1f0ee66b): the press that opens a screen is kept for the way back only for
// the screens of one list (src/app/inputs/intents.ts, `RETURNS_TO_OPENER`), and the Outfitter is not in it;
// the Loadout that stands again is a new screen to the focus, which lands on its first control.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Main of a player who has cleared every level
// (./forge-page), on the first land of the realm: LEVEL SELECT, ENTER, START, OUTFITTER by a Confirm, the
// Outfitter stands; Back: the Loadout stands, the focus is on OUTFITTER, and one Confirm more opens the
// Outfitter again, not the ride; then Back and Back: the Land view stands with the focus on START (the
// keeper's row O3007, its half cured in 9c7e249a, held through the Outfitter). RED TODAY, the first half.
// NOT HELD HERE: a look picked or bought in the Outfitter before Back; the Store opened from the Outfitter,
// if a road leads there; a pointer or a finger; the ring drawn on a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { START, screens as LAND_SCREENS } from '../../src/ui/binders/land_view';
import { OUTFITTER, RIDE_OUT, screens as LOADOUT_SCREENS } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { screens as OUTFITTER_SCREENS } from '../../src/ui/binders/outfitter';
import { ENTER, LANDS, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** Every level of every land cleared, so the Land view's START takes a press (tests/app/loadout-back-returns-to-start.test.ts has the same). */
const CLEARED = { clears: Object.fromEntries(LANDS.map((land) => [land.code, land.levels.map((l) => l.level)])) };

describe('Back from the Outfitter returns the focus to OUTFITTER, the control pressed (the lead\'s ruling of Dec 4, (2))', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: OUTFITTER, Back: the focus is on OUTFITTER, a Confirm opens the Outfitter again, and Back twice gives START`, () => {
      const p = forgePage(window, device, at, CLEARED);
      p.press(LEVEL_SELECT);
      expect(MAP_SCREENS, `${at}: the World Map stands`).toContain(p.screen());
      p.press(ENTER);
      expect(LAND_SCREENS, `${at}: the Land view stands`).toContain(p.screen());
      p.press(START);
      expect(LOADOUT_SCREENS, `${at}: the Loadout stands`).toContain(p.screen());
      const loadout = JSON.stringify(p.core.view());
      expect(p.live().some((c) => c.id === RIDE_OUT), `${at}: RIDE OUT takes a press on the Loadout`).toBe(true);
      p.press(OUTFITTER);
      expect(OUTFITTER_SCREENS, `${at}: the Outfitter stands`).toContain(p.screen());
      p.back();
      expect(LOADOUT_SCREENS, `${at}: Back returns to the Loadout`).toContain(p.screen());
      expect(JSON.stringify(p.core.view()), `${at}: the Loadout after Back, no look picked`).toBe(loadout);
      expect(p.picture(), `${at}: the focus after Back from the Outfitter`).toBe(OUTFITTER);
      p.confirm();
      expect(OUTFITTER_SCREENS, `${at}: one Confirm more opens the Outfitter`).toContain(p.screen());
      p.back();
      expect(LOADOUT_SCREENS, `${at}: Back returns to the Loadout again`).toContain(p.screen());
      p.back();
      expect(LAND_SCREENS, `${at}: Back from the Loadout returns to the Land view`).toContain(p.screen());
      expect(p.picture(), `${at}: the focus after Back from the Loadout, through the Outfitter`).toBe(START);
    }, TEST_MS);
  }
});
