import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { TURN } from '../../src/ui/binders/g2/turn';
import { BUY, FOUND_TAB, tabControl, tileControl } from '../../src/ui/binders/store';
import { bound } from '../../src/ui/bound';
import { composed, layoutFile, makeCore } from './helpers';

function dressedStore() {
  const account = emptyKept();
  account.gold = 10000;
  account.loadout = { mount: 'mount_giant_boar', starter: 'longbow' };
  account.look = { Armour: 'armour_lion_knight', Dyes: 'dye_azure_and_gold', 'Horse Cloth': 'horse_cloth_pine_leaves' };
  account.unlocks = { weapons: ['longbow'], mounts: ['mount_giant_boar'], cosmetics: Object.values(account.look) };
  const core = makeCore('wide', undefined, undefined, account);
  core.openScreen('title', 'returning_main');
  core.act('menu.title.main_menu');
  core.act('menu.main.store');
  return core;
}

it('keeps the starter and cloth for Armour and Dyes but presents an owned weapon on its own', () => {
  const core = dressedStore();
  const file = (moment: string) => layoutFile('store', moment, core.layout().family);
  const preview = () => bound('store', file(core.screen().moment!), null, core.ui(), true, file, core.view())
    .elements.find(e => e.name.startsWith('preview art '));
  for (const [tab, id, helmet, dye] of [
    ['armour', 'armour_raven_knight', 'armour_raven_knight', 'dye_azure_and_gold'],
    ['dyes', 'dye_fire', 'armour_lion_knight', 'dye_fire'],
  ] as const) {
    core.act(tabControl(tab));
    core.act(tileControl(id));
    expect(preview()).toMatchObject({ part: 'picture.mount_giant_boar', starter: 'longbow', wears: 'horse_cloth_pine_leaves' });
    const art = composed(core).items.flatMap(i => i.kind !== 'text' && i.art ? [i.art.address] : []);
    expect(art).toContain('assets/outfit/loadout/' + helmet + '-helm.webp');
    expect(art).toContain('assets/outfit/loadout/' + dye + '.webp');
  }
  core.act(tabControl(FOUND_TAB!));
  core.act(tileControl('longbow'));
  expect(preview()?.picture).toContain('longbow');
});

it('previews another Store cloth on the equipped boar and dressed rider before purchase', () => {
  const core = dressedStore();
  const cloth = 'horse_cloth_midnight_chevrons';
  for (const id of [tabControl('horse_cloth'), tileControl(cloth)]) {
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
