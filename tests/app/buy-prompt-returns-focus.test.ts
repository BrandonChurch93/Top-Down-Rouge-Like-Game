// CLOSING THE BUY OR THE REFUND PROMPT GIVES THE FOCUS BACK TO THE BUTTON THAT OPENED IT (the lead's order
// fr7m of Dec 10, 2026, 7:00 PM MT: "a failing test for each fault"; floor reader 7's fault 25).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. On a tab of the Store
// he picks a thing and presses BUY; the prompt opens; he presses Back or CANCEL. The Store stands again and
// the focus is on its first tab, WEAPONS, whichever tab he was on: his next Confirm leaves his tab. On the
// Upgrades of the computer the same press leaves the focus on the first row, after BUY as after REFUND, and
// after a rank is bought: he walks to BUY again for every rank.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.316: "opening any modal (Buy confirm, Refund confirm, ...)
// moves focus into the modal and traps focus inside until closed. ... Closing a modal restores focus to the
// exact button or grid tile that opened it." game-plan/GAME-PLAN-exact-rules.md I4: "Buy or Refund confirm |
// Upgrades, Store or Loadout | Cancels without a wallet or item change".
//
// WHY, by reading (the tree of 46b9fc19): the press that led to a screen is kept and given back for the
// screens of a list (src/app/inputs/intents.ts, `Focus.leaves`, `RETURNS_TO_OPENER`); the two prompts are
// not of it, and the screen under them, standing again, is new to the focus.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Main of a player with gold for anything
// (./forge-page):
//  (1) the Upgrades, the first kind picked, BUY: the prompt closed by Back, by CANCEL, and by its own BUY
//      (a rank bought, BUY still taking a press): the Upgrades stand and the focus is on BUY;
//  (2) a rank bought, REFUND: the prompt closed by Back and by CANCEL: the focus is on REFUND;
//  (3) the Store, each tab with a thing to buy, the first such thing picked, BUY: the prompt closed by Back
//      and by CANCEL: the Store stands as it stood and the focus is on its BUY.
// The tabs and the things are found on the composed Store, none is typed.
// RED TODAY: (3) in every cell; of (1) the rank bought in every cell (the focus on the first row on the
// computer, on REFUND elsewhere); the rest of (1) and (2) on the computer. On the tablet and the two
// phones Back and CANCEL of (1) and (2) are green today by another fault alone (fault 26: BUY, or REFUND,
// is where the focus first lands there; tests/app/upgrades-opens-on-first-row.test.ts).
// NOT HELD HERE: the Refund confirmed (REFUND takes no press after it); a thing of the Store bought (its BUY
// takes no press after it); the prompt over the Loadout (not walked); a pointer or a finger; the ring.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { CANCEL, CONFIRM, screens as PROMPT_SCREENS } from '../../src/ui/binders/buy_confirm';
import { STORE, UPGRADES } from '../../src/ui/binders/main_menu';
import { screens as REFUND_SCREENS } from '../../src/ui/binders/refund_confirm';
import { BUY as STORE_BUY, ITEMS, pickedOf, screens as STORE_SCREENS, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { BUY, KINDS, REFUND, rowControl, screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
const [PROMPT] = PROMPT_SCREENS;
const [REFUND_PROMPT] = REFUND_SCREENS;
/** The role of a tab in the file laid (src/app/inputs/intents.ts reads the same). */
const TAB = 'tab';
/** The tiles of the Store's things. */
const TILES = new Set(ITEMS.map((item) => tileControl(item.id)));
/** The ways a prompt closes with nothing changed: the key or the button of Back, and its CANCEL. */
const WAYS = ['Back', 'CANCEL'] as const;
type Page = ReturnType<typeof forgePage>;
const close = (p: Page, way: (typeof WAYS)[number]): void => (way === 'Back' ? p.back() : p.press(CANCEL));
const stands = (p: Page): string => `${p.screen()}/${p.moment()}`;

/** A page on the Upgrades with the first kind of the forge picked. */
function forge(window: string, device: (typeof CELLS)[number]['device'], at: string): Page {
  const p = forgePage(window, device, at);
  p.press(UPGRADES);
  expect(UPGRADES_SCREENS, `${at}: the Upgrades stand`).toContain(p.screen());
  p.press(rowControl(KINDS[0]!.id));
  return p;
}

describe('Closing the Buy or the Refund prompt gives the focus back to the button that opened it (GAME-PLAN-settings.md l.316; fault 25)', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    for (const way of WAYS) {
      it(`${at}: the Upgrades, BUY, the prompt closed by ${way}: the focus is on BUY`, () => {
        const p = forge(window, device, at);
        // press(BUY) on a picked row confirms the row, not the button.
        p.to(BUY);
        expect(p.picture()).toBe(BUY);
        const selected = (p.core.view() as ForgeView).selected;
        const from = stands(p);
        p.confirm();
        expect(p.screen(), `${at}: the prompt stands`).toBe(PROMPT);
        close(p, way);
        expect(stands(p), `${at}: the Upgrades stand as they stood`).toBe(from);
        expect((p.core.view() as ForgeView).selected).toBe(selected);
        expect(p.picture(), `${at}: the focus after ${way}`).toBe(BUY);
      }, TEST_MS);

      it(`${at}: the Upgrades, a rank bought, REFUND, the prompt closed by ${way}: the focus is on REFUND`, () => {
        const p = forge(window, device, at);
        p.press(BUY);
        p.press(CONFIRM);
        const from = stands(p);
        p.press(REFUND);
        expect(p.screen(), `${at}: the Refund prompt stands`).toBe(REFUND_PROMPT);
        close(p, way);
        expect(stands(p), `${at}: the Upgrades stand as they stood`).toBe(from);
        expect(p.picture(), `${at}: the focus after ${way}`).toBe(REFUND);
      }, TEST_MS);
    }

    it(`${at}: the Upgrades, BUY, the rank bought by the prompt's BUY: the focus is on BUY, which takes a press`, () => {
      const p = forge(window, device, at);
      p.press(BUY);
      p.press(CONFIRM);
      expect(UPGRADES_SCREENS, `${at}: the Upgrades stand after the purchase`).toContain(p.screen());
      expect(p.live().some((c) => c.id === BUY), `${at}: BUY takes a press after the purchase`).toBe(true);
      expect(p.picture(), `${at}: the focus after the purchase`).toBe(BUY);
    }, TEST_MS);

    it(`${at}: the Store, each tab with a thing to buy, BUY, the prompt closed by Back and by CANCEL: the focus is on BUY`, () => {
      const tabs = (() => {
        const p = forgePage(window, device, at);
        p.press(STORE);
        expect(STORE_SCREENS, `${at}: the Store stands`).toContain(p.screen());
        return p.live().filter((c) => c.role === TAB).map((c) => c.id);
      })();
      expect(tabs.length, `${at}: the Store has tabs`).toBeGreaterThan(1);
      let met = 0;
      for (const tab of tabs) {
        const open = (name: string): Page => {
          const p = forgePage(window, device, name);
          p.press(STORE);
          p.press(tab);
          return p;
        };
        // The first thing of the tab that can be bought: picked, the Store's BUY takes a press.
        const thing = open(`${at}, ${tab}`).live().map((c) => c.id).filter((id) => TILES.has(id)).find((id) => {
          const q = open(`${at}, ${tab}, ${id}`);
          q.press(id);
          return q.live().some((c) => c.id === STORE_BUY);
        });
        if (thing === undefined) continue;
        met += 1;
        for (const way of WAYS) {
          const name = `${at}, ${tab}, ${thing}, ${way}`;
          const p = open(name);
          p.press(thing);
          const from = stands(p);
          expect(p.picture()).toBe(thing);
          p.confirm();
          expect(p.screen(), `${name}: the tile opened the prompt`).toBe(PROMPT);
          close(p, way);
          expect(stands(p)).toBe(from);
          expect(p.picture()).toBe(thing);
          // A walk through the grid can pick a locked thing and lose BUY. Pick the same thing
          // as a tap does with focus on the rail, then walk backwards to BUY without crossing stock.
          p.to(tab);
          expect(p.core.act(thing)).toBe('screen');
          for (let i = p.live().length; i > 0 && p.picture() !== STORE_BUY; i -= 1) p.step('up');
          expect(p.picture()).toBe(STORE_BUY);
          expect(tileControl(pickedOf(p.core.view() as StoreView)!.id)).toBe(thing);
          p.confirm();
          expect(p.screen(), `${name}: the prompt stands`).toBe(PROMPT);
          close(p, way);
          expect(stands(p), `${name}: the Store stands as it stood`).toBe(from);
          expect(tileControl(pickedOf(p.core.view() as StoreView)!.id)).toBe(thing);
          expect(p.picture(), `${name}: the focus after ${way}`).toBe(STORE_BUY);
        }
      }
      expect(met, `${at}: more than one tab has a thing to buy`).toBeGreaterThan(1);
    }, TEST_MS);
  }
});
