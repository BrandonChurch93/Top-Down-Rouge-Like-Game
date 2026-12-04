// Main's VIEW VICTORY on the road (the lead's PICK of Dec 3, 2026, 10:41 AM MT): the planning's 12 files of
// main_menu/view_victory name the seal of the button by the path of a file of the kit, which the game does not
// hold; the build's copy (G2's, pipeline/compose/layouts/main_menu/view_victory_not_approved_*, not approved)
// names the kit's row, and the road shows the copy in the planning's place. The planning's files stay as carried.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { EARNED, VICTORY_BUILT, VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import type { Pending } from '../../src/ui/binders/main_menu';
import { COMMITTED } from '../../src/ui/kit-register';
import { everyElement } from '../ui/fit/walk';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAIN = 'main_menu';
const PLANNED = 'view_victory';
/** A presentation owed (exact-rules F6): the first of the earned doors as its run's name, as the binder's own test makes one. */
const OWED: Pending = { run_id: EARNED[0]!, mount: '', land: '', ending: false };
const ACCOUNT: Kept = { ...emptyKept(), pending: [OWED] };
const toMain = (core: Core): void => { core.openScreen('title', 'returning_main'); expect(core.act('menu.title.main_menu')).toBe('screen'); };

describe('Main with a presentation owed', () => {
  for (const window of WINDOWS) {
    it(`${window}: the road shows the build's copy, whose VIEW VICTORY wears the kit's seal; the planning's file names a path the kit has no row for`, () => {
      const core = makeCore(window, undefined, undefined, ACCOUNT);
      toMain(core);
      expect(core.screen()).toEqual({ id: MAIN, moment: VICTORY_BUILT });
      const page = composed(core);
      expect(page.controls.find((c) => c.id === VIEW_VICTORY)?.enabled, 'VIEW VICTORY is live').toBe(true);
      // The button's word carries its icon by a part the register holds: the painter draws its picture.
      const family = core.layout().family;
      const built = everyElement(layoutFile(MAIN, VICTORY_BUILT, family)).filter(({ el }) => el.text_key === VIEW_VICTORY);
      const planned = everyElement(layoutFile(MAIN, PLANNED, family)).filter(({ el }) => el.text_key === VIEW_VICTORY);
      expect(built.length).toBeGreaterThan(0);
      expect(planned.length).toBe(built.length);
      for (const { el } of built) expect(COMMITTED.parts[el.icon!], `${el.name}: the kit's row "${el.icon}"`).toBeDefined();
      for (const { el } of planned) expect(COMMITTED.parts[el.icon!], `${el.name}: the planning's "${el.icon}" is no row`).toBeUndefined();
      const icons = page.items.filter((item) => item.kind === 'text' && item.icon !== undefined && built.some(({ el }) => el.icon === item.icon!.piece.part));
      expect(icons.length, 'the seal rides on a word of the page').toBeGreaterThan(0);
    });
  }
});
