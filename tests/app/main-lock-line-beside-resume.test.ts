// ON MAIN WITH A RIDE SAVED, A LOCKED STABLE OR CODEX THAT IS PRESSED SHOWS NO LOCK LINE: THE PAGE STANDS AS IT STOOD.
//
// THE PLAN: game-plan/SCREENS-menus.md l.576, the row Main menu: "Codex remains a visible lock before the first
// boss kill; Stable before the first mutation. Selecting a locked entry opens the `tooltip` part with its lock
// line (`menu.main.codex_lock`, `menu.main.stable_lock`; LR243); where the tooltip above and below the entry would
// both cover a control, as on the upright phone, the same line stands as a notice plate with no pointer above the
// stack of controls (LR500)". game-plan/GAME-PLAN-systems.md l.539: "Menu entries that open later show from the
// start with a lock and what opens them (D48)". The row names no profile on which the line is left out.
//
// WHAT A PLAYER MEETS: a first ride is paused and the page is left, as a first evening ends; the profile has a
// ride saved, no boss is beaten and no mutation was triggered. On Main the Resume card stands, and STABLE and
// CODEX wear their locks. A press of either is taken (the core answers 'screen', the view holds the door as its
// open tip) and nothing on the page changes: the lock line that says what opens the door is not shown. With no
// ride saved the same press shows the line (the control of this file, green).
//
// WHERE IT COMES FROM, read and not changed here (src/ui/binders/main_menu.ts, `listed`: "NOT SHOWN, for no file
// of Main is composed with them: a lock tip or VIEW VICTORY beside the Resume card"): with a ride saved the moment
// of Main is the Resume card's file whatever the tip, and no file of Main holds the card and a lock line. The
// cure is not floor reader 7's: the binder is the screens app builder's side and the composed files are the
// pipeline's.
//
// MEASURED before this file (floor reader 7, Dec 11, 2026, under Node, wide and phoneUpright): with a ride saved
// the press of STABLE and of CODEX answers 'screen', the moment stays the Resume card's and the composed page is
// the same to the letter; with no ride saved the moment turns to the lock tip's and the line is on the page. The
// same holds under the other tab's banner (the read-only Main), where STABLE and CODEX are the two doors that
// are lit.
//
// The doors, their keys and the lock lines are the binder's own names; the words are read from the text table.
// No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { EARNED, RESUME_CARD, doorKey, lockKey } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, handLimit, windowOf } from './helpers';
import { WINDOWS } from './pause-page';

/** The time one case may take, in ms: a short ride and two pages; a test's patience, not a number of the game. */
const CASE_MS = RIDES_LOOP_MS;
const RIDE = 'menu.title.ride';
const TO_MAIN = 'menu.title.main_menu';
const PAUSE = 'pause';
const LEAVE = 'run.pause.leave';
const END = 'run.pause.leave_end_btn';
const RESULT_MAIN = 'run.result.main_menu';
const HUD = 'hud';
const MAIN = 'main_menu';

const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
/** Whether the page says the words of a key, as it is composed now. */
const says = (core: Core, key: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(key));

/**
 * A page opened on a store that a first page left: its first ride paused and so saved (`saved`), or ended from
 * the Pause with End the run, so that no ride is saved. No boss is beaten and no mutation triggered in either.
 * The page stands on Main.
 */
async function mainAfter(window: string, saved: boolean): Promise<Core> {
  const map = new Map<string, string>();
  const first = createSaves({ door: memoryDoor(map) });
  await first.open();
  const rider = createCore({ window: windowOf(window), seed: SEED, saves: first });
  rider.act(RIDE);
  for (let n = 0; rider.screen().id !== HUD && n < handLimit(); n++) rider.step();
  expect(rider.screen().id, 'the first ride stands on its HUD').toBe(HUD);
  rider.step();
  rider.act(PAUSE);
  rider.step();
  if (!saved) {
    rider.act(LEAVE);
    rider.step();
    rider.act(END);
    rider.step();
    rider.act(END);
    for (let n = 0; rider.state() !== null && rider.screen().id !== MAIN && n < handLimit(); n++) {
      if (live(rider).includes(RESULT_MAIN)) rider.act(RESULT_MAIN);
      else rider.step();
    }
  }
  await first.retry();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  expect(core.act(TO_MAIN), 'the returning Title opens Main').toBe('screen');
  expect(core.screen().id).toBe(MAIN);
  return core;
}

describe('Main with a ride saved: a locked STABLE or CODEX that is pressed shows its lock line (SCREENS-menus.md l.576)', () => {
  for (const door of EARNED) {
    it(`the control, ${WINDOWS[0]}: with no ride saved the press of the locked ${door} shows its lock line`, async () => {
      const core = await mainAfter(WINDOWS[0]!, false);
      expect((core.view() as MainView).run, 'no ride is saved').toBe(false);
      expect((core.view() as MainView).doors, `${door} is locked`).not.toContain(door);
      expect(says(core, lockKey(door)), 'before the press the line is not shown').toBe(false);
      expect(core.act(doorKey(door))).toBe('screen');
      expect(core.screen().id).toBe(MAIN);
      expect(says(core, lockKey(door)), `the page says the lock line of ${door}`).toBe(true);
    }, CASE_MS);
  }
  for (const window of WINDOWS) {
    for (const door of EARNED) {
      it(`${window}: with a ride saved the press of the locked ${door} shows its lock line, and the Resume card stands`, async () => {
        const core = await mainAfter(window, true);
        expect((core.view() as MainView).run, 'a ride is saved').toBe(true);
        expect(live(core), 'the Resume card stands').toContain(RESUME_CARD);
        expect((core.view() as MainView).doors, `${door} is locked`).not.toContain(door);
        expect(live(core), `the locked ${door} takes a press`).toContain(doorKey(door));
        expect(says(core, lockKey(door)), 'before the press the line is not shown').toBe(false);
        expect(core.act(doorKey(door)), 'the press is taken').toBe('screen');
        expect(core.screen().id).toBe(MAIN);
        // THE RED: the press is taken and nothing is shown.
        expect(says(core, lockKey(door)), `the page says the lock line of ${door} ("${words(lockKey(door))}")`).toBe(true);
        // The ride is saved still, so its card stands still (SCREENS-menus.md l.578: the card is there while the saved run is valid).
        expect(live(core), 'the Resume card stands after the press').toContain(RESUME_CARD);
      }, CASE_MS);
    }
  }
});
