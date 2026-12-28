import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RIDE_OUT, type LoadoutView } from '../../src/ui/binders/loadout';
import { EQUIP, mountControl } from '../../src/ui/binders/stable';
import { quietField, SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('freezing on Stable Equip keeps the chosen mount in the next tab’s loadout and ride', async () => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  const mount = 'mount_giant_boar';
  await saves.open();
  await saves.changeAccount(account => {
    account.rides = 1;
    account.doors.push('stable');
    account.unlocks.mounts.push(mount);
  });
  const options = { window: windowOf('wide'), seed: SEED, modules: quietField };
  const core = createCore({ ...options, saves });
  for (const id of ['menu.title.main_menu', 'menu.main.stable', mountControl(mount), EQUIP]) {
    expect(core.act(id), id).not.toBe('none');
  }
  tab.freeze();
  await turn();
  const disk = new Map(store);
  tab.end();
  expect(saves.account().loadout?.mount).toBe(mount);

  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  const next = createCore({ ...options, saves: fresh });
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) {
    expect(next.act(id), id).not.toBe('none');
  }
  const selected = (next.view() as LoadoutView).mount;
  expect(next.act(RIDE_OUT)).not.toBe('none');
  expect([selected, next.state()!.meta.start.loadout.mount]).toEqual([mount, mount]);
});
