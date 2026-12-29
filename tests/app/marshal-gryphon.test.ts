import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { OUTFITTER, RIDE_OUT } from '../../src/ui/binders/loadout';
import { EQUIP, lookControl } from '../../src/ui/binders/outfitter';
import { composed, SEED, windowOf } from './helpers';

it.each(['mount_gryphon', 'mount_war_bear'])('wears the Crowned Marshal three-sun cape on %s from Loadout into play', async mount => {
  const armour = 'armour_crowned_marshal';
  const cloth = 'horse_cloth_midnight_chevrons', dye = 'dye_azure_and_gold';
  const dressed = mount === 'mount_war_bear';
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount(a => {
    a.rides = 80;
    a.unlocks.cosmetics.push(armour);
    if (dressed) {
      a.unlocks.cosmetics.push(cloth, dye);
      a.look = { Dyes: dye, 'Horse Cloth': cloth };
    }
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
  const art = composed(core).items.flatMap(i => i.kind !== 'text' && i.art ? [i.art] : []);
  if (dressed) {
    expect(mountPiece()?.wears).toBe(cloth);
    expect(art).toContainEqual(expect.objectContaining({ address: 'assets/outfit/loadout/' + dye + '.webp', wears: cloth }));
  }
  expect(art.map(a => a.address)).toContain('assets/outfit/loadout/' + armour + (dressed ? '-helm' : '') + '.webp');
  press(RIDE_OUT);
  await saves.retry();
  core.step();
  expect(core.state()!.meta.start.loadout.mount).toBe(mount);
  expect(core.ui().look?.Armour).toBe(armour);
  if (dressed) {
    const damage = () => core.state()!.stats.damageByWeapon.greatsword ?? 0;
    for (let i = 0; i < core.data.stepHz * 20 && !damage(); i++) core.step();
    expect(damage()).toBeGreaterThan(0);
    expect(core.ui().look).toMatchObject({ Armour: armour, Dyes: dye, 'Horse Cloth': cloth });
  }
});
