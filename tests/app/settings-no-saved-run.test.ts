// WITH NO RIDE KEPT THE SETTINGS' SAVE GROUP SAYS "No saved run." (the keeper's row O2799, what is left of it:
// the composed moment `save_no_run`, opened by no line of src).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. He has no ride saved (a new profile, or the ride was ended). The
// Title and Main show no Resume, as they should. He opens the Settings and their Save group to see what is kept,
// and nothing there says that no run is saved.
//
// THE PLAN. game-plan/SCREENS-menus.md l.544, "Empty and unavailable states": "`No saved run.` in Settings only,
// not a disabled Resume on Title or Main". The carried files hold the group composed with the line
// (`menu.settings.no_saved_run`) for every window at every Text size (src/ui/layouts/settings/save_no_run_*: 12
// files, READ), and no line of src names the moment or the key (grep of src/app and src/ui but the layouts, READ).
//
// WHAT IS ASKED, of a page that saves, in each window at each Text size:
// - a profile with no ride (`Saves.hasRun()` false): the Save group opened from the Title says the line, once;
// - a ride saved and left (`hasRun()` true): the Save group opened from Main does not say it;
// - over a paused ride: the Save group opened from Pause does not say it.
// NOT ASKED HERE: a page with no save at all (the plain group stands, as the approved pictures hold it); a save
// in trouble (no composed form holds a banner and the line); what stands once the code is copied (the form
// composed with "Save code copied." holds no such line; the second screens' helper composes forms that hold both).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { pctOf } from '../../src/ui/chest-extras';
import { RIDE } from '../../src/ui/binders/title';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and rides the app's steps to Pause and to Main. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SIZES = textScales().map((scale) => pctOf(scale));
const TEXT_SIZE = 'text_size_pct';
const NO_RUN = words('menu.settings.no_saved_run');
const EXPORT = 'menu.settings.export';
const GEAR = 'settings';
const LEAVE = 'run.pause.leave', SAVE_AND_LEAVE = 'run.pause.leave_save_btn';

interface Page { saves: Saves; core: Core }
/** A page on a store of its own: the save opened, and the app's core over it, at a Text size. */
async function page(window: string, size: number): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.store.setSetting(TEXT_SIZE, size);
  await saves.retry();
  expect(saves.status()).toBe('saved');
  return { saves, core };
}
/** The Save group brought up on the Settings that stand open. */
function toSave(core: Core): void {
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
}
const said = (core: Core): number => composed(core).items.filter((item) => item.kind === 'text' && item.text === NO_RUN).length;
/** A ride begun and paused. */
async function paused(at: Page): Promise<void> {
  expect(at.core.act(RIDE)).toBe('screen');
  at.core.step();
  at.core.act('pause');
  at.core.step();
  expect(at.core.screen().id).toBe('pause');
  await at.saves.retry();
}

describe('with no ride kept the Settings\' Save group says "No saved run." (SCREENS-menus.md l.544; the keeper\'s row O2799)', () => {
  it('the line has words', () => { expect(NO_RUN.length).toBeGreaterThan(0); });

  for (const window of WINDOWS) for (const size of SIZES) {
    // EXPECTED FAIL, the keeper's row O2799 (what is left of it): no line of src opens the form composed with
    // the line (`save_no_run`). It waits for the call of the second screens' helper's `saveForm`
    // (src/ui/binders/g2/save-forms.ts), whose forms hold the line and "Save code copied." both (the app's
    // builder's word of Dec 10, 2026, 6:23 PM MT: "mark that red's cells expected fail with the row's name").
    // MEASURED on the commit that wrote this file, 9f29d804: these twelve failed (said 0 times). The commit
    // that opens the form turns these to `it` and takes the row out of tests/tools/skips.list.ts.
    it.fails(`EXPECTED FAIL O2799 (${window}, Text ${size}): a profile with no ride: the Save group opened from the Title says it, once`, async () => {
      const at = await page(window, size);
      expect(at.saves.hasRun()).toBe(false);
      expect(at.core.act(GEAR)).toBe('screen');
      toSave(at.core);
      console.log(`settings-no-saved-run: ${window}, Text ${size}: ${at.core.screen().moment}: said ${said(at.core)} time(s)`);
      expect(said(at.core)).toBe(1);
    }, TEST_MS);

    it(`${window}, Text ${size}: a ride kept: neither the Save group over the paused ride nor the one opened from Main says it`, async () => {
      const at = await page(window, size);
      await paused(at);
      expect(at.saves.hasRun()).toBe(true);
      expect(at.core.act(PAUSE_SETTINGS)).toBe('screen');
      toSave(at.core);
      expect(said(at.core), 'over the paused ride').toBe(0);
      expect(at.core.act('back')).not.toBe('none');
      expect(at.core.screen().id).toBe('pause');
      at.core.act(LEAVE);
      at.core.step();
      expect(at.core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
      await at.saves.retry();
      at.core.step();
      expect(at.core.screen().id).toBe('main_menu');
      expect(at.saves.hasRun()).toBe(true);
      expect(at.core.act(GEAR)).toBe('screen');
      toSave(at.core);
      expect(said(at.core), 'from Main, the ride saved and left').toBe(0);
    }, TEST_MS);
  }
});
