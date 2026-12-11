// THE CONTROLLER'S ROWS OF SETTINGS STAND BY WHAT IS ATTACHED (the lead's order fr7m of Dec 10, 2026, 7:00 PM MT:
// "go on reading the Settings screens as a player meets them, a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS.
// (1) He plays on an iPad or a phone with a keyboard AND a controller attached. He opens Settings, Controls, to
//     turn the controller's dead zone or its button prompts: the list holds the touch stick's rows and REMAP KEYS
//     and no row of the controller. He cannot reach Right-stick facing, Controller dead zone, Controller
//     vibration or Button prompts while the keyboard stays attached.
// (2) He plays with no controller at all, on any of the four windows: Controls shows him the four rows of a
//     controller he does not have, each live, each taking his press and changing nothing he can meet.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.51 to l.54, the master table's column "What it changes", of each
// of the four rows: "Shown while a controller is attached (LR394)". game-plan/LEAD-RULINGS.md LR394: "A Controls
// row shows by what is attached while the game runs (touch, a pointer, a controller, a keyboard), not by the
// device's shape. Pictures: the iPad with touch only, and the iPad with a keyboard attached (`Remap keys`
// shows)."; the same row, of the two pictures: "the iPad with touch only (four stick rows), and one with a
// keyboard (Remap keys shows). The ruling takes (a) and the two pictures."
//
// WHY, by reading (the tree of 9cdf45d3). src/app/core.ts `settingsMoment` picks the Controls group's composed
// form: a window with no touch takes the keys' form; a touch window takes, with a keyboard, the keys' form of
// its family (the stick's rows and REMAP KEYS), "with a controller alone" the touch form that holds the
// controller's rows and REMAP KEYS, with neither the touch form. So the keyboard is asked first and hides the
// controller's rows of a touch window (1); and the keys' form of the computer and the touch form of each touch
// family hold the controller's rows whatever is attached (2): the build composed no form without them.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase: which settings stand as a control
// in some group of Settings, with nothing, a keyboard, a controller, and both attached (src/app/core.ts
// `setAttached`, the door the page tells the core by).
// NOT HELD HERE: that the page tells the core what is attached when a controller is plugged in while Settings
// stands open (src/app/game.ts: a built page alone shows it); the look of any list.
//
// The rows are the plan's own: each row of the table whose cell says the words below. No setting and no number
// of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { planTable } from '../../src/data/index';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, windowOf, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and presses the tabs of Settings on each window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const GEAR = 'settings';
/** The plan's master table of the settings (src/ui/settings-rows.ts reads it by the same id) and its two columns read here. */
const TABLE = 'L26';
const COLUMN = { setting: 'Setting name', changes: 'What it changes' } as const;
/** The plan's own words of a row that stands by the controller (GAME-PLAN-settings.md l.51 to l.54). */
const BY_CONTROLLER = 'Shown while a controller is attached';
/** How a control of a setting's row is named: the setting after this, a stepper's end after it (src/ui/binders/settings.ts, `settingControl`). */
const OF_SETTING = /^setting:(\w+?)(?::\w+)?$/;

type Attached = { keyboard: boolean; controller: boolean };
const NOTHING: Attached = { keyboard: false, controller: false };
const KEYBOARD: Attached = { keyboard: true, controller: false };
const CONTROLLER: Attached = { keyboard: false, controller: true };
const BOTH: Attached = { keyboard: true, controller: true };
const said = (a: Attached): string => (a.keyboard && a.controller ? 'a keyboard and a controller' : a.keyboard ? 'a keyboard' : a.controller ? 'a controller' : 'nothing');

/** The settings the plan shows while a controller is attached. */
function controllerRows(): string[] {
  const table = planTable('GAME-PLAN-settings').tables.find((t) => t.id === TABLE)!;
  const at = (name: string): number => table.header.indexOf(name);
  return table.rows.filter((cells) => (cells[at(COLUMN.changes)] ?? '').includes(BY_CONTROLLER)).map((cells) => (cells[at(COLUMN.setting)] ?? '').replace(/`/g, '').trim());
}

/** Every setting that stands as a control in some group of Settings, opened from the Title on a window with this attached. */
function shown(window: string, attached: Attached): Set<string> {
  const core: Core = createCore({ window: windowOf(window), seed: SEED });
  core.setAttached(attached);
  expect(core.act(GEAR)).toBe('screen');
  const tabs = [...new Set(composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id)))];
  expect(tabs.length).toBeGreaterThan(0);
  const out = new Set<string>();
  for (const tab of tabs) {
    core.act(tab);
    for (const c of composed(core).controls) { const m = OF_SETTING.exec(c.id); if (m !== null) out.add(m[1]!); }
  }
  return out;
}

describe('the controller\'s rows of Settings stand by what is attached', () => {
  it('the plan names rows that stand by the controller, and a controller alone shows each on every window (stands today)', () => {
    const rows = controllerRows();
    expect(rows.length).toBeGreaterThan(0);
    const missed: string[] = [];
    for (const window of WINDOWS) { const on = shown(window, CONTROLLER); for (const row of rows) if (!on.has(row)) missed.push(`${window}, ${said(CONTROLLER)} attached: ${row} is not shown`); }
    expect(missed).toEqual([]);
  }, TEST_MS);

  it('a controller attached beside a keyboard shows each on every window', () => {
    const missed: string[] = [];
    for (const window of WINDOWS) { const on = shown(window, BOTH); for (const row of controllerRows()) if (!on.has(row)) missed.push(`${window}, ${said(BOTH)} attached: ${row} is not shown`); }
    expect(missed).toEqual([]);
  }, TEST_MS);

  it('with no controller attached no row of the controller is shown', () => {
    const met: string[] = [];
    for (const window of WINDOWS) for (const attached of [NOTHING, KEYBOARD]) { const on = shown(window, attached); for (const row of controllerRows()) if (on.has(row)) met.push(`${window}, ${said(attached)} attached: ${row} is shown`); }
    expect(met).toEqual([]);
  }, TEST_MS);
});
