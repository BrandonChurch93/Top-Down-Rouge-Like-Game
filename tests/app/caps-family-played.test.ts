// THE FAMILY OF THE CONTROLLER'S CAPS IS THE SETTING'S, AND THE BUTTONS ARE READ BY IT (lent by the screens app
// builder, Dec 10, 2026, 4:02 AM MT: "(1) `Bindings.prompts` set by nobody: the family of caps from the setting
// `gamepad_prompts`").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.54 (the row Button prompts: "`auto`, `xbox`, `playstation`,
// `nintendo`"; "Chooses on-screen controller glyph labels; `auto` reads the connected pad and falls back to
// `xbox`"); l.254 ("On-screen prompts always display the active device family's short label"); l.256 to l.266
// (the logical actions and the button of each, family by family); l.268 ("with `gamepad_prompts = nintendo` the
// button marked `A` (east face) confirms and the button marked `B` (south face) goes back, as on Nintendo's own
// systems; Secondary and Tertiary keep their places (west `Y`, north `X`)"; game-plan/rulings/LR511.md (x) (14):
// "a browser's standard mapping reports the south button first"); l.280 (Pause on the ride: "`Menu` or `B`");
// l.309 ("`A` and `B` stay fixed").
//
// WHAT STOOD, READ and MEASURED on 4da65418 before this file was written: the readers and the Remap view take
// the family from `Bindings.prompts` (src/ui/binders/remap_keys.ts: "the setting `gamepad_prompts`, as
// resolved"), and no file of src/app sets it: whatever the row Button prompts says, the bindings the core hands
// name no family, the controller's list is the one at rest, and the reader's Confirm and Back are the south and
// the east face in every family, the Nintendo's too, where l.268 gives them the other way round.
//
// THE PAGE, as this file stands in for it (src/app/game.ts, `pollPad`): the ground, the bindings the core
// holds, the reader, the taker. The doors that are not there yet are named below so the file is whole to the
// compiler while it is red.
//
// Every press on the way is on a control that takes a press on the screen that stands (`tap`). No number of the game
// is typed, and no button: a family's Confirm and Back are the plan's table's cells. What is typed is the
// browsers' own words of five controllers (W3C Gamepad, `Gamepad.id`, "the exact format ... is left
// unspecified"; the words are the ones Chrome and Firefox are STATED to give, each with its page below) and
// the names of the controls.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import * as gamepad from '../../src/app/inputs/gamepad';
import { PAD, PadReader, padCap, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import * as taker from '../../src/app/inputs/intents';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { planTable } from '../../src/data/index';
import { moreControl } from '../../src/ui/binders/settings';
import type { Bindings } from '../../src/ui/binders/remap_keys';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The time one case of the road may take, in ms: it rides the real loop (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const FAMILY_PLAYED_MS = RIDES_LOOP_MS;
/** The time a case of the readers may take, in ms: it reads the carried plan. */
const FAMILY_READ_MS = READS_FILES_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SETTING = 'gamepad_prompts';
const CONTROLS = 'menu.settings.group_controls';
const RIDE = 'menu.title.ride';
const TITLE = 'title';
const PAUSE = 'pause';

// ---- the plan's own words ----
const row = settingRow(SETTING) as ChoiceRow;
/** The setting's choices in the plan's order (l.54): the first reads the pad, the others each name a family. */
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
/** The cell a family's column of the plan's table of the logical actions gives an action (l.258: Confirm; l.259: Back). */
function planCell(action: string, family: string): string {
  const cell = logical?.rows.find((r) => r[0]?.startsWith(action) === true)?.[logical.header.findIndex((h) => h.includes(`\`${family}\``))];
  if (cell === undefined) throw new Error(`the plan's table gives ${family} no ${action}`);
  return cell;
}
/** The faces of the right cluster by where they sit, in the standard mapping (W3C Gamepad, "Standard Gamepad": buttons[0] the bottom one, [1] the right, [2] the left, [3] the top). */
const FACE: Readonly<Record<string, number>> = { south: PAD.a, east: PAD.b, west: PAD.x, north: PAD.y };
/** The place of an action's button in a family, as the plan says it: the face its cell names (l.268), else the place of the Xbox label of its row (l.269). */
function planPlace(action: string, family: string): number {
  const face = /\((\w+) face\)/.exec(planCell(action, family))?.[1];
  const place = face !== undefined ? FACE[face] : padPlace(capsIn(planCell(action, FALLBACK))[0]!);
  if (place === undefined || place === null) throw new Error(`${action} of ${family} is on no button`);
  return place;
}
const ACTIONS = { confirm: 'Confirm', back: 'Back', secondary: 'Secondary action', tertiary: 'Tertiary action' } as const;

// ---- the doors that are not there yet, named so the compiler holds the file while it is red ----
/** The family of caps a value of the setting names, with the browser's word of the controller attached (none: no controller, or none told). */
const promptsFamily = (setting: string, padId?: string): string | undefined =>
  (gamepad as unknown as { promptsFamily?: (setting: string, padId?: string) => string }).promptsFamily?.(setting, padId);
/**
 * The core told a controller is attached, alone, and the browser's word of it. Alone: on a touch window with a
 * keyboard attached too the Controls group is the keys' form, which holds no row of the controller (MEASURED,
 * Dec 10, 2026; src/app/core.ts, `settingsMoment`; a sight of this file's writer, named in the hand-in).
 */
const attach = (core: Core, padId?: string): void =>
  (core.setAttached as (now: { keyboard?: boolean; controller?: boolean; pad?: string }) => void)({ controller: true, ...(padId === undefined ? {} : { pad: padId }) });
/** The screens whose tabs the shoulders switch, as the taker says them (tests/app/tabs-played.test.ts). */
const tabbed = (screen: string): boolean => (taker as unknown as { tabbed?: (screen: string) => boolean }).tabbed?.(screen) ?? (screen === PAUSE || screen === SETTINGS);

/** A controller with these buttons down and its sticks at rest. */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** The grounds the controller is read on (src/app/game.ts, `pollPad`). */
const GROUNDS = [
  { name: 'the ride', ride: true, tabs: false, listen: false },
  { name: 'a page', ride: false, tabs: false, listen: false },
  { name: 'a page with tabs', ride: false, tabs: true, listen: false },
  { name: 'a slot that listens', ride: false, tabs: false, listen: true },
] as const;
/** The intents of a fresh press of one button on a ground, in a family of caps. */
const fresh = (place: number, on: (typeof GROUNDS)[number], family: string): Intent[] =>
  new PadReader().read(pad([place]), on.ride, on.tabs, { prompts: family } as Bindings, on.listen).intents;

const controlsOf = (core: Core) => composed(core).controls;
/**
 * A press on a control: only on one that takes a press on the screen that stands. One that waits out of sight
 * in a list that scrolls is reached by the controller's focus, the list moved to it (src/ui/compose.ts, `unseen`).
 */
function tap(core: Core, id: string, at: string): Taken {
  const on = core.screen();
  expect(controlsOf(core).some((c) => c.id === id && c.enabled), `${at}: ${id} is live on ${on.id}/${on.moment}`).toBe(true);
  return core.act(id);
}
/** A fresh press of a button, as the page takes it: what each intent of the read became. */
function button(core: Core, place: number): Taken[] {
  const id = core.screen().id;
  const ride = core.state() !== null && LIVE_SCREENS.includes(id);
  const read = new PadReader().read(pad([place]), ride, tabbed(id), core.bindings(), listens(core));
  return read.intents.map((i) => takeIntent(core, new Focus(), controlsOf(core), i));
}
/** One step of the loop after a press, and whether the ride stands paused. */
function stepped(core: Core): boolean {
  expect(core.step(), 'the loop steps').toBe(true);
  return core.state()!.run.pause !== null;
}
/** From the Title: the gear, the Controls group, and the row Button prompts stepped to a choice. */
function choose(core: Core, choice: string, at: string): void {
  expect(tap(core, SETTINGS, at), `${at}: the gear`).toBe('screen');
  expect(tap(core, CONTROLS, at), `${at}: the Controls group`).toBe('screen');
  const value = (): string => String(core.store.setting(SETTING));
  expect(value(), `${at}: the row stands on its default`).toBe(AUTO);
  for (let i = CHOICES.indexOf(AUTO); i < CHOICES.indexOf(choice); i += 1) expect(tap(core, moreControl(SETTING), at), `${at}: the row's arrow`).toBe('screen');
  expect(value(), `${at}: the row`).toBe(choice);
}

/**
 * The browsers' words of five controllers, and the family `auto` reads each as. STATED, pages opened by search
 * on Dec 10, 2026: the forms of Chrome's and Firefox's words (https://gist.github.com/Enichan/de1618d2c481523bd0c1123800bfe747 ;
 * https://developer.mozilla.org/en-US/docs/Web/API/Gamepad/id : in Firefox "two 4-digit hexadecimal strings
 * containing the USB vendor and product id ... and the name"); the makers by the USB vendor's number
 * (https://usb-ids.gowdy.us/read/UD : 054c Sony Corp., 057e Nintendo Co., Ltd, 045e Microsoft Corp.).
 */
const PADS: readonly { id: string; family: string }[] = [
  { id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', family: 'playstation' },
  { id: '054c-09cc-Wireless Controller', family: 'playstation' },
  { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', family: 'nintendo' },
  { id: '057e-2009-Pro Controller', family: 'nintendo' },
  { id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', family: 'xbox' },
  { id: 'xinput', family: 'xbox' },
  // A maker with no column in the plan's table: the fallback.
  { id: 'Logitech Dual Action (STANDARD GAMEPAD Vendor: 046d Product: c216)', family: FALLBACK },
];

describe('the plan\'s own words of the families are read (l.54, l.256 to l.266, l.268)', () => {
  it('the row Button prompts has the choice that reads the pad and the families; each family has a column of the plan\'s table; the fallback is one of them; every controller of this file is read as one', () => {
    expect(CHOICES[0], 'the first choice is the default').toBe(AUTO);
    expect(FAMILIES.length, 'the families').toBeGreaterThan(1);
    expect(FAMILIES).toContain(FALLBACK);
    for (const family of FAMILIES) for (const action of Object.values(ACTIONS)) expect(capsIn(planCell(action, family)).length, `${family}, ${action}`).toBeGreaterThan(0);
    for (const told of PADS) expect(FAMILIES, told.id).toContain(told.family);
    // l.268: the Nintendo's Confirm and Back are not where the Xbox's are; its Secondary and Tertiary are.
    const moved = FAMILIES.filter((family) => planPlace(ACTIONS.confirm, family) !== planPlace(ACTIONS.confirm, FALLBACK));
    expect(moved.length, 'a family whose Confirm is on another face than the Xbox\'s').toBeGreaterThan(0);
    for (const family of FAMILIES) {
      expect(new Set(Object.values(ACTIONS).map((action) => planPlace(action, family))).size, `${family}: four faces`).toBe(Object.keys(ACTIONS).length);
      for (const action of [ACTIONS.secondary, ACTIONS.tertiary]) expect(planPlace(action, family), `${family}, ${action}: its place is kept`).toBe(planPlace(action, FALLBACK));
    }
  }, FAMILY_READ_MS);
});

describe('the family of caps a value of the setting names (l.54)', () => {
  it('each family named is itself, whatever controller is attached; auto reads the controller and falls back to the plan\'s fallback', () => {
    for (const family of FAMILIES) {
      expect(promptsFamily(family), family).toBe(family);
      for (const told of PADS) expect(promptsFamily(family, told.id), `${family}, with ${told.id}`).toBe(family);
    }
    expect(promptsFamily(AUTO), `${AUTO}, no controller told`).toBe(FALLBACK);
    expect(promptsFamily(AUTO, ''), `${AUTO}, a controller of no word`).toBe(FALLBACK);
    for (const told of PADS) expect(promptsFamily(AUTO, told.id), `${AUTO}, with ${told.id}`).toBe(told.family);
  }, FAMILY_READ_MS);
});

describe('the buttons of Confirm and of Back are the family\'s (l.268; l.309: fixed, and never a slot\'s)', () => {
  for (const family of FAMILIES) {
    it(`${family}: the caps of Confirm, Back, Secondary and Tertiary are on the faces the plan gives them, and read back; Confirm confirms and Back is the way back off the ride and pauses on it; the other of the two is neither`, () => {
      for (const action of Object.values(ACTIONS)) {
        const cap = capsIn(planCell(action, family))[0]!, place = planPlace(action, family);
        expect(padPlace(cap, family), `${family}: the place of ${cap} (${action})`).toBe(place);
        expect(padPlace(padCap(place, family) ?? '', family), `${family}: the cap of the place of ${action}, read back`).toBe(place);
      }
      const confirm = planPlace(ACTIONS.confirm, family), back = planPlace(ACTIONS.back, family);
      for (const on of GROUNDS) {
        const kinds = (place: number): string[] => fresh(place, on, family).map((i) => i.kind);
        expect(kinds(confirm), `${family}, ${on.name}: Confirm's button`).toEqual(on.ride ? [] : ['confirm']);
        expect(kinds(back), `${family}, ${on.name}: Back's button`).toEqual([on.ride ? 'pause' : 'back']);
      }
    }, FAMILY_READ_MS);
  }
});

describe('the row Button prompts of the Settings is the family the app holds, and the family the controller is played by', () => {
  for (const window of WINDOWS) for (const choice of CHOICES) {
    const family = choice === AUTO ? FALLBACK : choice;
    it(`${window}, ${choice}: the bindings name ${family}; its Back button leaves the Settings and pauses the ride, and on the Pause takes the ride up again; its Confirm button presses the control in focus`, () => {
      const at = `${window}, ${choice}`;
      const core = makeCore(window);
      attach(core);
      expect(core.screen().id, at).toBe(TITLE);
      choose(core, choice, at);
      expect(core.bindings().prompts, `${at}: the family the app holds`).toBe(family);
      const confirm = planPlace(ACTIONS.confirm, family), back = planPlace(ACTIONS.back, family);
      // Back: out of the Settings, to the Title.
      expect(button(core, back), `${at}: Back's button on the Settings`).toEqual(['screen']);
      expect(core.screen().id, `${at}: the Settings are left`).toBe(TITLE);
      // Confirm: the press of the control in focus, as the twin's tap of it.
      const twin = makeCore(window);
      attach(twin);
      choose(twin, choice, `${at}, the twin`);
      expect(tap(twin, 'back', `${at}, the twin`), `${at}: the twin's way back`).toBe('screen');
      const focused = new Focus().on(core.screen(), controlsOf(core));
      expect(focused, `${at}: a control is in focus on the Title`).not.toBeNull();
      const tapped = tap(twin, focused!, `${at}, the twin`);
      expect(button(core, confirm), `${at}: Confirm's button on the Title`).toEqual([tapped]);
      expect(core.screen(), `${at}: the screen is the tap's`).toEqual(twin.screen());
      // The ride: the control in focus on a first Title is RIDE, so Confirm's button began it (MEASURED). Back's
      // button pauses it (l.280), and on the Pause takes it up again (l.288).
      expect(focused, `${at}: the control in focus on a first Title`).toBe(RIDE);
      expect(core.state() !== null && LIVE_SCREENS.includes(core.screen().id), `${at}: Confirm's button began the ride (${core.screen().id})`).toBe(true);
      expect(stepped(core), `${at}: the ride begins unpaused`).toBe(false);
      expect(button(core, confirm).filter((t) => t !== 'none'), `${at}: Confirm's button on the ride is nothing`).toEqual([]);
      expect(stepped(core), `${at}: one step after Confirm's button, the ride is not paused`).toBe(false);
      expect(button(core, back), `${at}: Back's button on the ride`).toEqual(['input']);
      expect(stepped(core), `${at}: one step after Back's button, the ride is paused`).toBe(true);
      expect(core.screen().id, at).toBe(PAUSE);
      expect(button(core, back), `${at}: Back's button on the Pause`).not.toContain('none');
      expect(stepped(core), `${at}: one step after, the ride goes on`).toBe(false);
    }, FAMILY_PLAYED_MS);
  }
});

describe('auto reads the controller that is attached (l.54)', () => {
  for (const told of PADS) {
    it(`${told.id}: with the row on ${AUTO} the bindings name ${told.family}; a family chosen on the row stands over it; the controller gone, the fallback`, () => {
      const core = makeCore(WINDOWS[0]);
      attach(core, told.id);
      expect(String(core.store.setting(SETTING)), 'the row stands on its default').toBe(AUTO);
      expect(core.bindings().prompts, `${AUTO}, with ${told.id}`).toBe(told.family);
      const other = FAMILIES.find((family) => family !== told.family)!;
      const twin = makeCore(WINDOWS[0]);
      attach(twin, told.id);
      choose(twin, other, told.id);
      expect(twin.bindings().prompts, `${other} chosen, with ${told.id}`).toBe(other);
      core.setAttached({ controller: false });
      expect(core.bindings().prompts, `${AUTO}, the controller gone`).toBe(FALLBACK);
    }, FAMILY_READ_MS);
  }
});
