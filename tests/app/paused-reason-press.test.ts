// ON THE SIDEWAYS PHONE A PRESS ON A DEAD ROW OF THE PAUSED SAVE GROUP SHOWS ITS REASON (the keeper's row O2852;
// the cure's own test beside floor reader 1's tests/app/paused-save-reason.test.ts, which asks that the reason is
// said at all).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. On a phone held sideways he pauses a ride, opens the Settings and
// their Save group, and presses the dim `IMPORT SAVE CODE` or the dim `DELETE SAVE`: nothing comes, and nothing
// on the screen says why the row is dead.
//
// THE PLAN. game-plan/rulings/LR508.md l.23, (h): "From Pause Import and Delete are dim. Their reason
// (`menu.settings.not_in_run`) stands once under Delete on the upright phone, the iPad and the computer. On the
// sideways phone it is not drawn: a tap on a dead button, or the focus on it, shows it: for `IMPORT SAVE CODE` in
// the `tooltip` part over it, where it lies on the status lines, and for a button of the second pair on a row of
// its own over that pair, over the button". game-plan/GAME-PLAN-settings.md l.70; rule DR, LEAD-RULINGS.md l.445.
//
// WHAT IS ASKED, of the core as a test presses it (`core.act`), in each window at each Text size:
// - a window whose family carries the forms composed with the reason of a press: before a press the reason is
//   not drawn; a press on each dead row is not taken ('none'), the row stays dim, and the reason is then said
//   once, in the part the plan names (a `tooltip` for Import; a line of the list for Delete, read with the list
//   where the page's own word brings it after a press: src/app/inputs/lists.ts `pressedAt`, the pressed row whole
//   in its list; a line of words that is not whole in its list is not drawn); the ride is held and Export stands
//   as it stood;
// - every other window: the reason stands before the press, once, and a press on a dead row moves nothing.
// NOT ASKED HERE, and NOT MEASURED by this file: that a finger on the PAGE reaches this door (src/app/game.ts
// hands the core no press on a dimmed control), the focus's half of the plan's line, and when the reason leaves
// (no plan line read says it).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { pressedAt } from '../../src/app/inputs/lists';
import { REASON_FORM } from '../../src/app/paused-reason';
import { NOT_IN_RUN } from '../../src/app/roads';
import { pctOf } from '../../src/ui/chest-extras';
import { layoutMoments } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, layoutFile, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and rides two steps. */
const TEST_MS = READS_FILES_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCALES = textScales();
const TEXT_SIZE = 'text_size_pct';
const EXPORT = 'menu.settings.export';
const REASON_KEY = 'menu.settings.not_in_run';
const REASON = words(REASON_KEY);
/** The part of the kit a tip is laid in (LR508 l.23 (h): "in the `tooltip` part over it"). */
const TOOLTIP = 'tooltip';
const IMPORT = 'menu.settings.import', DELETE = 'menu.settings.delete';

/** A ride begun and paused, the Settings opened from Pause, the Save group shown. */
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
const said = (core: Core, places?: Record<string, number>): number => composed(core, places).items.filter((item) => item.kind === 'text' && item.text === REASON).length;
/** Where the page stands the lists after a press on a control: the control whole in its list (src/app/game.ts `showScreen`). */
const broughtTo = (core: Core, id: string): Record<string, number> => pressedAt(id, composed(core).controls, {}) ?? {};
const dim = (core: Core): string[] => composed(core).controls.filter((c) => NOT_IN_RUN.includes(c.id) && !c.enabled).map((c) => c.id).sort();
/** Every part of a carried file, the nested ones too. */
type Part = { name: string; part?: string; text_key?: string; children?: Part[] };
const parts = (list: readonly Part[]): Part[] => list.flatMap((el) => [el, ...parts(el.children ?? [])]);
/** The parts of the carried file of the screen showing that hold the reason's words. */
function reasonParts(core: Core, scale: number): Part[] {
  const file = layoutFile(SETTINGS, core.screen().moment!, core.layout().family, scale);
  return parts(file.elements as unknown as Part[]).filter((el) => el.text_key === REASON_KEY);
}

describe('a press on a dead row of the paused Save group shows its reason where it is not drawn (LR508.md l.23 (h); the keeper\'s row O2852)', () => {
  it('the rows that are not a run\'s are Import and Delete, and the reason has words', () => {
    expect(REASON.length).toBeGreaterThan(0);
    expect([IMPORT, DELETE].sort()).toEqual([...NOT_IN_RUN].sort());
  });

  let onPress = 0;
  for (const window of WINDOWS) for (const scale of SCALES) {
    const size = pctOf(scale);
    it(`${window}, Text ${size}: the reason stands, or a press on each dead row shows it`, () => {
      const core = pausedSave(window, size);
      const paused = core.screen().moment!;
      const held = layoutMoments(core.layout().family);
      // The forms composed of the paused group beyond itself: those of a press on a dead row (the sideways phone's).
      // PICK J59 (LR508 l.23 (h) names the forms and not how a test tells one): a form of a press is named by
      // the app's own table of endings (`REASON_FORM`), not by the start of a name, since a moment of a device
      // bears its moment's name at its start; tests/app/dead-press.test.ts reads the same table. To undo:
      // every held form whose name begins with the paused moment's.
      const carried = Object.values(REASON_FORM).map((end) => `${SETTINGS}/${paused}${end}`).filter((form) => held.includes(form));
      expect(dim(core)).toEqual([...NOT_IN_RUN].sort());
      const exportStood = composed(core).controls.filter((c) => c.id === EXPORT).map((c) => c.enabled);
      if (carried.length === 0) {
        // The reason is drawn in the group itself: a press on a dead row moves nothing.
        expect(said(core), 'the reason stands in the paused group').toBe(1);
        for (const id of NOT_IN_RUN) {
          expect(core.act(id), id).toBe('none');
          expect(core.screen().moment).toBe(paused);
        }
        expect(said(core)).toBe(1);
        return;
      }
      onPress += 1;
      expect(carried.length, 'a form of the press for each dead row').toBe(NOT_IN_RUN.length);
      expect(said(core), 'before a press the reason is not drawn (LR508 l.23 (h))').toBe(0);
      // Import: its reason in the tooltip part over it.
      expect(core.act(IMPORT)).toBe('none');
      expect(dim(core), 'the rows stay dim').toEqual([...NOT_IN_RUN].sort());
      expect(said(core), 'a press on the dead Import says why, once').toBe(1);
      expect(reasonParts(core, scale).map((el) => el.part)).toEqual([TOOLTIP]);
      // Delete: its reason on a row of the list; the tip over Import is gone.
      expect(core.act(DELETE)).toBe('none');
      expect(dim(core)).toEqual([...NOT_IN_RUN].sort());
      expect(reasonParts(core, scale).map((el) => el.part ?? null)).toEqual([null]);
      expect(said(core, broughtTo(core, DELETE)), 'a press on the dead Delete says why, once, with the row brought whole into its list').toBe(1);
      // A second press on the same row leaves the reason standing.
      expect(core.act(DELETE)).toBe('none');
      expect(said(core, broughtTo(core, DELETE))).toBe(1);
      // The ride is held, and Export stands as it stood before the presses.
      expect(core.state(), 'the ride is held under the Settings').not.toBeNull();
      expect(composed(core).controls.filter((c) => c.id === EXPORT).map((c) => c.enabled)).toEqual(exportStood);
      console.log(`paused-reason-press: ${window}, Text ${size}: ${paused} -> ${core.screen().moment}`);
    }, TEST_MS);
  }

  it('one window at least carries the forms of the press, at every Text size', () => {
    expect(onPress).toBeGreaterThan(0);
    expect(onPress % SCALES.length).toBe(0);
  });
});
