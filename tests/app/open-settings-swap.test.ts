// OPEN SETTINGS SET ON THE BUTTON OF A ROW OF THE PAGES DOES NOT GIVE THAT ROW PAUSE'S BUTTON (the keeper's
// O2644, his mail of 5:25 AM MT, Dec 10, 2026: "Open settings set to a tab's button gives that tab's row Menu";
// lent by the screens app builder, 5:32 AM MT: "A red each").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.307: "Assigning a key already used in the same screen context
// swaps the two bindings and highlights the swap rather than leaving an action unbound"; l.308: "Every
// on-screen prompt, tooltip and teaching caption updates immediately to show the bound key". The plan itself
// gives ONE button to two rows of the controller's list: `Menu` to Pause (l.266) and to Open Settings (l.291).
//
// WHAT STOOD, MEASURED on 1a337548 before this file was written: Open Settings set on `LB` hands the row
// Previous tab what Open Settings held, `Menu`, which Pause holds still. On a screen with tabs one press of
// `Menu` then says two deeds, Pause's and the tab's; Pause's is taken first and leaves the screen, so the
// button the list shows on Previous tab steps no tab anywhere. The same with Next tab's button and with the
// two of the turn.
//
// Every press is on a control that takes a press on the screen that stands, or a button read by the reader
// and taken by the taker as the page does (src/app/game.ts, `pollPad`). No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { PadReader, boundButton, fixedPlaces, heldIn, ownButtons, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { PAD } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { ROW, TURN_WAYS } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { DEVICES, slotControl } from '../../src/ui/binders/remap_keys';
import type { Bindings, RemapView } from '../../src/ui/binders/remap_keys';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The time one case may take, in ms: it reads carried layouts and the carried plan (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const OPEN_SWAP_MS = READS_FILES_MS;

const prompts = settingRow('gamepad_prompts') as ChoiceRow;
/** The families of caps the plan names (l.54): the setting's choices but its own first, which reads the controller. */
const FAMILIES = prompts.choices.filter((choice) => choice !== String(prompts.default));
/** The rows of the pages that have a button of their own (l.262 to l.265): the two tabs and the two of the turn. */
const PAGE_ROWS: readonly string[] = [ROW.previousTab, ROW.nextTab, ...TURN_WAYS.map((way) => way.action)];
/** The two rows of the tabs, which the Settings' groups take (l.297). */
const TAB_ROWS: readonly string[] = [ROW.previousTab, ROW.nextTab];

/** A controller of the standard mapping with these places down and its sticks at rest. */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const placeOf = (cap: string, family: string | undefined): number => {
  const place = padPlace(cap, family);
  if (place === null) throw new Error(`the cap "${cap}" is on no button the reader knows`);
  return place;
};

describe('the reader: after Open Settings is set on the button of a row of the pages, Pause\'s button says Pause alone (l.307)', () => {
  for (const family of FAMILIES) {
    it(`${family}: on each of ${PAGE_ROWS.join(', ')}: the row is not given the button Pause holds, and a press of that button on a screen with tabs says one deed, Pause's`, () => {
      const own = ownButtons(family);
      const pause = own[ROW.pause]![0]!;
      expect(own[ROW.openSettings]![0], `${family}: the plan gives Pause's button to Open Settings too (l.266, l.291)`).toBe(pause);
      for (const row of PAGE_ROWS) {
        const at = `${family}, Open Settings set on ${own[row]![0]} (${row})`;
        const handed = heldIn({ controller: boundButton(undefined, family, ROW.openSettings, 0, own[row]![0]!) } as Bindings, family);
        const keys = handed.controller!;
        expect(keys[ROW.openSettings]![0], `${at}: Open Settings holds it`).toBe(own[row]![0]);
        expect(keys[ROW.pause]![0], `${at}: Pause holds its own still`).toBe(pause);
        expect(keys[row]![0], `${at}: the row is not given Pause's button`).not.toBe(pause);
        const said: Intent[] = new PadReader().read(pad([placeOf(pause, family)]), false, true, handed, false).intents;
        expect(said, `${at}: a press of ${pause} on a screen with tabs`).toEqual([{ kind: 'pause' }]);
      }
    }, OPEN_SWAP_MS);
  }
});

// ---- played through the core, on the windows whose Remap keys opens on the controller's list ----
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object' && windowOf(name).touch);
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const CONTROLLER = DEVICES[1];

const controlsOf = (core: Core) => composed(core).controls;
/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): Taken {
  const on = core.screen();
  expect(controlsOf(core).some((c) => c.id === id && c.enabled), `${at}: ${id} is live on ${on.id}/${on.moment}`).toBe(true);
  return core.act(id);
}
/** A fresh press of a button off the ride, as the page takes it: what each intent of the read became. */
function button(core: Core, place: number): Taken[] {
  const read = new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core));
  return read.intents.map((i) => takeIntent(core, new Focus(), controlsOf(core), i));
}
/** What stands: the screen, its moment and its view, as one word. */
const standing = (core: Core): string => JSON.stringify({ screen: core.screen(), view: core.view() ?? null });
/** A touch window with a controller alone, on the Controls group of the Settings, from the Title. */
function onControls(window: string, at: string): Core {
  const core = makeCore(window);
  core.setAttached({ controller: true });
  expect(tap(core, SETTINGS, at), `${at}: the gear`).toBe('screen');
  expect(tap(core, CONTROLS, at), `${at}: the Controls group`).toBe('screen');
  return core;
}

describe('played: the button the list shows on a row of the tabs steps the Settings\' groups as the row\'s own did (l.308, l.297)', () => {
  for (const window of WINDOWS) for (const row of TAB_ROWS) {
    it(`${window}: Open Settings set on the button of ${row}: what the list then shows on ${row}, if anything, steps the groups; Pause's button does what it did`, () => {
      const at = `${window}, Open Settings set on the button of ${row}`;
      // What the row's own button and Pause's do on the Controls group with nothing set.
      const family = onControls(window, at).bindings().prompts;
      const own = ownButtons(family);
      const before = onControls(window, at);
      const rest = standing(before);
      button(before, placeOf(own[row]![0]!, family));
      const stepped = standing(before);
      expect(before.screen().id, `${at}: with nothing set, the row's own button stays on the Settings`).toBe(SETTINGS);
      expect(stepped, `${at}: with nothing set, the row's own button steps a group`).not.toBe(rest);
      const left = onControls(window, at);
      button(left, placeOf(own[ROW.pause]![0]!, family));
      // The set, by presses: the row REMAP KEYS, the slot of Open Settings, the button, and Back's button to the Settings.
      const core = onControls(window, at);
      expect(tap(core, REMAP_ROW, at), `${at}: the row REMAP KEYS`).toBe('screen');
      expect((core.view() as RemapView).device, `${at}: the list that opens`).toBe(CONTROLLER);
      expect(tap(core, slotControl(ROW.openSettings, 0), at), `${at}: the slot of Open Settings`).toBe('screen');
      expect(listens(core), `${at}: the slot listens`).toBe(true);
      button(core, placeOf(own[row]![0]!, family));
      expect(listens(core), `${at}: the button is heard`).toBe(false);
      expect(core.bindings().controller?.[ROW.openSettings]?.[0], `${at}: Open Settings holds it`).toBe(own[row]![0]);
      button(core, fixedPlaces(family).back);
      expect(standing(core), `${at}: Back's button leads to the Settings as they stood`).toBe(rest);
      const shown = core.bindings().controller?.[row]?.[0] ?? null;
      if (shown !== null) {
        button(core, placeOf(shown, core.bindings().prompts));
        expect(standing(core), `${at}: ${shown}, which the list shows on ${row}, steps the group as the row's own button did`).toBe(stepped);
      } else {
        button(core, placeOf(own[ROW.pause]![0]!, family));
        expect(standing(core), `${at}: the row shows no button; Pause's does what it did with nothing set`).toBe(standing(left));
      }
    }, OPEN_SWAP_MS);
  }
});
