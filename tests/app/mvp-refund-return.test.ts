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

it.each(['banked', 'reading'])('closing on a confirmed refund keeps the gold and removes the ranks: purchase %s', async phase => {
  const web = browser(), tab = web.tab();
  const store = new Map<string, string>();
  const door = memoryDoor(store);
  const saves = createSaves({ door, tabs: tab.tabs });
  await saves.open();
  const kind = 'up_damage', next = phase === 'reading' ? rankPrice(kind, 2) : 0;
  const price = rankPrice(kind, 1) + next;
  await saves.changeAccount(a => { a.rides = 1; a.gold = price; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const press = (id: string) => {
    expect(composed(core).controls.some(c => c.id === id && c.enabled), id).toBe(true);
    expect(core.act(id)).toBe('screen');
  };
  for (const id of [MAIN_MENU, UPGRADES, rowControl(kind), BUY, PAY]) press(id);
  await saves.retry();
  expect(saves.account().gold).toBe(next);
  expect(saves.account().ranks[kind]).toBe(1);
  const before = new Map(store);
  let resume: (() => void) | undefined;
  if (phase === 'reading') {
    const read = door.read;
    door.read = async key => {
      door.read = read;
      await new Promise<void>(resolve => { resume = resolve; });
      return read(key);
    };
    tab.freeze();
    press(BUY);
    press(PAY);
    await turn();
    expect(resume).toBeDefined();
    expect(saves.account().gold).toBe(0);
    expect(saves.account().ranks[kind]).toBe(2);
  }
  press(REFUND);
  press(RETURN);
  if (phase === 'banked') tab.freeze();
  else {
    await turn();
    expect(store).toEqual(before);
    resume!();
  }
  await turn();
  const disk = new Map(store);
  if (phase === 'reading') {
    await tab.wake();
    await turn();
    expect(store).toEqual(disk);
    expect(saves.hasPendingWrites()).toBe(false);
  }
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect.soft(fresh.account().gold).toBe(price);
  expect(fresh.account().ranks[kind] ?? 0).toBe(0);
});
