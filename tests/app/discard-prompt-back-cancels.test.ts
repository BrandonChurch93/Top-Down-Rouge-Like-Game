// BACK ON THE DISCARD RUN CONFIRM CANCELS IT: THE PANEL STANDS AGAIN (the lead's order fr7m of Dec 10, 2026,
// 7:00 PM MT: "a failing test for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He holds a ride this build cannot read. On the Loadout he presses
// RIDE OUT: the panel opens with its reason and DISCARD RUN. He presses DISCARD RUN: the confirm opens over the
// panel. He presses Back (Escape, B, Circle, the phone's Back) to think again: the confirm AND the panel are
// gone, and the Loadout stands. The ride is kept, but he is one step further back than the Cancel beside the
// confirm would have put him, and the reason he was reading is gone.
//
// THE RULE. Exact rules I4 (game-plan/GAME-PLAN-exact-rules.md l.147): "On a menu press once to close the
// deepest open detail first"; its table: "Discard run confirm | Resume panel of a run this build cannot read |
// Cancels and keeps the run where it was (LR390)": the parent of the confirm is the panel. The app's own word
// (src/app/core.ts, of a press on a screen of the menus): "Back first (a panel or a pick that is open closes)".
//
// WHAT IS HELD HERE, under Node, with no page, on every window of the showcase, with a keyboard alone, for
// Back's own word (Escape, B, Circle) and for the word of the phone's Back (tests/app/phone-back-word.test.ts):
//  (1) CONTROL: RIDE OUT over the ride that cannot be read opens the panel on its reason; DISCARD RUN opens
//      the confirm over it; CANCEL closes the confirm and the panel stands on its reason.
//  (2) OWED: Back on the confirm does what CANCEL does: the panel stands on its reason. RED TODAY.
//  (3) OWED: the focus is then where CANCEL leaves it. RED TODAY.
//  (4) CONTROL: the ride is kept and the store holds every byte it held.
//  (5) CONTROL: Back on the panel then closes it: the Loadout stands, the ride still kept.
// NOT HELD HERE: a controller alone; the picture; a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { CANCEL, DISCARD } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';
import { WINDOWS } from './pause-page';

/** The limit of a test of this file: it rides the loop to a Pause and saves the ride (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The Pause's Leave and its Save and leave (tests/app/resume-road.test.ts). */
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
/** Main's way to the Loadout of the first level (tests/app/resume-road.test.ts). */
const TO_LOADOUT = ['level_select', 'menu.map.enter', 'menu.land.start'];
const PANEL = { id: 'resume_panel', moment: 'incompatible' };
const CONFIRM = { id: 'resume_panel', moment: 'discard_prompt' };
/** The words of Back: its own (Escape, B, Circle) and the phone's (src/app/game.ts). */
const WORDS: readonly { name: string; intent: Intent }[] = [
  { name: 'Back', intent: { kind: 'back' } },
  { name: 'the phone\'s Back', intent: { kind: 'back', pauses: true } },
];

interface Page { core: Core; saves: Saves; map: Map<string, string> }
async function page(window: string, map: Map<string, string>, older = false): Promise<Page> {
  const rules = readSaveRules();
  const saves = createSaves({ door: memoryDoor(map), ...(older ? { rules: { ...rules, runVersion: rules.runVersion - 1 } } : {}) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf(window as Parameters<typeof windowOf>[0]), seed: SEED, saves, modules: quietField }) };
}
/** Every byte the store holds, when all that was asked of it is written. */
async function bytes(at: Page): Promise<string> {
  await at.saves.retry();
  return JSON.stringify([...at.map.entries()]);
}
/** A page of a build that cannot read the ride its store holds, on the confirm of DISCARD RUN, reached with the keys. */
async function onConfirm(window: string): Promise<{ at: Page; focus: Focus; say: (intent: Intent) => string; focused: () => string | null }> {
  const first = await page(window, new Map());
  expect(first.core.act(RIDE)).toBe('screen');
  first.core.step();
  expect(first.core.act('pause')).toBe('input');
  first.core.step();
  await first.saves.retry();
  expect(first.core.act(LEAVE)).toBe('input');
  first.core.step();
  expect(first.core.act(SAVE_AND_LEAVE)).not.toBe('none');
  await first.saves.retry();
  first.core.step();
  expect(first.core.screen().id).toBe('main_menu');

  const at = await page(window, new Map(first.map), true);
  expect(at.saves.run().kind).toBe('newer');
  const { core } = at;
  core.setAttached({ keyboard: true, controller: false });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const focused = () => focus.on(core.screen(), controls());
  const say = (intent: Intent): string => { focused(); const taken = takeIntent(core, focus, controls(), intent); focused(); return taken; };
  expect(core.act(TO_MAIN)).toBe('screen');
  for (const id of TO_LOADOUT) expect(core.act(id), id).toBe('screen');
  focused();
  expect(core.act(RIDE_OUT)).toBe('screen');
  expect(core.screen()).toEqual(PANEL);
  expect(focused()).toBe(DISCARD);
  expect(say({ kind: 'confirm' })).toBe('screen');
  expect(core.screen()).toEqual(CONFIRM);
  expect(focused()).toBe(CANCEL);
  return { at, focus, say, focused };
}

describe('exact rules I4, "Discard run confirm | Resume panel of a run this build cannot read | Cancels and keeps the run where it was"', () => {
  for (const window of WINDOWS) for (const word of WORDS) {
    it(`${window}, ${word.name}: on the confirm of DISCARD RUN it does what CANCEL does: the panel stands on its reason with the focus where CANCEL leaves it, the ride kept; and on the panel it closes the panel`, async () => {
      // (1) CONTROL: what CANCEL does.
      const by = await onConfirm(window);
      expect(by.say({ kind: 'confirm' })).toBe('screen');
      expect(by.at.core.screen()).toEqual(PANEL);
      const left = by.focused();
      expect(left).not.toBeNull();

      const { at, say, focused } = await onConfirm(window);
      const before = await bytes(at);
      expect(say(word.intent)).toBe('screen');
      // (2) OWED: the panel stands.
      expect(at.core.screen(), 'Back on the confirm closes the confirm alone').toEqual(PANEL);
      // (3) OWED: the focus as after CANCEL.
      expect(focused()).toBe(left);
      // (4) CONTROL: the ride kept.
      expect(at.saves.run().kind).toBe('newer');
      expect(await bytes(at)).toBe(before);
      // (5) CONTROL: Back again closes the panel.
      expect(say(word.intent)).toBe('screen');
      expect(at.core.screen().id).toBe('loadout');
      expect(at.saves.run().kind).toBe('newer');
      expect(await bytes(at)).toBe(before);
    }, TEST_MS);
  }
});
