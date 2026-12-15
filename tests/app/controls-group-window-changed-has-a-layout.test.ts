// A TABLET'S WINDOW MADE A PHONE'S (A SPLIT, A FOLD), OR BACK, WITH THE SETTINGS' CONTROLS GROUP OPEN AND A
// KEYBOARD ATTACHED: THE CORE GOES ON NAMING THE FORM OF THE OLD FAMILY, AND THE NEW FAMILY HOLDS NO LAYOUT OF
// IT (floor reader 7, walk 335 of Dec 11, 2026, under Node, on the app's line 9fa3fcf9). A fourth place of the
// keeper's row O3254 (tests/app/menu-turned-has-a-layout.test.ts, a head of its own), and one whose cure is
// not the road's: the Settings' forms are the core's own (`settingsMoment`).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On an iPad with a keyboard he opens the Settings and their
// Controls group, and then lays the game in a narrow split beside another app (or folds a fold): the window
// now has a phone's family. The core still says the tablet's form of the group; the page asks the phone's
// family for it (src/app/game.ts `refresh`: "The screen ... has no layout for ...") and there is none. The
// same the other way, from the phone's window to the tablet's.
//
// THE RULE. game-plan/rulings/LR515.md l.21 (h), "A change of the window: a turn, a fold, a split, a drag of an
// edge, the browser's bars": "an open page is laid again in the new family at the same moment and focus."
//
// WHY, by reading (src/app/core.ts): with a keyboard alone a touch window's Controls group stands on the keys'
// form "of its family" (`settingsMoment`): one file on the computer and the iPad, another, the build's own, on
// the two phones. Off a ride `setWindow` lays the window and asks no form again.
//
// WHAT IS HELD HERE, under Node, with no page: for each pair of the showcase's touch windows of two families,
// the Controls group open with a keyboard attached, with a controller attached and with neither; the window
// changed; the Settings stand and the new family holds the layout the page will ask for (the page's own two
// calls, `formMoment` then `hasLayout`). With a controller or with neither the same form is held by every
// touch family and those cases pass today: they say the rig changes a window that has a layout.
//
// NOT HELD HERE: which form stands after the change (the group's own under the new family, by reading); the
// focus; a paused ride's Settings; the Text sizes 125 and 150; whether a real split gives a phone's family (the
// windows here are the showcase's four); the built page.
//
// No number of the game is typed here: the Controls group is found as the one tab whose form changes with
// what is attached.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { formMoment } from '../../src/ui/flow';
import { hasLayout } from '../../src/ui/layouts';
import { layoutWindow } from '../../src/ui/window-rule';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, windowOf } from './helpers';
import { WINDOWS } from './pause-page';

/** The time limit of each test of this file, its own: the layouts of the Settings are read. */
const TEST_MS = READS_FILES_MS;
type Attached = { keyboard: boolean; controller: boolean };
const NONE: Attached = { keyboard: false, controller: false };
const PAD: Attached = { keyboard: false, controller: true };
const KEYS: Attached = { keyboard: true, controller: false };
const STATES: readonly { name: string; attached: Attached }[] = [
  { name: 'a keyboard attached', attached: KEYS },
  { name: 'a controller attached', attached: PAD },
  { name: 'nothing attached', attached: NONE },
];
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

describe('the window\'s family changed over the Settings\' Controls group: the new family holds the layout of what stands', () => {
  it('the showcase holds touch windows of two families', () => {
    expect(CHANGES.length, 'the changes of a touch window\'s family').toBeGreaterThan(0);
  });
  for (const { from, to } of CHANGES) for (const { name, attached } of STATES) {
    it(`${from} to ${to}, ${name}`, { timeout: TEST_MS }, () => {
      const tab = controlsTab(from);
      expect(tab, 'a tab whose form changes with what is attached').toBeDefined();
      const core = settings(from, attached);
      core.act(tab!);
      expect(asked(core).held, 'before the change the page has its layout').toBe(true);
      core.setWindow(windowOf(to));
      expect(core.layout().family, 'the window has the other family').toBe(familyOf(to));
      const now = asked(core);
      expect(now.screen, 'the Settings stand after the change').toBe(SETTINGS);
      expect(now.held, `after the change the page asks ${familyOf(to)} for ${now.screen}/${now.moment}`).toBe(true);
    });
  }
});
