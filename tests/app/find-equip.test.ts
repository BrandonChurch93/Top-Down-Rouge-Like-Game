import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { openedAt } from '../../src/app/inputs/lists';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { itemOf, tileControl, BUY, pickedOf, formOf, type StoreView } from '../../src/ui/binders/store';
import { firstRide } from '../../src/ui/binders/g2/ride';
import { composed, SEED, stepTo, toDefeat, windowOf } from './helpers';

it('keeps the Found purchase selected until leaving Store, then previews the equipped starter', async () => {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const starter = 'knight_lance', weapon = 'pyre_nova';
  await saves.changeAccount(a => {
    a.rides = 4;
    a.clears.LA1 = [1, 2, 3, 4];
    a.unlocks.weapons.push(starter);
    a.loadout = { starter, mount: firstRide().mount };
    a.revealed.push(weapon);
    a.gold = itemOf(weapon)!.price!;
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const press = (...ids: string[]) => {
    for (const id of ids) expect(core.act(id), id).not.toBe('none');
  };
  const store = () => core.view() as StoreView;
  const route = ['level_select', 'menu.map.enter', 'menu.land.start'];
  press('menu.title.main_menu', 'menu.main.store', tileControl(weapon), BUY, 'menu.store.buy.confirm');
  expect(pickedOf(store())?.id).toBe(weapon);
  expect(formOf(store())).toBe('owned');
  press('back', ...route);
  expect(core.view()).toMatchObject({ starter, foundOwned: [weapon] });
  press('back', 'back', 'back', 'menu.main.store');
  expect(pickedOf(store())?.id).toBe(starter);
  expect(formOf(store())).toBe('owned');
  press('back', ...route, RIDE_OUT);
  expect(core.state()!.meta.start).toMatchObject({ loadout: { starter }, poolUnlocks: expect.arrayContaining([weapon]) });
});

it('carries the first reveal through Store and Loadout into the next ride', async () => {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const weapon = 'pyre_nova', price = itemOf(weapon)!.price!;
  await saves.changeAccount(a => { a.rides = 4; a.clears['LA1'] = [1, 2, 3, 4]; a.gold = price; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const press = (...ids: string[]) => {
    for (const id of ids) {
      expect(composed(core).controls.filter(c => c.enabled).map(c => c.id), core.screen().id).toContain(id);
      expect(core.act(id)).not.toBe('none');
    }
  };
  const route = ['level_select', 'menu.map.enter', 'menu.land.start'];
  press('menu.title.main_menu', ...route, RIDE_OUT);
  expect(core.state()!.meta.start.loan).toBe(weapon);
  stepTo(core, 'level_up');
  const hand = core.state()!.run.overlay!;
  while (core.state()!.run.gateTick < hand.inputFrom) core.step();
  if (hand.kind !== 'hand') throw new Error('Expected first hand');
  expect(core.act('card:' + hand.cards.findIndex(c => c.item === weapon))).toBe('input');
  stepTo(core, 'hud');
  toDefeat(core);
  stepTo(core, 'defeat');
  expect(saves.account().revealed).toContain(weapon);
  const bank = saves.account().gold;
  press('run.result.main_menu', 'menu.main.store', tileControl(weapon), BUY);
  press('menu.store.buy.confirm');
  const store = composed(core);
  expect(store.controls.find(c => c.id === tileControl(weapon))?.unseen).toBe(true);
  const at = openedAt(store.controls, store.scrolls, {});
  const owned = composed(core, at ?? {}).controls.find(c => c.id === tileControl(weapon));
  expect(owned?.enabled).toBe(true);
  expect(owned?.unseen).not.toBe(true);
  expect(owned?.reach).toBeUndefined();
  expect(saves.account().gold).toBe(bank - price);
  press('back', ...route);
  expect(core.view()).toMatchObject({ found: [], foundOwned: [weapon], starter: 'greatsword' });
  press(RIDE_OUT);
  expect(core.state()!.meta.start.loan).toBeNull();
  expect(core.state()!.meta.start.poolUnlocks).toContain(weapon);
}, 30000);
