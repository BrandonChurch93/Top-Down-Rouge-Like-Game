import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, webDoor } from '../../src/app/save/index';
import { START, sealControl } from '../../src/ui/binders/land_view';
import { landControl } from '../../src/ui/binders/world_map';
import { widths } from '../../src/ui/own-words';
import { composed, SEED, windowOf } from './helpers';

it.each(['wide', 'ipad', 'phoneUpright', 'phoneSideways'])('Land View keeps unsaved progress exportable beside the level controls on %s', async window => {
  await widths();
  const saves = createSaves({ door: webDoor(() => null, 'blocked.') });
  await saves.open();
  await saves.changeAccount(a => {
    a.clears.LA1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    a.gold = 740;
  });
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', landControl('LA2'), 'menu.map.enter']) core.act(id);
  expect(core.screen().id).toBe('land_view');
  for (const pct of [100, 150]) {
    core.store.setSetting('text_size_pct', pct);
    const face = composed(core);
    expect(face.items.some(i => i.kind === 'text' && i.text === 'Progress cannot be saved')).toBe(true);
    const controls = face.controls.filter(c => c.enabled && !c.unseen);
    expect(controls.map(c => c.id)).toEqual(expect.arrayContaining(['back', sealControl(1), START]));
    for (const id of ['menu.save.retry', 'menu.save.export_btn']) {
      const button = controls.find(c => c.id === id)!;
      expect(button).toBeDefined();
      const a = button.hit;
      for (const other of controls.filter(c => c !== button)) {
        const b = other.hit;
        expect(a.x + a.width <= b.x || b.x + b.width <= a.x ||
          a.y + a.height <= b.y || b.y + b.height <= a.y, id + ' overlaps ' + other.id).toBe(true);
      }
    }
  }
  let exported = false;
  core.onExport = code => {
    const read = saves.previewCode(code);
    exported = read.ok && read.preview.gold === 740 && read.preview.cleared.LA1 === 10;
  };
  expect(core.act('menu.save.export_btn')).not.toBe('none');
  expect(exported).toBe(true);
  expect(core.act('menu.save.retry')).not.toBe('none');
  await saves.retry();
  expect(core.banner()).toBe('storage');
  expect(core.act(START)).toBe('screen');
  expect(core.view()).toMatchObject({ level: 'LA2.1' });
});
