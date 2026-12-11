// THE TIP `Save code copied.` IS PUT AWAY BY A TAP (game-plan/rulings/LR508.md l.21 (g): "`Save code copied.`
// (`menu.save.export_done`) keeps no room of its own: it shows in the `tooltip` part over Export after the code
// is copied, and a tap or 3 seconds put it away"). No row of the mapper's list holds the line (rev 276, searched
// by `LR508` and by the tip's words: rows O2773 and O2812, the tip's place and its composed forms, neither this).
//
// WHAT MAIN DOES (caf5e0f3, src/app/core.ts `exported`): a copy the page made shows the Save group's moment
// with the line, and that moment stands until the group's own tab or Back is pressed (tests/app/no-dead-control
// .test.ts: "the group's tab clears it"). Every other tap the Save group takes leaves the line where it was:
// IMPORT SAVE CODE, DELETE SAVE and CREDITS each open a screen of their own, and the way back from it shows the
// Save group with `Save code copied.` still said, two taps and any length of time after the copy.
//
// WHAT IS ASKED, in the four windows, on the screen as the app composes it:
//  - the control: after an Export whose copy the page made the line is on the screen (so the rest asks of a
//    line that was shown), and the group's own tab puts it away (so a way to put it away is known to the app);
//  - RED AT ITS MAKING: after a press of each control of the Save group that is no tab, no Back and not Export
//    itself, and the press of that screen's own way back, the Settings stand on the Save group again, Export
//    live, and the line is NOT on the screen.
// Export pressed again copies again and may say so again: not asked here (no-dead-control holds that it stays).
//
// A FAILING TEST, tests alone, no file of src. NOT ASKED HERE, named and held by no test: the 3 SECONDS of the
// same line. On main no clock reaches the app outside a ride (`Core.frame` returns at once with no ride, and
// the page's loop calls it in a ride alone, src/app/game.ts; `Core.handRested` counts a finger's rest on the
// Level Up hand): how the seconds come to the app is its builder's pick, and a test that named a word for them
// would make that pick for him. The built page is not measured either.
// No number of the game is typed: the windows are the showcase's, the controls the composer's own.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { EARNED } from '../../src/ui/binders/main_menu';
import { widths } from '../../src/ui/own-words';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, toDefeat, windowOf } from './helpers';

const EXPORT = 'menu.settings.export';
const EXPORT_DONE = 'menu.save.export_done';
const SETTINGS = 'settings';
const SETTINGS_GEAR = 'settings';
const BACK = 'back';
/** The ways back from a screen a row of the Save group opened: its Back, or the Cancel of a prompt. */
const WAYS_BACK: readonly string[] = [BACK, 'menu.common.cancel'];

const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const said = (core: Core): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(EXPORT_DONE));

/** A store that holds a profile that has ridden once and ended its ride, with Main's earned doors (as tests/app/no-dead-control.test.ts makes one). */
async function profile(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves });
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  await saves.changeAccount((draft) => { Object.assign(draft, { doors: [...EARNED] }); });
  await saves.retry();
  return map;
}

/** A page that saves, on a copy of the store, in a window: the Settings' Save group after an Export whose copy the page made, and the group's bare moment. */
async function exported(kept: Map<string, string>, window: string): Promise<{ core: Core; bare: string | null }> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)) });
  await saves.open();
  await saves.retry();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.act('menu.title.main_menu');
  expect(core.act(SETTINGS_GEAR), 'the gear opens the Settings').toBe('screen');
  for (const tab of live(core).filter((id) => SETTINGS_TAB.test(id))) { if (live(core).includes(EXPORT)) break; core.act(tab); }
  expect(live(core), 'the group that holds Export, live').toContain(EXPORT);
  const bare = core.screen().moment;
  core.onExport = () => core.exported(true);
  expect(core.act(EXPORT), 'the press of Export').toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  expect(core.screen().moment, 'a copy made shows another moment of the group').not.toBe(bare);
  return { core, bare };
}

/** The controls of the Save group whose tap is asked: no tab, no Back, not Export itself. */
const others = (core: Core): string[] => live(core).filter((id) => !SETTINGS_TAB.test(id) && id !== BACK && id !== EXPORT);

describe('the tip `Save code copied.` is put away by a tap (LR508 (g))', () => {
  let kept: Map<string, string>;
  /** The controls of the Save group asked, by window: read once, so that each is a test of its own. */
  const asked: Record<string, string[]> = {};
  beforeAll(async () => {
    await widths();
    kept = await profile();
    for (const window of WINDOWS) asked[window] = others((await exported(kept, window)).core);
  }, RIDES_LOOP_MS + READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}: the control: the line is on the screen after the copy, the Save group has other controls to tap, and the group's own tab puts the line away`, async () => {
      const { core, bare } = await exported(kept, window);
      expect(said(core), 'the line "Save code copied." is on the screen').toBe(true);
      expect(asked[window]!.length, 'controls of the Save group that are no tab, no Back and not Export').toBeGreaterThan(0);
      const tabs = live(core).filter((id) => SETTINGS_TAB.test(id));
      expect(tabs.some((tab) => { core.act(tab); return core.screen().moment === bare; }), 'the group\'s own tab shows it bare again').toBe(true);
      expect(said(core)).toBe(false);
    }, RIDES_LOOP_MS);

    it(`${window}: after a tap on each other control of the Save group and the way back from what it opened, the line is put away`, async () => {
      const left: string[] = [];
      const rode: string[] = [];
      for (const id of asked[window]!) {
        const { core } = await exported(kept, window);
        expect(core.act(id), `the press of ${id}`).not.toBe('none');
        // The screen the tap opened is left by its own way back; a tap that opened none has nothing to leave.
        if (core.screen().id !== SETTINGS) {
          const back = live(core).filter((c) => WAYS_BACK.includes(c));
          expect(back.length, `${id}: one way back from ${core.screen().id}`).toBe(1);
          core.act(back[0]!);
        }
        expect(core.screen().id, `${id}: the way back shows the Settings`).toBe(SETTINGS);
        expect(live(core), `${id}: on the Save group, Export live`).toContain(EXPORT);
        rode.push(id);
        if (said(core)) left.push(id);
      }
      expect(rode, 'every control asked was ridden').toEqual(asked[window]);
      expect(left, 'the taps after which "Save code copied." is still on the screen').toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
