// THE APP SAYS WHICH CAPS A SCREEN DRAWS (floor reader 7's fault 47, row O3150; the lead's order sh3av of Dec 11,
// 2026, 10:27 AM MT): the fact `deviceCaps` of what the app tells the binders (src/app/core.ts `ui`; its shape
// src/ui/device-caps.ts `DeviceCaps`; made by src/app/cap-words.ts), by which a binder shows the caps of the
// device used last with the letters of the family of caps the player chose.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254: "On-screen prompts always display the active device family's
// short label", and the table under it; LR351 read with LR485 (a tool carries its key cap or its controller
// cap; by a finger none); the lead's ruling of row O3043 (caps on every form of the window whenever a keyboard
// or a controller was used last).
//
// WHAT IS HELD, under Node, at the Title of a first launch, on every window of config/showcase.json:
//   1. a controller used last, in each family of the row Button prompts: the controller's caps are said, each
//      row with the buttons the app holds for it in that family, and Back's and Confirm's by the family;
//   2. the keys used last: the keys' caps are said, each row with the keys the app holds for it, and nothing of
//      Back and Confirm (the files' own stand);
//   3. a finger used last: nothing is said;
//   4. PICK (src/app/cap-words.ts): a mouse used last says the keys' caps in a window with no touch and nothing
//      in a window of touch.
// NOT HELD HERE: what a binder draws of it (tests/ui/device-caps.test.ts; floor reader 7's two files of the
// fault); a key or a button set on Remap keys (what the app holds of a row is read by `core.bindings()`, the
// same door the inputs play by); a built page.
// No number of the game is typed, no key and no button: they are the plan's table as the readers carry it.
// What is typed is the code's own name of a device (`RideDevice`).
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { GAMEPAD_PROMPTS, fixedPlaces, ownButtons, padCap } from '../../src/app/inputs/gamepad';
import { ownKeys } from '../../src/app/inputs/keyboard';
import type { RideDevice } from '../../src/ui/binders/teach_captions';
import { capsSaid } from '../../src/ui/device-caps';
import { settingRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: a core is made and its settings read, no ride. */
const TOLD_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BY_KEYS: RideDevice = 'keys', BY_CONTROLLER: RideDevice = 'controller', BY_TOUCH: RideDevice = 'touch';
const BY_MOUSE: RideDevice[] = ['mouse_hold', 'mouse_point'];

/** The families of the row Button prompts: its choices but the one that reads the controller (the row's start value). */
function families(): string[] {
  const row = settingRow(GAMEPAD_PROMPTS);
  if (row === null || row.kind !== 'choice') throw new Error(`the plan's row ${GAMEPAD_PROMPTS} is no row of choices`);
  return row.choices.filter((choice) => choice !== String(row.default));
}
/** The caps a row of a list bears: the slots that hold one. */
const held = (slots: readonly (string | null)[] | undefined): string[] => (slots ?? []).filter((cap): cap is string => cap !== null);
/** A first launch with the device told as the page tells it. */
function launched(window: string, device: RideDevice, family?: string): Core {
  const core = makeCore(window);
  core.setAttached(device === BY_CONTROLLER ? { controller: true } : device === BY_KEYS ? { keyboard: true } : {});
  if (family !== undefined) core.store.setSetting(GAMEPAD_PROMPTS, family);
  core.setRideDevice(device);
  return core;
}

describe('a controller used last: the controller\'s caps are said, by the family of the row Button prompts (l.254)', () => {
  for (const window of WINDOWS) for (const family of families()) {
    it(`${window}, ${family}: each row with the buttons the app holds for it, Back and Confirm by the family`, () => {
      const core = launched(window, BY_CONTROLLER, family);
      const said = capsSaid(core.ui());
      expect(said?.by).toBe('pad');
      const own = ownButtons(family);
      expect(Object.keys(own).length, `${family}: the rows of the family's own buttons`).toBeGreaterThan(0);
      for (const row of Object.keys(own)) expect(said!.words[row], row).toEqual(held(core.bindings().controller?.[row] ?? own[row]));
      const fixed = fixedPlaces(family);
      expect([said!.back, said!.confirm]).toEqual([padCap(fixed.back, family), padCap(fixed.confirm, family)]);
    }, TOLD_MS);
  }
});

describe('the keys used last: the keys\' caps are said', () => {
  for (const window of WINDOWS) {
    it(`${window}: each row with the keys the app holds for it; nothing of Back and Confirm`, () => {
      const core = launched(window, BY_KEYS);
      const said = capsSaid(core.ui());
      expect(said?.by).toBe('keys');
      const own = ownKeys();
      expect(Object.keys(own).length, 'the rows of the keys\' own').toBeGreaterThan(0);
      for (const row of Object.keys(own)) expect(said!.words[row], row).toEqual(held(core.bindings().keyboard?.[row] ?? own[row]));
      expect([said!.back, said!.confirm]).toEqual([null, null]);
    }, TOLD_MS);
  }
});

describe('a finger used last: nothing is said (LR485: by a finger no cap)', () => {
  for (const window of WINDOWS) {
    it(`${window}: no caps are said`, () => {
      expect(capsSaid(launched(window, BY_TOUCH).ui())).toBeNull();
    }, TOLD_MS);
  }
});

describe('PICK: a mouse used last says the keys\' caps in a window with no touch, and nothing in a window of touch', () => {
  for (const window of WINDOWS) for (const mouse of BY_MOUSE) {
    it(`${window}, ${mouse}`, () => {
      expect(capsSaid(launched(window, mouse).ui())?.by ?? null).toBe(windowOf(window).touch ? null : 'keys');
    }, TOLD_MS);
  }
});
