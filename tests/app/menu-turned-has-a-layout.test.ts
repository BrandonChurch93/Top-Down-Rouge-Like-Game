// A PHONE TURNED ON A MENU: THE CORE GOES ON NAMING THE MOMENT OF THE OLD FAMILY, AND THE NEW FAMILY HOLDS NO
// LAYOUT OF IT (floor reader 7, walks 327 and 329 of Dec 11, 2026, under Node, on the app's line 9fa3fcf9; read
// the same in main c8fa7029 by its files, not run there).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. (1) On a phone held sideways he opens the Resume panel of a saved
// ride and taps a tile of the strip: its name stands in the tooltip. He turns the phone upright. (2) On a phone
// held either way he opens the Outfitter and picks an armour of a land whose lord still stands. He turns the
// phone. In both the core still says the moment it stood on before the turn, the page asks the new family for
// the layout of that moment (src/app/game.ts `refresh`: "The screen ... has no layout for ...") and there is
// none: the page throws where the menu stood.
//
// THE RULE. game-plan/rulings/LR515.md l.21 (h), "A change of the window: a turn, a fold, a split, a drag of an
// edge, the browser's bars": "nothing lost on an open hand or prompt: an open page is laid again in the new
// family at the same moment and focus." A page that is laid again has a layout to be laid by.
//
// WHY, by reading (src/app/core.ts): off a ride `setWindow` lays the window and no more (`applyWindow`): the
// menu's moment is the one `stand` chose by the moments of the family before the turn (`where`), and it is
// chosen again by no line. The Resume panel's `tile_name` is composed for the sideways phone alone
// (src/ui/binders/resume_panel.ts `momentOf`), the Outfitter's moment of a look under a lord is one file on the
// upright phone and another on every other shape (src/ui/binders/outfitter.ts `momentsOf`, `LORD_BUILT`).
//
// WHAT IS HELD HERE, under Node, with no page: after the turn the screen is the same screen, and the family the
// window now has holds the layout the page will ask for (the same two calls as the page's: `formMoment`, then
// `hasLayout`, at the Text size that stands). The turn back is held the same way. Main with a lock's notice
// open and the Store are turned beside them and pass today: they say the rig turns a menu that has a layout.
//
// NOT HELD HERE: which moment the cure stands on (the panel without the name on the upright phone, the
// Outfitter's other file: the binders' own `momentOf` answer both, by reading); the focus after the turn; the
// Text sizes 125 and 150; the paused Settings with a reason's tip open (a ride's turn goes by its rest, LR515
// (h), and was not walked); the built page.
//
// No number of the game is typed here: a turn is found as the two windows of the showcase that are one glass
// (the one's width the other's height), and a look under a lord by the binder's own state.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER } from '../../src/ui/binders/loadout';
import { doorKey, EARNED, LEVEL_SELECT, RESUME_CARD, STORE } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { lookControl, looksOf, LOOK_TABS, stateOf, screens as OUTFITTER_SCREENS } from '../../src/ui/binders/outfitter';
import type { OutfitView } from '../../src/ui/binders/outfitter';
import { TILE_NAME, screens as PANEL_SCREENS } from '../../src/ui/binders/resume_panel';
import { tabControl } from '../../src/ui/binders/store';
import { ENTER } from '../../src/ui/binders/world_map';
import { formMoment } from '../../src/ui/flow';
import { hasLayout } from '../../src/ui/layouts';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, windowOf } from './helpers';
import { KEYBOARD, WINDOWS } from './pause-page';
import { savedPage } from './saved-page';

/** The time limit of each test of this file, its own: a ride is saved and the layouts are read. */
const TEST_MS = RIDES_LOOP_MS;
const [PANEL] = PANEL_SCREENS;
const [OUTFIT] = OUTFITTER_SCREENS;
const TILE = /^tile_(weapons|relics)_tile_\d+_\w+$/;
/** The turns of a glass: each pair of the showcase's windows where the width of the one is the height of the other. */
const TURNS = WINDOWS.flatMap((from) => WINDOWS.filter((to) => to !== from && windowOf(to).touch && windowOf(from).touch
  && windowOf(to).width === windowOf(from).height && windowOf(to).height === windowOf(from).width).map((to) => ({ from, to })));

/** What the page asks for when it lays the core's screen (src/app/game.ts `refresh`), and whether the window's family holds it. */
function asked(core: Core): { screen: string; moment: string; held: boolean } {
  const { id, moment } = core.screen();
  const family = core.layout().family, pct = core.store.textSizePct();
  const form = formMoment(id, String(moment), family, pct);
  return { screen: id, moment: form, held: hasLayout(id, form, family, pct) };
}
/** Turn the glass and say what is asked for; then turn it back and say it again. */
function turned(core: Core, from: string, to: string): { there: ReturnType<typeof asked>; back: ReturnType<typeof asked> } {
  core.setWindow(windowOf(to));
  const there = asked(core);
  core.setWindow(windowOf(from));
  return { there, back: asked(core) };
}
/** A core on Main, every door earned, nothing bought. */
async function onMain(window: string, doors: readonly string[]): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((d) => { d.doors = [...doors] as typeof d.doors; });
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.openScreen('title', 'returning_main');
  core.act('menu.title.main_menu');
  return core;
}

describe('a phone turned on a menu: the family it now has holds the layout of what stands', () => {
  it('the showcase holds a glass that turns', () => {
    expect(TURNS.length, 'the turns of the showcase').toBeGreaterThan(0);
  });
  for (const { from, to } of TURNS) {
    it(`${from} to ${to}: the Resume panel, a tile's name open where the panel has a tile that takes a press`, { timeout: TEST_MS }, async () => {
      const page = await savedPage(from, KEYBOARD, `${from} to ${to}`);
      await page.press(RESUME_CARD);
      expect(page.screen(), 'the panel stands').toBe(PANEL);
      const tile = composed(page.core).controls.find((c) => TILE.test(c.id) && c.enabled && c.unseen !== true);
      if (tile !== undefined) {
        await page.press(tile.id);
        expect(page.core.screen().moment, 'the name stands open before the turn').toBe(TILE_NAME);
      }
      const { there, back } = turned(page.core, from, to);
      expect(there.screen, 'the same screen after the turn').toBe(PANEL);
      expect(there.held, `after the turn the page asks for ${there.screen}/${there.moment}`).toBe(true);
      expect(back.screen, 'the same screen after the turn back').toBe(PANEL);
      expect(back.held, `after the turn back the page asks for ${back.screen}/${back.moment}`).toBe(true);
    });
    it(`${from} to ${to}: the Outfitter, an armour under a lord who stands picked`, { timeout: TEST_MS }, async () => {
      const core = await onMain(from, EARNED);
      for (const id of [LEVEL_SELECT, ENTER, START, OUTFITTER]) core.act(id);
      expect(core.screen().id, 'the Outfitter stands').toBe(OUTFIT);
      let picked: string | null = null;
      for (const tab of LOOK_TABS) {
        if (picked !== null) break;
        core.act(tabControl(tab));
        const look = looksOf(tab).find((item) => stateOf(core.view() as OutfitView, item) === 'lord');
        if (look !== undefined && core.act(lookControl(look.id)) !== 'none') picked = look.id;
      }
      expect(picked, 'a look under a lord who stands, picked').not.toBeNull();
      expect(asked(core).held, 'before the turn the page has its layout').toBe(true);
      const { there, back } = turned(core, from, to);
      expect(there.screen, 'the same screen after the turn').toBe(OUTFIT);
      expect(there.held, `after the turn the page asks for ${there.screen}/${there.moment}`).toBe(true);
      expect(back.screen, 'the same screen after the turn back').toBe(OUTFIT);
      expect(back.held, `after the turn back the page asks for ${back.screen}/${back.moment}`).toBe(true);
    });
    it(`${from} to ${to}: Main with a lock's notice open, and the Store, are laid again (they pass today)`, { timeout: TEST_MS }, async () => {
      const locked = await onMain(from, []);
      const [door] = EARNED;
      locked.act(doorKey(door));
      expect((locked.view() as MainView).tip, 'the notice of the locked door stands open').toBe(door);
      const main = turned(locked, from, to);
      expect([main.there.held, main.back.held], `Main, ${main.there.screen}/${main.there.moment}`).toEqual([true, true]);
      const open = await onMain(from, EARNED);
      open.act(STORE);
      expect(open.screen().id, 'the Store stands').not.toBe(locked.screen().id);
      const store = turned(open, from, to);
      expect([store.there.held, store.back.held], `the Store, ${store.there.screen}/${store.there.moment}`).toEqual([true, true]);
    });
  }
});
