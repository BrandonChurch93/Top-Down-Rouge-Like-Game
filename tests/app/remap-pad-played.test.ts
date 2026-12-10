// THE CONTROLLER'S LIST OF REMAP KEYS IS PLAYED, AND OPEN SETTINGS IS READ (lent by the screens app builder,
// Dec 10, 2026, 3:43 AM MT: "THE CONTROLLER'S LIST (a button heard while a slot listens, A and B never a slot's
// by l.309's like ...), and Open Settings (G) read by a reader"). The sister of tests/app/remap-key-played.test.ts
// (the keyboard's list), on the head that file is green on.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.309 (the PROPOSAL of the second list: "the same actions less the
// four Move rows, one slot each; the sticks, the D-pad, `A` and `B` stay fixed; its capture line is `Press a
// button, or B to cancel`"; "controller `A` Confirm and `B` Back stay fixed in menus"); l.307 (the swap on a
// clash); l.256 to l.266 (the logical actions and the button of each, family by family); l.269 (the Xbox labels
// "stand for the logical controller buttons"); l.280 (Pause on the ride: "`Menu` or `B`"); l.291 (Title and Main
// menu: "`G` opens Settings", "`Menu` opens Settings"); l.303 (Open Settings is a row of the keyboard's list).
//
// WHAT STOOD, READ on b3eaf5ef before this file was written: the controller's reader (src/app/inputs/gamepad.ts,
// `PadReader.read`) reads the turn's two rows from what the app holds and every other button from its own typed
// place; it knows no slot that listens, so a button pressed while the prompt is up is the button's own deed
// (Menu: the way back, out of the view) and never the slot's; the core's `bind` refuses the controller's device
// (src/app/core.ts, `done`); and no reader gives `G`, or the row Open Settings of either list, any intent.
//
// THE PAGE, as this file stands in for it (src/app/game.ts, `pollPad` and `onKeyDown`): the ground, the
// bindings the core holds, the reader, the taker (`takeIntent`). The doors that are not there yet are named
// below so the file is whole to the compiler while it is red.
//
// No number of the game is typed, and no button: a row's button is the cap the composed list bears, its place
// the reader's own word of that cap (`padPlace`), the fixed two the plan's rows Confirm and Back. What is typed
// is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code) and the names of the controls.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import * as gamepad from '../../src/app/inputs/gamepad';
import { PAD, PAD_AXES, PadReader, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike, PadRead } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { bound, capCode, keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { planTable } from '../../src/data/index';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { BUILT, CONTROL, DEVICES, keysOn, promptsOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Bindings, Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { layoutMoments } from '../../src/ui/layouts';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

/** The time one case of the road may take, in ms: it rides the real loop (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const PAD_PLAYED_MS = RIDES_LOOP_MS;
/** The time a case of the readers or of the menus may take, in ms: it reads carried layouts. */
const PAD_READ_MS = READS_FILES_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const RIDE = 'menu.title.ride';
const MAIN = 'menu.title.main_menu';
const PAUSE = 'pause';
const PAUSE_SETTINGS = 'run.pause.settings';
const [KEYBOARD, CONTROLLER] = DEVICES;
/** The moment of the controller's list, as the composed files name it (src/ui/binders/remap_keys.ts, MOMENT.controller), and the family of windows whose lists the readers' cases read. */
const PAD_LIST = 'controller_caps';
const COMPUTER = 'computer';
/** The row played on the ride: Pause, the one action of the list a ride with no hand open takes from a button. */
const PLAYED = 'pause';
/** The row Open Settings, by the name both lists give it. */
const OPEN = 'open_settings';
const ESCAPE = 'Escape';

// ---- the plan's fixed two, read from the plan's table (l.258, l.259) ----
const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.includes('Logical action') && t.header.includes('Keyboard default'));
const capsIn = (cell: string | undefined): string[] => [...(cell ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
/** The Xbox label of a logical action of the plan's table (l.269: the labels "stand for the logical controller buttons"). */
function planButton(action: string): string {
  const cap = capsIn(table?.rows.find((r) => r[0] === action)?.[table.header.findIndex((h) => h.startsWith('Xbox'))])[0];
  if (cap === undefined) throw new Error(`the plan's table names no Xbox button of ${action}`);
  return cap;
}
const placeOf = (cap: string, family?: string): number => { const place = padPlace(cap, family); if (place === null) throw new Error(`the cap "${cap}" is on no button the reader knows`); return place; };
/** Confirm and Back: `A` and `B`, fixed (l.309). */
const CONFIRM = placeOf(planButton('Confirm')), BACK_BUTTON = placeOf(planButton('Back'));
/** The faces of the right cluster by where they sit, in the standard mapping (W3C Gamepad, "Standard Gamepad": buttons[0] the bottom one, [1] the right, [2] the left, [3] the top). */
const FACE: Readonly<Record<string, number>> = { south: PAD.a, east: PAD.b, west: PAD.x, north: PAD.y };
/**
 * The place of Confirm's button or of Back's in a family of caps, as the plan says it: the face the family's
 * cell names (l.268: the Nintendo's "`A` (east face) confirms and the button marked `B` (south face) goes
 * back"), else the place of the row's Xbox label (l.269). No family: the Xbox's.
 */
function fixedOf(action: 'Confirm' | 'Back', family?: string): number {
  const cell = family === undefined ? undefined : table?.rows.find((r) => r[0] === action)?.[table.header.findIndex((h) => h.includes(`\`${family}\``))];
  const face = /\((\w+) face\)/.exec(cell ?? '')?.[1];
  return face !== undefined && FACE[face] !== undefined ? FACE[face] : placeOf(planButton(action));
}
/** The D-pad, fixed (l.309), by the standard mapping's own names (src/app/inputs/gamepad.ts, PAD). */
const D_PAD = [PAD.up, PAD.down, PAD.left, PAD.right];

// ---- the doors that are not there yet, named so the compiler holds the file while it is red ----
/** The controller's door with the bindings the app holds as its fourth word and, as its fifth, whether a slot of Remap keys listens. */
const readPad = (reader: PadReader, now: PadLike, ride: boolean, onPause: boolean, bindings?: Bindings, listen?: boolean): PadRead =>
  (reader.read as (pad: PadLike, ride: boolean, onPause: boolean, bindings?: Bindings, listen?: boolean) => PadRead).call(reader, now, ride, onPause, bindings, listen);
/** The reader's own two words of the rows: the button each row of the controller's list has with nothing set, in a family of caps; and the word of the cap a button bears there. */
const reader = gamepad as unknown as { ownButtons?: (family?: string) => Keys; padCap?: (place: number, family?: string) => string | null };
/** The kind of an intent, as a word: `settings` is not one the taker knows yet. */
const kindOf = (i: Intent | null): string => (i === null ? 'none' : (i.kind as string));

/** A controller with these buttons down and its sticks at rest, or its left stick leaning. */
const pad = (down: readonly number[] = [], lean?: { x: number; y: number }): PadLike => {
  const axes = [0, 0, 0, 0];
  if (lean !== undefined) { axes[PAD_AXES.leftX] = lean.x; axes[PAD_AXES.leftY] = lean.y; }
  return { connected: true, axes, buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) };
};
/** Every place of a controller this file builds. */
const PLACES = pad().buttons.map((_, i) => i);
/** The grounds the controller is read on (src/app/game.ts, `pollPad`): the ride; a screen with no tabs; a screen whose tabs the shoulders switch. */
const PAD_GROUNDS = [{ name: 'ride', ride: true, onPause: false }, { name: 'page', ride: false, onPause: false }, { name: 'tabs', ride: false, onPause: true }] as const;
type PadGround = (typeof PAD_GROUNDS)[number];
/** The intents of a fresh press of one button on a ground, with what the app holds. */
const fresh = (place: number, on: PadGround, bindings?: Bindings): Intent[] => readPad(new PadReader(), pad([place]), on.ride, on.onPause, bindings).intents;
/** The intents of a fresh press of one button while a slot listens. */
const freshHeard = (place: number, bindings?: Bindings): Intent[] => readPad(new PadReader(), pad([place]), false, false, bindings, true).intents;

const view = (core: Core): RemapView => core.view() as RemapView;
const held = (core: Core): Bindings => core.bindings();
/** The ground a press falls on (src/app/game.ts, `ground`), on the screens this file stands on: none of them is a hand. */
function ground(core: Core): KeyGround {
  const id = core.screen().id;
  if (id === REMAP && view(core).listening !== null) return 'listen';
  return core.state() !== null && LIVE_SCREENS.includes(id) ? 'ride' : 'page';
}
/** A fresh press of a button, as the page takes it: what each intent of the read became. */
function button(core: Core, now: PadLike): Taken[] {
  const g = ground(core), id = core.screen().id;
  const read = readPad(new PadReader(), now, g === 'ride', id === PAUSE || id === SETTINGS, held(core), g === 'listen');
  return read.intents.map((i) => takeIntent(core, new Focus(), composed(core).controls, i));
}
/** A fresh press of a key, as the page takes it. */
function key(core: Core, code: string): Taken {
  const intent = keyIntent(code, ground(core), false, held(core));
  return intent === null ? 'none' : takeIntent(core, new Focus(), composed(core).controls, intent);
}
const codeOf = (cap: string): string => { const code = capCode(cap); if (code === null) throw new Error(`the cap "${cap}" is no key this file knows the name of`); return code; };
/** A letter no cap of a list bears: the key a player sets. Found, not typed. */
function freeLetter(keys: Keys): string {
  const taken = new Set(Object.values(keys).flat());
  const free = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  if (free === undefined) throw new Error('every letter is on a cap of the list');
  return free;
}

/** The moment of a list a family of windows holds: the planning's, else the one the build laid itself (BUILT). */
function momentOf(family: string, moment: string): string {
  const found = [moment, `${moment}${BUILT}`].find((m) => layoutMoments(family as never).includes(`${REMAP}/${m}`));
  if (found === undefined) throw new Error(`the family ${family} holds no ${REMAP}/${moment}`);
  return found;
}
/** The controller's lists a family of windows holds, one for each family of caps: the family of caps, and the buttons its rows bear. */
function padLists(family: string): { moment: string; caps: string | undefined; keys: Keys }[] {
  return layoutMoments(family as never).filter((m) => m.startsWith(`${REMAP}/${PAD_LIST}`)).map((m) => {
    const moment = m.slice(REMAP.length + 1), elements = layoutFile(REMAP, moment, family).elements;
    return { moment, caps: promptsOn(elements) ?? undefined, keys: keysOn(elements) };
  });
}

/** From the Settings to Remap keys, by the Controls group and its row. */
function toRemap(core: Core, at: string): void {
  expect(core.act(CONTROLS), `${at}: the Controls tab`).toBe('screen');
  expect(core.act(ROW), `${at}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, at).toBe(REMAP);
}
/** The controller's tab of the view, where the keyboard's list is the one that shows: then the controller's is. */
function toPadList(core: Core, at: string): void {
  if (view(core).device !== CONTROLLER) expect(core.act(CONTROL.tab[CONTROLLER]), `${at}: the tab CONTROLLER`).toBe('screen');
  expect(view(core).device, at).toBe(CONTROLLER);
}
/** One step of the loop after a press, and whether the ride stands paused. */
function stepped(core: Core): boolean {
  expect(core.step(), 'the loop steps').toBe(true);
  return core.state()!.run.pause !== null;
}
/** On the ride: this button pauses it at the next step (the row's deed). */
function pauses(core: Core, place: number, at: string): void {
  expect(ground(core), `${at}: the ride is live`).toBe('ride');
  expect(button(core, pad([place])), `${at}: the button is taken`).toEqual(['input']);
  expect(stepped(core), `${at}: one step after the button, the ride is paused`).toBe(true);
  expect(core.screen().id, at).toBe(PAUSE);
}
/** On the Pause: `B` (fixed, l.288) takes the ride up again. */
function resumes(core: Core, at: string): void {
  expect(button(core, pad([BACK_BUTTON])), `${at}: B on the Pause`).not.toContain('none');
  expect(stepped(core), `${at}: one step after B, the ride goes on`).toBe(false);
  expect(ground(core), at).toBe('ride');
}
/** On the ride: this button does nothing, and the ride is not paused a step after. */
function playsNothing(core: Core, place: number, at: string): void {
  expect(ground(core), `${at}: the ride is live`).toBe('ride');
  expect(button(core, pad([place])).filter((t) => t !== 'none'), `${at}: the button is taken by nothing`).toEqual([]);
  expect(stepped(core), `${at}: one step after the button, the ride is not paused`).toBe(false);
  expect(ground(core), at).toBe('ride');
}

describe('a button set on a row of the controller\'s list of Remap keys is the button that plays', () => {
  for (const window of WINDOWS) {
    it(`${window}: Pause's button set on its slot pauses the ride and the old one no more; A, B, the D-pad and the stick are no slot's; after RESET TO DEFAULTS the default again`, () => {
      const core = makeCore(window);
      core.setAttached({ keyboard: true, controller: true });
      expect(core.screen().id).toBe('title');
      expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
      toRemap(core, `${window}, from the Title`);
      toPadList(core, `${window}, from the Title`);
      // The list that shows: the controller's, in the family of caps the view names (none named: the list at rest).
      const family = core.layout().family;
      const lists = padLists(family);
      const list = lists.find((l) => l.caps === (view(core).prompts ?? undefined)) ?? lists.find((l) => l.moment === momentOf(family, PAD_LIST))!;
      const own = list.keys, caps = view(core).prompts ?? list.caps;
      const row = own[PLAYED]!;
      const slot = 0;
      const oldCap = row[slot]!;
      // The button a player sets: one another row of the list bears, so the two change places (l.307).
      const [giver, givers] = Object.entries(own).find(([action, of]) => action !== PLAYED && of[0] !== null && of[0] !== oldCap && !own[OPEN]!.includes(of[0]))!;
      const newCap = givers[0]!;
      const oldPlace = placeOf(oldCap, caps), newPlace = placeOf(newCap, caps);
      const at = `${window}, ${PLAYED} ${oldCap} -> ${newCap} (the button of ${giver})`;
      const listening = (): void => {
        expect(core.act(slotControl(PLAYED, slot)), `${at}: the slot`).toBe('screen');
        expect(view(core).listening, at).toEqual({ action: PLAYED, slot });
      };
      const nothingSet = (what: string): void => {
        expect(core.screen().id, `${at}: ${what} leaves the view standing`).toBe(REMAP);
        expect(held(core).controller?.[PLAYED] ?? row, `${at}: ${what} sets nothing`).toEqual(row);
      };

      // The slot listens; B cancels the capture and A is no button for a slot (l.309): the prompt closes, nothing set.
      for (const [name, fixed] of [['B', BACK_BUTTON], ['A', CONFIRM]] as const) {
        listening();
        button(core, pad([fixed]));
        expect(view(core).listening, `${at}: ${name} closes the prompt`).toBeNull();
        nothingSet(name);
      }
      // The D-pad and the stick stay fixed (l.309): the prompt stays, nothing set.
      listening();
      for (const place of D_PAD) { button(core, pad([place])); expect(view(core).listening, `${at}: the D-pad's button ${place} is no slot's`).toEqual({ action: PLAYED, slot }); nothingSet(`the D-pad's button ${place}`); }
      button(core, pad([], { x: 1, y: 0 }));
      expect(view(core).listening, `${at}: the stick is no slot's`).toEqual({ action: PLAYED, slot });
      nothingSet('the stick');

      // The button a player presses is the slot's, and the row that held it takes this row's (l.307).
      expect(button(core, pad([newPlace])), `${at}: the button pressed while the slot listens is taken`).toEqual(['screen']);
      expect(core.screen().id, `${at}: the view stands`).toBe(REMAP);
      expect(view(core).listening, `${at}: the prompt is closed`).toBeNull();
      expect(view(core).keys.controller?.[PLAYED], `${at}: the view shows the button on the slot (l.308)`).toEqual([newCap]);
      expect(held(core).controller?.[PLAYED], `${at}: the core holds the button for the readers`).toEqual([newCap]);
      expect(held(core).controller?.[giver], `${at}: ${giver} takes ${oldCap}: the two changed places`).toEqual([oldCap]);
      for (const [action, of] of Object.entries(own)) if (action !== PLAYED && action !== giver) expect(held(core).controller?.[action], `${at}: the row ${action}`).toEqual(of);
      expect(held(core).keyboard, `${at}: the keyboard's list is not touched`).toBeUndefined();

      // Leave by B, and ride.
      expect(button(core, pad([BACK_BUTTON])), `${at}: B leaves Remap keys`).toEqual(['screen']);
      expect(button(core, pad([BACK_BUTTON])), `${at}: B leaves the Settings`).toEqual(['screen']);
      expect(core.screen().id, at).toBe('title');
      expect(core.act(RIDE), `${at}: RIDE`).toBe('screen');
      expect(core.state(), `${at}: a ride is under way`).not.toBeNull();
      stepped(core);

      // One step with the new button: the row's deed. One with the old: no more. B pauses as it did (l.280, fixed).
      pauses(core, newPlace, `${at}, the new button`);
      resumes(core, at);
      playsNothing(core, oldPlace, `${at}, the old button`);
      pauses(core, BACK_BUTTON, `${at}, B`);
      resumes(core, `${at}, after B`);

      // RESET TO DEFAULTS of the controller's list, from the Settings over the paused ride.
      pauses(core, newPlace, `${at}, the new button again`);
      expect(core.act(PAUSE_SETTINGS), `${at}: the Settings of the Pause`).toBe('screen');
      toRemap(core, `${at}, from the Pause`);
      toPadList(core, `${at}, from the Pause`);
      expect(view(core).keys.controller?.[PLAYED], `${at}: the view still shows the button set`).toEqual([newCap]);
      expect(core.act(CONTROL.reset), `${at}: RESET TO DEFAULTS`).toBe('screen');
      expect(view(core).keys.controller?.[PLAYED] ?? row, `${at}: the view shows the default again`).toEqual(row);
      expect(held(core).controller?.[PLAYED] ?? row, `${at}: the core holds the default again`).toEqual(row);
      expect(button(core, pad([BACK_BUTTON])), `${at}: B leaves Remap keys`).toEqual(['screen']);
      expect(button(core, pad([BACK_BUTTON])), `${at}: B leaves the Settings`).toEqual(['screen']);
      expect(core.screen().id, at).toBe(PAUSE);
      resumes(core, `${at}, after RESET`);

      // The default again: the button that was set no more, the old one the row's deed.
      playsNothing(core, newPlace, `${at}, after RESET, the button that was set`);
      pauses(core, oldPlace, `${at}, after RESET, the default`);
      console.log(`remap-pad-played: ${at}: set, swapped, played, reset`);
    }, PAD_PLAYED_MS);
  }

  // l.309: "with one of the two the view holds that one list and no tabs". READ on b3eaf5ef: the road makes the
  // view with no word of what is attached (src/app/roads.ts, `remap_keys.view`: `viewOf(where.bindings, was)`),
  // so with a controller alone the list that opens is the keyboard's (src/ui/binders/remap_keys.ts, `viewOf`:
  // "the app names the controller's where only a controller is attached"). Another hand's file: named, not cured here.
  it.todo('with a controller alone attached the view opens on the controller\'s list (l.309): src/app/roads.ts names no device to the view');
});

/** Whether an intent is the deed of a row of the list, in the readers' own words (src/app/inputs/intents.ts). A step is a way, left or right; a quick pick's place is the row's own figure. */
function says(action: string, intent: Intent): boolean {
  const kind = kindOf(intent), told = intent as { step?: number; position?: number; pause?: boolean };
  const quick = /^quick_pick_(\d)$/.exec(action);
  if (quick !== null) return kind === 'quick' && told.position === Number(quick[1]) - 1;
  const way = /_(left|right)$/.exec(action)?.[1] ?? /^(previous|next)_/.exec(action)?.[1];
  const step = way === 'left' || way === 'previous' ? -1 : 1;
  if (action.startsWith('turn_')) return kind === 'turn' && told.step === step;
  if (action.endsWith('_tab')) return kind === 'tab' && told.step === step;
  // One button may be Pause's and Open Settings' (the plan's own `Menu`, l.266 and l.291): the reader says the two in one intent, and the taker knows which the screen takes.
  if (action === OPEN) return kind === 'settings';
  if (action === PLAYED) return kind === 'pause' || (kind === 'settings' && told.pause === true);
  return kind === action;
}

describe('the reader of the controller reads every row of its list from what the app holds', () => {
  const LISTS = padLists(COMPUTER);

  it('each button of each row, in each family of caps: set to another button, that button says what the row said and the old one no more', () => {
    expect(LISTS.length, 'the computer holds a controller\'s list for more than one family of caps').toBeGreaterThan(1);
    for (const { moment, caps, keys: own } of LISTS) {
      const read: string[] = [], unread: string[] = [];
      const borne = [...new Set(Object.values(own).flat().filter((cap): cap is string => cap !== null))];
      const rowSaid = (action: string, place: number, on: PadGround, bindings?: Bindings): boolean => fresh(place, on, { ...bindings, ...(caps === undefined ? {} : { prompts: caps }) }).some((i) => says(action, i));
      for (const [action, of] of Object.entries(own)) {
        const cap = of[0] ?? null, name = `${moment} ${action} ${cap ?? '(none)'}`;
        // The grounds where the row's own button says the row's deed with nothing set.
        const on = cap === null ? [] : PAD_GROUNDS.filter((g) => rowSaid(action, placeOf(cap, caps), g));
        if (cap !== null && on.length === 0) { unread.push(name); continue; }
        // Another button of the list that does not say the row's deed with nothing set: the one a player sets.
        const other = borne.find((c) => c !== cap && PAD_GROUNDS.every((g) => !rowSaid(action, placeOf(c, caps), g)));
        expect(other, `${name}: the list bears a button that is not the row's`).toBeDefined();
        const bindings: Bindings = { controller: { ...own, [action]: [other!] } };
        // A row with no button (the quick picks): the button set says the row's deed off the ride; which screen takes it is the taker's.
        const grounds = cap === null ? PAD_GROUNDS.filter((g) => !g.ride) : on;
        for (const g of grounds) {
          expect(rowSaid(action, placeOf(other!, caps), g, bindings), `${name} on the ${g.name}: ${other}, set on the slot, says what the row says`).toBe(true);
          if (cap !== null) expect(rowSaid(action, placeOf(cap, caps), g, bindings), `${name} on the ${g.name}: ${cap}, set no more, says it no more`).toBe(false);
        }
        read.push(`${action} ${cap ?? '(none)'} -> ${other} (${grounds.map((g) => g.name).join(', ')})`);
      }
      console.log(`remap-pad-played: ${moment}: buttons the reader plays from what the app holds: ${read.join('; ')}`);
      expect(unread, `${moment}: every row of the controller's list that bears a button is played by the reader`).toEqual([]);
    }
  }, PAD_READ_MS);

  it('the buttons the reader gives each row with nothing set are the caps the composed list bears, in every family of caps and of windows', () => {
    expect(reader.ownButtons, 'the reader says the rows\' own buttons (ownButtons)').toBeTypeOf('function');
    const told: string[] = [];
    for (const window of WINDOWS) {
      const family = makeCore(window).layout().family;
      const lists = padLists(family);
      expect(lists.length, `${window}: the family ${family} holds a controller's list of Remap keys`).toBeGreaterThan(0);
      for (const { moment, caps, keys } of lists) {
        expect(reader.ownButtons!(caps), `${window}: ${REMAP}/${moment} of ${family}`).toEqual(keys);
        told.push(`${family} ${moment}`);
      }
      // With no family named: the list at rest (l.269, the Xbox labels).
      expect(reader.ownButtons!(), `${window}: no family named`).toEqual(lists.find((l) => l.moment === momentOf(family, PAD_LIST))!.keys);
    }
    console.log(`remap-pad-played: the rows' own buttons are the lists' caps: ${told.join('; ')}`);
  }, PAD_READ_MS);

  it('while a slot listens a button that bears a cap is handed by its cap\'s word; A, B, the D-pad, the stick and a button with no cap are handed to no slot', () => {
    for (const { moment, caps, keys } of LISTS) {
      const bindings: Bindings = caps === undefined ? {} : { prompts: caps };
      const borne = [...new Set(Object.values(keys).flat().filter((cap): cap is string => cap !== null))];
      const places = borne.map((cap) => placeOf(cap, caps));
      for (const cap of borne) {
        expect(freshHeard(placeOf(cap, caps), bindings), `${moment}: the button ${cap} while a slot listens`).toEqual([{ kind: 'heard', key: cap }]);
        expect(reader.padCap?.(placeOf(cap, caps), caps), `${moment}: the word of the cap the button ${cap} bears`).toBe(cap);
        // With no slot listening no button is handed.
        for (const g of PAD_GROUNDS) expect(fresh(placeOf(cap, caps), g, bindings).map(kindOf), `${moment}: ${cap} on the ${g.name}, no slot listening`).not.toContain('heard');
      }
      // l.309: A confirms and B is the way back (the capture's cancel), whatever listens; each on the face its
      // family gives it (l.268: the Nintendo's two change places. MOVED Dec 10, 2026 by this file's writer:
      // these two expects held the Xbox's faces in every family, against l.268).
      const confirm = fixedOf('Confirm', caps), back = fixedOf('Back', caps);
      expect(freshHeard(confirm, bindings), `${moment}: A while a slot listens`).toEqual([{ kind: 'confirm' }]);
      expect(freshHeard(back, bindings), `${moment}: B while a slot listens`).toEqual([{ kind: 'back' }]);
      // The D-pad and the stick move the focus, as on any page; a button whose cap the reader knows no word of is nobody's.
      for (const place of D_PAD) expect(freshHeard(place, bindings).map(kindOf), `${moment}: the D-pad's button ${place} while a slot listens`).toEqual(['focus']);
      expect(readPad(new PadReader(), pad([], { x: 1, y: 0 }), false, false, bindings, true).intents.map(kindOf), `${moment}: the stick while a slot listens`).toEqual(['focus']);
      const bare = PLACES.filter((place) => !places.includes(place) && place !== confirm && place !== back && !D_PAD.includes(place as never));
      for (const place of bare) expect(freshHeard(place, bindings), `${moment}: the button ${place}, of no cap, while a slot listens`).toEqual([]);
      console.log(`remap-pad-played: ${moment}: handed to a slot: ${borne.join(' ')}; never: A, B, the D-pad, the stick, the places ${bare.join(' ')}`);
    }
  }, PAD_READ_MS);

  it('a button set that another row of the same screens holds changes places with it (l.307); a row of other screens keeps its button', () => {
    const own = LISTS.find((l) => l.moment === PAD_LIST)!.keys;
    // Hold and Skip are two tools of the one hand (l.284, l.285): Skip's button set on Hold's slot.
    const [taker, giver] = ['hold', 'skip'] as const;
    const wasTaker = own[taker]![0]!, wasGiver = own[giver]![0]!;
    const after = bound(own, taker, 0, wasGiver);
    expect(after[taker], `${taker} holds ${wasGiver}`).toEqual([wasGiver]);
    expect(after[giver], `${giver} holds ${wasTaker}: the two changed places`).toEqual([wasTaker]);
    // The tabs' rows bear the same two buttons on other screens (l.262, l.263), and keep them.
    const elsewhere = Object.entries(own).filter(([action, of]) => action !== giver && action !== taker && (of.includes(wasGiver) || of.includes(wasTaker)));
    expect(elsewhere.length, `rows of other screens bear ${wasGiver} and ${wasTaker} too`).toBeGreaterThan(1);
    for (const [action, of] of Object.entries(own)) if (action !== taker && action !== giver) expect(after[action], action).toEqual(of);
  }, PAD_READ_MS);
});

describe('Open Settings is read: G and Menu open the Settings on the Title and on Main (l.291)', () => {
  const keysOf = (family: string): Keys => keysOn(layoutFile(REMAP, momentOf(family, 'list'), family).elements);

  it('the reader of the keys: the row\'s key says Open Settings on a page, and on no ride and no hand; set to another key, that key says it and the old one no more', () => {
    const own = keysOf(COMPUTER);
    const cap = own[OPEN]!.find((c): c is string => c !== null)!, slot = own[OPEN]!.indexOf(cap);
    const letter = freeLetter(own);
    expect(kindOf(keyIntent(codeOf(cap), 'page')), `${cap} on a page`).toBe('settings');
    for (const g of ['ride', 'hand', 'listen'] as const) expect(kindOf(keyIntent(codeOf(cap), g)), `${cap} on the ${g}`).not.toBe('settings');
    const bindings: Bindings = { keyboard: { ...own, [OPEN]: own[OPEN]!.map((c, i) => (i === slot ? letter : c)) } };
    expect(keyIntent(codeOf(letter), 'page'), `${letter} says nothing with nothing set`).toBeNull();
    expect(kindOf(keyIntent(codeOf(letter), 'page', false, bindings)), `${letter}, set on the slot`).toBe('settings');
    expect(kindOf(keyIntent(codeOf(cap), 'page', false, bindings)), `${cap}, set no more`).not.toBe('settings');
  }, PAD_READ_MS);

  for (const window of WINDOWS) {
    it(`${window}: on the Title and on Main the row's key and the controller's Menu open the Settings; on the Settings the key opens nothing; a key set on the row opens them and the old one no more`, () => {
      const family = makeCore(window).layout().family;
      const own = keysOf(family);
      const cap = own[OPEN]!.find((c): c is string => c !== null)!, slot = own[OPEN]!.indexOf(cap), code = codeOf(cap);
      const menu = placeOf(padLists(family).find((l) => l.moment === momentOf(family, PAD_LIST))!.keys[OPEN]![0]!);
      /** The Title of a first launch, and Main as a returning player reaches it. */
      const title = (): Core => { const core = makeCore(window); core.setAttached({ keyboard: true, controller: true }); return core; };
      const main = (): Core => {
        const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
        core.setAttached({ keyboard: true, controller: true });
        core.openScreen('title', 'returning_main');
        expect(core.act(MAIN), `${window}: MAIN MENU`).toBe('screen');
        return core;
      };
      for (const [name, make] of [['the Title', title], ['Main', main]] as const) {
        const at = `${window}, ${name}`;
        const stood = make().screen().id;
        // The key.
        const byKey = make();
        expect(key(byKey, code), `${at}: ${cap}`).toBe('screen');
        expect(byKey.screen().id, `${at}: ${cap} opens the Settings`).toBe(SETTINGS);
        // On the Settings the key is no gear's: nothing, and the Settings stand.
        expect(key(byKey, code), `${at}: ${cap} on the Settings`).toBe('none');
        expect(byKey.screen().id, `${at}: the Settings stand`).toBe(SETTINGS);
        expect(key(byKey, ESCAPE), `${at}: Esc leaves the Settings`).toBe('screen');
        expect(byKey.screen().id, `${at}: back where the key was pressed`).toBe(stood);
        // The controller's Menu (one button, Pause's too: l.266): the Settings open and stay open.
        const byPad = make();
        expect(button(byPad, pad([menu])), `${at}: Menu`).toEqual(['screen']);
        expect(byPad.screen().id, `${at}: Menu opens the Settings`).toBe(SETTINGS);
        expect(button(byPad, pad([BACK_BUTTON])), `${at}: B leaves the Settings`).toEqual(['screen']);
        expect(byPad.screen().id, `${at}: back where Menu was pressed`).toBe(stood);
      }

      // A key set on the row, as a player sets it: that key opens the Settings on the Title, and the old one no more.
      const core = title();
      const letter = freeLetter(own), free = codeOf(letter), at = `${window}, ${OPEN} ${cap} -> ${letter}`;
      expect(core.act(SETTINGS), `${at}: the gear`).toBe('screen');
      toRemap(core, at);
      expect(view(core).device, at).toBe(KEYBOARD);
      expect(core.act(slotControl(OPEN, slot)), `${at}: the slot`).toBe('screen');
      expect(key(core, free), `${at}: the key pressed while the slot listens`).toBe('screen');
      expect(held(core).keyboard?.[OPEN]?.[slot], `${at}: the core holds the key`).toBe(letter);
      expect(key(core, ESCAPE), `${at}: Esc leaves Remap keys`).toBe('screen');
      expect(key(core, ESCAPE), `${at}: Esc leaves the Settings`).toBe('screen');
      expect(core.screen().id, at).toBe('title');
      expect(key(core, code), `${at}: ${cap}, set no more, opens nothing`).toBe('none');
      expect(core.screen().id, at).toBe('title');
      expect(key(core, free), `${at}: ${letter} opens the Settings`).toBe('screen');
      expect(core.screen().id, at).toBe(SETTINGS);
      console.log(`remap-pad-played: ${at}: the Title and Main by ${cap} and by Menu; ${letter} set, played`);
    }, PAD_READ_MS);
  }
});
