// OVER A PAUSED RIDE THE DIMMED IMPORT AND DELETE OF THE SETTINGS SAY WHY (floor reader 1's finding of Dec 10,
// 2026, 3:41 PM MT, met while writing the red of the keeper's row O2811; named to the keeper for a number and to
// the app's builder, whose yes was asked in one line).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. On a phone held sideways he pauses a ride, opens the Settings and
// their Save group: `IMPORT SAVE CODE` and `DELETE SAVE` stand dim, take no press, and nothing on the screen
// says why or where they can be used.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.70, the row `Delete save`: "dimmed from Pause with one reason line
// under it, which serves `Import save code` too: `Not during a run. Open Settings from the main menu.`,
// `menu.settings.not_in_run`; LR396". game-plan/LEAD-RULINGS.md l.445, rule DR: "Any dimmed button that the
// player could expect to work carries one reason line under it"; l.473, of such lines: "If the lines do not fit
// on a shape at a text size, the writer reports the miss; they are not hidden."
//
// WHAT MAIN DOES (MEASURED by this file on main 57b00891). The Save group over a paused ride is the carried
// `save_from_pause`. On the computer, the iPad and the upright phone its files hold the line. The three files of
// the sideways phone hold none (READ): there the line stands in two more composed moments that phone alone has,
// `save_from_pause_reason` (a note over Import) and `save_from_pause_reason_delete` (a line beside Delete), and
// no line of src/app or src/ui names either of them (grep of the two folders, READ).
// UNKNOWN: what those two moments were composed to be opened by; no plan line found says it.
//
// A RED, written before its cure: on the sideways phone the clause fails at each of the three Text sizes; on the
// other three windows it holds what the cure must keep.
// THE CLAUSE ASKS WHAT A PLAYER MEETS: the two rows stand dim and take no press, and the reason is among the
// words composed on that screen. No moment is named, so the cure is free in how it reaches the line; where the
// line stands on the screen is not asked.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOT_IN_RUN } from '../../src/app/roads';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and rides two steps (the tools' own least for such a test). */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The Text sizes a player can set, in per cent (game-plan/GAME-PLAN-settings.md l.40). */
const SIZES = textScales().map((scale) => pctOf(scale));
const TEXT_SIZE = 'text_size_pct';
/** The Save group's row that takes a press over a paused ride too (src/app/core.ts SETTINGS_EXPORT). */
const EXPORT = 'menu.settings.export';
/** The reason of the rows that are not a run's (GAME-PLAN-settings.md l.70). */
const REASON = words('menu.settings.not_in_run');

/** A ride begun and paused, the Settings opened from Pause, the Save group shown. */
function pausedSave(window: string, size: number): Core {
  const core = makeCore(window);
  core.store.setSetting(TEXT_SIZE, size);
  expect(core.store.textSizePct()).toBe(size);
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  expect(core.screen().id).toBe('pause');
  expect(core.act(PAUSE_SETTINGS)).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
  expect(core.state(), 'the ride is held under the Settings').not.toBeNull();
  return core;
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

describe('over a paused ride the dimmed Import and Delete of the Settings carry their reason (GAME-PLAN-settings.md l.70; rule DR, LEAD-RULINGS.md l.445)', () => {
  it('the rows that are not a run\'s are named, and the reason has words', () => {
    expect(NOT_IN_RUN.length).toBeGreaterThan(0);
    expect(REASON.length).toBeGreaterThan(0);
    expect(SIZES.length).toBeGreaterThan(1);
  });

  for (const window of WINDOWS) for (const size of SIZES) {
    it(`${window}, Text ${size}: the rows that are not a run's stand dim and take no press, and "${REASON}" is said`, () => {
      const core = pausedSave(window, size);
      const rows = composed(core).controls.filter((c) => NOT_IN_RUN.includes(c.id));
      expect(rows.map((c) => c.id).sort()).toEqual([...NOT_IN_RUN].sort());
      expect(rows.filter((c) => c.enabled).map((c) => c.id)).toEqual([]);
      for (const id of NOT_IN_RUN) expect(core.act(id), id).toBe('none');
      const said = texts(core).filter((text) => text === REASON).length;
      console.log(`paused-save-reason: ${window}, Text ${size}: ${core.screen().moment}: the reason is said ${said} time(s)`);
      expect(said, 'rule DR: a dimmed control says why').toBeGreaterThan(0);
    }, TEST_MS);
  }
});
