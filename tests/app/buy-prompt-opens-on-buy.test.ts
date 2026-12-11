// THE BUY PROMPT OF AN UPGRADE OPENS WITH THE FOCUS ON BUY, OF A WEAPON OR A LOOK ON CANCEL (the lead's order
// fr7m of Dec 10, 2026, 7:00 PM MT: "a failing test for each fault"; floor reader 7's fault 24).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. On the Upgrades he
// picks a kind and presses BUY: the prompt opens with the focus on CANCEL. His Confirm closes the prompt and
// nothing is bought; to buy a rank he must step to BUY each time, rank after rank.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.316: "the Buy prompt opens with `BUY` in focus for an upgrade,
// which can be refunded, and with `CANCEL` in focus for a weapon or a look, which cannot (LR433)".
// game-plan/LEAD-RULINGS.md LR433, the same words, and why: "a second press of the button that opened the
// prompt then never spends gold that cannot come back".
//
// WHY, by reading (the tree of 46b9fc19): the focus first lands on the first control of a new screen that
// takes a press and is not of the header (src/app/inputs/intents.ts, `Focus.peek`); the prompt's first is
// CANCEL in every window, and no rule names the prompt of a rank.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Main of a player with gold for anything
// (./forge-page):
//  (1) RED TODAY: the Upgrades, the first kind of the forge picked, BUY pressed: the prompt of a rank
//      stands with the focus on its BUY.
//  (2) A GUARD OF THE CURE, green today: on each tab of the Store that has a thing to buy, the first such
//      thing picked, BUY pressed: the prompt stands with the focus on CANCEL. The tabs and the things are
//      found on the composed Store, none is typed; a weapon and a look are both met (the prompt's moments
//      are more than one).
//  (3) THE SINGLE PURCHASES OF THE FORGE (the lead's ruling fr7u of Dec 11, 2026, 12:06 AM MT: "a single
//      purchase of the forge opens its Buy prompt on BUY": l.316 gives BUY to an upgrade, which can be
//      refunded, and game-plan/GAME-PLAN-systems.md l.486 says the Refund "gives back all the gold spent
//      there: every rank and the three single purchases"). Each single of the forge picked, BUY pressed: the
//      prompt of a single stands with the focus on its BUY. RED on the tree of 43180fdb, where the rule of
//      fault 24 was kept to the prompt of a rank by a pick of floor reader 7, undone by that ruling.
// NOT HELD HERE: the prompt over the Loadout (a weapon: CANCEL by the same line; walked, sound, no test); a
// pointer or a finger; the ring drawn on a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { CANCEL, CONFIRM, momentOf, screens as PROMPT_SCREENS } from '../../src/ui/binders/buy_confirm';
import { STORE, UPGRADES } from '../../src/ui/binders/main_menu';
import { BUY as STORE_BUY, ITEMS, screens as STORE_SCREENS, tileControl } from '../../src/ui/binders/store';
import { BUY, KINDS, SINGLES, newSaveView, rowControl, screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
const [PROMPT] = PROMPT_SCREENS;
/** The prompt's moment of a rank of the forge, as the prompt's binder names it. */
const RANK = momentOf({ over: 'upgrades', forge: newSaveView() });
/** The prompt's moment of a single purchase of the forge, as the prompt's binder names it. */
const singleMoment = (single: string): string => momentOf({ over: 'upgrades', forge: { ...newSaveView(), selected: single } });
/** The role of a tab in the file laid (src/app/inputs/intents.ts reads the same). */
const TAB = 'tab';
/** The tiles of the Store's things. */
const TILES = new Set(ITEMS.map((item) => tileControl(item.id)));

describe('The Buy prompt opens with the focus on BUY for an upgrade and on CANCEL for a weapon or a look (GAME-PLAN-settings.md l.316, LR433; fault 24)', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: the Upgrades, a kind picked, BUY: the prompt of a rank opens with the focus on its BUY`, () => {
      const p = forgePage(window, device, at);
      p.press(UPGRADES);
      expect(UPGRADES_SCREENS, `${at}: the Upgrades stand`).toContain(p.screen());
      p.press(rowControl(KINDS[0]!.id));
      p.press(BUY);
      expect(`${p.screen()}/${p.moment()}`, `${at}: the prompt of a rank stands`).toBe(`${PROMPT}/${RANK}`);
      expect(p.live().map((c) => c.id), `${at}: the prompt has CANCEL and BUY`).toEqual(expect.arrayContaining([CANCEL, CONFIRM]));
      expect(p.picture(), `${at}: the focus as the prompt opens`).toBe(CONFIRM);
    }, TEST_MS);

    it(`${at}: the Upgrades, each single purchase picked, BUY: the prompt of a single opens with the focus on its BUY`, () => {
      expect(SINGLES.length, `${at}: the forge has single purchases`).toBeGreaterThan(0);
      for (const single of SINGLES) {
        const p = forgePage(window, device, `${at}, ${single}`);
        p.press(UPGRADES);
        expect(UPGRADES_SCREENS, `${at}, ${single}: the Upgrades stand`).toContain(p.screen());
        p.press(rowControl(single));
        p.press(BUY);
        expect(`${p.screen()}/${p.moment()}`, `${at}, ${single}: the prompt of a single stands`).toBe(`${PROMPT}/${singleMoment(single)}`);
        expect(singleMoment(single), `${at}, ${single}: the prompt of a single is not the prompt of a rank`).not.toBe(RANK);
        expect(p.live().map((c) => c.id), `${at}, ${single}: the prompt has CANCEL and BUY`).toEqual(expect.arrayContaining([CANCEL, CONFIRM]));
        expect(p.picture(), `${at}, ${single}: the focus as the prompt opens`).toBe(CONFIRM);
      }
    }, TEST_MS);

    it(`${at}: the Store, each tab with a thing to buy: the prompt opens with the focus on CANCEL`, () => {
      const tabs = (() => {
        const p = forgePage(window, device, at);
        p.press(STORE);
        expect(STORE_SCREENS, `${at}: the Store stands`).toContain(p.screen());
        return p.live().filter((c) => c.role === TAB).map((c) => c.id);
      })();
      expect(tabs.length, `${at}: the Store has tabs`).toBeGreaterThan(1);
      const met = new Set<string>();
      for (const tab of tabs) {
        const p = forgePage(window, device, `${at}, ${tab}`);
        p.press(STORE);
        p.press(tab);
        // The first thing of the tab that can be bought: picked, the Store's BUY takes a press.
        const thing = p.live().map((c) => c.id).filter((id) => TILES.has(id)).find((id) => {
          const q = forgePage(window, device, `${at}, ${tab}, ${id}`);
          q.press(STORE);
          q.press(tab);
          q.press(id);
          return q.live().some((c) => c.id === STORE_BUY);
        });
        if (thing === undefined) continue;
        p.press(thing);
        p.press(STORE_BUY);
        expect(p.screen(), `${at}, ${tab}, ${thing}: the prompt stands`).toBe(PROMPT);
        expect(p.moment(), `${at}, ${tab}, ${thing}: not the prompt of a rank`).not.toBe(RANK);
        expect(p.picture(), `${at}, ${tab}, ${thing}: the focus as the prompt opens`).toBe(CANCEL);
        met.add(p.moment());
      }
      expect(met.size, `${at}: a weapon and a look are both met`).toBeGreaterThan(1);
    }, TEST_MS);
  }
});
