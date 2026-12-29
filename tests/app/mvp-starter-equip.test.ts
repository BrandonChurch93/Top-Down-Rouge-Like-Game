import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { BUY, itemOf, tileControl } from '../../src/ui/binders/store';
import { RIDE_OUT, tileControl as equip } from '../../src/ui/binders/loadout';
import { SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('keeps a starter bought and equipped while Store is saving a newly seen weapon', async () => {
  const web = browser(), tab = web.tab(), disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk), tabs: tab.tabs });
  await saves.open();
  const starter = 'knight_lance', found = 'pyre_nova';
  await saves.changeAccount(a => {
    a.rides = 5;
    a.clears.LA1 = [1, 2, 3, 4];
    a.gold = itemOf(starter)!.price!;
    a.revealed.push(found);
    a.fresh.push(found);
  });
  const page = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const route = ['level_select', 'menu.map.enter', 'menu.land.start'];
  const press = (core: typeof page, ...ids: string[]) => {
    for (const id of ids) expect(core.act(id), id).not.toBe('none');
  };
  press(page, 'menu.title.main_menu', 'menu.main.store', tileControl(found));
  // No lock response between the NEW badge disappearing and closing on Equip.
  tab.freeze();
  await turn();
  press(page, tileControl(starter), BUY, 'menu.store.buy.confirm', 'back', ...route, equip('starter', starter));
  expect(saves.account().loadout?.starter).toBe(starter);
  await turn();
  const snapshot = new Map(disk);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(snapshot), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.account().gold).toBe(0);
  expect(fresh.account().unlocks.weapons).toEqual([starter]);
  const reopened = createCore({ window: windowOf('wide'), seed: SEED, saves: fresh });
  press(reopened, 'menu.title.main_menu', ...route, RIDE_OUT);
  expect(reopened.state()!.meta.start.loadout.starter).toBe(starter);
});
