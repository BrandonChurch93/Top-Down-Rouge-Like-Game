import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { artLaid } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import layout from '../../../src/ui/layouts/codex_bestiary/land_filter_selected_computer.json';

it('fills the Bestiary land well from the selected land without claiming the enemy backdrop', () => {
  const bodies = (layout.elements as LayoutElement[]).find(el => el.name === 'bodies')!;
  const well = bodies.children!.find(el => el.part === 'well.art')!;
  const picture = well.children![0]!;
  const first = artLaid(picture, 'codex_bestiary');
  expect(first).toEqual({ address: 'assets/pictures/land1.webp', fit: 'cover' });
  const other = { ...picture, name: 'Blackwood Weald painting picture', picture: 'art/cache/LA2.webp' };
  const second = artLaid(other, 'codex_bestiary');
  expect(second).toEqual({ address: 'assets/ui/kit/picture.land2.webp', fit: 'cover' });
  for (const art of [first, second]) expect(existsSync('public/' + art!.address)).toBe(true);
  expect(artLaid({ ...picture, name: 'Boar Raider picture painting' }, 'codex_bestiary')).toBeNull();
});
