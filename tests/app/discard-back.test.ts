// BACK ON THE DISCARD RUN CONFIRM RETURNS TO THE RESUME PANEL.
// game-plan/GAME-PLAN-exact-rules.md l.181 (the Back table of I4, l.147): "Discard run confirm | Resume panel
// of a run this build cannot read | Cancels and keeps the run where it was (LR390)". The second column is the
// table's "Parent or return target": the panel, with its reason and DISCARD RUN.
//
// ON MAIN (caf5e0f3) the panel's `press` (src/ui/binders/resume_panel.ts) answers Back with null while the
// confirm stands, so the core's way back takes the panel's opener: Escape, the phone's Back and the
// controller's B close the confirm AND the panel, to the Loadout. The ride is kept there too; what is not
// held is the return target. tests/app/resume-road.test.ts holds the confirm's CANCEL and DISCARD.
//
// HERE, by the page's own route of a key and of a button (src/app/inputs/intents.ts `takeIntent`), in each
// window of the showcase, on a store that holds a ride of a later ride version than the build reads (as
// tests/app/resume-road.test.ts makes one). THE WORD OF EACH ROUTE IS TAKEN FROM THE HEAD IT RUNS ON, not typed
// here (floor reader 7's line of Dec 11, 2026, 4:27 AM MT: on a head with row O3027 Escape off a ride says
// `back` and the phone's Back `{ kind: 'back', pauses: true }`, where main says `pause` for both): Escape's
// from src/app/inputs/keyboard.ts `keyIntent`, on a page; the phone's Back from the one line of
// src/app/game.ts that hands the doorways their `back`; the controller's B off a ride is `back`:
//  - on the confirm Back closes the confirm alone: the panel stands on its reason, the ride is kept and the
//    store holds every byte it held;
//  - a second Back closes the panel to its opener, the Loadout, and the store holds what it held;
//  - the control: the confirm's CANCEL does the same as the first Back.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { SaveRules, Saves } from '../../src/app/save/index';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { CANCEL, DISCARD, UNREADABLE } from '../../src/ui/binders/resume_panel';
import type { ResumeView } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, quietField, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const PANEL = 'resume_panel';
/** The panel on its reason, and with the confirm over it (src/ui/binders/resume_panel.ts, `resumeMoment`). */
const REASON = { id: PANEL, moment: 'incompatible' };
const CONFIRM = { id: PANEL, moment: 'discard_prompt' };
const LOADOUT = 'loadout';
/** The road from Main to the Loadout of the level the map opens on (tests/app/resume-road.test.ts walks the same). */
const TO_LOADOUT = ['level_select', 'menu.map.enter', 'menu.land.start'];
/** What Escape says on a page of the menus (src/app/inputs/keyboard.ts). */
function escapeSays(): Intent {
  const said = keyIntent('Escape', 'page');
  if (said === null) throw new Error('Escape says nothing on a page.');
  return said;
}
/** What the phone's Back says: the intent the page hands the doorways as their `back` (src/app/game.ts, the line of `wireDoorways`). */
function phoneBackSays(): Intent {
  const page = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
  const line = page.split('\n').filter((l) => l.includes('wireDoorways(') && /\bback: \(\) =>/.test(l));
  if (line.length !== 1) throw new Error(`${line.length} lines of src/app/game.ts hand the doorways their back; one is read here.`);
  const said = /\bback: \(\) =>.*?\bintent\((\{[^{}]*\})\)/.exec(line[0]!);
  if (said === null) throw new Error('The doorways\' back is not an intent written in its line of src/app/game.ts.');
  return JSON.parse(said[1]!.replace(/'/g, '"').replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":')) as Intent;
}
/** The three routes of Back: the key's, the phone's, and the controller's B. */
const ROUTES: readonly [string, Intent][] = [['Escape', escapeSays()], ['the phone\'s Back', phoneBackSays()], ['the controller\'s B', { kind: 'back' }]];

interface Page { saves: Saves; core: Core; map: Map<string, string> }
/** A page on a store: the save opened, and the app's core over it. */
async function page(window: string, map: Map<string, string> = new Map(), rules?: SaveRules): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map), ...(rules === undefined ? {} : { rules }) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }) };
}
/** Every byte the store holds, when all that was asked of it is written. */
async function bytes(at: Page): Promise<string> {
  await at.saves.retry();
  return JSON.stringify([...at.map.entries()]);
}
const back = (core: Core, intent: Intent) => takeIntent(core, new Focus(), composed(core).controls, intent);

/**
 * The confirm over the panel of a ride this build cannot read: a ride saved and left by one page, the store
 * opened by a page whose ride version is one under the stored ride's, the Loadout's RIDE OUT, DISCARD RUN.
 */
async function asked(window: string): Promise<{ at: Page; before: string }> {
  const first = await page(window);
  expect(first.core.act(RIDE)).toBe('screen');
  first.core.step();
  expect(first.core.act('pause')).toBe('input');
  first.core.step();
  await first.saves.retry();
  expect(first.core.act('run.pause.leave')).toBe('input');
  first.core.step();
  expect(first.core.act('run.pause.leave_save_btn')).not.toBe('none');
  await first.saves.retry();
  first.core.step();
  expect(first.core.screen().id).toBe('main_menu');

  const rules = readSaveRules();
  const at = await page(window, new Map(first.map), { ...rules, runVersion: rules.runVersion - 1 });
  expect(at.saves.run().kind).toBe('newer');
  const before = await bytes(at);
  for (const id of [TO_MAIN, ...TO_LOADOUT, RIDE_OUT]) expect(at.core.act(id), id).toBe('screen');
  expect(at.core.screen()).toEqual(REASON);
  expect((at.core.view() as ResumeView).run).toBe(UNREADABLE);
  expect(at.core.act(DISCARD)).toBe('screen');
  expect(at.core.screen()).toEqual(CONFIRM);
  return { at, before };
}

describe('Back on the Discard run confirm (exact rules l.181, LR390)', () => {
  for (const window of WINDOWS) {
    for (const [name, intent] of ROUTES) {
      it(`${window}, ${name} (${JSON.stringify(intent)}): the confirm closes and the panel stands on its reason; a second Back closes the panel; the ride is kept, the store to the byte`, async () => {
        const { at, before } = await asked(window);
        expect(back(at.core, intent), 'Back on the confirm is taken').toBe('screen');
        expect(at.core.screen(), 'Back on the confirm returns to the panel').toEqual(REASON);
        expect(at.saves.hasRun()).toBe(true);
        expect(await bytes(at)).toBe(before);
        expect(back(at.core, intent)).toBe('screen');
        expect(at.core.screen().id, 'Back on the panel returns to its opener').toBe(LOADOUT);
        expect(at.saves.hasRun()).toBe(true);
        expect(at.saves.run().kind).toBe('newer');
        expect(await bytes(at)).toBe(before);
      });
    }
    it(`${window}, the control: CANCEL closes the confirm, the panel stands on its reason and the ride is kept`, async () => {
      const { at, before } = await asked(window);
      expect(at.core.act(CANCEL)).toBe('screen');
      expect(at.core.screen()).toEqual(REASON);
      expect(at.saves.hasRun()).toBe(true);
      expect(await bytes(at)).toBe(before);
    });
  }
});
