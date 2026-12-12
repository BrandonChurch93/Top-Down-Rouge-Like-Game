// BACK FROM THE LOADOUT RETURNS THE FOCUS TO START, THE CONTROL PRESSED (the lead's order fr7m of Dec 10,
// 2026, 7:00 PM MT: "a failing test for each fault"; the lead's fr7v of Dec 11, 2026, 12:36 AM MT, the half
// of the keeper's row O3007 that needs no mark: "on Back from the Loadout the focus returns to START, the
// control pressed (my order of Dec 4, which stands)"; the screens app builder's yes of the same day, 12:41
// AM MT: "a red of your own for that half committed first").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. On the Land view he
// presses START, looks at the Loadout and presses Back: the Land view stands with his level still chosen
// (Exact Rules I4, held), but the focus is on the seal of level 1, not on START: one Confirm makes level 1
// the chosen level, and START is a step away.
//
// THE RULE. The lead's ruling of Dec 4, 2026, 6:56 PM MT, (2): the focus returns to the control that was
// pressed (src/app/inputs/intents.ts names it over `RETURNS_TO_OPENER`). game-plan/GAME-PLAN-exact-rules.md
// I4: "Loadout | Land view | Returns to selected land and level".
//
// WHY, by reading (the tree of 7091ead5): the press that opens a screen is kept for the way back only for
// the screens of one list (src/app/inputs/intents.ts, `RETURNS_TO_OPENER`), and the Loadout is not in it;
// the Land view that stands again is a new screen to the focus, which lands on its first control.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Main of a player who has cleared every level
// (./forge-page), on the first land of the realm:
//  (1) LEVEL SELECT, ENTER, START by a Confirm, the Loadout stands; Back: the Land view stands on the same
//      chosen level, the focus is on START, and one Confirm more opens the Loadout of that level again;
//  (2) another level started by a Confirm on its seal (the level in the middle of the land's list; row
//      O3261: the level in focus is the level picked and a Confirm on its seal starts it), the Loadout
//      stands; Back: the Land view stands on that level, the focus is on that seal, the control pressed, and
//      one Confirm more opens the Loadout of that level again.
// START, the seals and the levels are the binder's own (src/ui/binders/land_view.ts). RED TODAY, both.
// NOT HELD HERE: where the focus stands as the Land view first opens (the other half of O3007: the seal of
// the chosen level, which waits on a mark of the screens app builder; floor reader 8's
// tests/app/land-view-focus.test.ts holds it); the Loadout reached by Next or Retry of a Victory or a
// Defeat, whose Back leads to a Land view no press of which opened it; Back from the Outfitter; a pointer
// or a finger; the ring drawn on a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { START, screens as LAND_SCREENS, sealControl } from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import { screens as LOADOUT_SCREENS } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { ENTER, LANDS, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** Every level of every land cleared, so every level takes START (tests/app/bestiary-chips.ts has the same). */
const CLEARED = { clears: Object.fromEntries(LANDS.map((land) => [land.code, land.levels.map((l) => l.level)])) };
/** The first land of the realm, the one the map has picked on an account with no ride settled, and its levels. */
const LAND = LANDS[0]!;
const LEVELS = LAND.levels.map((l) => l.level);
/** The level in the middle of the land's list: not its first, and not the one the view opens on where every level is won (its last). */
const MIDDLE = LEVELS[Math.floor(LEVELS.length / 2)]!;

/** START pressed on the Land view, the Loadout seen, Back: the Land view stands on `level`, the focus on START, and a Confirm opens the Loadout of that level again. */
function startAndBack(p: ReturnType<typeof forgePage>, level: number, at: string): void {
  const chosen = (): number => (p.core.view() as LandView).level;
  expect(chosen(), `${at}: the chosen level before START`).toBe(level);
  p.press(START);
  expect(LOADOUT_SCREENS, `${at}: the Loadout stands`).toContain(p.screen());
  const loadout = JSON.stringify(p.core.view());
  p.back();
  expect(LAND_SCREENS, `${at}: Back returns to the Land view`).toContain(p.screen());
  expect(chosen(), `${at}: the chosen level after Back`).toBe(level);
  expect(p.live().some((c) => c.id === START), `${at}: START takes a press after Back`).toBe(true);
  expect(p.picture(), `${at}: the focus after Back from the Loadout`).toBe(START);
  p.confirm();
  expect(LOADOUT_SCREENS, `${at}: one Confirm more opens the Loadout`).toContain(p.screen());
  expect(JSON.stringify(p.core.view()), `${at}: the Loadout opened again is the one that was left`).toBe(loadout);
}

/** The Land view of the first land, entered from Main by LEVEL SELECT and ENTER. */
function entered(window: string, device: (typeof CELLS)[number]['device'], at: string) {
  const p = forgePage(window, device, at, CLEARED);
  p.press(LEVEL_SELECT);
  expect(MAP_SCREENS, `${at}: the World Map stands`).toContain(p.screen());
  p.press(ENTER);
  expect(LAND_SCREENS, `${at}: the Land view stands`).toContain(p.screen());
  expect((p.core.view() as LandView).land, `${at}: the land the Land view shows`).toBe(LAND.code);
  return p;
}

describe('Back from the Loadout returns the focus to START, the control pressed (the lead\'s ruling of Dec 4, (2), and fr7v; the half of O3007 with no mark)', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: START on the level the Land view opens on, Back: the focus is on START, and a Confirm opens that Loadout again`, () => {
      const p = entered(window, device, at);
      const level = (p.core.view() as LandView).level;
      expect(LEVELS, `${at}: the chosen level is a level of the land`).toContain(level);
      startAndBack(p, level, at);
    }, TEST_MS);

    // TURNED Dec 12, 2026 (row O3261, the scaffold builder's cure 6b3382fd: the level in focus is the level
    // picked, and a Confirm on the seal of an open level starts it; tests/app/land-seal-confirm-starts.test.ts).
    // Before it a Confirm on a seal picked the level and START was a step away; a player by the keys has that
    // road no more, so the control pressed is the seal, and the ruling of Dec 4, (2) is held on it.
    it(`${at}: a level started by a Confirm on its seal, Back: the focus is on that seal, and a Confirm opens that Loadout again`, () => {
      const p = entered(window, device, at);
      expect(MIDDLE, `${at}: the level started is not the land's first`).not.toBe(LEVELS[0]);
      const seal = sealControl(MIDDLE);
      p.press(seal);
      expect(LOADOUT_SCREENS, `${at}: a Confirm on the seal of an open level opens the Loadout`).toContain(p.screen());
      const loadout = JSON.stringify(p.core.view());
      p.back();
      expect(LAND_SCREENS, `${at}: Back returns to the Land view`).toContain(p.screen());
      expect((p.core.view() as LandView).level, `${at}: the chosen level after Back`).toBe(MIDDLE);
      expect(p.picture(), `${at}: the focus after Back from the Loadout`).toBe(seal);
      p.confirm();
      expect(LOADOUT_SCREENS, `${at}: one Confirm more opens the Loadout`).toContain(p.screen());
      expect(JSON.stringify(p.core.view()), `${at}: the Loadout opened again is the one that was left`).toBe(loadout);
    }, TEST_MS);
  }
});
