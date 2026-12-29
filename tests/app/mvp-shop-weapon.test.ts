import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor, readCode, settingRules } from '../../src/app/save/index';
import { composed, quietField, SEED, toDefeat, windowOf } from './helpers';
import { browser, rules, turn, unanswered, until } from './save/web';

it.each(['purchase', 'identical'])('takeover during a pending account write: %s', async scenario => {
  const web = browser(), first = web.tab(), disk = new Map<string, string>();
  const a = createSaves({ door: memoryDoor(disk), tabs: first.tabs });
  await a.open();
  const prompts: ((confirmed: boolean) => void)[] = [];
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves: a,
    confirmLoadSaved: () => new Promise<boolean>(resolve => prompts.push(resolve)) });
  const price = core.data.number('price_starter_weapon');
  const flag = settingRules().find(r => r.portable && typeof r.initial === 'boolean')!.name;
  await a.changeAccount(draft => { draft.gold = 2 * price; draft.settings[flag] = false; });
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'menu.main.store', 'menu.store.item.knight_lance', 'menu.store.buy'])
    expect(core.act(id), id).not.toBe('none');
  await a.retry();
  const b = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await b.open();
  first.freeze();
  const pending = a.setSetting(flag, scenario === 'purchase');
  await turn(); // The ordinary write is waiting on the frozen tab's claim check.
  if (scenario === 'purchase') expect(core.act('menu.store.buy.confirm')).not.toBe('none');
  expect(a.status()).toBe('saved');
  expect(a.hasPendingWrites()).toBe(true);
  const displaced = a.exportCode();
  expect((await unanswered(web, b.takeOver())).status).toBe('saved');
  const stored = new Map(disk);
  await first.wake();
  await pending;
  expect(a.status()).toBe('elsewhere');
  expect(a.account().gold).toBe(2 * price);
  expect(a.account().unlocks.weapons).not.toContain('knight_lance');
  expect(a.exportCode()).toBe(b.exportCode());
  expect(disk).toEqual(stored);
  const take = () => {
    const id = 'menu.save.take_over';
    expect(composed(core).controls.some(c => c.enabled && c.id === id)).toBe(true);
    expect(core.act(id)).not.toBe('none');
  };
  if (scenario === 'purchase') {
    expect(a.temporaryExport()).toBe(displaced);
    expect(readCode(a.temporaryExport()!, rules)).toMatchObject({
      ok: true, account: { gold: price, unlocks: { weapons: ['knight_lance'] }, settings: { [flag]: true } },
    });
    take();
    take(); // A second press must not bypass the pending choice.
    expect(prompts).toHaveLength(1);
    prompts.shift()!(false);
    await turn();
    expect(b.status()).toBe('saved');
    expect(a.status()).toBe('elsewhere');
    expect(a.temporaryExport()).toBe(displaced);
    expect(disk).toEqual(stored);
    take();
    prompts.shift()!(true);
  } else {
    expect(a.temporaryExport()).toBeNull();
    take();
    expect(prompts).toHaveLength(0);
  }
  await until(() => a.status() === 'saved' && b.status() === 'elsewhere' && a.temporaryExport() === null,
    'stored profile reloaded after reclaiming the tab');
  expect(a.temporaryExport()).toBeNull();
  expect(a.account().gold).toBe(2 * price);
  expect(a.account().unlocks.weapons).not.toContain('knight_lance');
});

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
