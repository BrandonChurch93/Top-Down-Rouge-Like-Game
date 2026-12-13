// THE SAME OVER A PAUSED RIDE: A TABLET'S WINDOW MADE A PHONE'S (A SPLIT, A FOLD), OR BACK, WITH THE PAUSED
// SETTINGS' CONTROLS GROUP OPEN AND A KEYBOARD ATTACHED. After the rest of the window the core goes on naming
// the keys' form of the old family, and the new family holds no layout of it (floor reader 7, walk 337 of
// Dec 11, 2026, under Node, on the app's line 9fa3fcf9). The sister of
// tests/app/controls-group-window-changed-has-a-layout.test.ts (a head of its own, the Settings from Main), a
// place of the keeper's row O3254; a file of its own because the cure lies in another leg of the core's
// `applyWindow`: over a ride the window is laid after the rest, and that leg asks no form again either.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On an iPad with a keyboard he pauses a ride, opens the Settings
// and their Controls group, and lays the game in a narrow split beside another app: the page asks the phone's
// family for the tablet's form (src/app/game.ts `refresh`: "The screen ... has no layout for ...") and there
// is none. The same the other way.
//
// THE RULE. game-plan/rulings/LR515.md l.21 (h), "A change of the window: a turn, a fold, a split, a drag of an
// edge, the browser's bars": "an open page is laid again in the new family at the same moment and focus."
//
// WHAT IS HELD HERE, under Node, with no page: for each pair of the showcase's touch windows of two families,
// a ride paused, the paused Settings' Controls group open with a keyboard attached, with a controller attached
// and with neither; the window changed and its rest ridden out; the Settings stand, the window has the other
// family and that family holds the layout the page will ask for (the page's own two calls, `formMoment` then
// `hasLayout`). With a controller or with neither the same form is held by every touch family and those cases
// pass today.
//
// NOT HELD HERE: which form stands after the change; the focus; the Text sizes 125 and 150; whether a real
// split gives a phone's family (the windows are the showcase's four); the built page.
//
// No number of the game is typed here: the rest is the rules' own, the Controls group is found as the one tab
// whose form changes with what is attached.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { windowRestS } from '../../src/app/open';
import { stepHz } from '../../src/sim/index';
import { RIDE } from '../../src/ui/binders/title';
import { formMoment } from '../../src/ui/flow';
import { hasLayout } from '../../src/ui/layouts';
import { layoutWindow } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, windowOf } from './helpers';
import { PAUSE, WINDOWS } from './pause-page';

/** The time limit of each test of this file, its own: a ride is opened and stepped. */
const TEST_MS = RIDES_LOOP_MS;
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
const CHANGES = TOUCH.flatMap((from) => TOUCH.filter((to) => familyOf(to) !== familyOf(from)).map((to) => ({ from, to })));
/** The steps of the window's rest (LR515 (h)), by the rules' own two numbers. */
const REST_STEPS = Math.round(windowRestS() * stepHz());
/** The steps a pause is waited for: as many as the showcase has windows, no number of the game. */
const PAUSE_STEPS = WINDOWS.length + TOUCH.length;

/** A ride paused and its Settings opened under a state of what is attached. */
function pausedSettings(window: string, attached: Attached): Core {
  const core = makeCore(window);
  core.setAttached(attached);
  expect(core.act(RIDE), 'the ride').toBe('screen');
  core.step();
  core.act(PAUSE);
  for (let i = 0; i < PAUSE_STEPS && core.screen().id !== PAUSE; i += 1) core.step();
  expect(core.screen().id, 'the Pause').toBe(PAUSE);
  expect(core.act(PAUSE_SETTINGS), 'the paused Settings open').toBe('screen');
  return core;
}
const tabs = (core: Core): string[] => composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id));
function opensOn(window: string, attached: Attached, tab: string): string {
  const core = pausedSettings(window, attached);
  core.act(tab);
  return String(core.screen().moment);
}
/** The Controls group's tab: the one whose form is another with a controller than with nothing attached. */
const controlsTab = (window: string): string | undefined => tabs(pausedSettings(window, NONE)).find((tab) => opensOn(window, NONE, tab) !== opensOn(window, PAD, tab));
/** What the page asks for when it lays the core's screen (src/app/game.ts `refresh`), and whether the window's family holds it. */
function asked(core: Core): { screen: string; moment: string; held: boolean } {
  const { id, moment } = core.screen();
  const family = core.layout().family, pct = core.store.textSizePct();
  const form = formMoment(id, String(moment), family, pct);
  return { screen: id, moment: form, held: hasLayout(id, form, family, pct) };
}

describe('the window\'s family changed over the paused Settings\' Controls group: the new family holds the layout of what stands', () => {
  it('the showcase holds touch windows of two families', () => {
    expect(CHANGES.length, 'the changes of a touch window\'s family').toBeGreaterThan(0);
  });
  for (const { from, to } of CHANGES) for (const { name, attached } of STATES) {
    it(`${from} to ${to}, ${name}`, { timeout: TEST_MS }, () => {
      const tab = controlsTab(from);
      expect(tab, 'a tab whose form changes with what is attached').toBeDefined();
      const core = pausedSettings(from, attached);
      core.act(tab!);
      expect(asked(core).held, 'before the change the page has its layout').toBe(true);
      core.setWindow(windowOf(to));
      for (let i = 0; i <= REST_STEPS && core.layout().family !== familyOf(to); i += 1) core.step();
      expect(core.layout().family, 'after the rest the window has the other family').toBe(familyOf(to));
      const now = asked(core);
      expect(now.screen, 'the Settings stand after the change').toBe(SETTINGS);
      expect(now.held, `after the change the page asks ${familyOf(to)} for ${now.screen}/${now.moment}`).toBe(true);
    });
  }
});
