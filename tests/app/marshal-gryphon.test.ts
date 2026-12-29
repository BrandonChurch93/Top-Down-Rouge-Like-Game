import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { OUTFITTER, RIDE_OUT } from '../../src/ui/binders/loadout';
import { EQUIP, lookControl } from '../../src/ui/binders/outfitter';
import { composed, SEED, windowOf } from './helpers';

it('wears the Crowned Marshal three-sun cape on the Gryphon from Loadout into play', async () => {
  const armour = 'armour_crowned_marshal', mount = 'mount_gryphon';
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(a => {
    a.rides = 80;
    a.unlocks.cosmetics.push(armour);
    a.unlocks.mounts.push(mount);
    a.loadout = { mount, starter: 'greatsword' };
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  const press = (id: string) => {
    expect(composed(core).controls.some(c => c.enabled && c.id === id), id).toBe(true);
    expect(core.act(id), id).toBe('screen');
  };
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(id);
  const mountPiece = () => composed(core).items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'picture.' + mount ? [i.piece] : [])[0];
  expect(mountPiece()?.marshalCape).toBeFalsy();
  for (const id of [OUTFITTER, lookControl(armour), EQUIP, 'back']) press(id);
  expect(mountPiece()).toMatchObject({ marshalCape: true, hidePlume: true });
  expect(composed(core).items.some(i => i.kind !== 'text' && i.art?.address === 'assets/outfit/loadout/' + armour + '.webp')).toBe(true);
  press(RIDE_OUT);
  await saves.retry();
  core.step();
  expect(core.state()!.meta.start.loadout.mount).toBe(mount);
  expect(core.ui().look?.Armour).toBe(armour);
});
