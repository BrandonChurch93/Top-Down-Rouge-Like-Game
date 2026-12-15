// OVER A PAUSED RIDE, EXPORT SAVE CODE SAYS `Save code copied.` AS IT DOES FROM THE TITLE.
//
// THE PLAN: game-plan/rulings/LR508.md l.21 (g): "`Save code copied.` (`menu.save.export_done`) keeps no room of
// its own: it shows in the `tooltip` part over Export after the code is copied, and a tap or 3 seconds put it
// away"; game-plan/GAME-PLAN-settings.md l.68, the row Export save code: "Generates and copies the portable
// account code ... Allowed from Title, Main and Pause"; game-plan/GAME-PLAN-text.md l.383: `menu.save.export_done`,
// "After Export". No line of them makes Pause another case. LR508 (h): "From Pause Import and Delete are dim."
//
// WHAT MAIN DOES (MEASURED by a probe not kept, then by this file): from the Title a press of Export makes one
// copy and the Settings show the line; over a paused ride the same press makes one copy and the screen stays as
// it was: the player is told nothing. READ, src/app/core.ts, `exported`: it returns at once while the Settings
// stand over a run ("The line stands on the Save group as it is shown outside a run (the one form composed with
// it)"); no composed form of the Settings holds the tip over the paused group (`save_from_pause`).
//
// Asked here, in the four windows, on a page that saves, with the copy made by the page (`onExport` answers
// `exported(true)`, as tests/app/no-dead-control.test.ts does it):
//   THE CONTROL: from the Title the press makes one copy and the line is on the screen; over a paused ride,
//     before the press, Export is live, Import and Delete are dead and the line is not on the screen;
//   THE CLAUSE: over a paused ride the press makes one copy, and then the line is on the screen, the Settings
//     still stand over the ride that is still paused, Export is still live and Import and Delete are still dead
//     (so a form of the group outside a run, shown over a run, does not pass).
// RED AT ITS MAKING on main caf5e0f3: a FAILING TEST, tests alone, no file of src.
// MEASURED in scratch, not kept: with the words `|| aside` taken out of that line of `exported`, the line shows
// over the paused ride and Import and Delete go LIVE there (the form outside a run is shown): the last asks of
// the clause refuse it, as they should. The cure wants a composed form of the paused group that holds the tip.
// NOT ASKED HERE: where the tip lies (row O2773), what puts it away (the other half of (g)), the line under a
// trouble's banner or with no ride kept (row O2812), the built page.
// No number of the game is typed: the windows are the showcase's, the words the data's.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { widths } from '../../src/ui/own-words';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, windowOf } from './helpers';

const EXPORT = 'menu.settings.export';
const DIM_FROM_PAUSE: readonly string[] = ['menu.settings.import', 'menu.settings.delete'];
const EXPORT_DONE = 'menu.save.export_done';
const SETTINGS = 'settings';
const SETTINGS_GEAR = 'settings';
const PAUSE = 'pause';
const PAUSE_SETTINGS = 'run.pause.settings';

const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const dead = (core: Core): string[] => composed(core).controls.filter((c) => !c.enabled).map((c) => c.id);
const said = (core: Core): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(EXPORT_DONE));

/** A page that saves, on a store of its own, in a window; the copies its Export made are counted. */
async function page(window: string): Promise<{ core: Core; copies: () => number }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  let copies = 0;
  core.onExport = () => { copies += 1; core.exported(true); };
  return { core, copies: () => copies };
}
/** The Settings turned to the group that holds Export. */
function toSaveGroup(core: Core): void {
  expect(core.screen().id).toBe(SETTINGS);
  const shown = (): boolean => composed(core).controls.some((c) => c.id === EXPORT);
  for (const tab of live(core).filter((id) => SETTINGS_TAB.test(id))) { if (shown()) break; core.act(tab); core.step(); }
  expect(shown(), 'the group that holds Export').toBe(true);
}
/** The Title's Ride, paused by the player, the Settings opened from Pause on the Save group. */
async function overPause(window: string): Promise<{ core: Core; copies: () => number }> {
  const made = await page(window);
  const { core } = made;
  expect(core.act('menu.title.ride')).toBe('screen');
  core.step();
  while (core.screen().id !== 'hud') core.step();
  expect(core.act(PAUSE), 'the player pauses').toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  expect(core.act(PAUSE_SETTINGS), 'Pause opens the Settings').toBe('screen');
  core.step();
  toSaveGroup(core);
  return made;
}

describe('over a paused ride Export says `Save code copied.` (LR508 (g), GAME-PLAN-settings.md l.68)', () => {
  beforeAll(async () => { await widths(); }, READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}: the control: from the Title the press makes one copy and the line shows; over a paused ride Export is live, Import and Delete dead, no line yet`, async () => {
      const title = await page(window);
      expect(title.core.act(SETTINGS_GEAR), 'the gear opens the Settings').toBe('screen');
      toSaveGroup(title.core);
      expect(said(title.core), 'no line before the press').toBe(false);
      expect(title.core.act(EXPORT), 'the press of Export').not.toBe('none');
      expect(title.copies(), 'one copy').toBe(1);
      expect(said(title.core), 'the line "Save code copied." is on the screen').toBe(true);

      const { core, copies } = await overPause(window);
      expect(core.state()!.run.pause, 'the ride is paused').not.toBeNull();
      expect(live(core)).toContain(EXPORT);
      for (const id of DIM_FROM_PAUSE) expect(dead(core), id).toContain(id);
      expect(said(core), 'no line before the press').toBe(false);
      expect(copies()).toBe(0);
    }, RIDES_LOOP_MS);

    it(`${window}: over a paused ride the press of Export makes one copy, and the line "Save code copied." shows on the paused Save group`, async () => {
      const { core, copies } = await overPause(window);
      expect(core.act(EXPORT), 'the press of Export').not.toBe('none');
      core.step();
      expect(copies(), 'one copy').toBe(1);
      expect(said(core), `the line "Save code copied." is on the screen (it is ${JSON.stringify(core.screen())})`).toBe(true);
      // The group is still the paused ride's: the Settings over a ride that is still paused, Import and Delete still dim.
      expect(core.screen().id).toBe(SETTINGS);
      expect(core.state()!.run.pause, 'the ride is still paused').not.toBeNull();
      expect(core.state()!.run.end, 'and still stands').toBeNull();
      expect(live(core)).toContain(EXPORT);
      for (const id of DIM_FROM_PAUSE) expect(dead(core), id).toContain(id);
    }, RIDES_LOOP_MS);
  }
});
