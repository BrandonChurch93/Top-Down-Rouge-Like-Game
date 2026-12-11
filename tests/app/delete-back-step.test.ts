// BACK ON THE SECOND PROMPT OF DELETE SAVE BACKS OUT OF ONE STEP.
// game-plan/GAME-PLAN-exact-rules.md l.185 (the Back table of I4, l.147): "Delete save confirm | Previous
// confirm step, then Settings | Backs out of one confirmation without deleting". game-plan/SCREENS-menus.md
// l.577: "Back from Delete returns to the previous confirm step, then Settings."
// src/ui/binders/delete_save.ts says the same of itself ("Back from the second returns to the first"), and
// tests/ui/binders/delete_save.test.ts holds its CANCEL step by step.
//
// ON MAIN (caf5e0f3) the binder's `press` answers Back with null, so the core's way back takes the opener:
// from the second prompt Escape, the phone's Back and the controller's B go straight to the Settings, past
// the first prompt.
//
// HERE, by the page's own route of a key and of a button (src/app/inputs/keyboard.ts `keyIntent`: off a ride
// Escape says `back`, the lead's ruling fr7u, row O3027; the phone's Back and the controller's B say `back`
// there too, src/app/inputs/intents.ts `takeIntent`), in each window of the
// showcase:
//  - on the second prompt Back opens the first prompt, and nothing is deleted;
//  - a second Back returns to the Settings on the group it was opened from, and a third to the Title of a
//    save, as it stood;
//  - the controls: CANCEL goes back step by step, and Back on the first prompt returns to the Settings.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { Intent } from '../../src/app/inputs/intents';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { CANCEL, GO_ON, STEPS, deleteMoment } from '../../src/ui/binders/delete_save';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { composed, makeCore } from './helpers';

const DELETE_SAVE = 'delete_save';
/** The Settings' row that opens the prompts, by the screen it opens (src/app/roads.ts). */
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === DELETE_SAVE)![0];
/** The group of the Settings the row stands in (game-plan/GAME-PLAN-settings.md l.70, the Save group). */
const GROUP = 'menu.settings.group_save';
/** The Title of a profile that has a save: the way the gate opens it. */
const TITLE = { id: 'title', moment: 'returning_main' };
/** The two routes of Back: the key's, as the keyboard says it on a screen off the ride, and the word of the phone's Back and the controller's B. */
const ROUTES: readonly [string, Intent][] = [['Escape and the phone\'s Back', keyIntent('Escape', 'page')!], ['the controller\'s B', { kind: 'back' }]];
const [FIRST, SECOND] = [STEPS[0], STEPS[STEPS.length - 1]!];

const press = (core: Core, id: string): void => {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control?.enabled, `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toBe(true);
  expect(core.act(id), id).toBe('screen');
};
const back = (core: Core, intent: Intent) => takeIntent(core, new Focus(), composed(core).controls, intent);
/** The Settings opened from the Title's gear, on the group of the row; the screen as it then stands. */
function settings(window: string): { core: Core; group: ReturnType<Core['screen']> } {
  const core = makeCore(window);
  core.openScreen(TITLE.id, TITLE.moment);
  press(core, SETTINGS);
  press(core, GROUP);
  expect(core.screen().id).toBe(SETTINGS);
  return { core, group: core.screen() };
}
/** The second prompt, reached as a player reaches it. */
function asked(window: string): { core: Core; group: ReturnType<Core['screen']> } {
  const at = settings(window);
  press(at.core, ROW);
  expect(at.core.screen()).toEqual({ id: DELETE_SAVE, moment: deleteMoment(FIRST) });
  press(at.core, GO_ON[FIRST]);
  expect(at.core.screen()).toEqual({ id: DELETE_SAVE, moment: deleteMoment(SECOND) });
  return at;
}

describe('Back on the second prompt of Delete save (exact rules l.185; SCREENS-menus.md l.577)', () => {
  for (const window of WINDOWS) {
    for (const [name, intent] of ROUTES) {
      it(`${window}, ${name}: the first prompt opens again, then the Settings, then the Title of the save; nothing is deleted`, () => {
        const { core, group } = asked(window);
        expect(back(core, intent), 'Back on the second prompt is taken').toBe('screen');
        expect(core.screen(), 'Back on the second prompt opens the first').toEqual({ id: DELETE_SAVE, moment: deleteMoment(FIRST) });
        expect(back(core, intent)).toBe('screen');
        expect(core.screen(), 'Back on the first prompt returns to the Settings').toEqual(group);
        expect(back(core, intent)).toBe('screen');
        expect(core.screen(), 'the Title is the Title of a save still').toEqual(TITLE);
      });
    }
    it(`${window}, the controls: CANCEL goes back step by step, and Back on the first prompt returns to the Settings`, () => {
      const { core, group } = asked(window);
      press(core, CANCEL);
      expect(core.screen()).toEqual({ id: DELETE_SAVE, moment: deleteMoment(FIRST) });
      press(core, CANCEL);
      expect(core.screen()).toEqual(group);
      for (const [, intent] of ROUTES) {
        press(core, ROW);
        expect(core.screen()).toEqual({ id: DELETE_SAVE, moment: deleteMoment(FIRST) });
        expect(back(core, intent)).toBe('screen');
        expect(core.screen()).toEqual(group);
      }
      expect(core.act(BACK)).toBe('screen');
      expect(core.screen()).toEqual(TITLE);
    });
  }
});
