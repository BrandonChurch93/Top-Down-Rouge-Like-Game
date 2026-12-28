import { expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import { bind, split } from '../../../src/ui/binders/buy_confirm';
import { newSaveView } from '../../../src/ui/binders/store';
import { freshRunUi } from '../../../src/ui/flow';
import { artLaid } from '../../../src/ui/item-art';
import type { LayoutFile } from '../../../src/ui/layouts';
import armour from '../../../src/ui/layouts/buy_confirm/look_computer.json';
import dyes from '../../../src/ui/layouts/buy_confirm/look_dyes_not_approved_computer.json';
import cloth from '../../../src/ui/layouts/buy_confirm/look_horse_cloth_not_approved_computer.json';

it('keeps one mounted Store study under Buy and the selected catalogue image above the dim', () => {
  for (const [layout, tab, picked] of [
    [armour, 'armour', 'armour_lion_knight'],
    [dyes, 'dyes', 'dye_azure_and_gold'],
    [cloth, 'horse_cloth', 'horse_cloth_midnight_chevrons'],
  ] as const) {
    const file = structuredClone(layout) as LayoutFile;
    const store = { ...newSaveView(tab), picked, wornMount: 'mount_gryphon', wornStarter: 'longbow' };
    bind(file.elements, { screen: file.screen_id, file, ui: freshRunUi(), state: null, view: { over: 'store', store } });
    const { under, over } = split(file.elements);
    const mounted = under.filter(el => el.part?.startsWith('picture.mount_'));
    expect(mounted).toMatchObject([{ part: 'picture.mount_gryphon', starter: 'longbow' }]);
    if (tab === 'horse_cloth') expect(mounted[0]?.wears).toBe(picked);
    else expect(under.filter(el => el.name.startsWith('worn rider ')).map(el => artLaid(el, file.screen_id)?.address))
      .toEqual(['assets/outfit/loadout/' + picked + '.webp']);
    expect([...each(over)].map(el => artLaid(el, file.screen_id)?.address)).toContain('assets/outfit/' + picked + '.webp');
  }
});
