// THE TIP OF IMPORT'S REASON STAYS OPEN THROUGH A TAP ON `CREDITS` (floor reader 7, a walk of the paused
// Settings by touch, Dec 11, 2026).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a phone held sideways he pauses a ride, opens the Settings'
// Save group and taps the dim `IMPORT SAVE CODE`: the tip with its reason opens over the row. His next tap
// is `CREDITS`: the Credits open. He comes back: the tip still stands over Import, the tap after it long
// taken. By a tap on another tab and back, or by Back to the Pause and in again, it is gone.
//
// THE RULE. game-plan/rulings/LR508.md l.23 (h): on the sideways phone "a tap on a dead button, or the focus
// on it, shows it: for `IMPORT SAVE CODE` in the `tooltip` part over it". game-plan/LEAD-RULINGS.md LR243
// (3), of the `tooltip` part: "It closes on the next tap, or by Back, Escape or B".
// game-plan/SCREENS-menus.md l.587: a lock `tooltip` "closes on the next tap or by Back, Escape or B".
//
// WHY, by reading (the app's line 9fa3fcf9, src/app/core.ts: `askReason` lays the form of the press, and the
// press of a row that opens a screen leaves the Settings with that form kept under it). Main c8fa7029 holds
// no form of the press yet (its core.ts names neither `reasonForm` nor `reasonLeft`, read by the API): this
// is a fault of the app's line, to be cured before it lands.
//
// WHAT IS HELD HERE, under Node, with no page, by touch alone (the core's `act`), on each window and Text
// size whose paused Save group carries a form of the press: with the tip of Import's reason open, a tap on
// the row of the group that opens a screen (Credits) opens it, and at the return the group stands as it
// stood before the tap on Import: the reason is not drawn and the moment is the paused group's.
// NOT HELD HERE: Delete's reason, which is a line of the list and no `tooltip` (LR508 l.23 (h): "on a row of
// its own over that pair"; MEASURED: it too stands at the return); the keys and the controller (the row
// O3233: the focus on the dead rows); Export, dim in this rig, which has no save; a tap beside the controls.
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOT_IN_RUN, SETTINGS_OPENS } from '../../src/app/roads';
import { pctOf } from '../../src/ui/chest-extras';
import { layoutMoments } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and rides two steps. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCALES = textScales();
const TEXT_SIZE = 'text_size_pct';
const EXPORT = 'menu.settings.export';
const REASON = words('menu.settings.not_in_run');
/** The dead row whose reason is laid in the `tooltip` part: the one that opens Import Save. */
const IMPORT = NOT_IN_RUN.find((id) => SETTINGS_OPENS[id] === 'import_save')!;

/** A ride begun and paused, the Settings opened from Pause, the Save group shown (tests/app/paused-reason-press.test.ts has the same). */
function pausedSave(window: string, size: number): Core {
  const core = makeCore(window);
  core.store.setSetting(TEXT_SIZE, size);
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  expect(core.act(PAUSE_SETTINGS)).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
  return core;
}
const said = (core: Core): number => composed(core).items.filter((item) => item.kind === 'text' && item.text === REASON).length;
/** Whether the paused Save group of this window carries a form of the press on a dead row (the sideways phone's). */
const pressed = (core: Core): boolean => layoutMoments(core.layout().family).some((form) => form.startsWith(`${SETTINGS}/${core.screen().moment!}_`));
/** The live rows of the group shown that open a screen of their own. */
const leaving = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && SETTINGS_OPENS[c.id] !== undefined).map((c) => c.id);

describe('the tip of Import\'s reason closes on the next tap, a tap that opens a screen as any other', () => {
  it('Import is a dead row of the paused group, and the reason has words', () => {
    expect(IMPORT).toBeDefined();
    expect(REASON.length).toBeGreaterThan(0);
  });

  let carried = 0;
  for (const window of WINDOWS) for (const scale of SCALES) {
    const size = pctOf(scale);

    it(`${window}, Text ${size}: Import's tip open, a tap on a row that opens a screen: the tip is gone at the return`, () => {
      const core = pausedSave(window, size);
      if (!pressed(core)) {
        // The reason is drawn in the group itself (the upright phone, the iPad, the computer): no tip to close.
        expect(said(core), 'the reason stands in the paused group').toBe(1);
        return;
      }
      carried += 1;
      const paused = core.screen().moment!;
      expect(said(core), 'before a press the reason is not drawn').toBe(0);
      expect(core.act(IMPORT), 'a tap on the dead Import').toBe('none');
      expect(said(core), 'the tip of Import says why, once').toBe(1);
      const tipped = core.screen().moment!;
      expect(tipped, 'the form of the press stands').not.toBe(paused);
      const rows = leaving(core);
      expect(rows.length, 'a live row of the group opens a screen').toBeGreaterThan(0);
      for (const row of rows) {
        expect(core.act(row), `a tap on ${row}`).toBe('screen');
        const stood = core.screen().id;
        expect(stood, `${row} opens its screen`).toBe(SETTINGS_OPENS[row]);
        expect(core.act(BACK), `Back from ${stood}`).toBe('screen');
        expect(core.screen().id, 'the Settings stand again').toBe(SETTINGS);
        console.log(`paused-reason-closes-at-credits: ${window}, Text ${size}: ${tipped}, ${row}, Back: ${core.screen().moment}, the reason drawn ${said(core)} time(s)`);
        expect(said(core), `the tip of Import after ${row} and Back`).toBe(0);
        expect(core.screen().moment, 'the paused group as it stood before the tap on Import').toBe(paused);
      }
      expect(core.state(), 'the ride is held under the Settings').not.toBeNull();
    }, TEST_MS);

    it(`${window}, Text ${size}: as it stands, a tap on another tab and back puts the tip away`, () => {
      const core = pausedSave(window, size);
      if (!pressed(core)) return;
      const paused = core.screen().moment!;
      const tabs = composed(core).controls.filter((c) => SETTINGS_TAB.test(c.id));
      const [open, other] = [tabs.find((c) => c.picked === true)?.id, tabs.find((c) => c.picked !== true && c.enabled)?.id];
      expect(open, 'the tab of the group shown').toBeDefined();
      expect(other, 'another tab').toBeDefined();
      expect(core.act(IMPORT)).toBe('none');
      expect(said(core)).toBe(1);
      expect(core.act(other!)).toBe('screen');
      expect(core.act(open!)).toBe('screen');
      expect(said(core), 'the tip of Import after another tab and back').toBe(0);
      expect(core.screen().moment).toBe(paused);
    }, TEST_MS);
  }

  it('one window at least carries the forms of the press', () => {
    expect(carried).toBeGreaterThan(0);
  });
});
