import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CONFIRM as PAY } from '../../src/ui/binders/buy_confirm';
import { UPGRADES } from '../../src/ui/binders/main_menu';
import { CONFIRM as RETURN } from '../../src/ui/binders/refund_confirm';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { BUY, REFUND, rankPrice, rowControl } from '../../src/ui/binders/upgrades';
import { composed, SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('closing on a confirmed refund keeps the returned gold and removes the rank', async () => {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const kind = 'up_damage', price = rankPrice(kind, 1);
  await saves.changeAccount(a => { a.rides = 1; a.gold = price; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const press = (id: string) => {
    expect(composed(core).controls.some(c => c.id === id && c.enabled), id).toBe(true);
    expect(core.act(id)).toBe('screen');
  };
  for (const id of [MAIN_MENU, UPGRADES, rowControl(kind), BUY, PAY]) press(id);
  await saves.retry(); // The purchase is durable; only the refund races the close.
  expect(saves.account().gold).toBe(0);
  expect(saves.account().ranks[kind]).toBe(1);
  press(REFUND);
  press(RETURN);
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect.soft(fresh.account().gold).toBe(price);
  expect(fresh.account().ranks[kind] ?? 0).toBe(0);
});
