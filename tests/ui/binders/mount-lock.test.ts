import { expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { mountLock } from '../../../src/ui/binders/g2/mount-lock';
import { wearBodies, wearPortraits } from '../../../src/ui/binders/g2/portraits';
import * as loadout from '../../../src/ui/binders/loadout';
import * as stable from '../../../src/ui/binders/stable';
import type { LayoutFile } from '../../../src/ui/layouts';
import picker from '../../../src/ui/layouts/loadout/save_a_computer.json';
import stall from '../../../src/ui/layouts/stable/locked_mount_computer.json';
import plinth from '../../../src/ui/layouts/stable/stall_save_a_computer.json';
import { composedOf } from './g2-kit';

const boar = 'mount_giant_boar';
const earned = () => ({ ...emptyKept(), unlocks: { weapons: [], mounts: [boar], cosmetics: [] } });

it('Stable keeps the bow and every selected rank on the turned animal, not a solo horse painting', () => {
  const bear = 'mount_war_bear';
  const view = stable.viewOf({
    ...emptyKept(), unlocks: { weapons: ['longbow'], mounts: [bear], cosmetics: [] },
    loadout: { mount: bear, starter: 'longbow' }, look: { Armour: 'armour_lion_knight' },
  });
  const preview = { fire: 1, storm: 2, holy: 2 };
  const draw = (turn: number) => {
    const page = structuredClone(plinth) as LayoutFile;
    stable.show(page.elements, { ...view, turn, preview });
    wearBodies(page.elements);
    const items = composedOf(page).items;
    return items.filter(i => i.kind === 'rect' && (i.piece?.part === 'picture.' + bear || i.art?.address.includes('armour_lion_knight')));
  };
  const front = draw(0), turn = draw(45), left = draw(180);
  expect(front[0]).toMatchObject({ piece: { part: 'picture.' + bear, starter: 'longbow', stages: preview } });
  expect(turn[0]).not.toEqual(front[0]);
  expect(turn[1]).not.toEqual(front[1]);
  expect(left[0]).toMatchObject({ flip: 'h', piece: { starter: 'longbow', stages: preview } });
  expect(left[1]).toMatchObject({ art: { address: 'assets/outfit/loadout/armour_lion_knight-left.webp' } });
  expect(view.preview).toEqual({});
});

it('Loadout dims the locked portraits, then lights the earned Boar even before equipping it', () => {
  const page = structuredClone(picker) as LayoutFile;
  wearPortraits(page.elements);
  const tiles = loadout.tilesOf(page.elements, 'mount');
  expect(tiles).toHaveLength(9);
  const account = emptyKept();
  loadout.show(page.elements, loadout.viewOf(account, { focus: boar }));
  for (const tile of tiles) {
    const picture = tile.children!.find(k => k.picture)!;
    expect(picture.darken).toBe(tile.name.endsWith('Destrier') ? undefined : 0.9);
  }
  const head = tiles.find(tile => tile.name.endsWith('Giant Boar'))!.children!.find(k => k.picture)!;
  const crop = structuredClone(head.crop);
  const boarTint = (amount: number) => composedOf(page).items.some(i => i.kind === 'rect'
    && i.art?.address.includes('portrait.mount_giant_boar') && i.art.darken === amount);
  expect(boarTint(0.9)).toBe(true);
  const won = earned();
  loadout.show(page.elements, loadout.viewOf(won));
  expect(head.darken).toBeUndefined();
  expect(head.crop).toEqual(crop);
  expect(boarTint(0)).toBe(true);
  expect(account).toEqual(emptyKept());
  expect(won).toEqual(earned());
}, 60_000);

it('Stable keeps a picked locked Boar dark with its lord named and the padlock bright', () => {
  const page = structuredClone(stall) as LayoutFile;
  const view = { ...stable.newSaveView(), picked: boar };
  stable.show(page.elements, view);
  wearBodies(page.elements);
  const tiles = stable.tilesOf(page.elements);
  expect(tiles).toHaveLength(9);
  for (const tile of tiles) mountLock(tile, stable.isLocked(tile));
  const picked = tiles.find(t => stable.idOn(t) === boar)!;
  expect(stable.isPicked(picked)).toBe(true);
  expect(stable.isLocked(picked)).toBe(true);
  expect(picked.children!.find(k => k.icon === 'icon.padlock')).not.toHaveProperty('darken');
  const line = [...each(page.elements)].find(k => k.text_key === 'menu.map.land_lock');
  expect(line?.vars?.lord).toBe(stable.mountOf(boar)!.land!.lord!.name);
  const tint = () => composedOf(page).items.some(i => i.kind === 'rect' && i.art?.address.includes('picture.mount_giant_boar') && i.art.darken === 0.9);
  expect(tint()).toBe(true);
  mountLock(picked, false);
  expect(tint()).toBe(false);
}, 60_000);
