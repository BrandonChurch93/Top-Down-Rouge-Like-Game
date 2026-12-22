// GAME-PLAN-settings.md l.316 and addendum 055: Confirm on a picked row or tile opens Buy.
// Back and CANCEL owe the focus to that control, not to the BUY button whose deed it did.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { CANCEL, screens as PROMPTS, thingOf } from '../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../src/ui/binders/buy_confirm';
import { STORE, UPGRADES } from '../../src/ui/binders/main_menu';
import { DEVICES } from '../../src/ui/binders/remap_keys';
import { BUY as STORE_BUY, pickedOf, screens as STORES, stateOf, stockOf, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { BUY, KINDS, rowControl, screens as FORGES } from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { WINDOWS } from './pause-page';

describe('Confirm on a picked row or tile: closing Buy restores its exact opener (GAME-PLAN-settings.md l.316)', () => {
  for (const window of WINDOWS) for (const device of DEVICES) for (const way of ['Back', 'CANCEL']) {
    const at = `${window}, ${device}, ${way}`;

    it(`${at}: Upgrades returns to the row`, () => {
      const p = forgePage(window, device, at);
      p.press(UPGRADES);
      expect(FORGES).toContain(p.screen());
      const view = (): ForgeView => p.core.view() as ForgeView;
      const row = KINDS[1]!.id;
      const opener = rowControl(row);
      expect(p.picture()).not.toBe(opener);
      p.to(opener);
      expect(view().selected).toBe(row);
      expect(p.live().some((c) => c.id === BUY)).toBe(true);
      const gold = view().gold, from = { ...p.core.screen() };
      expect(p.picture()).toBe(opener);
      p.confirm();
      expect(PROMPTS).toContain(p.screen());
      const prompt = p.core.view() as BuyView;
      expect(prompt.over).toBe('upgrades');
      expect(thingOf(prompt)).toBe(row);
      if (way === 'Back') p.back(); else p.press(CANCEL);
      expect(p.core.screen()).toEqual(from);
      expect(view().selected).toBe(row);
      expect(view().gold).toBe(gold);
      expect(p.picture()).toBe(opener);
    }, RIDES_LOOP_MS);

    it(`${at}: Store returns to the tile`, () => {
      const p = forgePage(window, device, at);
      p.press(STORE);
      expect(STORES).toContain(p.screen());
      const view = (): StoreView => p.core.view() as StoreView;
      const item = stockOf(view()).slice(1).find((i) => stateOf(view(), i) === 'priced');
      expect(item, 'a nonfirst weapon with a price').toBeDefined();
      const opener = tileControl(item!.id);
      p.to(opener);
      expect(pickedOf(view())?.id).toBe(item!.id);
      expect(p.live().some((c) => c.id === STORE_BUY)).toBe(true);
      const gold = view().gold, from = { ...p.core.screen() };
      expect(p.picture()).toBe(opener);
      p.confirm();
      expect(PROMPTS).toContain(p.screen());
      const prompt = p.core.view() as BuyView;
      expect(prompt.over).toBe('store');
      expect(thingOf(prompt)).toBe(item!.id);
      if (way === 'Back') p.back(); else p.press(CANCEL);
      expect(p.core.screen()).toEqual(from);
      expect(pickedOf(view())?.id).toBe(item!.id);
      expect(view().gold).toBe(gold);
      expect(p.picture()).toBe(opener);
    }, RIDES_LOOP_MS);
  }
});
