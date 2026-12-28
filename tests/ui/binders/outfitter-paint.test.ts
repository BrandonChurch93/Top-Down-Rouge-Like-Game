import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { bind, idOn, looksOf, newSaveView, tilesOf } from '../../../src/ui/binders/outfitter';
import { kids, named } from '../../../src/ui/bind';
import { artLaid } from '../../../src/ui/item-art';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutFile } from '../../../src/ui/layouts';
import layout from '../../../src/ui/layouts/outfitter/tab_horse_cloth_computer.json';

it('binds the selected plate or dye to its name, tile and painted stand after changing tabs and turning', () => {
  for (const tab of ['armour', 'dyes']) for (const { id } of looksOf(tab)) {
    const file = structuredClone(layout) as unknown as LayoutFile;
    const view = { ...newSaveView(tab), picked: id, turn: 45, owned: ['armour_lion_knight'], worn: { armour: 'armour_lion_knight' } };
    bind(file.elements, { screen: 'outfitter', state: null, ui: freshRunUi(), file, view });
    const art = named(file.elements, 'preview art ' + id)!;
    const key = id === 'dye_default' ? view.worn.armour : id;
    expect(art.part).toBe('picture.mount_destrier');
    const rider = named(file.elements, 'worn rider ' + key);
    if (key === 'armour_default') expect(rider).toBeNull();
    else {
      const address = artLaid(rider!, 'outfitter')?.address;
      expect(address).toBe('assets/outfit/loadout/' + key + '.webp');
      expect(existsSync(join(import.meta.dirname, '../../../public', address!))).toBe(true);
    }
    expect(named(file.elements, 'look name')?.name_id).toBe(id);
    const tile = tilesOf(file.elements).find(t => idOn(t) === id)!;
    expect(kids(tile).some(el => el.picture === 'art/cache/' + key + '.webp')).toBe(true);
    expect(existsSync(join(import.meta.dirname, '../../../public/assets/outfit', key + '.webp'))).toBe(true);
  }
});
