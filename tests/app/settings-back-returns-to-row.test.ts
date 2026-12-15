// BACK FROM A SCREEN A ROW OF THE SETTINGS OPENED RETURNS THE FOCUS TO THAT ROW (the lead's order fr7m of
// Dec 10, 2026, 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test for
// each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. He brings the focus down
// the Save group to `DELETE SAVE` and presses Confirm; the question opens with `CANCEL` in focus, and he
// cancels. The Save group stands again, and the focus is on the tab `SOUND` at the head of the rail: his place
// is lost, and a Confirm now opens another group. So too after `IMPORT SAVE`, after `CREDITS`, and after
// `REMAP KEYS` in the Controls group: each time he walks the rail and the rows again.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.316: "opening any modal (Buy confirm, Refund confirm, Leave
// confirm, Import preview, Delete save confirm, Banish confirm) moves focus into the modal ... Closing a modal
// restores focus to the exact button or grid tile that opened it." l.71, of the Credits: "When opened from
// Settings, Back returns to that caller". The lead's ruling of Dec 4, 2026, 6:56 PM MT, (2), as
// src/app/inputs/intents.ts keeps its words: "after BACK the keys' focus returns to the control that was
// pressed".
// A PICK, MARKED: l.316 names two of the four (the Delete save confirm, the Import preview); Remap keys is "a
// full view" (l.309) and the Credits a screen. This file reads the lead's ruling of Dec 4 as the rule of all
// four. UNDO: take the rows of Remap keys and of the Credits out of `ROWS` (the filter is marked there).
//
// WHY, by reading (the tree of 0bd3696b). The focus is kept while a screen stands; a new screen takes its
// first control that takes a press and is not of the header (src/app/inputs/intents.ts, `Focus.peek`). The
// press that led away is kept (`Focus.press`) and given back only after the view of a land that did not load
// (`Focus.sees`). So the Settings, standing again, are a new screen to the focus: the first tab of the rail.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone, and on
// each window with touch with a controller alone: each row of the Settings that opens a screen
// (src/app/roads.ts, `SETTINGS_OPENS`), reached by the focus in the group that shows it; Confirm; the way
// back by Esc or by the controller's Back; the focus told at each picture as the page tells it.
// HELD BESIDE IT, with the cure (src/app/inputs/intents.ts, `Focus.leaves`), so the row kept is not given to
// Settings that are new: after the row's screen is closed and the Settings are left by Back (the key or the
// button; and by Confirm on the Back arrow itself, a press on a control of the Settings that opens nothing),
// the Settings opened again by the gear have the focus where a page that never left them has it.
// NOT HELD HERE: the ring drawn on the page; the Settings over a paused run; a way back by a pointer or a
// finger (the focus is then the pointer's); a screen left by another road than Back (a save deleted, a code
// imported).
//
// No control of the game is typed but the gear: the rows are the road's own table, the groups the tabs the
// composed Settings bear, Confirm, Back and the step the buttons the reader reads as those. What is typed is
// the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { DEVICES } from '../../src/ui/binders/remap_keys';
import type { Device } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and walks one group of the Settings on one window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const [KEYBOARD, CONTROLLER] = DEVICES;
const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
/** The role of a tab in a composed file (src/ui/compose.ts, `Control.role`). */
const TAB_ROLE = 'tab';
/** The rows of the Settings that open a screen, and the screens. THE PICK's filter would stand here (see the head). */
const ROWS = Object.entries(SETTINGS_OPENS);

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page on the Settings, played by one device alone, with the group open that shows a row. */
function page(window: string, device: Device, row: string) {
  const core = makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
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
    if (place === undefined) throw new Error(`the reader reads no button as ${kind}`);
    return place;
  };
  const key = (code: string): void => { picture(); take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]); };
  const button = (place: number): void => { picture(); take(said(place)); };
  const confirm = (): void => (device === KEYBOARD ? key(ENTER) : button(placeOf('confirm')));
  const back = (): void => (device === KEYBOARD ? key(ESCAPE) : button(placeOf('back')));
  const next = (): void => (device === KEYBOARD ? key(DOWN) : button(placeOf('focus', 1)));
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  const settings = core.screen().id;
  // The group that shows the row: the first tab of the rail under which the row takes a press.
  const tabs = controls().filter((c) => c.role === TAB_ROLE && c.enabled).map((c) => c.id);
  const group = tabs.find((tab) => { core.act(tab); return controls().some((c) => c.id === row && c.enabled); });
  expect(group, `${window}: a group of the Settings shows ${row}`).toBeDefined();
  picture();
  /** The focus brought to the row by steps, as many at most as the screen has controls. */
  for (let i = 0; i < controls().length && picture() !== row; i += 1) next();
  expect(picture(), `${window}: the focus comes to ${row} by steps`).toBe(row);
  /** The gear, as a press tells the focus of it (src/app/game.ts: the press, then the deed). */
  const gear = (): void => { picture(); focus.press(core.screen(), SETTINGS); expect(core.act(SETTINGS), `${window}: the gear again`).toBe('screen'); };
  /** The focus brought to a control by steps, as many at most as the screen has controls. */
  const to = (id: string): void => {
    for (let i = 0; i < controls().length && picture() !== id; i += 1) next();
    expect(picture(), `${window}: the focus comes to ${id} by steps`).toBe(id);
  };
  /** Where a focus that has seen nothing stands on the screen showing. */
  const anew = (): string | null => new Focus().on(core.screen(), controls());
  return { core, settings, group: group!, controls, picture, confirm, back, gear, to, anew };
}

/** The cells: a keyboard alone on every window, a controller alone on every window with touch. */
const CELLS: readonly { window: string; device: Device }[] = [
  ...WINDOWS.map((window) => ({ window, device: KEYBOARD })),
  ...TOUCH.map((window) => ({ window, device: CONTROLLER })),
];

describe('Back from a screen a row of the Settings opened returns the focus to that row (l.316, l.71)', () => {
  it('the Settings have rows that open a screen, and there is a window with touch', () => {
    expect(ROWS.length).toBeGreaterThan(0);
    expect(TOUCH.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const { window, device } of CELLS) for (const [row, opens] of ROWS) {
    it(`${window}, a ${device} alone: ${row} opens ${opens}, and Back returns the focus to the row`, () => {
      const at = `${window}, a ${device} alone, ${row}`;
      const p = page(window, device, row);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on the row opens its screen`).toBe(opens);
      p.back();
      expect(p.core.screen().id, `${at}: Back returns to the Settings`).toBe(p.settings);
      expect(p.controls().some((c) => c.id === p.group && c.picked === true), `${at}: the group ${p.group} is open again`).toBe(true);
      expect(p.picture(), `${at}: the control in focus after Back`).toBe(row);
    }, TEST_MS);
  }

  for (const { window, device } of CELLS) {
    const [row, opens] = ROWS[0]!;
    const at = `${window}, a ${device} alone, ${row}`;

    it(`${at}: Settings left by Back and opened again by the gear are new to the focus`, () => {
      const p = page(window, device, row);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on the row opens its screen`).toBe(opens);
      p.back();
      expect(p.picture(), `${at}: the control in focus after Back`).toBe(row);
      p.back();
      expect(p.core.screen().id, `${at}: Back leaves the Settings`).not.toBe(p.settings);
      p.gear();
      expect(p.core.screen().id, `${at}: the gear opens the Settings`).toBe(p.settings);
      expect(p.picture(), `${at}: the control in focus on the Settings opened again`).toBe(p.anew());
    }, TEST_MS);

    it(`${at}: Settings left by Confirm on the Back arrow and opened again by the gear are new to the focus`, () => {
      const p = page(window, device, row);
      p.to(BACK);
      p.confirm();
      expect(p.core.screen().id, `${at}: Confirm on the Back arrow leaves the Settings`).not.toBe(p.settings);
      p.gear();
      expect(p.core.screen().id, `${at}: the gear opens the Settings`).toBe(p.settings);
      expect(p.picture(), `${at}: the control in focus on the Settings opened again`).toBe(p.anew());
    }, TEST_MS);
  }
});
