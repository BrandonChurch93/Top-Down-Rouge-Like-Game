// Keep one page through each sequence. Later prompts must not inherit the previous opener.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { CANCEL, CONFIRM, screens as BUY_PROMPT, thingOf } from '../../src/ui/binders/buy_confirm';
import type { BuyView } from '../../src/ui/binders/buy_confirm';
import { UPGRADES } from '../../src/ui/binders/main_menu';
import { CANCEL as KEEP, CONFIRM as RETURN, screens as REFUND_PROMPT } from '../../src/ui/binders/refund_confirm';
import { DEVICES } from '../../src/ui/binders/remap_keys';
import { BUY, KINDS, REFUND, SINGLES, rankOf, rankPrice, rowControl, screens as FORGE, singlePrice } from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { TOUCH } from './pause-page';

describe('Upgrades: consecutive prompts on one page', () => {
  for (const device of DEVICES) {
    it(`${device}: buy a rank from its row, back out of BUY, then cancel twice from the row`, () => {
      const kind = KINDS[1]!.id, row = rowControl(kind);
      const left = rankPrice(kind, 2);
      const p = forgePage(TOUCH[0]!, device, kind, { gold: rankPrice(kind, 1) + left });
      const view = (): ForgeView => p.core.view() as ForgeView;
      const open = (from: string): void => {
        expect(p.picture()).toBe(from);
        expect(view().selected).toBe(kind);
        p.confirm();
        expect(BUY_PROMPT).toContain(p.screen());
        expect(thingOf(p.core.view() as BuyView)).toBe(kind);
      };
      const returned = (to: string): void => {
        expect(FORGE).toContain(p.screen());
        expect(p.picture()).toBe(to);
        expect(view().selected).toBe(kind);
        expect(rankOf(view(), kind)).toBe(1);
        expect(view().gold).toBe(left);
        expect(p.live().some((c) => c.id === BUY)).toBe(true);
      };
      p.press(UPGRADES);
      p.press(row);
      open(row);
      p.press(CONFIRM);
      returned(BUY);
      open(BUY);
      p.back();
      returned(BUY);
      p.press(row);
      open(row);
      p.press(CANCEL);
      returned(row);
      open(row);
      p.back();
      returned(row);
    }, RIDES_LOOP_MS);

    it(`${device}: spend the last gold on a single, retry its row, cancel and confirm REFUND`, () => {
      const single = SINGLES[SINGLES.length - 1]!, row = rowControl(single);
      const gold = singlePrice(single);
      const p = forgePage(TOUCH[0]!, device, single, { gold });
      const view = (): ForgeView => p.core.view() as ForgeView;
      const owns = (): void => {
        expect(FORGE).toContain(p.screen());
        expect(view().gold).toBe(0);
        expect(view().singles).toEqual([single]);
      };
      p.press(UPGRADES);
      p.press(row);
      expect(p.picture()).toBe(row);
      p.confirm();
      expect(BUY_PROMPT).toContain(p.screen());
      expect(thingOf(p.core.view() as BuyView)).toBe(single);
      p.press(CONFIRM);
      owns();
      expect(p.live().some((c) => c.id === BUY)).toBe(false);
      expect(p.picture()).toBe(row);
      p.confirm();
      owns();
      expect(p.picture()).toBe(row);
      p.to(REFUND);
      expect(p.picture()).toBe(REFUND);
      p.confirm();
      expect(REFUND_PROMPT).toContain(p.screen());
      p.press(KEEP);
      owns();
      expect(p.picture()).toBe(REFUND);
      p.confirm();
      expect(REFUND_PROMPT).toContain(p.screen());
      p.press(RETURN);
      expect(FORGE).toContain(p.screen());
      expect(view().gold).toBe(gold);
      expect(view().singles).toEqual([]);
      const live = p.live().map((c) => c.id);
      expect(live).not.toContain(REFUND);
      expect(live).toContain(p.picture());
    }, RIDES_LOOP_MS);
  }
});
