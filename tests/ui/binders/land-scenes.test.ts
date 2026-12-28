import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { named } from '../../../src/ui/bind';
import { show } from '../../../src/ui/binders/land_view';
import { artLaid } from '../../../src/ui/item-art';
import type { LayoutFile } from '../../../src/ui/layouts';

it('Level Select follows the chosen land instead of keeping the sample painting', () => {
  const file = JSON.parse(readFileSync('src/ui/layouts/land_view/level_open_computer.json', 'utf8')) as LayoutFile;
  const seen = new Set<string>();
  for (const land of levels) {
    const elements = structuredClone(file.elements);
    show(elements, { gold: 0, land: land.code, level: land.levels[0]!.level, cleared: [] });
    const art = artLaid(named(elements, 'backdrop (painted art)')!, file.screen_id);
    expect(art?.fit).toBe('cover');
    expect(art?.address).toMatch(new RegExp(`/land${land.number}\\.webp$|/picture\\.land${land.number}\\.webp$`));
    expect(existsSync('public/' + art!.address)).toBe(true);
    seen.add(art!.address);
  }
  expect(seen.size).toBe(levels.length);
}, 30_000);
