import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RIDE_OUT, type LoadoutView } from '../../src/ui/binders/loadout';
import { EQUIP, mountControl, type StableView } from '../../src/ui/binders/stable';
import { quietField, SEED, windowOf } from './helpers';
import { browser, turn } from './save/web';

it('resumes the first ride after dismissing NEW and equipping the Giant Boar before the lock reply', async () => {
  const web = browser(), tab = web.tab(), store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  const loadout = { mount: 'mount_giant_boar', starter: 'knight_lance' };
  await saves.open();
  await saves.changeAccount(a => {
    a.rides = 10;
    a.clears.LA1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    a.doors.push('stable');
    a.unlocks.mounts.push(loadout.mount);
    a.fresh.push(loadout.mount);
    a.unlocks.weapons.push(loadout.starter);
    a.loadout = { ...loadout, mount: 'mount_destrier' };
  });
  const options = { window: windowOf('wide'), seed: SEED };
  const core = createCore({ ...options, saves });
  for (const id of ['menu.title.main_menu', 'menu.main.stable', mountControl(loadout.mount)]) {
    expect(core.act(id), id).not.toBe('none');
  }
  tab.freeze();
  await turn();
  for (const id of [EQUIP, 'back', 'level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT]) {
    expect(core.act(id), id).not.toBe('none');
  }
  const start = core.state()!;
  expect(start.meta.start.loadout).toMatchObject(loadout);
  const hp = start.rider.maxHp;
  expect(start.rider.hp).toBe(hp);
  const away = core.away()!;
  void saves.leave(away.state, away.why);
  await turn();
  const disk = new Map(store);
  tab.end();
  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  expect(fresh.canResume()).toBe(true);
  expect(fresh.account().fresh).not.toContain(loadout.mount);
  expect(fresh.account().loadout).toEqual(loadout);
  const next = createCore({ ...options, saves: fresh });
  for (const id of ['menu.title.main_menu', 'resume_card', 'menu.resume.resume']) {
    expect(next.act(id), id).not.toBe('none');
  }
  expect(next.state()!.meta.start.loadout).toMatchObject(loadout);
  expect(next.state()!.rider).toMatchObject({ hp, maxHp: hp });
});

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
  for (const id of ['menu.title.main_menu', 'menu.main.stable', mountControl(mount)]) {
    expect(core.act(id), id).not.toBe('none');
  }
  const previewStarter = (core.view() as StableView).starter;
  expect(core.act(EQUIP)).not.toBe('none');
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
  expect(previewStarter).toBe(next.state()!.meta.start.loadout.starter);
});
