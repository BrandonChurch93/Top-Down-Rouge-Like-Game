// THE SETTINGS' CONTROLS GROUP, OPEN WHILE A CONTROLLER OR A KEYBOARD COMES OR GOES, STAYS AS IT WAS OPENED
// (floor reader 7, walk 334 of Dec 11, 2026, under Node, on the app's line 9fa3fcf9).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On an iPad or a phone he opens the Settings and their Controls
// group with nothing attached, and then his controller connects: its four rows and REMAP KEYS do not come.
// Or the controller goes while the group stands: its rows and REMAP KEYS stay, for a device that is gone.
// The same with a keyboard. The group is right again only when he presses its tab once more or opens the
// Settings anew.
//
// THE RULE. game-plan/LEAD-RULINGS.md, LR394: "A Controls row shows by what is attached while the game runs
// (touch, a pointer, a controller, a keyboard), not by the device's shape." game-plan/GAME-PLAN-settings.md
// l.51 to l.54, each of the controller's four rows: "Shown while a controller is attached (LR394)"; l.55,
// Remap keys: "Shown while a keyboard is attached (or a controller, while the controller list of Section 4
// stays), not by the device's shape (LR394)". Remap keys itself already follows (l.309; src/app/core.ts
// `setAttached` stands that view again).
//
// KNOWN, AND A QUESTION FOR THE LEAD BEFORE IT IS A ROW. The app's builder said it in a hand-in (as the keeper's
// work/OWED.md quotes it): "What is attached is read when the Controls group is opened: a controller that
// comes while the group shows changes it at its next opening". tests/app/remap-road.test.ts l.69 bears that
// sentence as its title; its expects press the tab again each time and hold nothing of the group while it
// stands open (they pass with a stand-in that makes this file green). This file is the other reading, LR394's
// "while the game runs": it is a fault only on the lead's word.
//
// WHY, by reading (src/app/core.ts): `settingsMoment` chooses the group's form by `attached`, and it is asked
// at a press of the group's tab; `setAttached` stands Remap keys again and nothing of the Settings.
//
// WHAT IS HELD HERE, under Node, with no page, in each touch window of the showcase: the Controls group open
// under one state of what is attached; the state changes; the form that stands is the form the same group
// opens on, new, under the new state. Four changes: a controller comes, a controller goes, a keyboard comes,
// a keyboard goes. A window with no touch shows the keys' form whatever is attached and is not held here.
//
// NOT HELD HERE: the focus after the change (GAME-PLAN-settings.md l.325: "focus stays visible"); a paused
// ride's Settings; the Text sizes 125 and 150; the page's own telling of what is attached; the built page.
//
// No number of the game is typed here: the Controls group is found as the one tab whose form changes with
// what is attached.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, windowOf } from './helpers';
import { WINDOWS } from './pause-page';

/** The time limit of each test of this file, its own: the layouts of the Settings are read. */
const TEST_MS = READS_FILES_MS;
type Attached = { keyboard: boolean; controller: boolean };
const NONE: Attached = { keyboard: false, controller: false };
const PAD: Attached = { keyboard: false, controller: true };
const KEYS: Attached = { keyboard: true, controller: false };
const CHANGES: readonly { name: string; from: Attached; to: Attached }[] = [
  { name: 'a controller comes', from: NONE, to: PAD },
  { name: 'a controller goes', from: PAD, to: NONE },
  { name: 'a keyboard comes', from: NONE, to: KEYS },
  { name: 'a keyboard goes', from: KEYS, to: NONE },
];
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);

/** The Settings opened from Main under a state of what is attached. */
function settings(window: string, attached: Attached): Core {
  const core = makeCore(window);
  core.setAttached(attached);
  core.openScreen('title', 'returning_main');
  core.act(MAIN_MENU);
  expect(core.act(SETTINGS), 'the Settings open from Main').toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  return core;
}
const tabs = (core: Core): string[] => composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id));
/** The form a tab opens on, under a state of what is attached. */
function opensOn(window: string, attached: Attached, tab: string): string {
  const core = settings(window, attached);
  core.act(tab);
  return String(core.screen().moment);
}
/** The Controls group's tab: the one whose form is another with a controller than with nothing attached. */
function controlsTab(window: string): string | undefined {
  return tabs(settings(window, NONE)).find((tab) => opensOn(window, NONE, tab) !== opensOn(window, PAD, tab));
}

describe('the Settings\' Controls group follows what is attached while it stands open', () => {
  it('the showcase holds a touch window', () => {
    expect(TOUCH.length, 'the touch windows of the showcase').toBeGreaterThan(0);
  });
  for (const window of TOUCH) for (const { name, from, to } of CHANGES) {
    it(`${window}: ${name}`, { timeout: TEST_MS }, () => {
      const tab = controlsTab(window);
      expect(tab, 'a tab whose form changes with what is attached').toBeDefined();
      const before = opensOn(window, from, tab!), after = opensOn(window, to, tab!);
      expect(after, 'the group opens on another form under the new state').not.toBe(before);
      const core = settings(window, from);
      core.act(tab!);
      expect(core.screen().moment, 'the form the group opens on').toBe(before);
      core.setAttached(to);
      expect(core.screen().id, 'the Settings stand').toBe(SETTINGS);
      expect(core.screen().moment, `after ${name} the group stands as it opens under the new state`).toBe(after);
    });
  }
});
