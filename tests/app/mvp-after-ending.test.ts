import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { endingSeen } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { buildModules } from '../../src/sim/index';
import { RIDE_OUT, tileControl } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT, RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { LANDS, landControl } from '../../src/ui/binders/world_map';
import { composed, SEED, windowOf } from './helpers';
import { browser } from './save/web';

it('a parked Gryphon replay opens the map on the ridden land, not the last paid lord', async () => {
  const store = new Map<string, string>(), web = browser(), tab = web.tab();
  const saves = createSaves({ door: memoryDoor(store), tabs: tab.tabs });
  await saves.open();
  // Only the completed account is staged. The replay has no receipt of its own.
  const mount = 'mount_gryphon';
  await saves.changeAccount(a => {
    for (const land of LANDS) a.clears[land.code] = land.levels.map(row => row.level);
    a.rides = 1;
    a.last_land = 'LA8';
    a.unlocks.mounts.push(mount);
    a.receipts.win = { run_id: 'win', level: 'LA8.10', route: 'clear', gold: a.gold,
      mount_used_id: 'mount_destrier', mount_awarded_id: mount, end: null };
  });
  const before = structuredClone(saves.account());
  const options = { window: windowOf('wide'), seed: SEED, modules: buildModules, resultLeftOpen: true };
  const core = createCore({ ...options, saves });
  const live = (page: Core) => composed(page).controls.filter(c => c.enabled).map(c => c.id);
  const press = (page: Core, key: string) => {
    expect(live(page), page.screen().id).toContain(key);
    expect(page.act(key), key).not.toBe('none');
  };
  for (const key of [MAIN_MENU, LEVEL_SELECT, landControl('LA4'), 'menu.map.enter', 'seal_2',
    'menu.land.start', tileControl('mount', mount), RIDE_OUT]) press(core, key);
  const ride = core.state()!;
  expect(ride.meta.start).toMatchObject({ level: 'LA4.2', clearedBefore: true, loadout: { mount } });
  for (let i = 0; i < 120; i++) core.step();
  expect(ride.gold.collected).toBe(0);
  for (const key of ['pause', 'run.pause.leave', 'run.pause.leave_save_btn']) {
    press(core, key);
    if (key === 'run.pause.leave_save_btn') await saves.retry();
    core.step();
  }
  expect(core.screen().id).toBe('main_menu');
  const disk = new Map(store);
  tab.end();

  const fresh = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await fresh.open();
  const page = createCore({ ...options, saves: fresh });
  press(page, MAIN_MENU);
  press(page, LEVEL_SELECT);
  expect(page.screen().moment).toBe('fully_open');
  expect(page.view()).toMatchObject({ knight: 4, picked: 4, mount });
  expect(live(page)).toEqual(expect.arrayContaining(LANDS.map(l => landControl(l.code))));
  for (const key of ['back', RESUME_CARD, RESUME]) press(page, key);
  const resumed = page.state()!;
  expect(resumed.meta.start).toEqual(ride.meta.start);
  expect(resumed.meta.seed).toBe(ride.meta.seed);
  expect(resumed.clock.tick).toBe(ride.clock.tick);
  expect(resumed.rider.hp).toBe(ride.rider.hp);
  press(page, 'run.pause.resume');
  for (let i = 0; i < 60; i++) page.step();
  expect(resumed.clock.tick).toBeGreaterThan(ride.clock.tick);
  expect(endingSeen(fresh.account())).toBe(true);
  expect(fresh.account()).toMatchObject({ pending: [], gold: before.gold, clears: before.clears });
  expect(fresh.account().receipts).toEqual(before.receipts);
});
