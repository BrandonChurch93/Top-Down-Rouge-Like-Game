// THE BOUNDS OF EXPORT'S LINE OVER A PAUSED RIDE (the Settings' builder, Dec 10, 2026; the cure of floor reader
// 3's failing test tests/app/export-tip-over-pause.test.ts in `exported` of src/app/core.ts, on the app
// builder's YES and the scaffold builder's, whose bounds these are).
// rulings/LR508.md (g): `Save code copied.` "shows in the `tooltip` part over Export after the code is copied";
// (h): "From Pause Import and Delete are dim."
//   1. THE FORM WITH THE LINE IS THE PAUSED GROUP'S OWN: the moment shown after the press is named from the
//      moment shown before it, never the form of the Save group outside a run.
//   2. UNDER A TROUBLE'S BANNER NOTHING IS RULED (the keeper's row O2812 names it not asked): over a paused ride
//      whose save the browser refuses, the press copies and the page stays as it stood, no line shown.
// No number of the game and no name of a moment is typed: the windows are the showcase's, the words the data's.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { SaveDoor } from '../../src/app/save/index';
import { widths } from '../../src/ui/own-words';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, windowOf } from './helpers';
import { shutDoor } from './stand-ins';

const EXPORT = 'menu.settings.export';
const DIM_FROM_PAUSE: readonly string[] = ['menu.settings.import', 'menu.settings.delete'];
const EXPORT_DONE = 'menu.save.export_done';
const SETTINGS = 'settings';
const PAUSE = 'pause';
const PAUSE_SETTINGS = 'run.pause.settings';

const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const dead = (core: Core): string[] => composed(core).controls.filter((c) => !c.enabled).map((c) => c.id);
const said = (core: Core): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(EXPORT_DONE));

/** The Title's Ride on a store behind `door`, paused by the player, the Settings opened from Pause on the Save group. */
async function overPause(window: string, door: SaveDoor): Promise<{ core: Core; copies: () => number; status: () => string }> {
  const saves = createSaves({ door });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  let copies = 0;
  core.onExport = () => { copies += 1; core.exported(true); };
  expect(core.act('menu.title.ride')).toBe('screen');
  core.step();
  while (core.screen().id !== 'hud') core.step();
  expect(core.act(PAUSE), 'the player pauses').toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  expect(core.act(PAUSE_SETTINGS), 'Pause opens the Settings').toBe('screen');
  core.step();
  const shown = (): boolean => composed(core).controls.some((c) => c.id === EXPORT);
  for (const tab of live(core).filter((id) => SETTINGS_TAB.test(id))) { if (shown()) break; core.act(tab); core.step(); }
  expect(shown(), 'the group that holds Export').toBe(true);
  return { core, copies: () => copies, status: () => saves.status() };
}

describe('the bounds of Export\'s line over a paused ride (LR508 (g) and (h); the scaffold builder\'s bounds on `exported`)', () => {
  beforeAll(async () => { await widths(); }, READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}: the form with the line is the paused group's own: its moment is named from the moment shown before the press, and the Settings' own leave still closes it`, async () => {
      const { core, copies } = await overPause(window, memoryDoor(new Map()));
      const before = core.screen();
      expect(core.act(EXPORT), 'the press of Export').not.toBe('none');
      core.step();
      const after = core.screen();
      expect(copies(), 'one copy').toBe(1);
      expect(said(core), 'the line is on the screen').toBe(true);
      expect(after.id).toBe(before.id);
      expect(after.moment).not.toBe(before.moment);
      expect(after.moment!.startsWith(before.moment!), `${after.moment} is named from ${before.moment}`).toBe(true);
      // A second press copies again and the same form stands.
      expect(core.act(EXPORT), 'a second press of Export').not.toBe('none');
      core.step();
      expect(copies(), 'two copies').toBe(1 + 1);
      expect(core.screen()).toEqual(after);
      for (const id of DIM_FROM_PAUSE) expect(dead(core), id).toContain(id);
    }, RIDES_LOOP_MS);

    it(`${window}: under a trouble's banner nothing is ruled: with the store refused, over a paused ride the press of Export copies and the page stays as it stood, no line shown`, async () => {
      const box = shutDoor(new Map());
      const { core, copies, status } = await overPause(window, box.door);
      expect(status(), 'the save stands under a trouble').not.toBe('saved');
      const before = core.screen();
      expect(live(core)).toContain(EXPORT);
      expect(core.act(EXPORT), 'the press of Export').not.toBe('none');
      core.step();
      expect(copies(), 'one copy').toBe(1);
      expect(core.screen()).toEqual(before);
      expect(said(core), 'no line').toBe(false);
      expect(core.screen().id).toBe(SETTINGS);
      for (const id of DIM_FROM_PAUSE) expect(dead(core), id).toContain(id);
    }, RIDES_LOOP_MS);
  }
});
