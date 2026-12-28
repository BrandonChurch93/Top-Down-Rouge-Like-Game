import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { quietField, SEED, toDefeat, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('freezing on Store confirmation keeps the weapon and debits its price once', async () => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField, resultLeftOpen: true });
  const weapon = 'knight_lance', price = core.data.number('price_starter_weapon');
  core.act('menu.title.ride');
  core.step();
  core.state()!.gold.collected = Math.ceil(2 * price / core.data.number('gold_kept_on_death'));
  toDefeat(core);
  await saves.retry();
  core.step();
  const earned = saves.account().gold;
  expect(earned).toBeGreaterThanOrEqual(price);
  expect(saves.account().unlocks.weapons).not.toContain(weapon);
  for (const id of ['run.result.main_menu', 'menu.main.store', 'menu.store.item.' + weapon,
    'menu.store.buy', 'menu.store.buy.confirm']) {
    expect(core.act(id), id).not.toBe('none');
  }
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  expect(saves.account().unlocks.weapons).toContain(weapon);
  expect(saves.account().gold).toBe(earned - price);
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect.soft(fresh.account().unlocks.weapons).toContain(weapon);
  expect.soft(fresh.account().gold).toBe(earned - price);
  expect(Object.keys(fresh.account().receipts)).toHaveLength(1);
});
