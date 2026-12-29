import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { OUTFITTER, RIDE_OUT } from '../../src/ui/binders/loadout';
import { EQUIP, lookControl } from '../../src/ui/binders/outfitter';
import { BUY, itemOf, tabControl, tileControl } from '../../src/ui/binders/store';
import { composed, SEED, toDefeat, windowOf } from './helpers';

it('hangs the equipped Black Raven standard on the first Defeat after leaving Outfitter', async () => {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const banner = 'banner_black_raven', tab = tabControl('banners');
  await saves.changeAccount(a => { a.rides = 1; a.gold = itemOf(banner)!.price!; });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  for (const id of ['menu.title.main_menu', 'menu.main.store', tab, tileControl(banner), BUY,
    'menu.store.buy.confirm', 'back', 'level_select', 'menu.map.enter', 'menu.land.start',
    OUTFITTER, tab, lookControl(banner), EQUIP, 'back', RIDE_OUT]) {
    expect(core.act(id), id).not.toBe('none');
  }
  core.step();
  toDefeat(core);
  expect(core.screen().id).toBe('defeat');
  const standards = composed(core).items.filter(i => i.kind !== 'text' && i.art?.address === 'assets/outfit/banner_black_raven.webp');
  expect(standards).toHaveLength(1);
});
