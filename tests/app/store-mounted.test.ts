import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { TURN } from '../../src/ui/binders/g2/turn';
import { BUY, tabControl, tileControl } from '../../src/ui/binders/store';
import { composed, makeCore } from './helpers';

it('previews another Store cloth on the equipped boar and dressed rider before purchase', () => {
  const account = emptyKept();
  account.gold = 10000;
  account.loadout = { mount: 'mount_giant_boar', starter: 'longbow' };
  account.look = { Armour: 'armour_lion_knight', Dyes: 'dye_azure_and_gold', 'Horse Cloth': 'horse_cloth_pine_leaves' };
  account.unlocks = { weapons: ['longbow'], mounts: ['mount_giant_boar'], cosmetics: Object.values(account.look) };
  const core = makeCore('wide', undefined, undefined, account);
  core.openScreen('title', 'returning_main');
  const cloth = 'horse_cloth_midnight_chevrons';
  for (const id of ['menu.title.main_menu', 'menu.main.store', tabControl('horse_cloth'), tileControl(cloth)]) {
    expect(core.act(id), id).toBe('screen');
  }
  for (const side of ['', '-left']) {
    if (side) { core.act(TURN.right); core.act(TURN.right); }
    const items = composed(core).items;
    expect(items.some(i => i.kind !== 'text' && i.piece?.part === 'picture.mount_giant_boar' && i.piece.wears === cloth)).toBe(true);
    const art = items.flatMap(i => i.kind !== 'text' && i.art ? [i.art.address] : []);
    expect(art).toContain('assets/outfit/loadout/dye_azure_and_gold' + side + '.webp');
    expect(art).toContain('assets/outfit/loadout/armour_lion_knight-helm' + side + '.webp');
  }
  expect(core.act(BUY)).toBe('screen');
  expect(core.screen().id).toBe('buy_confirm');
});
