import { expect, it } from 'vitest';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { nameOf, words } from '../../src/ui/words';
import { composed, makeCore } from './helpers';

it('follows revealed Pyre Nova through Hourglass and back without offering an undiscovered fusion', () => {
  const core = makeCore('wide', undefined, undefined, {
    ...emptyKept(), doors: [...EARNED], revealed: ['pyre_nova'],
  });
  core.openScreen('title', 'returning_main');
  core.act('menu.title.main_menu');
  core.act('menu.main.codex');
  function follow(id: string) {
    expect(composed(core).controls.some(c => c.id === id && c.enabled), id).toBe(true);
    expect(core.act(id)).toBe('screen');
  }
  follow('tile_pyre_nova');
  expect(composed(core).controls.some(c => c.id === 'tile_fuse_frostfire_maelstrom_link_3' && c.enabled)).toBe(false);
  follow('tile_evolve_pyre_nova_link_2');
  expect(core.view()).toMatchObject({ chosen: 'relic_hourglass' });
  const detail = composed(core).scrolls.find(s => s.name === 'detail')!;
  const text = composed(core, { detail: detail.over }).items.flatMap(i => i.kind === 'text' ? [i.text] : []);
  for (const weapon of ['pyre_nova', 'thunder_bell']) {
    const recipe = words('menu.codex.recipe_evolve', { weapon: nameOf(weapon), relic: nameOf('relic_hourglass') });
    expect(text).toContain(recipe);
    expect(text[text.indexOf(recipe) + 1]).toBe(words('menu.codex.rank_note'));
  }
  follow('tile_evolve_pyre_nova_link_1');
  expect(core.view()).toMatchObject({ chosen: 'pyre_nova', bought: [] });
});
