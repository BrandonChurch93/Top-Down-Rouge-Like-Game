import { expect, it } from 'vitest';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { nameOf, words } from '../../src/ui/words';
import { composed, makeCore } from './helpers';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';

it('inspects both Comet Flail parents on controller and returns to the same fusion tile', () => {
  const core = makeCore('wide', undefined, undefined, {
    ...emptyKept(), doors: [...EARNED],
    receipts: { run: { level: 'LA1.6', evidence: { evolved: ['spiked_flail', 'fireball'], fused: ['comet_flail'], rises: 0 } } },
  });
  core.setAttached({ keyboard: false, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'menu.main.codex', 'tile_comet_flail']) core.act(id);
  const focus = new Focus(), pad = new PadReader();
  const on = () => focus.on(core.screen(), composed(core).controls);
  on();
  focus.stand('tile_comet_flail');
  const button = (index: number) => {
    const read = (down = -1) => pad.read({ connected: true, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: down === i })) },
    false, tabbed(core.screen().id), core.bindings(), false);
    read();
    for (const intent of read(index).intents) takeIntent(core, focus, composed(core).controls, intent);
    read();
    return on();
  };
  for (const [i, tile] of ['tile_morning_star_of_ruin', 'tile_hellfire_barrage'].entries()) {
    const link = `tile_fuse_comet_flail_link_${i + 1}_evolved`;
    expect(button(PAD.a)).toBe('tile_fuse_comet_flail_link_1_evolved');
    if (i) expect(button(PAD.right)).toBe(link);
    expect(button(PAD.a)).toBe(tile);
    expect(core.view()).toMatchObject({ chosen: i ? 'evolved_hellfire_barrage' : 'evolved_morning_star_of_ruin' });
    expect(button(PAD.b)).toBe('tile_comet_flail');
    expect(core.view()).toMatchObject({ chosen: 'comet_flail', section: 'fusion' });
  }
  button(PAD.b);
  expect(core.screen().id).toBe('main_menu');
});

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
  const shown = () => composed(core).items.flatMap(i => i.kind === 'text' ? [i.text] : []);
  const origin = words('menu.codex.found_where', { land: 'Borderland Keep', level: '5' });
  expect(shown()).toContain(origin);
  expect(composed(core, { detail: composed(core).scrolls.find(s => s.name === 'detail')!.over }).items)
    .toContainEqual(expect.objectContaining({ text: words('menu.codex.found_where', { land: 'Borderland Keep', level: '8' }) }));
  expect(shown()).toContain(words('menu.codex.found_on_sale'));
  expect(composed(core).controls.some(c => c.id === 'tile_fuse_frostfire_maelstrom_link_3' && c.enabled)).toBe(false);
  follow('tile_evolve_pyre_nova_link_2');
  expect(core.view()).toMatchObject({ chosen: 'relic_hourglass' });
  expect(shown()).toContain('Pick this relic when offered at Level Up.');
  expect(shown()).not.toContain(origin);
  expect(shown()).not.toContain(words('menu.codex.found_on_sale'));
  const detail = composed(core).scrolls.find(s => s.name === 'detail')!;
  const text = composed(core, { detail: detail.over }).items.flatMap(i => i.kind === 'text' ? [i.text] : []);
  for (const weapon of ['pyre_nova', 'thunder_bell']) {
    const recipe = words('menu.codex.recipe_evolve', { weapon: nameOf(weapon), relic: nameOf('relic_hourglass') });
    expect(text).toContain(recipe);
    expect(text[text.indexOf(recipe) + 1]).toBe(words('menu.codex.rank_note'));
  }
  follow('tile_evolve_pyre_nova_link_1');
  expect(core.view()).toMatchObject({ chosen: 'pyre_nova', section: 'weapon', bought: [] });
  expect(shown()).toContain(origin);
  expect(shown()).toContain(words('menu.codex.found_on_sale'));
});

it('shows where to use a purchased Pyre Nova instead of offering it for sale', () => {
  const account = emptyKept();
  const core = makeCore('wide', undefined, undefined, {
    ...account, doors: [...EARNED], revealed: ['pyre_nova'],
    unlocks: { ...account.unlocks, weapons: ['pyre_nova'] },
  });
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'menu.main.codex', 'tile_pyre_nova']) core.act(id);
  const lines = composed(core).items.flatMap(i => i.kind === 'text' ? [i.text] : []);
  expect(lines).toContain('Owned. Pick when offered at Level Up.');
  expect(lines).not.toContain(words('menu.codex.found_on_sale'));
});
