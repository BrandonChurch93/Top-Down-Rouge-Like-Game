import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bind } from '../../src/ui/binders/results';
import { freshRunUi } from '../../src/ui/flow';
import { artLaid } from '../../src/ui/item-art';
import type { LayoutFile } from '../../src/ui/layouts';

it('adds only the worn standard above the Victory stats without moving the original layout', () => {
  const layout: LayoutFile = JSON.parse(readFileSync('src/ui/layouts/victory/victory_first_clear_computer.json', 'utf8'));
  function page(look: Record<string, string>) {
    const file = structuredClone(layout);
    const ui = { ...freshRunUi(), look };
    bind(file.elements, { screen: 'victory', state: null, ui, file });
    return file.elements;
  }
  const plain = page({});
  expect(page({ Banners: 'banner_default' })).toEqual(plain);
  const worn = page({ Banners: 'banner_golden_stag' });
  const banner = worn.pop()!;
  expect(worn).toEqual(plain);
  expect(artLaid(banner, layout.screen_id)?.address).toBe('assets/outfit/banner_golden_stag.webp');
  const [x, y, width, height] = banner.box!;
  const panel = worn.find(el => el.part === 'panel.frame')!;
  const title = panel.children!.find(el => el.text_key === 'run.victory.title')!;
  expect(x! + width!).toBeLessThan(panel.box![0]! + title.box![0]!);
  expect(y! + height!).toBeLessThan(worn.find(el => el.part === 'plate.stat')!.box![1]!);
});
