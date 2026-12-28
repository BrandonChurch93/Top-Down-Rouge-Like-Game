import { expect, it } from 'vitest';
import { isMet, press, show, viewOf } from '../../../src/ui/binders/codex_armoury';
import { each } from '../../../src/ui/bind';
import type { LayoutElement } from '../../../src/ui/layouts';
import layout from '../../../src/ui/layouts/codex_armoury/later_reveal_computer.json';
import { emptyKept } from '../../../src/ui/binders/g2/account';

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
