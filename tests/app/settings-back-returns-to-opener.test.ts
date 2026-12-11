// BACK FROM THE SETTINGS RETURNS THE FOCUS TO THE CONTROL THAT OPENED THEM (the lead's order fr7m of Dec 10,
// 2026, 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test for each
// fault"; floor reader 7's fault 18).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. On the Title he brings
// the focus to the gear and presses Confirm; the Settings open; he presses Back. The Title stands again and
// the focus is on `RIDE`, not on the gear he pressed: a Confirm now begins a ride. From Main the same, on
// `MAIN MENU`. In a paused ride he brings the focus down to `SETTINGS`, opens them, comes back, and the focus
// is on the tab `BUILD` at the head of the panel: he walks down again.
//
// THE PLAN AND THE RULINGS. The lead's ruling of Dec 4, 2026, 6:56 PM MT, (2), as src/app/inputs/intents.ts
// keeps its words: "after BACK the keys' focus returns to the control that was pressed". The lead's ruling
// fr7q of Dec 10, 2026, 8:51 PM MT, on the rows of the Settings: "Back returns the focus to the row that
// opened the screen (l.316: Closing a modal restores focus to the exact button or grid tile that opened it);
// Remap and Credits stand under the same rule." game-plan/GAME-PLAN-exact-rules.md, the table of I4:
// "Settings | Title, Main or Pause | Returns to the exact opener".
// A PICK, MARKED: none of the three names the focus after Back from the Settings themselves; the gear is a
// control of the header, where the focus never FIRST lands (src/ui/compose.ts, `Control.aside`). This file
// reads the ruling of Dec 4 as the rule here too: a return is no first landing. UNDO: this file out.
//
// WHY, by reading (the tree of 5cd29e73). The press that led away is kept (`Focus.press`) and given back
// after the view of a land that did not load, and on the Settings after a screen one of their rows opened
// (`Focus.sees`, `Focus.leaves`, `RETURNS_TO_ROW`: the Settings alone, kept so by floor reader 7's cure of
// fault 15 to hold tests/capture/playproof.test.ts green). The Title and the Pause, standing again, are a new
// screen to the focus: its first control that takes a press and is not of the header.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone, and on
// each window with touch with a controller alone, from each opener (the Title of a first ride; the Title
// of a returning player; Main; the Pause of a ride): the opener's control reached by
// the focus; Confirm; the Settings; Back by Esc or by the controller's Back; the screen that stands again and
// the focus told at that picture as the page tells it.
// HELD WITH IT: the opener's press kept under a row's (the gear; the Settings; the row of Remap keys or of the
// Credits; that screen; Back: the row; Back: the gear); the Settings left by Confirm on their Back arrow; the
// Settings opened a second time, new to the focus; and, another road than Back, the Title that stands after
// a save was deleted from Settings its gear opened: new to the focus, not on the gear (green before a cure).
// HELD BESIDE IT: opened by the row's own key or button from the Title or from Main
// (game-plan/GAME-PLAN-settings.md l.291: "`G` opens Settings", "`Menu` opens Settings"), Back leaves the
// focus on the control it stood on, not on the gear nobody pressed (src/app/inputs/intents.ts, of that key:
// "PICK (l.291 names the deed and no focus): the focus stays where it is"). With the focus where it first
// landed this is green before a cure (the guard of a cure); with the focus a step on it is the same fault:
// the opener, standing again, is a new screen to the focus, and the place the player walked to is lost.
// NOT HELD HERE: the ring drawn on the page; a pointer or a finger (the focus is then the pointer's); the
// Settings left by a code taken (Import takes none today, floor reader 7's fault 1); the other screens of the game that Back leaves (the Store, the
// Codex, the World Map): NOT READ by this reader.
//
// No control of the game is typed but the Title's two roads, the run's Pause and the Pause's row of the
// Settings, as the carried files name them; the gear and the Back arrow are the app's own names (src/app/
// core.ts `SETTINGS`, `BACK`), the rows of the Settings its roads' (src/app/roads.ts `SETTINGS_OPENS`). Confirm, Back, the
// step and the button that opens the Settings are the buttons the reader reads as those; the key that opens
// them is found among the letters by the bindings. What is typed is the keyboard's own name of a key (W3C UI
// Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { NOT_IN_RUN, SETTINGS_OPENS } from '../../src/app/roads';
import { DEVICES } from '../../src/ui/binders/remap_keys';
import type { Device } from '../../src/ui/binders/remap_keys';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and, for the Pause, begins a ride and steps it (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const [KEYBOARD, CONTROLLER] = DEVICES;
const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
/** The letters of a keyboard, by their codes: the key that opens the Settings is found among them by the bindings. */
const LETTERS = Array.from({ length: 'Z'.charCodeAt(0) - 'A'.charCodeAt(0) + 1 }, (_, i) => `Key${String.fromCharCode('A'.charCodeAt(0) + i)}`);
/** The Title's road to a ride and the run's control of the Pause, as tests/app/remap-key-played.test.ts presses them. */
const RIDE = 'menu.title.ride', PAUSE = 'pause';
/** The Title, and its control that leads a returning player to Main (the carried Title's). */
const TITLE = 'title', TO_MAIN = 'menu.title.main_menu';
/** The Pause's row of the Settings (the carried Pause's control). */
const PAUSE_SETTINGS = 'run.pause.settings';
/** The rows of the Settings that open a screen from every opener, the Pause too (src/app/roads.ts: Import and Delete take no press over a paused run). */
const ROWS = Object.entries(SETTINGS_OPENS).filter(([row]) => !NOT_IN_RUN.includes(row));
/** The screen of the Delete save confirmation, and the row of the Settings that opens it (src/app/roads.ts). */
const DELETE_SAVE = 'delete_save';
const DELETE_ROW = Object.entries(SETTINGS_OPENS).find(([, opens]) => opens === DELETE_SAVE)?.[0];
/** The role of a tab in a composed file (src/ui/compose.ts, `Control.role`). */
const TAB_ROLE = 'tab';
/** How many steps of a ride a press of Pause may take to show the panel. */
const PAUSE_STEPS = WINDOWS.length + TOUCH.length;

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** The screens the Settings open from (GAME-PLAN-exact-rules.md I4: "Title, Main or Pause"; the Title in its two forms), each with the control that opens them and the way a test comes to it. */
const OPENERS = [
  { name: 'the Title of a first ride', control: SETTINGS, come: (): void => undefined },
  // The Title a returning player has: shown as tests/app/settings-rows.test.ts shows it.
  { name: 'the Title of a returning player', control: SETTINGS, come: (core: ReturnType<typeof makeCore>): void => { core.openScreen('title', 'returning_main'); } },
  {
    name: 'Main', control: SETTINGS,
    come: (core: ReturnType<typeof makeCore>, at: string): void => {
      core.openScreen('title', 'returning_main');
      expect(core.act(TO_MAIN), `${at}: the Title's road to Main`).toBe('screen');
      expect(core.screen().id, `${at}: Main stands, not the Title`).not.toBe(TITLE);
    },
  },
  {
    name: 'the Pause of a ride', control: PAUSE_SETTINGS,
    come: (core: ReturnType<typeof makeCore>, at: string): void => {
      expect(core.act(RIDE), `${at}: the ride`).toBe('screen');
      expect(core.state(), `${at}: a ride stands`).not.toBeNull();
      core.step();
      core.act(PAUSE);
      for (let i = 0; i < PAUSE_STEPS && core.screen().id !== PAUSE; i += 1) core.step();
      expect(core.screen().id, `${at}: the Pause`).toBe(PAUSE);
    },
  },
] as const;

/** A page on an opener, played by one device alone. */
function page(window: string, device: Device, opener: (typeof OPENERS)[number], at: string) {
  const core = makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  opener.come(core, at);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen (src/app/game.ts). */
  const picture = (): string | null => focus.on(core.screen(), controls());
  const take = (intents: readonly (Intent | null)[]): void => {
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    picture();
  };
  /** What the page's reader of the controller says of a fresh press of a button on the screen that stands (src/app/game.ts, `pollPad`). */
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  /** The button the reader reads as an intent of this kind on the screen that stands. Found, not typed. */
  const placeOf = (kind: Intent['kind'], step?: number): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind && (step === undefined || (i as { step?: number }).step === step)));
    if (place === undefined) throw new Error(`${at}: the reader reads no button as ${kind}`);
    return place;
  };
  const keyOf = (kind: Intent['kind']): string => {
    const code = LETTERS.find((c) => keyIntent(c, 'page', false, core.bindings())?.kind === kind);
    if (code === undefined) throw new Error(`${at}: the bindings read no letter as ${kind}`);
    return code;
  };
  const key = (code: string): void => { picture(); take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]); };
  const button = (place: number): void => { picture(); take(said(place)); };
  const confirm = (): void => (device === KEYBOARD ? key(ENTER) : button(placeOf('confirm')));
  const back = (): void => (device === KEYBOARD ? key(ESCAPE) : button(placeOf('back')));
  const next = (): void => (device === KEYBOARD ? key(DOWN) : button(placeOf('focus', 1)));
  /** The row's own key or button that opens the Settings. */
  const shortcut = (): void => (device === KEYBOARD ? key(keyOf('settings')) : button(placeOf('settings')));
  /** The focus brought to a control by steps, as many at most as the screen has controls. */
  const to = (id: string): void => {
    for (let i = 0; i < controls().length && picture() !== id; i += 1) next();
    expect(picture(), `${at}: the focus comes to ${id} by steps`).toBe(id);
  };
  const stands = (): string => `${core.screen().id}/${core.screen().moment}`;
  /** On the Settings: the group opened that shows a row (the first tab of the rail under which the row takes a press), as a tap on its tab opens it. */
  const group = (row: string): void => {
    const tabs = controls().filter((c) => c.role === TAB_ROLE && c.enabled).map((c) => c.id);
    expect(tabs.find((tab) => { core.act(tab); return controls().some((c) => c.id === row && c.enabled); }), `${at}: a group of the Settings shows ${row}`).toBeDefined();
    picture();
  };
  /** Where a focus that has seen nothing stands on the screen showing. */
  const anew = (): string | null => new Focus().on(core.screen(), controls());
  /** The last control of the screen's own that takes a press: on the two steps of Delete save, the deed (CANCEL stands first). */
  const last = (): string | undefined => controls().filter((c) => c.enabled && c.aside !== true).map((c) => c.id).at(-1);
  return { core, picture, confirm, back, shortcut, to, step: next, stands, group, anew, last };
}

/** The cells: a keyboard alone on every window, a controller alone on every window with touch. */
const CELLS: readonly { window: string; device: Device }[] = [
  ...WINDOWS.map((window) => ({ window, device: KEYBOARD })),
  ...TOUCH.map((window) => ({ window, device: CONTROLLER })),
];

describe('Back from the Settings returns the focus to the control that opened them (the lead\'s ruling of Dec 4, (2); GAME-PLAN-exact-rules.md I4)', () => {
  it('there is a window with touch, and the openers are apart', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
    expect(new Set(OPENERS.map((o) => o.name)).size).toBe(OPENERS.length);
  }, TEST_MS);

  for (const { window, device } of CELLS) for (const opener of OPENERS) {
    const at = `${window}, a ${device} alone, ${opener.name}`;

    it(`${at}: Confirm on ${opener.control}, then Back: the opener stands again with the focus on ${opener.control}`, () => {
      const p = page(window, device, opener, at);
      const from = p.stands();
      p.to(opener.control);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on ${opener.control} opens the Settings`).toBe(SETTINGS);
      p.back();
      expect(p.stands(), `${at}: Back returns to the exact opener`).toBe(from);
      expect(p.picture(), `${at}: the focus after Back`).toBe(opener.control);
    }, TEST_MS);
  }

  // The opener's press is kept under a row's: the gear, then the row that opened a screen, each given back in its turn.
  for (const { window, device } of CELLS) for (const opener of OPENERS) for (const [row, opens] of ROWS) {
    const at = `${window}, a ${device} alone, ${opener.name}, ${row}`;

    it(`${at}: the row opens ${opens}; Back returns the focus to the row, and Back again to ${opener.control}`, () => {
      const p = page(window, device, opener, at);
      const from = p.stands();
      p.to(opener.control);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on ${opener.control} opens the Settings`).toBe(SETTINGS);
      p.group(row);
      p.to(row);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on the row opens its screen`).toBe(opens);
      p.back();
      expect(p.core.screen().id, `${at}: Back returns to the Settings`).toBe(SETTINGS);
      expect(p.picture(), `${at}: the focus after Back`).toBe(row);
      p.back();
      expect(p.stands(), `${at}: Back again returns to the exact opener`).toBe(from);
      expect(p.picture(), `${at}: the focus after Back again`).toBe(opener.control);
    }, TEST_MS);
  }

  for (const { window, device } of CELLS) for (const opener of OPENERS) {
    const at = `${window}, a ${device} alone, ${opener.name}`;

    it(`${at}: left by Confirm on the Back arrow of the Settings, the focus is on ${opener.control}; opened again, the Settings are new to the focus`, () => {
      const p = page(window, device, opener, at);
      const from = p.stands();
      p.to(opener.control);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on ${opener.control} opens the Settings`).toBe(SETTINGS);
      const first = p.picture();
      expect(first, `${at}: the Settings are new to the focus`).toBe(p.anew());
      p.step();
      p.to(BACK);
      p.confirm();
      expect(p.stands(), `${at}: Confirm on the Back arrow returns to the exact opener`).toBe(from);
      expect(p.picture(), `${at}: the focus after the Back arrow`).toBe(opener.control);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm opens the Settings again`).toBe(SETTINGS);
      expect(p.picture(), `${at}: the Settings opened again are new to the focus`).toBe(first);
      p.back();
      expect(p.picture(), `${at}: the focus after Back`).toBe(opener.control);
    }, TEST_MS);
  }

  // Another road than Back: the Title that stands after a save was deleted is new to the focus, though its gear opened the Settings.
  for (const { window, device } of CELLS) {
    const opener = OPENERS[0], at = `${window}, a ${device} alone, ${opener.name}`;

    it(`${at}: the gear, the Settings, Delete save carried through: the Title that stands is new to the focus`, () => {
      expect(DELETE_ROW, 'the Settings have a row that opens Delete save').toBeDefined();
      const p = page(window, device, opener, at);
      p.to(opener.control);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on ${opener.control} opens the Settings`).toBe(SETTINGS);
      p.group(DELETE_ROW!);
      p.to(DELETE_ROW!);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on the row opens its screen`).toBe(DELETE_SAVE);
      for (let i = 0; i < OPENERS.length && p.core.screen().id === DELETE_SAVE; i += 1) {
        const deed = p.last();
        expect(deed, `${at}: a step of Delete save has a control`).toBeDefined();
        p.to(deed!);
        p.confirm();
      }
      expect(p.core.screen().id, `${at}: the save deleted, the Title stands`).toBe(TITLE);
      expect(p.picture(), `${at}: the focus on the Title after a save was deleted`).toBe(p.anew());
      expect(p.picture(), `${at}: not on the gear`).not.toBe(SETTINGS);
    }, TEST_MS);
  }

  for (const { window, device } of CELLS) for (const opener of OPENERS.filter((o) => o.control === SETTINGS)) {
    const at = `${window}, a ${device} alone, ${opener.name}`;

    it(`${at}: opened by the key or the button of the Settings with the focus elsewhere, Back leaves the focus where it stood`, () => {
      const p = page(window, device, opener, at);
      const from = p.stands(), stood = p.picture();
      expect(stood, `${at}: the focus stands on a control`).not.toBeNull();
      expect(stood, `${at}: the focus does not first land on the gear`).not.toBe(SETTINGS);
      p.shortcut();
      expect(p.core.screen().id, `${at}: the key or the button opens the Settings`).toBe(SETTINGS);
      p.back();
      expect(p.stands(), `${at}: Back returns to the exact opener`).toBe(from);
      expect(p.picture(), `${at}: the focus after Back`).toBe(stood);
    }, TEST_MS);

    // The player walked on before he pressed the key: the place he stood on is not the screen's first.
    it(`${at}: opened by the key or the button of the Settings with the focus a step on, Back leaves the focus where it stood`, () => {
      const p = page(window, device, opener, at);
      const from = p.stands(), first = p.picture();
      p.step();
      const stood = p.picture();
      expect(stood, `${at}: the focus stands on a control`).not.toBeNull();
      expect(stood, `${at}: a step moves the focus`).not.toBe(first);
      p.shortcut();
      expect(p.core.screen().id, `${at}: the key or the button opens the Settings`).toBe(SETTINGS);
      p.back();
      expect(p.stands(), `${at}: Back returns to the exact opener`).toBe(from);
      expect(p.picture(), `${at}: the focus after Back`).toBe(stood);
    }, TEST_MS);
  }
});
