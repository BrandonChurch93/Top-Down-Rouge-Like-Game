// BACK FROM THE LAND VIEW RETURNS TO THE WORLD MAP WITH THE SAME LAND FOCUSED (the lead's order fr7m of
// Dec 10, 2026, 7:00 PM MT: "a failing test for each fault"; floor reader 7's fault 28).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller and has opened more
// lands than the first. On the World Map he picks a later land, presses ENTER, looks at its levels and
// presses Back. The map stands with his land still picked, its tip still shown, but the focus is on the
// FIRST land: his next Confirm picks the first land, and ENTER then opens a land he did not ask for.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md, I4, the row of the Land view: "Land view | World Map |
// Returns to map with same land focused". game-plan/SCREENS-menus.md l.581: "Land view and level panel |
// World Map; Back returns to World Map with the same land focused."
//
// WHY, by reading (the tree of 43180fdb): the focus first lands on the first control of a new screen that
// takes a press and is not of the header (src/app/inputs/intents.ts, `Focus.peek`), and the World Map is a
// new screen when the Land view closes; the carried files of the map name the first land first. The plaque
// of the land picked carries the mark of the one picked (src/ui/compose.ts, `Control.picked`).
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Main of a player who has cleared every level
// (./forge-page), for EACH land of the realm:
//  (1) LEVEL SELECT, the focus brought to the land by steps, which picks it, a Confirm, the Land view of that
//      land stands; Back: the World Map stands, the land is still the one picked, and the focus is on it;
//  (2) one Confirm more opens that land's view again, and no other's.
// TURNED Dec 11, 2026 by the screens app builder with the cure of the lead's ruling fr7za (a) ("the land in
// focus is the land picked; Enter, Space or A on an open land opens its Land view ... the ring lies on plaques
// alone"; tests/app/map-enter-opens-land-in-focus.test.ts): the road here was a Confirm on the land to pick it
// and a Confirm on ENTER, which the focus no longer comes to; what the file holds of fault 28 is unchanged.
// The lands, their controls and ENTER are the binder's own (src/ui/binders/world_map.ts). RED TODAY for
// every land but the first.
// NOT HELD HERE: where the focus stands as the map first opens from Main; the Land view's own focus as it
// opens and after Back from the Loadout (read, the lead's to rule); a pointer or a finger; the ring drawn
// on a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { screens as LAND_SCREENS } from '../../src/ui/binders/land_view';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { LANDS, landControl, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** Every level of every land cleared, so every land is open (tests/app/bestiary-chips.ts has the same). */
const CLEARED = { clears: Object.fromEntries(LANDS.map((land) => [land.code, land.levels.map((l) => l.level)])) };

describe('Back from the Land view returns to the World Map with the same land focused (Exact Rules I4; SCREENS-menus.md l.581; fault 28)', () => {
  for (const { window, device } of CELLS) {
    for (const land of LANDS) {
      const at = `${window}, a ${device} alone, the land ${land.code}`;

      it(`${at}: picked, entered, Back: the focus is on that land, and a Confirm opens that land again`, () => {
        const p = forgePage(window, device, at, CLEARED);
        const picked = (): number => (p.core.view() as MapView).picked;
        p.press(LEVEL_SELECT);
        expect(MAP_SCREENS, `${at}: the World Map stands`).toContain(p.screen());
        p.to(landControl(land.code));
        expect(MAP_SCREENS, `${at}: the World Map stays as a land is picked`).toContain(p.screen());
        expect(picked(), `${at}: the land picked`).toBe(land.number);
        p.confirm();
        expect(LAND_SCREENS, `${at}: the Land view stands`).toContain(p.screen());
        expect((p.core.view() as { land?: string }).land, `${at}: the land the Land view shows`).toBe(land.code);
        p.back();
        expect(MAP_SCREENS, `${at}: Back returns to the World Map`).toContain(p.screen());
        expect(picked(), `${at}: the land picked after Back`).toBe(land.number);
        expect(p.picture(), `${at}: the focus after Back from the Land view`).toBe(landControl(land.code));
        p.confirm();
        expect(LAND_SCREENS, `${at}: the Land view stands after one Confirm more`).toContain(p.screen());
        expect((p.core.view() as { land?: string }).land, `${at}: the land the Land view shows after one Confirm more`).toBe(land.code);
      }, TEST_MS);
    }
  }
});
