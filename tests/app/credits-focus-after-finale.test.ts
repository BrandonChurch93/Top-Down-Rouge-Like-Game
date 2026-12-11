// AFTER THE CAMPAIGN'S FINALE, IN THE SAME SITTING, BACK FROM THE CREDITS OPENED IN SETTINGS GIVES THE FOCUS
// BACK TO `CREDITS`, AND BACK FROM SETTINGS GIVES IT BACK TO THE GEAR (the keeper's row O3185; found by floor
// reader 3, Dec 11, 2026, in a sweep by the keys of the screens of a ride's end).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He beats the last lord for the first time and sees it through:
// CONTINUE, the mount, the ending, the Credits, `WORLD MAP`. From the map he goes Back to Main, opens Settings
// by the gear, the Save group, `CREDITS`, and reads them again. Back: the Save group stands, but the ring is
// on the first tab, SOUND, and his Confirm opens another group. Back again: the ring is on LEVEL SELECT, not on
// the gear he pressed. On any other day the same presses give `CREDITS` and the gear back.
//
// THE RULE. game-plan/GAME-PLAN-settings.md l.71: "Credits ... When opened from Settings, Back returns to that
// caller"; l.316: "Closing a modal restores focus to the exact button or grid tile that opened it";
// game-plan/GAME-PLAN-exact-rules.md l.153 (I4): "Settings | Title, Main or Pause | Returns to the exact
// opener". The keeper's row O2934 (floor reader 7's fifteenth fault) holds the rule for the rows of the
// Settings; this file asks it on the one road where its cure was found not to hold.
//
// WHY, by reading and not proven (the app's builder's 25096372, src/app/inputs/intents.ts, `Focus.leaves`):
// the Credits' `WORLD MAP` is kept as an opener (the map is among `RETURNS_TO_OPENER`); the map closes onto
// Main and never onto the Credits, so that line is never taken off the pile; when the Credits stand again,
// from Settings, the old line is found, no focus is given back, and the pile is cut from it on, the gear's
// line and the row's with it.
//
// WHAT IS HELD HERE, under Node, with no page, in each window of the showcase, by the keys (the group's plate
// alone by its press, see MENDED):
//  (1) OWED: the road above, on the ride tests/app/ending-road.test.ts rides (the last level of the last land
//      on an account that cleared every other, the lord's fall laid as the lords' seam lays it): after Back
//      from the Credits the Settings stand with the focus on the row pressed; after Back from the Settings
//      Main stands with the focus on the gear.
//  (2) CONTROL: the same save opened anew (another sitting: the Title, `MAIN MENU`), the same presses from the
//      gear on: the same two answers. It says the fault is of the sitting's road, not of a save that has seen
//      the ending.
//  (3) GUARD, in both: every screen of the road stands where the plan sends it, and the Credits opened from
//      Settings are another viewing than the finale's (no `WORLD MAP` among their controls).
// MEASURED AT ITS MAKING: see the commit. On main c8fa7029 the focus is given back on NEITHER road (main has
// none of the opener's memory the app's builder's line holds), so (2) is red there too.
// MENDED, Dec 11, 2026 (my own fault, found when the app's builder's line moved to 5ed8cb02): the group that
// holds the row was reached by the ring's plain step along the rail and confirmed. Over a head that holds the
// cure of the keeper's row O3167 (the lead's ruling fr7zy (b): on the rail of the Settings the group opens as
// the focus passes along it by the arrows) the plain step no longer passes from plate to plate, so all eight
// cases failed at the walk and measured nothing of this row. The group is now opened by its plate's own press,
// as a tap gives it; the gear, the row `CREDITS` and the two Backs are by the keys as before. What is owed and
// what is counted did not change.
// NOT HELD HERE: a pointer or a controller; the built page; the other rows of the Settings on this road; how
// the keys pass along the rail (O3167's own file).
// No number and no word of the game is typed: the ids are the binders' and the core's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { SETTINGS, SETTINGS_TAB, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { CONTINUE as ENDING_CONTINUE, CREDITS, screens as ENDING_SCREENS } from '../../src/ui/binders/campaign_ending';
import { TO_MAP, WORLD_MAP } from '../../src/ui/binders/credits';
import { CONTINUE as MOUNT_CONTINUE } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { SEED, composed, quietField, windowOf } from './helpers';

const MAIN = 'main_menu';
const VICTORY = 'victory';
const MOUNT_WON = 'mount_won';
const ENDING = ENDING_SCREENS[0];
const TO_MAIN = 'menu.title.main_menu';
/** The row of the Settings that opens the Credits, by the core's own table of what a row opens. */
const CREDITS_ROW = Object.keys(SETTINGS_OPENS).find((row) => SETTINGS_OPENS[row] === CREDITS)!;

interface Seat { core: Core; focus: Focus }
const controls = (core: Core) => composed(core).controls;
const picture = (s: Seat): string | null => s.focus.on(s.core.screen(), controls(s.core));
const take = (s: Seat, intent: Intent): void => { picture(s); takeIntent(s.core, s.focus, controls(s.core), intent); picture(s); };
/** Steps the focus to a control, one way and then the other (a ring may stop at its ends). */
function reach(s: Seat, id: string): boolean {
  const n = controls(s.core).length * 3 + 3;
  for (let i = 0; i < n && picture(s) !== id; i += 1) take(s, { kind: 'focus', step: 1 });
  for (let i = 0; i < n && picture(s) !== id; i += 1) take(s, { kind: 'focus', step: -1 });
  return picture(s) === id;
}
/** A control reached by the focus and confirmed; the screen that stands after. */
function confirm(s: Seat, id: string): string {
  expect(reach(s, id), `the focus reaches ${id} on ${s.core.screen().id}/${s.core.screen().moment}`).toBe(true);
  take(s, { kind: 'confirm' });
  return s.core.screen().id;
}
const back = (s: Seat): string => { take(s, { kind: 'back' }); return s.core.screen().id; };

/** From Main: the gear, the group that holds the row of the Credits, the row; then Back twice. What stands and where the focus is. */
function creditsAndBack(s: Seat): { afterCredits: string; afterSettings: string } {
  expect(s.core.screen().id).toBe(MAIN);
  expect(confirm(s, SETTINGS), 'the gear opens the Settings').toBe(SETTINGS);
  // The group whose list holds the row: the tabs are tried in their order until the row is a control.
  const tabs = [...new Set(controls(s.core).filter((c) => c.enabled && SETTINGS_TAB.test(c.id)).map((c) => c.id))];
  for (const tab of tabs) {
    if (controls(s.core).some((c) => c.id === CREDITS_ROW && c.enabled)) break;
    // The plate's own press, as a tap gives it (see MENDED in the head of this file).
    expect(s.core.act(tab), `the plate ${tab} takes its press`).not.toBe('none');
    picture(s);
    expect(s.core.screen().id, `after the plate ${tab}`).toBe(SETTINGS);
  }
  expect(confirm(s, CREDITS_ROW), 'the row opens the Credits').toBe(CREDITS);
  expect(controls(s.core).some((c) => c.id === TO_MAP), 'GUARD: a later viewing shows no WORLD MAP').toBe(false);
  expect(back(s), 'Back from the Credits returns to the Settings').toBe(SETTINGS);
  const afterCredits = `${s.core.screen().id} @ ${String(picture(s))}`;
  expect(back(s), 'Back from the Settings returns to Main').toBe(MAIN);
  return { afterCredits, afterSettings: `${s.core.screen().id} @ ${String(picture(s))}` };
}
const OWED = { afterCredits: `${SETTINGS} @ ${CREDITS_ROW}`, afterSettings: `${MAIN} @ ${SETTINGS}` };

/** The last lord's first Clear (tests/app/ending-road.test.ts, `lastWon`), seen through by the keys to the fully open map, and Back to Main. */
async function finaleSeen(window: string): Promise<{ seat: Seat; kept: Map<string, string> }> {
  const kept = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(kept) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  const last = LANDS[LANDS.length - 1]!;
  const lastLevel = last.levels[last.levels.length - 1]!.level;
  await saves.changeAccount((draft) => { for (const land of LANDS) draft.clears[land.code] = land.levels.map((l) => l.level).filter((l) => land !== last || l !== lastLevel); });
  const level = levelId({ land: last.number, level: lastLevel });
  core.rideAt(level, true);
  const state = core.state()!;
  const lord = lordSection(core.data, last.number);
  state.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  const limit = core.data.level(level).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe(VICTORY);
  await saves.retry();
  const seat = { core, focus: new Focus() };
  expect(confirm(seat, CONTINUE)).toBe(MOUNT_WON);
  expect(confirm(seat, MOUNT_CONTINUE)).toBe(ENDING);
  expect(confirm(seat, ENDING_CONTINUE)).toBe(CREDITS);
  expect(confirm(seat, TO_MAP)).toBe(WORLD_MAP);
  await saves.retry();
  expect(saves.account().pending, 'nothing is owed once the map is open').toEqual([]);
  expect(back(seat), 'Back from the map returns to Main').toBe(MAIN);
  await saves.retry();
  return { seat, kept };
}

describe('after the campaign\'s finale, Back from the Credits of the Settings gives the focus back to its row, and Back from the Settings to the gear (row O3185)', () => {
  for (const window of WINDOWS) {
    it(`${window}: in the sitting of the finale, the focus returns to CREDITS and then to the gear`, async () => {
      const { seat } = await finaleSeen(window);
      expect(creditsAndBack(seat)).toEqual(OWED);
    }, RIDES_LOOP_MS);

    it(`${window}: THE CONTROL, the same save in another sitting, the focus returns to CREDITS and then to the gear`, async () => {
      const { kept } = await finaleSeen(window);
      const saves = createSaves({ door: memoryDoor(new Map(kept)) });
      await saves.open();
      await saves.retry();
      const seat = { core: createCore({ window: windowOf(window), seed: SEED, saves }), focus: new Focus() };
      expect(confirm(seat, TO_MAIN), 'the Title offers the Main menu').toBe(MAIN);
      expect(creditsAndBack(seat)).toEqual(OWED);
    }, RIDES_LOOP_MS);
  }
});
