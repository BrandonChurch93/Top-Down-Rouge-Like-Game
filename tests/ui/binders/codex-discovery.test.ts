import { expect, it } from 'vitest';
import { isMet, press, show, viewOf } from '../../../src/ui/binders/codex_armoury';
import { each } from '../../../src/ui/bind';
import type { LayoutElement } from '../../../src/ui/layouts';
import layout from '../../../src/ui/layouts/codex_armoury/later_reveal_computer.json';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import phone from '../../../src/ui/layouts/codex_armoury/sections_scrolled_upright_phone.json';

it('shows the Comet Flail parents evolved on the fusion ride, not on unrelated rides', () => {
  const account = emptyKept();
  const evolved = ['spiked_flail', 'fireball'];
  const recipe = (parents: string[]) => {
    account.receipts = {
      first: { level: 'LA1.1', evidence: { evolved, fused: [], rises: 0 } },
      next: { level: 'LA1.2', evidence: { evolved: parents, fused: ['comet_flail'], rises: 0 } },
    };
    const view = { ...viewOf(account), chosen: 'comet_flail' };
    const elements = structuredClone(phone.elements) as LayoutElement[];
    show(elements, view);
    const find = (name: string) => [...each(elements)].find(el => el.name === name)!;
    return { view, find, names: find('fuse comet_flail line 2').vars };
  };
  expect(recipe([]).names).toMatchObject({ weapon_a: 'Spiked Flail', weapon_b: 'Fireball' });
  const { view, find, names } = recipe(evolved);
  expect(names).toMatchObject({ weapon_a: 'Morning Star of Ruin', weapon_b: 'Hellfire Barrage' });
  for (const [i, chosen] of ['evolved_morning_star_of_ruin', 'evolved_hellfire_barrage'].entries()) {
    const tile = find(`tile fuse comet_flail link ${i + 1}`);
    expect([...each([tile])].some(el => el.picture?.endsWith('/' + chosen + '.webp'))).toBe(true);
    const parent = press({ ...view, section: 'fusion' }, tile.control!);
    expect(parent).toMatchObject({ view: { chosen, section: 'evolved' } });
    if (parent?.kind !== 'stay') throw new Error('Expected an Armoury detail');
    // Scroll back to the fusion and tap its tile without first pressing the Fusions chip.
    expect(press(parent.view, 'tile_comet_flail')).toMatchObject({ view: { chosen: 'comet_flail', section: 'fusion' } });
  }
});

it('opens the collected form and fusion from saved chest evidence, not from buying the base', () => {
  const account = emptyKept();
  account.revealed = ['pyre_nova'];
  account.unlocks = { ...account.unlocks, weapons: ['pyre_nova'] };
  account.receipts = { old: { level: 'LA1.5' } };
  const link = 'tile_evolve_pyre_nova_link_3';
  const resultTile = () => {
    const elements = structuredClone(layout.elements) as LayoutElement[];
    show(elements, { ...viewOf(account), chosen: 'pyre_nova' });
    return [...each(elements)].find(el => el.name === 'tile evolve pyre_nova link 3')!;
  };
  expect(resultTile().role).toBeUndefined();
  expect(press(viewOf(account), link)).toBeNull();

  account.receipts = {
    ...account.receipts,
    first: { level: 'LA1.1', evidence: { evolved: ['pyre_nova'], fused: [], rises: 0 } },
    next: { level: 'LA1.2', evidence: { evolved: [], fused: ['frostfire_maelstrom'], rises: 0 } },
  };
  const view = viewOf(account);
  expect(resultTile().role).toBe('row');
  expect(press(view, link)).toMatchObject({ view: { chosen: 'evolved_pyre_of_kings' } });
  expect(press(view, 'tile_frostfire_maelstrom')).toMatchObject({ view: { chosen: 'frostfire_maelstrom' } });
  expect(isMet(view, 'evolved_crimson_oath')).toBe(false);
});
