// BACK, WITH THE TIP OF IMPORT'S REASON OPEN, CLOSES THE WHOLE SETTINGS (floor reader 7, a walk of the paused
// Settings on the sideways phone, Dec 11, 2026).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a phone held sideways he pauses a ride, opens the Settings'
// Save group and taps the dim `IMPORT SAVE CODE`: the tip with its reason opens over the row. He presses
// Back to put the tip away: the Settings close and the Pause stands; to go on in the Settings he opens them
// again, and they open on their first group. On Main the same press over a locked door's tip puts the tip
// away and Main stays (MEASURED in a walk).
//
// THE RULE. game-plan/rulings/LR508.md l.23 (h): on the sideways phone the reason of the dead
// `IMPORT SAVE CODE` shows "in the `tooltip` part over it". game-plan/LEAD-RULINGS.md LR243 (3), of the
// `tooltip` part: "It closes on the next tap, or by Back, Escape or B (I4: the deepest open detail closes
// first)". game-plan/GAME-PLAN-exact-rules.md I4, l.147: "On a menu press once to close the deepest open
// detail first"; its table: "Locked tooltip | The current screen and item | Closes tooltip and restores
// focus to that item".
//
// WHY, by reading (the app's line 9fa3fcf9, src/app/core.ts, `actInMenu`): on the Settings Back goes the way
// of the screen before anything is asked of the form of the press. Main c8fa7029 holds no form of the press
// yet (its core.ts names neither `askReason` nor `tipLeaves`, read by the API): a fault of the app's line,
// to be cured before it lands.
//
// WHAT IS HELD HERE, under Node, with no page, by the core's own Back (the one route of Escape, B, the Back
// arrow and the phone's Back: src/app/inputs/intents.ts, `back`), on each window and Text size whose paused
// Save group carries a form of the press: Import's tip open, Back: the Settings stand on the paused group as
// it stood before the tap, the reason not drawn, the ride held; Back once more: the Pause.
// NOT HELD HERE: Delete's reason, a line of the list and no `tooltip` (MEASURED in a walk: Back with it
// shown closes the Settings too; the lead's to say whether I4 names it); where the ring stands after the
// first Back; the keys' focus on the dead rows (the row O3233).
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

describe('Back with the tip of Import\'s reason open closes the tip, and the Settings stand', () => {
  it('Import is a dead row of the paused group, and the reason has words', () => {
    expect(IMPORT).toBeDefined();
    expect(REASON.length).toBeGreaterThan(0);
  });

  let carried = 0;
  for (const window of WINDOWS) for (const scale of SCALES) {
    const size = pctOf(scale);

    it(`${window}, Text ${size}: Import's tip open, Back: the paused group stands; Back again: the Pause`, () => {
      const core = pausedSave(window, size);
      const pause = (() => { const at = pausedSave(window, size); at.act(BACK); return at.screen().id; })();
      expect(pause, 'Back from the paused Settings, no tip open, is the Pause').not.toBe(SETTINGS);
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
      expect(core.act(BACK), 'Back with the tip open').toBe('screen');
      console.log(`paused-reason-closes-first-at-back: ${window}, Text ${size}: Import's tip open, Back: ${core.screen().id}/${core.screen().moment}`);
      expect(core.screen().id, 'Back with the tip open: the Settings stand').toBe(SETTINGS);
      expect(said(core), 'the tip of Import after Back').toBe(0);
      expect(core.screen().moment, 'the paused group as it stood before the tap on Import').toBe(paused);
      expect(core.state(), 'the ride is held under the Settings').not.toBeNull();
      expect(core.act(BACK), 'Back again').toBe('screen');
      expect(core.screen().id, 'Back with no tip open: the Pause').toBe(pause);
    }, TEST_MS);
  }

  it('one window at least carries the forms of the press', () => {
    expect(carried).toBeGreaterThan(0);
  });
});
