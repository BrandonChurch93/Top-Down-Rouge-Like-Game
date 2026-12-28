import { expect, it } from 'vitest';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { bound } from '../../src/ui/bound';
import { compose } from '../../src/ui/compose';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore } from './helpers';

for (const [window, forge] of [['wide', 'wide'], ['ipad', 'ipad'], ['phoneUpright', 'upright'], ['phoneSideways', 'sideways']] as const) {
  for (const screen of ['stable', 'upgrades']) {
    it(`${window}: paints ${screen} without moving its controls`, () => {
      const core = makeCore(window, undefined, undefined, { ...emptyKept(), gold: 10000, doors: [...EARNED] });
      const large = window === 'wide' && screen === 'upgrades';
      if (large) core.setTextSize(125);
      core.openScreen('title', 'returning_main');
      core.act('menu.title.main_menu');
      core.act('menu.main.' + screen);
      const { id, moment } = core.screen();
      expect(id).toBe(screen);
      const family = core.layout().family;
      const file = layoutFile(id, moment!, family, large ? 1.25 : 1);
      const page = bound(id, file, core.state(), core.ui(), true, undefined, core.view());
      const draw = (painted: boolean) => compose(page, core.layout(), {
        overScene: false, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut,
        cut: name => !!COMMITTED.parts[name] && (painted || !/^art\.(stall|forge|forge_card)\./.test(name)),
      });
      const painted = draw(true);
      expect(painted.controls).toEqual(draw(false).controls);
      expect(painted.controls.map(c => c.id)).toContain(screen === 'stable' ? 'turn_right' : 'menu.upgrades.buy');
      const expected = screen === 'stable' ? [`art.stall.${family}`] : [`art.forge.${forge}`];
      if (screen === 'upgrades' && (large || window === 'ipad')) expected.push(`art.forge_card.${family}`);
      for (const name of expected) {
        expect(painted.items.some(i => i.kind === 'rect' && i.piece?.part === name &&
          i.alpha > 0 && lay(COMMITTED, i.piece, i.rect).kind === 'whole'), name).toBe(true);
      }
    });
  }
}
