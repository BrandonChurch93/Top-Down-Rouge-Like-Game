import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { BUY, KINDS, rankPrice, rowControl } from '../../src/ui/binders/upgrades';
import { quietField, SEED, toDefeat, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('closing on rank confirmation keeps the rank and charges the paid ride once', async () => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField, resultLeftOpen: true });
  const kind = KINDS[0]!.id, price = rankPrice(kind, 1);
  core.act('menu.title.ride');
  core.step();
  core.state()!.gold.collected = Math.ceil(2 * price / core.data.number('gold_kept_on_death'));
  toDefeat(core);
  await saves.retry();
  core.step();
  const earned = saves.account().gold;
  expect(earned).toBeGreaterThanOrEqual(price);
  for (const id of ['run.result.upgrades', rowControl(kind), BUY, 'menu.store.buy.confirm']) {
    expect(core.act(id), id).not.toBe('none');
  }
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  expect(saves.account().ranks[kind]).toBe(1);
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.account().ranks[kind]).toBe(1);
  expect(fresh.account().gold).toBe(earned - price);
  expect(Object.keys(fresh.account().receipts)).toHaveLength(1);
});
