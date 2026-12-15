// BY THE KEYS AND THE CONTROLLER ALONE, CONFIRM ON THE TILE OF THE THING PICKED DOES THE SCREEN'S DEED ON IT:
// BUY in the Store and on the Upgrades, EQUIP in the Outfitter (the keeper's rows O3264, O3268 and O3271; the
// screens app builder, Dec 12, 2026, with the cure of those rows).
//
// WHY. The lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT: "with keys or a controller the thing in focus IS
// the selected thing and the detail area shows it, open or locked". The focus steps through ONE list
// (src/app/inputs/intents.ts `Focus.move`): on its way from a tile to BUY or EQUIP it passes every tile
// between, and by that ruling each is picked as it is passed. So with the ruling built and nothing more, no
// thing but the last of its list could be bought or worn by the keys alone. The lead's ruling fr7za (a), as
// src/app/inputs/intents.ts quotes it for the Land view: "Confirm on the thing in focus does its deed ...; on
// a locked thing it opens nothing". game-plan/GAME-PLAN-settings.md l.316: closing a prompt "restores focus to
// the exact button or grid tile that opened it".
//
// WHAT IS HELD HERE, under Node, with no page, in each window of the showcase, by a keyboard alone and by a
// controller alone, the focus brought to a tile by steps and Confirm pressed where it stands:
//   (1) THE UPGRADES, every row of the forge, a wallet that pays any: the Buy prompt stands, and it is the
//       prompt of THAT row (the forge it is laid over names the row).
//   (2) THE STORE, on each tab the first thing that can be bought: the Buy prompt stands over the Store, and
//       the thing it is laid over is THAT thing.
//   (3) THE STORE of a new save with no gold, where BUY takes no press: Confirm on the tile of the thing
//       picked is the tile's own press, as before, and changes nothing; the Store stands at its moment, the
//       thing picked is the same, the focus is on the tile, no prompt opens.
//   (4) THE STORE, a tile in focus that is NOT the thing picked (another was tapped while the focus stood):
//       Confirm picks the tile in focus, as before, and opens nothing. A PICK of the cure, held as built.
//   (5) THE OUTFITTER, the first look owned and not worn: Confirm on its tile puts it on.
//
// WHICH CONTROL IS THE TILE OF WHICH THING is asked of the binders' own names. No number of the game is typed.
//
// NOT HELD HERE: where the focus stands after the prompt closes (tests/app/buy-prompt-returns-focus.test.ts
// holds it on BUY, through the same road, by tests/app/forge-page.ts); the Armoury (its entries have no deed);
// the Stable and the Loadout (rows of their own: O3239, O3235); a pointer or a finger; the built page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { screens as PROMPT_SCREENS } from '../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../src/ui/binders/buy_confirm';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT, STORE, UPGRADES } from '../../src/ui/binders/main_menu';
import { LOOK_TABS, lookControl, looksOf, screens as OUTFITTER_SCREENS, stateOf as lookState } from '../../src/ui/binders/outfitter';
import type { OutfitView } from '../../src/ui/binders/outfitter';
import { BUY as STORE_BUY, ITEMS, pickedOf, screens as STORE_SCREENS, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { KINDS, SINGLES, rowControl, screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { ENTER, LANDS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
const [PROMPT] = PROMPT_SCREENS;
/** The role of a tab in the file laid (tests/app/buy-prompt-opens-on-buy.test.ts reads the same). */
const TAB = 'tab';
const ROWS = [...KINDS.map((kind) => kind.id), ...SINGLES];
/** The tiles of the Store's things, by the thing. */
const TILE_OF = new Map(ITEMS.map((item) => [tileControl(item.id), item.id] as const));
/** Every level of every land cleared and every look held (tests/app/deed-returns-focus-to-thing.test.ts has the same). */
const CLEARED = { clears: Object.fromEntries(LANDS.map((land) => [land.code, land.levels.map((l) => l.level)])) };
const LOOKS = { unlocks: { ...emptyKept().unlocks, cosmetics: LOOK_TABS.flatMap((tab) => looksOf(tab)).map((i) => i.id) } };
type Page = ReturnType<typeof forgePage>;
const takes = (p: Page, id: string): boolean => p.live().some((c) => c.id === id);
const storeView = (p: Page): StoreView => p.core.view() as StoreView;

/** The Store on a tab, come to from Main by the device alone. */
function storeOn(window: string, device: (typeof CELLS)[number]['device'], at: string, tab: string | null, more: Parameters<typeof forgePage>[3] = {}): Page {
  const p = forgePage(window, device, at, more);
  p.press(STORE);
  expect(STORE_SCREENS, `${at}: the Store stands`).toContain(p.screen());
  if (tab !== null) p.press(tab);
  return p;
}

describe('by the keys alone, Confirm on the tile of the thing picked does the deed on it (rows O3264, O3268, O3271)', () => {
  for (const { window, device } of CELLS) {
    const cell = `${window}, a ${device} alone`;

    it(`${cell}: (1) the Upgrades, every row: Confirm on the row in focus opens the Buy prompt of that row`, () => {
      expect(ROWS.length, 'the forge has more rows than one').toBeGreaterThan(1);
      for (const row of ROWS) {
        const at = `${cell}, ${row}`;
        const p = forgePage(window, device, at);
        p.press(UPGRADES);
        expect(UPGRADES_SCREENS, `${at}: the Upgrades stand`).toContain(p.screen());
        p.to(rowControl(row));
        expect((p.core.view() as ForgeView).selected, `${at}: the row in focus is the row picked`).toBe(row);
        p.confirm();
        expect(p.screen(), `${at}: the Buy prompt stands`).toBe(PROMPT);
        const over = p.core.view() as BuyView;
        expect(over.over === 'upgrades' ? over.forge.selected : null, `${at}: the prompt is of the row that was in focus`).toBe(row);
      }
    }, TEST_MS);

    it(`${cell}: (2) the Store, each tab's first thing to buy: Confirm on its tile opens the Buy prompt of that thing`, () => {
      const tabs = storeOn(window, device, cell, null).live().filter((c) => c.role === TAB).map((c) => c.id);
      expect(tabs.length, `${cell}: the Store has tabs`).toBeGreaterThan(1);
      let met = 0;
      for (const tab of tabs) {
        const tiles = storeOn(window, device, `${cell}, ${tab}`, tab).live().map((c) => c.id).filter((id) => TILE_OF.has(id));
        const tile = tiles.find((id) => {
          const q = storeOn(window, device, `${cell}, ${tab}, ${id}`, tab);
          q.to(id);
          return takes(q, STORE_BUY);
        });
        if (tile === undefined) continue;
        met += 1;
        const at = `${cell}, ${tab}, ${tile}`;
        const p = storeOn(window, device, at, tab);
        p.to(tile);
        expect(pickedOf(storeView(p))?.id, `${at}: the thing in focus is the thing picked`).toBe(TILE_OF.get(tile));
        p.confirm();
        expect(p.screen(), `${at}: the Buy prompt stands`).toBe(PROMPT);
        const over = p.core.view() as BuyView;
        expect(over.over === 'store' ? pickedOf(over.store)?.id : null, `${at}: the prompt is of the thing that was in focus`).toBe(TILE_OF.get(tile));
      }
      expect(met, `${cell}: tabs with a thing to buy`).toBeGreaterThan(1);
    }, TEST_MS);

    it(`${cell}: (3) the Store of a new save with no gold: Confirm on the tile of the thing picked opens nothing and changes nothing`, () => {
      const p = storeOn(window, device, cell, null, { gold: emptyKept().gold });
      const tiles = p.live().map((c) => c.id).filter((id) => TILE_OF.has(id));
      expect(tiles.length, `${cell}: the open tab has tiles`).toBeGreaterThan(1);
      const tile = tiles[tiles.length - 1]!;
      p.to(tile);
      expect(pickedOf(storeView(p))?.id, `${cell}: the thing in focus is the thing picked`).toBe(TILE_OF.get(tile));
      expect(takes(p, STORE_BUY), `${cell}: BUY takes no press for want of gold`).toBe(false);
      const moment = p.moment();
      p.confirm();
      expect(STORE_SCREENS, `${cell}: the Store stands`).toContain(p.screen());
      expect(p.moment(), `${cell}: the Store's moment is the same`).toBe(moment);
      expect(pickedOf(storeView(p))?.id, `${cell}: the thing picked is the same`).toBe(TILE_OF.get(tile));
      expect(p.picture(), `${cell}: the focus stays on the tile`).toBe(tile);
    }, TEST_MS);

    it(`${cell}: (4) the Store, a tile in focus that is not the thing picked: Confirm picks it and opens nothing`, () => {
      const p = storeOn(window, device, cell, null);
      const tiles = p.live().map((c) => c.id).filter((id) => TILE_OF.has(id));
      expect(tiles.length, `${cell}: the open tab has tiles`).toBeGreaterThan(1);
      const [other, tile] = [tiles[0]!, tiles[tiles.length - 1]!];
      p.to(tile);
      // A tap on another tile while the focus stands: the core alone is told, as a finger on the glass tells it.
      expect(p.core.act(other), `${cell}: the tap on ${other}`).toBe('screen');
      expect(pickedOf(storeView(p))?.id, `${cell}: the thing tapped is the thing picked`).toBe(TILE_OF.get(other));
      expect(p.picture(), `${cell}: the focus still stands on ${tile}`).toBe(tile);
      p.confirm();
      expect(STORE_SCREENS, `${cell}: the Store stands, no prompt`).toContain(p.screen());
      expect(pickedOf(storeView(p))?.id, `${cell}: Confirm picked the tile in focus`).toBe(TILE_OF.get(tile));
    }, TEST_MS);

    it(`${cell}: (5) the Outfitter, the first look owned and not worn: Confirm on its tile puts it on`, () => {
      const p = forgePage(window, device, cell, { ...CLEARED, ...LOOKS });
      for (const id of [LEVEL_SELECT, ENTER, START, OUTFITTER]) p.press(id);
      expect(OUTFITTER_SCREENS, `${cell}: the Outfitter stands`).toContain(p.screen());
      const view = (): OutfitView => p.core.view() as OutfitView;
      const owned = looksOf(view().tab).filter((i) => lookState(view(), i) === 'owned');
      expect(owned.length, `${cell}: looks owned and not worn, more than one, so the first is not the last of its list`).toBeGreaterThan(1);
      const look = owned[0]!;
      p.to(lookControl(look.id));
      p.confirm();
      expect(OUTFITTER_SCREENS, `${cell}: the Outfitter still stands`).toContain(p.screen());
      expect(lookState(view(), look), `${cell}: the look that was in focus is worn`).toBe('worn');
    }, TEST_MS);
  }
});
