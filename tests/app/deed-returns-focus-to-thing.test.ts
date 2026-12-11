// AFTER A DEED WHOSE BUTTON THEN GOES, THE FOCUS GOES TO THE TILE OR ROW THE DEED WAS DONE ON (the lead's ruling
// fr7w of Dec 11, 2026, 2:53 AM MT, (a): "A WORKING PICK TURNED ...: after a deed whose button then goes, the
// focus goes to the tile or row the deed was done on, and to the first control only if that too is gone. It
// takes the place of my pick of Dec 3 for these cases ... Reds first, ONE commit over your head for the four
// places you name (Outfitter EQUIP, Stable EQUIP, Upgrades after a single bought, the Store after a weapon
// bought)").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or a controller. In the Outfitter he steps to
// a look far down the grid, picks it, steps on to EQUIP and presses Confirm: the look is worn, EQUIP is gone,
// and the focus stands on the first look of the grid, not on the look he has just put on. The same in the
// Stable after EQUIP (the first line of mutations, or the first mount), on the Upgrades after a single purchase
// is bought (the first row) and in the Store after a weapon is bought (the open tab). His place in the list is
// lost at each deed.
//
// THE PLAN names no place for the focus when the control pressed is gone (game-plan/GAME-PLAN-settings.md l.316,
// game-plan/SCREENS-menus.md l.587): a gap, sent to the planning side by the lead; the ruling above stands in
// its place.
//
// WHY, by reading (the tree of 8f0f18d3). src/app/inputs/intents.ts `Focus.peek` keeps a control while it takes
// a press and, where it does not, takes the first control of the screen (the lead's pick of Dec 3, 2026); what
// was pressed before the button is not kept.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase by a keyboard alone and on each
// window with touch by a controller alone, a returning player with gold for anything, every door earned and
// every level cleared (in the Outfitter, every look held too). In each of the four places: the thing is brought into focus by steps and pressed, the
// deed's button is brought into focus by steps and pressed (and the Buy prompt confirmed where one opens); then
// the deed is done as the screen's own view tells it, the button takes no press any more, the thing still does,
// and the focus stands on the thing. The thing is never the screen's first control (else nothing is proved).
// NOT HELD HERE: a thing the screen picked for the player with no press of his; a deed whose button stays (a
// rank bought with ranks left); REFUND; the ring drawn on the page.
//
// No look, mount, upgrade or weapon is typed here: each is found in the build's own lists by its state.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { CONFIRM, screens as PROMPT_SCREENS } from '../../src/ui/binders/buy_confirm';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT, STORE, UPGRADES } from '../../src/ui/binders/main_menu';
import { EQUIP as WEAR, LOOK_TABS, lookControl, looksOf, pickedOf as lookPicked, screens as OUTFITTER_SCREENS, stateOf as lookState } from '../../src/ui/binders/outfitter';
import type { OutfitView } from '../../src/ui/binders/outfitter';
import { EQUIP as RIDE_IT, MOUNTS, isWon, mountControl, riddenOf, screens as STABLE_SCREENS } from '../../src/ui/binders/stable';
import type { StableView } from '../../src/ui/binders/stable';
import { BUY as STORE_BUY, pickedOf as stockPicked, screens as STORE_SCREENS, stateOf as stockState, stockOf, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { BUY, SINGLES, rowControl, screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { ENTER, LANDS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { CELLS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** Every level of every land cleared: the Land view's START takes a press, every lord fell (tests/app/outfitter-back-returns-to-outfitter.test.ts has the same). */
const CLEARED = { clears: Object.fromEntries(LANDS.map((land) => [land.code, land.levels.map((l) => l.level)])) };
/** Every look of the Outfitter's tabs held by the account: the looks owned, to put one on. */
const LOOKS = { unlocks: { ...emptyKept().unlocks, cosmetics: LOOK_TABS.flatMap((tab) => looksOf(tab)).map((i) => i.id) } };
/** Main's door to the Stable (tests/app/tabs-played.test.ts names it so). */
const STABLE = 'menu.main.stable';
type Page = ReturnType<typeof forgePage>;

/** Whether a control takes a press on the screen that stands. */
const takes = (p: Page, id: string): boolean => p.live().some((c) => c.id === id);
/** The thing pressed, then the deed's button: both brought into focus by steps. The thing is not the screen's first control. */
function deed(p: Page, at: string, thing: string, button: string): void {
  expect(p.live().find((c) => c.aside !== true)?.id, `${at}: the thing is not the screen's first control`).not.toBe(thing);
  p.press(thing);
  expect(takes(p, button), `${at}: with ${thing} picked, ${button} takes a press`).toBe(true);
  p.press(button);
}
/** After the deed: the button takes no press, the thing does, and the focus stands on the thing. */
function held(p: Page, at: string, thing: string, button: string): void {
  expect(takes(p, button), `${at}: after the deed ${button} takes no press`).toBe(false);
  expect(takes(p, thing), `${at}: after the deed ${thing} still takes a press`).toBe(true);
  expect(p.picture(), `${at}: the focus after the deed`).toBe(thing);
}

describe('after a deed whose button then goes, the focus goes to the tile or row the deed was done on (the lead\'s ruling fr7w (a))', () => {
  for (const { window, device } of CELLS) {
    const cell = `${window}, a ${device} alone`;

    it(`${cell}: the Outfitter, EQUIP: the focus is on the look put on`, () => {
      const at = `${cell}, the Outfitter`;
      const p = forgePage(window, device, at, { ...CLEARED, ...LOOKS });
      for (const id of [LEVEL_SELECT, ENTER, START, OUTFITTER]) p.press(id);
      expect(OUTFITTER_SCREENS, `${at}: the Outfitter stands`).toContain(p.screen());
      const view = (): OutfitView => p.core.view() as OutfitView;
      // The last look of the tab shown that is owned and not worn.
      const look = looksOf(view().tab).filter((i) => lookState(view(), i) === 'owned').pop();
      expect(look, `${at}: a look owned and not worn`).toBeDefined();
      const thing = lookControl(look!.id);
      deed(p, at, thing, WEAR);
      expect(OUTFITTER_SCREENS, `${at}: the Outfitter still stands`).toContain(p.screen());
      expect(lookState(view(), look!), `${at}: the look is worn`).toBe('worn');
      expect(lookPicked(view())?.id, `${at}: the look worn is the look picked`).toBe(look!.id);
      held(p, at, thing, WEAR);
    }, TEST_MS);

    it(`${cell}: the Stable, EQUIP: the focus is on the mount taken`, () => {
      const at = `${cell}, the Stable`;
      const p = forgePage(window, device, at, CLEARED);
      p.press(STABLE);
      expect(STABLE_SCREENS, `${at}: the Stable stands`).toContain(p.screen());
      const view = (): StableView => p.core.view() as StableView;
      // The last mount that is won and not ridden.
      const mount = MOUNTS.filter((m) => isWon(view(), m) && m.id !== riddenOf(view())?.id).pop();
      expect(mount, `${at}: a mount won and not ridden`).toBeDefined();
      const thing = mountControl(mount!.id);
      deed(p, at, thing, RIDE_IT);
      expect(STABLE_SCREENS, `${at}: the Stable still stands`).toContain(p.screen());
      expect(riddenOf(view())?.id, `${at}: the mount is ridden`).toBe(mount!.id);
      held(p, at, thing, RIDE_IT);
    }, TEST_MS);

    it(`${cell}: the Upgrades, a single purchase bought: the focus is on its row`, () => {
      const at = `${cell}, the Upgrades`;
      const p = forgePage(window, device, at, CLEARED);
      p.press(UPGRADES);
      expect(UPGRADES_SCREENS, `${at}: the Upgrades stand`).toContain(p.screen());
      const view = (): ForgeView => p.core.view() as ForgeView;
      // The last single purchase of the build's list.
      const single = SINGLES[SINGLES.length - 1]!;
      const thing = rowControl(single);
      deed(p, at, thing, BUY);
      expect(PROMPT_SCREENS, `${at}: BUY opens the prompt`).toContain(p.screen());
      p.press(CONFIRM);
      expect(UPGRADES_SCREENS, `${at}: the Upgrades stand again`).toContain(p.screen());
      expect(view().singles, `${at}: the single purchase is bought`).toContain(single);
      held(p, at, thing, BUY);
    }, TEST_MS);

    it(`${cell}: the Store, a weapon bought: the focus is on its tile`, () => {
      const at = `${cell}, the Store`;
      const p = forgePage(window, device, at, CLEARED);
      p.press(STORE);
      expect(STORE_SCREENS, `${at}: the Store stands`).toContain(p.screen());
      const view = (): StoreView => p.core.view() as StoreView;
      // The last thing of the tab the Store opens on that has a price and is not owned: a weapon.
      const item = stockOf(view()).filter((i) => stockState(view(), i) === 'priced').pop();
      expect(item, `${at}: a weapon of the Store's first tab with a price`).toBeDefined();
      const thing = tileControl(item!.id);
      deed(p, at, thing, STORE_BUY);
      expect(PROMPT_SCREENS, `${at}: BUY opens the prompt`).toContain(p.screen());
      p.press(CONFIRM);
      expect(STORE_SCREENS, `${at}: the Store stands again`).toContain(p.screen());
      expect(stockState(view(), item!), `${at}: the weapon is owned`).toBe('owned');
      expect(stockPicked(view())?.id, `${at}: the weapon bought is the thing picked`).toBe(item!.id);
      held(p, at, thing, STORE_BUY);
    }, TEST_MS);
  }
});
