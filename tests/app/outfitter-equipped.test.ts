import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { bound } from '../../src/ui/bound';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { TURN } from '../../src/ui/binders/g2/turn';
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER, tileControl } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { lookControl } from '../../src/ui/binders/outfitter';
import { tabControl } from '../../src/ui/binders/store';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { ENTER } from '../../src/ui/binders/world_map';
import { composed, layoutFile, makeCore } from './helpers';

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
      const screen = core.screen();
      const file = (moment: string) => layoutFile('outfitter', moment, core.layout().family);
      const elements = bound('outfitter', file(screen.moment!), null, core.ui(), true, file, core.view()).elements;
      expect(elements.find(e => e.name.startsWith('preview art '))).toMatchObject({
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
