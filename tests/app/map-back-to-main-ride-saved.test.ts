// BACK FROM THE WORLD MAP TO A MAIN WITH A RIDE SAVED RETURNS THE FOCUS TO `LEVEL SELECT` (the lead's ruling
// fr7za of Dec 11, 2026, 6:20 AM MT, (b), on floor reader 7's doubt of 5:06 AM: "the focus returns to the
// control pressed (LEVEL SELECT), the same for every door of Main where that control still stands and takes a
// press; the first focus of LR500 (3) holds at an arrival from the Title, at launch and at other arrivals").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller and has a ride saved, so
// Main bears the Resume card over its rows. He walks the focus down to `LEVEL SELECT` and presses Confirm; the
// World Map opens; he presses Back. Main stands again and the focus is on the Resume card, not on the row he
// pressed: one Confirm more opens the panel of the ride saved, not the map he came from.
//
// THE PLAN AND THE RULINGS. game-plan/GAME-PLAN-exact-rules.md, the table of I4: "World Map | Main menu |
// Returns to Main". The lead's ruling of Dec 4, 2026, 6:56 PM MT, (2), as src/app/inputs/intents.ts keeps its
// words: "after BACK the keys' focus returns to the control that was pressed". game-plan/LEAD-RULINGS.md,
// LR500 (3): "Main menu: the one gold control and the first focus".
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, over a store in memory, on the Main that stands after SAVE
// AND LEAVE on the Pause of a ride (tests/app/abandon-back-returns-to-abandon.test.ts reaches it so):
//   1. each control of that Main that is not of the header and whose Confirm opens another screen (found by
//      pressing, not typed), reached by the focus; Confirm; Back until Main stands; the focus told at that
//      picture is on the control pressed. MEASURED Dec 11, 2026, 6:31 AM MT on c4112737, every cell of this
//      file: the Resume card, `UPGRADES` and `STORE` return it; `LEVEL SELECT` does not (the focus stands on
//      the Resume card).
//   2. THE FIRST FOCUS OF LR500 (3) HOLDS, green today: at that Main as a focus that has seen nothing meets
//      it, and at a launch (a new page over the same store, by the Title's road to Main), the focus first
//      stands on the Resume card.
// NOT HELD HERE: a Main with the doors of the Stable and the Codex earned and a ride saved (the store of this
// page is made by riding; tests/app/main-back-returns-to-row.test.ts holds those doors with no ride saved); a
// pointer or a finger; the ring drawn on a page; the land the map shows.
//
// No control of Main is typed but the Resume card by its binder's name: the rows are found on the composed
// screen. Typed are the Title's roads as the carried Title names them, the Pause's controls as
// tests/app/resume-road.test.ts types them, and the keyboard's own names of keys (W3C UI Events,
// KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS, createCore } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RESUME_CARD, screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { DEVICES } from '../../src/ui/binders/remap_keys';
import type { Device } from '../../src/ui/binders/remap_keys';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, quietField, SEED, windowOf } from './helpers';

/** The limit of a test of this file: each page of it rides to the Pause over the real loop (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const [KEYBOARD, CONTROLLER] = DEVICES;
/** The cells: a keyboard alone on every window, a controller alone on every window with touch. */
const CELLS: readonly { window: string; device: Device }[] = [
  ...WINDOWS.map((window) => ({ window, device: KEYBOARD })),
  ...TOUCH.map((window) => ({ window, device: CONTROLLER })),
];
const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
/** The Pause: the run's control that asks for it and the screen it shows, and its two controls that save and leave (tests/app/resume-road.test.ts). */
const PAUSE = 'pause', LEAVE = 'run.pause.leave', SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const [MAIN] = MAIN_SCREENS, [MAP] = MAP_SCREENS;

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page over a store, played by one device alone, with the app's own Focus beside it, told as src/app/game.ts tells it. */
async function pageOver(store: Map<string, string>, window: string, device: Device, at: string) {
  const saves = createSaves({ door: memoryDoor(store) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen. */
  const picture = (): string | null => focus.on(core.screen(), controls());
  /** The intents taken, the store's answer heard, one step of the core, a picture. */
  const take = async (intents: readonly (Intent | null)[]): Promise<void> => {
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    await saves.retry();
    core.step();
    picture();
  };
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  /** The button the reader reads as an intent of this kind on the screen that stands. Found, not typed. */
  const placeOf = (kind: Intent['kind'], step?: number): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind && (step === undefined || (i as { step?: number }).step === step)));
    if (place === undefined) throw new Error(`${at}: the reader reads no button as ${kind}`);
    return place;
  };
  const key = (code: string): Promise<void> => { picture(); return take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]); };
  const button = (place: number): Promise<void> => { picture(); return take(said(place)); };
  const confirm = (): Promise<void> => (device === KEYBOARD ? key(ENTER) : button(placeOf('confirm')));
  const back = (): Promise<void> => (device === KEYBOARD ? key(ESCAPE) : button(placeOf('back')));
  const next = (): Promise<void> => (device === KEYBOARD ? key(DOWN) : button(placeOf('focus', 1)));
  /** The focus brought to a control by steps, as many at most as the screen has controls. */
  const to = async (id: string): Promise<void> => {
    for (let i = 0; i < controls().length && picture() !== id; i += 1) await next();
    expect(picture(), `${at}: the focus comes to ${id} by steps`).toBe(id);
  };
  const press = async (id: string): Promise<void> => { await to(id); await confirm(); };
  const screen = (): string => core.screen().id;
  /** The rows of the screen that stands: its controls that take a press and are not of the header. */
  const rows = (): string[] => [...new Set(controls().filter((c) => c.enabled && c.aside !== true && c.id !== BACK && c.id !== SETTINGS).map((c) => c.id))];
  /** Where a focus that has seen nothing stands on the screen showing. */
  const anew = (): string | null => new Focus().on(core.screen(), controls());
  return { core, saves, picture, confirm, back, to, press, screen, rows, anew };
}

/** A page on the Main that stands after SAVE AND LEAVE on the Pause of a ride, and the store it wrote. */
async function savedPage(window: string, device: Device, at: string) {
  const store = new Map<string, string>();
  const p = await pageOver(store, window, device, at);
  expect(p.core.act(RIDE), `${at}: the ride`).toBe('screen');
  p.core.step();
  p.core.act(PAUSE);
  for (let i = 0; i < CELLS.length && p.screen() !== PAUSE; i += 1) p.core.step();
  expect(p.screen(), `${at}: the Pause`).toBe(PAUSE);
  await p.saves.retry();
  await p.press(LEAVE);
  await p.press(SAVE_AND_LEAVE);
  expect(p.screen(), `${at}: Main after SAVE AND LEAVE`).toBe(MAIN);
  expect(p.saves.run(), `${at}: a ride is saved`).not.toBeNull();
  return { ...p, store };
}

describe('Back from the World Map to a Main with a ride saved returns the focus to the row pressed (the lead\'s ruling fr7za of Dec 11, 2026, (b))', () => {
  it('there is a window with touch', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`${at}: each row of the Main with a ride saved that opens a screen: Confirm, then Back: Main stands again with the focus on that row`, async () => {
      const rows = (await savedPage(window, device, at)).rows();
      expect(rows, `${at}: the Resume card is a row of this Main`).toContain(RESUME_CARD);
      const told: string[] = [];
      const off: string[] = [];
      let map = 0;
      for (const row of rows) {
        const p = await savedPage(window, device, at);
        await p.press(row);
        const opened = p.screen();
        if (opened === MAIN) continue;
        if (opened === MAP) map += 1;
        // Back until Main stands again: a screen of more than one step back (a panel over a screen) is left step by step.
        for (let i = 0; i < rows.length && p.screen() !== MAIN; i += 1) await p.back();
        expect(p.screen(), `${at}: Back from ${opened}, opened by ${row}`).toBe(MAIN);
        const on = p.picture();
        told.push(`${row} > ${opened} > ${on}`);
        if (on !== row) off.push(`${row} opened ${opened}; after Back the focus stands on ${String(on)}`);
      }
      console.log(`map-back-to-main-ride-saved: ${at}: ${told.join('; ')}`);
      expect(told.length, `${at}: more than one row opens a screen`).toBeGreaterThan(1);
      expect(map, `${at}: one row opens the World Map`).toBe(1);
      expect(off, `${at}: the rows whose Back loses the focus`).toEqual([]);
    }, TEST_MS);

    it(`${at}: LR500 (3) holds: the focus first stands on the Resume card, on that Main met anew and at a launch by the Title's road`, async () => {
      const saved = await savedPage(window, device, at);
      expect(saved.anew(), `${at}: the Main after SAVE AND LEAVE, met anew`).toBe(RESUME_CARD);
      const launch = await pageOver(saved.store, window, device, at);
      expect(launch.saves.run(), `${at}: the launch reads the ride saved`).not.toBeNull();
      expect(launch.core.act(TO_MAIN), `${at}: the Title's road to Main`).toBe('screen');
      expect(launch.screen(), `${at}: Main at a launch`).toBe(MAIN);
      expect(launch.picture(), `${at}: the first focus at a launch`).toBe(RESUME_CARD);
    }, TEST_MS);
  }
});
