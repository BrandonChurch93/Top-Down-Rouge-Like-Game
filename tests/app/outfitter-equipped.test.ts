import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { bound } from '../../src/ui/bound';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { TURN } from '../../src/ui/binders/g2/turn';
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER, tileControl } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { EQUIP, lookControl, momentOf, show, viewOf } from '../../src/ui/binders/outfitter';
import { tabControl } from '../../src/ui/binders/store';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { ENTER } from '../../src/ui/binders/world_map';
import { composed, layoutFile, makeCore } from './helpers';

it('marks the worn dye, not a locked sample tile, while previewing and equipping Galaxy', () => {
  const account = emptyKept();
  const dye = 'dye_galaxy';
  account.unlocks = { ...account.unlocks, cosmetics: [dye] };
  account.fresh = [dye];
  const preview = viewOf(account);
  for (const worn of ['dye_default', dye]) {
    const view = { ...preview, worn: { dyes: worn } };
    const { elements } = structuredClone(layoutFile('outfitter', momentOf(view), 'sideways_phone'));
    show(elements, view);
    const grid = elements.find(el => el.name === 'looks')!.children!;
    const tick = grid.find(el => el.name === 'worn tick badge')!;
    const tile = grid.find(el => el.control === lookControl(worn))!;
    expect(grid.indexOf(tick)).toBeGreaterThan(grid.indexOf(tile));
    const [x, y, width] = tile.box!;
    expect(tick.box![0]! + tick.box![2]!).toBeCloseTo(x! + width!);
    expect(tick.box![1]).toBe(y);
    expect(grid.filter(el => el.part === 'well.art.chosen').map(el => el.control)).toEqual([lookControl(dye)]);
  }
});

it('keeps the tapped helm ready to equip while the rider equips a second achievement reward', () => {
  const helm = 'armour_winged_helm', dye = 'dye_galaxy';
  const account = emptyKept();
  const rewards = [helm, 'armour_dragonslayer', dye];
  account.unlocks = { ...account.unlocks, cosmetics: rewards };
  account.fresh = rewards;
  const core = makeCore('wide', undefined, undefined, account);
  core.openScreen('title', 'returning_main');
  const press = (...ids: string[]) => {
    for (const id of ids) {
      expect(composed(core).controls.some(c => c.enabled && c.id === id), id).toBe(true);
      expect(core.act(id), id).not.toBe('none');
    }
  };
  press(MAIN_MENU, LEVEL_SELECT, ENTER, START, OUTFITTER);
  expect(core.view()).toMatchObject({ picked: dye });
  press(tabControl('armour'));
  expect(core.view()).toMatchObject({ picked: 'armour_dragonslayer' });
  press(lookControl(helm), tabControl('dyes'));
  expect(core.view()).toMatchObject({ picked: dye });
  expect(core.view()).toHaveProperty('worn', {});
  press(EQUIP, tabControl('armour'));
  expect(core.view()).toMatchObject({ picked: helm, worn: { dyes: dye } });
  press(EQUIP, 'back');
  expect(core.view()).toMatchObject({ look: { Armour: helm, Dyes: dye } });
});

function plinth(core: ReturnType<typeof makeCore>) {
  const file = (moment: string) => layoutFile('outfitter', moment, core.layout().family);
  const elements = bound('outfitter', file(core.screen().moment!), null, core.ui(), true, file, core.view()).elements;
  return elements.find(e => e.name.startsWith('preview art '));
}

it('carries the Loadout starter through Armour, Dyes and a turned Outfitter preview', () => {
  for (const starter of ['greatsword', 'longbow']) {
    const account = emptyKept();
    if (starter === 'longbow') account.unlocks = { ...account.unlocks, weapons: [starter] };
    const core = makeCore('wide', undefined, undefined, account);
    core.openScreen('title', 'returning_main');
    for (const id of [MAIN_MENU, LEVEL_SELECT, ENTER, START]) expect(core.act(id)).toBe('screen');
    if (starter === 'longbow') expect(core.act(tileControl('starter', starter))).toBe('screen');
    expect(core.act(OUTFITTER)).toBe('screen');
    function preview() {
      expect(plinth(core)).toMatchObject({
        part: 'picture.mount_destrier', starter,
      });
      return composed(core).items.flatMap(i => i.kind !== 'text' && i.art ? [i.art.address] : []);
    }
    preview();
    core.act(lookControl('armour_lion_knight'));
    expect(preview()).toContain('assets/outfit/loadout/armour_lion_knight.webp');
    core.act(tabControl('dyes'));
    core.act(lookControl('dye_azure_and_gold'));
    expect(preview()).toContain('assets/outfit/loadout/dye_azure_and_gold.webp');
    core.act(TURN.right);
    core.act(TURN.right);
    expect(preview()).toContain('assets/outfit/loadout/dye_azure_and_gold-left.webp');
  }
});

it('changes only the selected layer on the dressed Giant Boar across the three mounted tabs', () => {
  const account = emptyKept();
  const cloth = 'horse_cloth_midnight_chevrons';
  account.unlocks = { weapons: [], mounts: ['mount_giant_boar'], cosmetics: ['dye_azure_and_gold', cloth] };
  account.look = { Dyes: 'dye_azure_and_gold', 'Horse Cloth': cloth };
  const core = makeCore('wide', undefined, undefined, account);
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, LEVEL_SELECT, ENTER, START, tileControl('mount', 'mount_giant_boar'), OUTFITTER,
    lookControl('armour_lion_knight')]) expect(core.act(id)).toBe('screen');
  expect(plinth(core)).toMatchObject({ part: 'picture.mount_giant_boar', wears: cloth });
  const armour = composed(core).items.flatMap(i => i.kind !== 'text' && i.art ? [i.art.address] : []);
  expect(armour).toContain('assets/outfit/loadout/dye_azure_and_gold.webp');
  expect(armour).toContain('assets/outfit/loadout/armour_lion_knight-helm.webp');
  expect(core.act(EQUIP)).not.toBe('screen');
  core.act(tabControl('dyes'));
  core.act(lookControl('dye_fire'));
  expect(plinth(core)).toMatchObject({ part: 'picture.mount_giant_boar', wears: cloth });
  expect(composed(core).items.some(i => i.kind !== 'text' && i.art?.address === 'assets/outfit/loadout/dye_fire.webp')).toBe(true);
  core.act(tabControl('horse_cloth'));
  for (const wears of ['horse_cloth_midnight_chevrons', 'horse_cloth_crimson_sunbursts']) {
    core.act(lookControl(wears));
    expect(plinth(core)).toMatchObject({ part: 'picture.mount_giant_boar', starter: 'greatsword', wears });
    const items = composed(core).items;
    expect(items.some(i => i.kind !== 'text' && i.piece?.part === 'picture.mount_giant_boar' &&
      i.piece.wears === wears)).toBe(true);
    expect(items.some(i => i.kind !== 'text' && i.art?.address === 'assets/outfit/loadout/dye_azure_and_gold.webp')).toBe(true);
  }
});
