// WITH A CONTROLLER ALONE REMAP KEYS OPENS ON THE CONTROLLER'S LIST, IN THE FAMILY OF CAPS THE APP HOLDS (lent by
// the screens app builder, Dec 10, 2026, 4:02 AM MT: "(2) with a controller alone Remap opens on the keyboard's
// list").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.309 ("the same view holds a second list for a controller when one
// is attached ...: the same actions less the four Move rows, one slot each; the sticks, the D-pad, `A` and `B`
// stay fixed"; "the row `Remap keys` shows while a keyboard or a controller is attached; with one of the two
// the view holds that one list and no tabs, with both the two tabs"); l.55 ("Shown while a keyboard is attached
// (or a controller, while the controller list of Section 4 stays), not by the device's shape (LR394)"); l.54
// (the family of caps); l.268 (the Nintendo's Confirm and Back); l.307, l.308 (a button set is the slot's, and
// shown).
//
// WHAT STOOD, READ and MEASURED before this file was written: the binder says "with no view before, the list
// is the keyboard's; the app names the controller's where only a controller is attached"
// (src/ui/binders/remap_keys.ts, `viewOf`), and the app names nothing (src/app/roads.ts, `remap_keys.view`):
// on a touch window with a controller and no keyboard the row REMAP KEYS opens the keyboard's list, whose
// slots no button of the player's can set, and no control of that list leads to the controller's.
//
// A CONTROLLER ALONE, as the core already reads it for the Controls group (src/app/core.ts, `settingsMoment`):
// a window with touch, a controller attached, no keyboard heard. A window with no touch has its keys (the
// guard below).
//
// Every press on the way is on a control that takes a press on the screen that stands (`tap`), or a button of
// the controller as the page reads it. No number of the game is typed, and no button: the buttons are the
// lists' own caps and the plan's table's cells.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { PAD, PadReader, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import * as taker from '../../src/app/inputs/intents';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { planTable } from '../../src/data/index';
import { BUILT, DEVICES, keysOn, promptsOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Bindings, Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { lessControl, moreControl } from '../../src/ui/binders/settings';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { layoutMoments } from '../../src/ui/layouts';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore, windowOf } from './helpers';

/** The time one case of the road may take, in ms: it rides the real loop (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const ALONE_PLAYED_MS = RIDES_LOOP_MS;
/** The time a case of the menus may take, in ms: it reads carried layouts. */
const ALONE_READ_MS = READS_FILES_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone; and the others, which have their keys. */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const DESKS = WINDOWS.filter((name) => !windowOf(name).touch);
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const RIDE = 'menu.title.ride';
const TITLE = 'title';
const PAUSE = 'pause';
const PAUSE_SETTINGS = 'run.pause.settings';
const [KEYBOARD, CONTROLLER] = DEVICES;
/** The moments of the two lists, as the composed files name them (src/ui/binders/remap_keys.ts, MOMENT). */
const KEY_LIST = 'list';
const PAD_LIST = 'controller_caps';
/** The row played on the ride: Pause, the one action of the list a ride with no hand open takes from a button. */
const PLAYED = 'pause';
/** The row Open Settings: one button may be Pause's and its own (l.266, l.291), so it gives no button here. */
const OPEN = 'open_settings';

// ---- the plan's own words ----
const SETTING = 'gamepad_prompts';
const row = settingRow(SETTING) as ChoiceRow;
const CHOICES = row.choices;
const AUTO = String(row.default);
const FAMILIES = CHOICES.filter((choice) => choice !== AUTO);
const capsIn = (cell: string | undefined): string[] => [...(cell ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
const tables = planTable('GAME-PLAN-settings').tables;
const master = tables.find((t) => t.header.includes('Setting name') && t.header.includes('What it changes'));
/** The family `auto` falls back to, as the row's own cell says it (l.54: "falls back to `xbox`"). */
const FALLBACK = (() => {
  const cell = master?.rows.find((r) => capsIn(r[master.header.indexOf('Setting name')])[0] === SETTING)?.[master.header.indexOf('What it changes')];
  const found = /falls back to `([^`]+)`/.exec(cell ?? '')?.[1];
  if (found === undefined) throw new Error('the row Button prompts names no family to fall back to');
  return found;
})();
const logical = tables.find((t) => t.header.includes('Logical action') && t.header.includes('Keyboard default'));
const columnOf = (family: string): number => logical?.header.findIndex((h) => h.includes(`\`${family}\``)) ?? -1;
/** The faces of the right cluster by where they sit, in the standard mapping (W3C Gamepad, "Standard Gamepad": buttons[0] the bottom one, [1] the right, [2] the left, [3] the top). */
const FACE: Readonly<Record<string, number>> = { south: PAD.a, east: PAD.b, west: PAD.x, north: PAD.y };
/** The place of Back's button in a family, as the plan says it: the face its cell names (l.268), else the place of the row's Xbox label (l.269). */
function backOf(family: string): number {
  const cell = (action: string, of: string): string | undefined => logical?.rows.find((r) => r[0] === action)?.[columnOf(of)];
  const face = /\((\w+) face\)/.exec(cell('Back', family) ?? '')?.[1];
  const place = face !== undefined ? FACE[face] : padPlace(capsIn(cell('Back', FALLBACK))[0] ?? '');
  if (place === undefined || place === null) throw new Error(`Back of ${family} is on no button`);
  return place;
}
const placeOf = (cap: string, family: string): number => { const place = padPlace(cap, family); if (place === null) throw new Error(`the cap "${cap}" of ${family} is on no button the reader knows`); return place; };

// ---- the page, as this file stands in for it (src/app/game.ts, `pollPad`) ----
/** The core told what is attached beside the window's own touch, and the browser's word of the controller. */
const attach = (core: Core, now: { keyboard?: boolean; controller?: boolean; pad?: string }): void =>
  (core.setAttached as (now: { keyboard?: boolean; controller?: boolean; pad?: string }) => void)(now);
/** The screens whose tabs the shoulders switch, as the taker says them (tests/app/tabs-played.test.ts). */
const tabbed = (screen: string): boolean => (taker as unknown as { tabbed?: (screen: string) => boolean }).tabbed?.(screen) ?? (screen === PAUSE || screen === SETTINGS);
/** A controller with these buttons down and its sticks at rest. */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const view = (core: Core): RemapView => core.view() as RemapView;
const held = (core: Core): Bindings => core.bindings();
const controlsOf = (core: Core) => composed(core).controls;
const live = (core: Core, id: string): boolean => controlsOf(core).some((c) => c.id === id && c.enabled);
/**
 * A row has a slot that takes a press: one of its slots, whichever. A slot that shows a fixed binding takes none
 * (src/ui/binders/remap_keys.ts `FIXED`; the lead's ruling fr7zh of Dec 11, 2026, on floor reader 7's fault 44:
 * "the cap of Esc in the row of Pause is the fixed binding shown, not a slot a player sets ... The second slot
 * of Pause stays a slot like any other"; tests/app/pause-esc-cap-is-no-slot.test.ts).
 */
const rowLive = (core: Core, action: string): boolean => controlsOf(core).some((c, _, all) => c.enabled && all.some((__, n) => c.id === slotControl(action, n)));
/** A press on a control: only on one that takes a press on the screen that stands. */
function tap(core: Core, id: string, at: string): Taken {
  const on = core.screen();
  expect(live(core, id), `${at}: ${id} is live on ${on.id}/${on.moment}`).toBe(true);
  return core.act(id);
}
/** A fresh press of a button, as the page takes it: what each intent of the read became. */
function button(core: Core, place: number): Taken[] {
  const id = core.screen().id;
  const ride = core.state() !== null && LIVE_SCREENS.includes(id);
  const read = new PadReader().read(pad([place]), ride, tabbed(id), held(core), listens(core));
  return read.intents.map((i) => takeIntent(core, new Focus(), controlsOf(core), i));
}
/** One step of the loop after a press, and whether the ride stands paused. */
function stepped(core: Core): boolean {
  expect(core.step(), 'the loop steps').toBe(true);
  return core.state()!.run.pause !== null;
}
/** On the Controls group of the Settings: the row Button prompts stepped to a choice by its arrows. */
function choose(core: Core, choice: string, at: string): void {
  const value = (): string => String(core.store.setting(SETTING));
  const to = CHOICES.indexOf(choice);
  for (let i = CHOICES.indexOf(value()); i !== to; i += Math.sign(to - i)) expect(tap(core, (to > i ? moreControl : lessControl)(SETTING), at), `${at}: the row's arrow`).toBe('screen');
  expect(value(), `${at}: the row Button prompts`).toBe(choice);
}
/** From the Title or the Pause to the Controls group of the Settings. */
function toControls(core: Core, at: string): void {
  expect(tap(core, core.screen().id === PAUSE ? PAUSE_SETTINGS : SETTINGS, at), `${at}: the Settings`).toBe('screen');
  expect(tap(core, CONTROLS, at), `${at}: the Controls group`).toBe('screen');
}
/** From the Controls group: the row REMAP KEYS. */
function toRemap(core: Core, at: string): void {
  expect(tap(core, ROW, at), `${at}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, at).toBe(REMAP);
}

/** The moment of a list a family of windows holds: the planning's, else the one the build laid itself (BUILT). */
function momentOf(family: string, moment: string): string {
  const found = [moment, `${moment}${BUILT}`].find((m) => layoutMoments(family as never).includes(`${REMAP}/${m}`));
  if (found === undefined) throw new Error(`the family ${family} holds no ${REMAP}/${moment}`);
  return found;
}
/** The buttons the rows of the controller's list bear with nothing set, in a family of caps, as the carried file of a family of windows shows them. */
function ownOf(windows: string, caps: string): Keys {
  const lists = layoutMoments(windows as never).filter((m) => m.startsWith(`${REMAP}/${PAD_LIST}`)).map((m) => layoutFile(REMAP, m.slice(REMAP.length + 1), windows).elements);
  const found = lists.find((elements) => promptsOn(elements) === caps) ?? (caps === FALLBACK ? layoutFile(REMAP, momentOf(windows, PAD_LIST), windows).elements : undefined);
  if (found === undefined) throw new Error(`the family ${windows} holds no controller's list of ${caps}`);
  return keysOn(found);
}
/** The rows of the keyboard's list a family of windows holds. */
const keyRows = (windows: string): string[] => Object.keys(keysOn(layoutFile(REMAP, momentOf(windows, KEY_LIST), windows).elements));

describe('the lists are read (l.309)', () => {
  it('there is a window with touch and one without; every family of windows holds a controller\'s list for each family of caps: the keyboard\'s rows less some, one slot each', () => {
    expect(TOUCH.length, 'the windows with touch').toBeGreaterThan(0);
    expect(DESKS.length, 'the windows with no touch').toBeGreaterThan(0);
    for (const window of WINDOWS) {
      const windows = makeCore(window).layout().family, keys = keyRows(windows);
      for (const family of FAMILIES) {
        const own = ownOf(windows, family);
        expect(Object.keys(own).length, `${window}, ${family}: the rows of the controller's list`).toBeGreaterThan(0);
        expect(Object.keys(own).length, `${window}, ${family}: less than the keyboard's`).toBeLessThan(keys.length);
        for (const [action, of] of Object.entries(own)) {
          expect(keys, `${window}, ${family}: the row ${action} is one of the keyboard's`).toContain(action);
          expect(of.length, `${window}, ${family}: the row ${action} has one slot`).toBe(1);
        }
      }
    }
  }, ALONE_READ_MS);
});

describe('with a controller alone the row REMAP KEYS opens the controller\'s list, in the family of caps the app holds (l.309, l.54)', () => {
  for (const window of TOUCH) for (const choice of CHOICES) {
    const family = choice === AUTO ? FALLBACK : choice;
    const next = FAMILIES[(FAMILIES.indexOf(family) + 1) % FAMILIES.length]!;
    it(`${window}, ${choice}: the list is the controller's, by the caps of ${family}; a button set on Pause's slot is shown by its word and pauses the ride; the row turned to ${next}, the list shows the same button by that family's word and it pauses the ride still`, () => {
      const core = makeCore(window);
      attach(core, { controller: true });
      expect(core.screen().id).toBe(TITLE);
      let at = `${window}, ${choice}`;
      toControls(core, at);
      choose(core, choice, at);
      expect(held(core).prompts, `${at}: the family the app holds`).toBe(family);
      toRemap(core, at);

      // The list that stands: the controller's, in the family's caps.
      expect(view(core).device, `${at}: the list that opens`).toBe(CONTROLLER);
      expect(view(core).prompts, `${at}: the family of the list's caps`).toBe(family);
      const windows = core.layout().family;
      const own = ownOf(windows, family);
      // The rows that take a press are the controller's: each has its one slot, and no row the keyboard's list holds beside them has any (l.309: "less the four Move rows, one slot each").
      for (const action of Object.keys(own)) {
        expect(live(core, slotControl(action, 0)), `${at}: the slot of the row ${action} takes a press`).toBe(true);
        expect(controlsOf(core).some((c) => c.id === slotControl(action, 1)), `${at}: the row ${action} has no second slot`).toBe(false);
      }
      for (const action of keyRows(windows).filter((a) => own[a] === undefined)) expect(controlsOf(core).some((c) => c.id === slotControl(action, 0)), `${at}: the keyboard's row ${action} is not on the list`).toBe(false);

      // The button a player sets on Pause's slot: one another row of the list bears, so the two change places (l.307).
      const slot = 0, oldCap = own[PLAYED]![slot]!;
      const [giver, givers] = Object.entries(own).find(([action, of]) => action !== PLAYED && of[0] !== null && of[0] !== oldCap && !own[OPEN]!.includes(of[0]))!;
      const newCap = givers[0]!, oldPlace = placeOf(oldCap, family), newPlace = placeOf(newCap, family);
      at = `${at}, ${PLAYED} ${oldCap} -> ${newCap} (the button of ${giver})`;
      expect(tap(core, slotControl(PLAYED, slot), at), `${at}: the slot`).toBe('screen');
      expect(view(core).listening, at).toEqual({ action: PLAYED, slot });
      expect(button(core, newPlace), `${at}: the button pressed while the slot listens is taken`).toEqual(['screen']);
      expect(view(core).listening, `${at}: the prompt is closed`).toBeNull();
      expect(view(core).device, `${at}: the list is the controller's still`).toBe(CONTROLLER);
      expect(view(core).keys.controller?.[PLAYED], `${at}: the view shows the button by its word (l.308)`).toEqual([newCap]);
      expect(held(core).controller?.[PLAYED], `${at}: the app holds the button for the readers`).toEqual([newCap]);
      expect(held(core).controller?.[giver], `${at}: ${giver} takes ${oldCap}: the two changed places`).toEqual([oldCap]);
      expect(held(core).keyboard, `${at}: the keyboard's list is not touched`).toBeUndefined();

      // Back's button, the family's (l.268), leaves the view and the Settings; RIDE; the button set pauses.
      const back = backOf(family);
      expect(button(core, back), `${at}: Back's button leaves Remap keys`).toEqual(['screen']);
      expect(core.screen().id, at).toBe(SETTINGS);
      expect(button(core, back), `${at}: Back's button leaves the Settings`).toEqual(['screen']);
      expect(core.screen().id, at).toBe(TITLE);
      expect(tap(core, RIDE, at), `${at}: RIDE`).toBe('screen');
      expect(stepped(core), `${at}: the ride begins unpaused`).toBe(false);
      expect(button(core, oldPlace).filter((t) => t !== 'none'), `${at}: the old button is taken by nothing`).toEqual([]);
      expect(stepped(core), `${at}: one step after the old button, the ride is not paused`).toBe(false);
      expect(button(core, newPlace), `${at}: the button set is taken on the ride`).toEqual(['input']);
      expect(stepped(core), `${at}: one step after the button set, the ride is paused`).toBe(true);
      expect(core.screen().id, at).toBe(PAUSE);

      // The row Button prompts turned to another family, over the paused ride: the same button, by that family's word.
      at = `${at}, then ${next}`;
      toControls(core, at);
      choose(core, next, at);
      expect(held(core).prompts, `${at}: the family the app holds`).toBe(next);
      toRemap(core, at);
      // The word of a button in another family: the one the same row of that family's own list bears (the
      // lists' rows are the plan's rows read across, l.256 to l.266; the PlayStation's faces by their marks).
      const ownNext = ownOf(windows, next);
      const word = ownNext[giver]![0]!, oldWord = ownNext[PLAYED]![0]!;
      expect(view(core).device, `${at}: the list that opens`).toBe(CONTROLLER);
      expect(view(core).prompts, `${at}: the family of the list's caps`).toBe(next);
      expect(view(core).keys.controller?.[PLAYED], `${at}: the view shows the same button by the word of ${next}`).toEqual([word]);
      expect(view(core).keys.controller?.[giver], `${at}: and ${giver}'s`).toEqual([oldWord]);
      expect(placeOf(word, next), `${at}: ${word} of ${next} is the button that was set`).toBe(newPlace);
      expect(placeOf(oldWord, next), `${at}: ${oldWord} of ${next} is the button Pause had`).toBe(oldPlace);
      const backNext = backOf(next);
      expect(button(core, backNext), `${at}: Back's button leaves Remap keys`).toEqual(['screen']);
      expect(button(core, backNext), `${at}: Back's button leaves the Settings`).toEqual(['screen']);
      expect(core.screen().id, at).toBe(PAUSE);
      expect(button(core, backNext), `${at}: Back's button on the Pause`).not.toContain('none');
      expect(stepped(core), `${at}: one step after, the ride goes on`).toBe(false);
      expect(button(core, oldPlace).filter((t) => t !== 'none'), `${at}: the old button is taken by nothing`).toEqual([]);
      expect(stepped(core), `${at}: one step after the old button, the ride is not paused`).toBe(false);
      expect(button(core, newPlace), `${at}: the button set is taken on the ride`).toEqual(['input']);
      expect(stepped(core), `${at}: one step after the button set, the ride is paused`).toBe(true);
    }, ALONE_PLAYED_MS);
  }
});

describe('where there are keys the row REMAP KEYS opens the keyboard\'s list, as it did (the guard)', () => {
  const opened = (window: string, now: { keyboard?: boolean; controller?: boolean }, at: string): void => {
    const core = makeCore(window);
    attach(core, now);
    toControls(core, at);
    toRemap(core, at);
    expect(view(core).device, `${at}: the list that opens`).toBe(KEYBOARD);
    for (const action of keyRows(core.layout().family)) expect(rowLive(core, action), `${at}: a slot of the keyboard's row ${action} takes a press`).toBe(true);
  };
  for (const window of DESKS) it(`${window}, a window with no touch, a controller attached: the window has its keys`, () => opened(window, { controller: true }, `${window}, a controller`), ALONE_READ_MS);
  for (const window of TOUCH) {
    it(`${window}, a keyboard alone`, () => opened(window, { keyboard: true }, `${window}, a keyboard alone`), ALONE_READ_MS);
    it(`${window}, a keyboard and a controller`, () => opened(window, { keyboard: true, controller: true }, `${window}, a keyboard and a controller`), ALONE_READ_MS);
  }
  // l.309: "with one of the two the view holds that one list and no tabs, with both the two tabs": the tabs by
  // what is attached are the cases of tests/app/remap-tabs-attached.test.ts (the keeper's O2640), which stood
  // here as a todo; their cure is the binder's and the carried files' (the screens app builder's word of
  // 4:06 AM MT, Dec 10, 2026: "touch neither").
});
