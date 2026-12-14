// THE WAY BACK AFTER A WINDOW CHANGED: THE SCREEN BACK OPENS IS NAMED BY THE FAMILY THE WINDOW HAS NOW (the app's
// builder, with the cure of the keeper's row O3254, Dec 11, 2026; the lead's sa111 (1): "no turn of the phone on
// any screen or state may end in a throw").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On an iPad with a keyboard he opens the Settings, the Controls group,
// and REMAP KEYS. He drags the window to a phone's shape (or, on a phone with a keyboard, turns it between the
// shapes of two families) and presses Back. The way back kept the Settings as they were left, the moment of the
// family the window had THEN; the family it has now holds no layout of that moment, and the page throws where the
// Settings should stand (src/app/game.ts `refresh`).
//
// THE RULE. game-plan/rulings/LR515.md l.21 (h): "an open page is laid again in the new family at the same moment
// and focus." A screen the way back opens is laid by the family the window has when it opens.
//
// Floor reader 7's four files hold the screen that STANDS at the change (tests/app/menu-turned-has-a-layout.test.ts
// and its three neighbours); this one holds the screen left on the way back. The rig is his, word for word where
// it is the same.
//
// AND NOTHING OF THE VIEW IS LOST BY THE CHANGE ("nothing lost on an open hand or prompt", the same line): Main with
// a locked door's notice open, and the Outfitter with a look under a lord picked, are the same view after the
// window is changed and after it is changed back (the second describe; it passes before the cure wherever the page
// has a layout, and holds the cure to it).
//
// NOT HELD HERE: the focus after Back; the paused Settings (Remap keys is not opened over a paused ride by this
// file); the built page.
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER } from '../../src/ui/binders/loadout';
import { doorKey, EARNED, LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { lookControl, looksOf, LOOK_TABS, stateOf, screens as OUTFITTER_SCREENS } from '../../src/ui/binders/outfitter';
import type { OutfitView } from '../../src/ui/binders/outfitter';
import { screens as REMAP_SCREENS } from '../../src/ui/binders/remap_keys';
import { tabControl } from '../../src/ui/binders/store';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { ENTER } from '../../src/ui/binders/world_map';
import { formMoment } from '../../src/ui/flow';
import { hasLayout } from '../../src/ui/layouts';
import { layoutWindow } from '../../src/ui/window-rule';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, SEED, windowOf } from './helpers';
import { WINDOWS } from './pause-page';

/** The time limit of each test of this file, its own: the layouts of the Settings and of Remap keys are read. */
const TEST_MS = READS_FILES_MS;
type Attached = { keyboard: boolean; controller: boolean };
const NONE: Attached = { keyboard: false, controller: false };
const PAD: Attached = { keyboard: false, controller: true };
const KEYS: Attached = { keyboard: true, controller: false };
const [REMAP] = REMAP_SCREENS;
const [OUTFIT] = OUTFITTER_SCREENS;
/** The row of the Settings that opens Remap keys. */
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const familyOf = (window: string): string => layoutWindow(windowOf(window)).family;
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
/** Each pair of touch windows of two families: the window of the one made the window of the other. */
const CHANGES = TOUCH.flatMap((from) => TOUCH.filter((to) => familyOf(to) !== familyOf(from)).map((to) => ({ from, to })));

/** The Settings opened from Main under a state of what is attached. */
function settings(window: string, attached: Attached): Core {
  const core = makeCore(window);
  core.setAttached(attached);
  core.openScreen('title', 'returning_main');
  core.act(MAIN_MENU);
  expect(core.act(SETTINGS), 'the Settings open from Main').toBe('screen');
  return core;
}
const tabs = (core: Core): string[] => composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id));
function opensOn(window: string, attached: Attached, tab: string): string {
  const core = settings(window, attached);
  core.act(tab);
  return String(core.screen().moment);
}
/** The Controls group's tab: the one whose form is another with a controller than with nothing attached. */
const controlsTab = (window: string): string | undefined => tabs(settings(window, NONE)).find((tab) => opensOn(window, NONE, tab) !== opensOn(window, PAD, tab));
/** What the page asks for when it lays the core's screen (src/app/game.ts `refresh`), and whether the window's family holds it. */
function asked(core: Core): { screen: string; moment: string; held: boolean } {
  const { id, moment } = core.screen();
  const family = core.layout().family, pct = core.store.textSizePct();
  const form = formMoment(id, String(moment), family, pct);
  return { screen: id, moment: form, held: hasLayout(id, form, family, pct) };
}

describe('Back after the window\'s family changed: the family it has now holds the layout of the screen Back opens', () => {
  it('the showcase holds touch windows of two families', () => {
    expect(CHANGES.length, 'the changes of a touch window\'s family').toBeGreaterThan(0);
  });
  for (const { from, to } of CHANGES) {
    it(`${from} to ${to}, a keyboard attached: the Controls group, REMAP KEYS, the window changed, Back`, { timeout: TEST_MS }, () => {
      const tab = controlsTab(from);
      expect(tab, 'a tab whose form changes with what is attached').toBeDefined();
      const core = settings(from, KEYS);
      core.act(tab!);
      const group = asked(core);
      expect(group.held, 'before the change the page has the group\'s layout').toBe(true);
      expect(core.act(ROW), 'REMAP KEYS takes its press').toBe('screen');
      expect(core.screen().id, 'Remap keys stands').toBe(REMAP);
      core.setWindow(windowOf(to));
      expect(core.layout().family, 'the window has the other family').toBe(familyOf(to));
      const remap = asked(core);
      expect(remap.screen, 'Remap keys stands after the change').toBe(REMAP);
      expect(remap.held, `after the change the page asks ${familyOf(to)} for ${remap.screen}/${remap.moment}`).toBe(true);
      expect(core.act(BACK), 'Back takes its press').toBe('screen');
      const back = asked(core);
      expect(back.screen, 'Back opens the Settings').toBe(SETTINGS);
      expect(back.held, `after Back the page asks ${familyOf(to)} for ${back.screen}/${back.moment}`).toBe(true);
      // The group that was left is the group that stands: its tab opens the very form Back opened.
      core.act(tab!);
      expect(asked(core).moment, 'the Controls group is the one Back opened').toBe(back.moment);
    });
  }
});

/** A core on Main, the doors given earned, nothing bought (floor reader 7's, tests/app/menu-turned-has-a-layout.test.ts). */
async function onMain(window: string, doors: readonly string[]): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((d) => { d.doors = [...doors] as typeof d.doors; });
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.openScreen('title', 'returning_main');
  core.act(MAIN_MENU);
  return core;
}

describe('the window\'s family changed on a menu: nothing of the view is lost', () => {
  for (const { from, to } of CHANGES) {
    it(`${from} to ${to} and back: Main with a locked door's notice open keeps its notice`, { timeout: TEST_MS }, async () => {
      const core = await onMain(from, []);
      const [door] = EARNED;
      core.act(doorKey(door));
      const before = core.view() as MainView;
      expect(before.tip, 'the notice of the locked door stands open').toBe(door);
      core.setWindow(windowOf(to));
      expect(core.view(), 'the view after the change').toEqual(before);
      core.setWindow(windowOf(from));
      expect(core.view(), 'the view after the change back').toEqual(before);
    });
    it(`${from} to ${to} and back: the Outfitter with a look under a lord picked keeps its pick`, { timeout: TEST_MS }, async () => {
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
      const before = core.view();
      core.setWindow(windowOf(to));
      expect(core.screen().id, 'the Outfitter stands after the change').toBe(OUTFIT);
      expect(core.view(), 'the view after the change').toEqual(before);
      core.setWindow(windowOf(from));
      expect(core.view(), 'the view after the change back').toEqual(before);
    });
  }
});
