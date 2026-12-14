// A MAIN WITH THE DOORS EARNED AND A RIDE SAVED: BACK FROM EACH SCREEN ITS ROWS OPEN RETURNS THE FOCUS TO THE
// ROW PRESSED, AND THE FIRST FOCUS IS THE RESUME CARD STILL. A HOLDING TEST: the keeper's row O2988 (floor
// reader 7's fault 27), with the carry of O3113; written by floor reader 7, Dec 12, 2026, as a file in no
// tree, for a builder's seat to lay and ride (the lead's pr167 (4)). NOT RIDDEN by its writer: his seat rides
// nothing. It is written to stand GREEN on a tree that bears both cures named below; red, it names a fault.
//
// WHY THIS FILE. Two files hold the two halves and neither the whole, and the second says so of both:
// tests/app/main-back-returns-to-row.test.ts, its second list, holds the Stable and the Codex earned on a
// Main with NO ride saved (an account given to a core with no save);
// tests/app/map-back-to-main-ride-saved.test.ts holds a Main with a ride saved and NO door earned, and names
// this state in its head: "NOT HELD HERE: a Main with the doors of the Stable and the Codex earned and a ride
// saved". On that Main the Resume card stands over the rows and is the first focus, so "the first control of
// the screen" is not the row a player pressed for any row of it: the state where a focus that falls to the
// first control costs most (one Confirm more takes the ride up again).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller, has earned the Stable
// and the Codex, and has a ride saved. On Main he walks the focus down to STABLE or to CODEX and presses
// Confirm; the screen opens; he presses Back (from the screen, or from another of its tabs). Main stands
// again and the focus is not on the row he pressed.
//
// THE PLAN, THE RULINGS AND THE BUILT LINES EACH CLAUSE HOLDS.
//   (P1) game-plan/GAME-PLAN-exact-rules.md l.177, I4: "| Stable | Main or calling preview | Returns to
//        caller, keeping equipped mount |".
//   (P2) the same file l.178, I4: "| Codex | Main menu | Returns to Main from the tab shell; entry Back
//        returns to exact tab and scroll |"; game-plan/SCREENS-menus.md l.586: "Back from the Codex shell
//        returns Main."
//   (P3) the same file l.154, I4: "| World Map | Main menu | Returns to Main |".
//   (P4) the same file l.145, I3: "Show Codex locked with the first boss kill condition and Stable locked
//        with the first mutation condition until earned."
//   (P5) the same file l.103, G6: "Save and leave writes the current paused checkpoint and opens Main without
//        banking or ending anything. Resume then shows on Title and Main."
//   (R1) the lead's ruling of Dec 4, 2026, 6:56 PM MT, (2), as src/app/inputs/intents.ts keeps its words:
//        "after BACK the keys' focus returns to the control that was pressed".
//   (R2) the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (b): "the focus returns to the control pressed
//        (LEVEL SELECT), the same for every door of Main where that control still stands and takes a press;
//        the first focus of LR500 (3) holds at an arrival from the Title, at launch and at other arrivals".
//   (R3) game-plan/LEAD-RULINGS.md l.659, LR500 (3): "Main menu: the one gold control and the first focus".
//   (B1) src/app/inputs/intents.ts, the note over `RETURNS_TO_OPENER`: "THE STABLE AND THE CODEX TOO ...
//        floor reader 7's fault 27; the screens app builder's yes of Dec 10, 2026, 11:26 PM MT", and "THE
//        WORLD MAP TOO"; the list itself bears the Stable's screens, the Codex's tabs and the map's screens.
//   (B2) src/app/core.ts, `account()`: "With a save: the save's own, with the ride the save offers"; and
//        `earnDoors`, which writes a door earned by `saves.changeAccount((draft) => { draft.doors.push(...
//        won); })`: the same call lays the doors here, the names read from src/ui/binders/main_menu.ts,
//        `EARNED`.
//
// THE CLAUSES, under Node, with no page, on each window of the showcase with a keyboard alone and on each
// window with touch with a controller alone, over a store in memory, on the Main that stands after SAVE AND
// LEAVE on the Pause of a ride (P5), the doors laid in the save before the ride where a clause says "earned":
//   1. CONTROL, no door earned: the Resume card is a row of that Main and more than one row opens a screen
//      (P5; the ground the other clauses are read against).
//   2. THE DOORS EARNED: the Resume card is a row still, and for every door of `EARNED` one row more opens a
//      screen than on the Main of clause 1; every row that opened a screen there opens one here (P4, P5, B2).
//      The doors' rows are found so, by pressing, and are typed nowhere.
//   3. THE DOORS EARNED: each row that opens a screen; Confirm; Back until Main stands; the focus told at
//      that picture is on the row pressed (P1, P2, P3, R1, R2, B1).
//   4. THE DOORS EARNED: each door's row; Confirm; each other tab of the screen opened, found and not typed;
//      Confirm; one Back: Main stands and the focus is on the door's row (P2, "from the tab shell"; B1,
//      "Back from any of the three is Back from the Codex"); and a screen a door opens has tabs.
//   5. THE DOORS EARNED: the first focus is the Resume card, on that Main as a focus that has seen nothing
//      meets it, and at a launch (a new page over the same store, by the Title's road to Main), where the
//      save read bears the ride and the doors (R2, R3).
// NOT HELD HERE: how a door is earned by riding (tests/app/doors-earned.test.ts); the Main as it stood (its
// moment) beyond the screen and the focus; a Main with one door earned and not the other; a pointer or a
// finger; the ring drawn on a page; the land the map shows; the packs' door.
//
// No control of Main is typed but the Resume card by its binder's name: the rows, the doors' rows and the
// tabs are found on the composed screen. Typed are the Title's roads as the carried Title names them, the
// Pause's controls as tests/app/resume-road.test.ts types them, the role of a tab as
// tests/app/main-back-returns-to-row.test.ts types it, and the keyboard's own names of keys (W3C UI Events,
// KeyboardEvent.code). No number of the game is typed.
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
import { EARNED, RESUME_CARD, screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { DEVICES } from '../../src/ui/binders/remap_keys';
import type { Device } from '../../src/ui/binders/remap_keys';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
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
/** The role of a tab on a composed screen (tests/app/main-back-returns-to-row.test.ts). */
const TAB = 'tab';
const [MAIN] = MAIN_SCREENS;

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page over a store, played by one device alone, with the app's own Focus beside it, told as src/app/game.ts tells it (tests/app/map-back-to-main-ride-saved.test.ts has the same, without `shut`). */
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
  /** The tabs of the screen that stands that take a press and are not the open one. */
  const shut = (): string[] => [...new Set(controls().filter((c) => c.enabled && c.role === TAB && c.picked !== true).map((c) => c.id))];
  return { core, saves, picture, confirm, back, to, press, screen, rows, anew, shut };
}

/**
 * A page on the Main that stands after SAVE AND LEAVE on the Pause of a ride, and the store it wrote. With
 * `doors`, every door of `EARNED` is laid in the save before the ride, by the call src/app/core.ts itself
 * writes a door earned with (`earnDoors`).
 */
async function savedPage(window: string, device: Device, at: string, doors: boolean) {
  const store = new Map<string, string>();
  const p = await pageOver(store, window, device, at);
  if (doors) {
    await p.saves.changeAccount((draft) => { draft.doors.push(...EARNED); });
    expect(EARNED.filter((door) => !p.saves.account().doors.includes(door)), `${at}: the doors earned that the save lacks`).toEqual([]);
  }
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

/** One row pressed on a page of its own: the screen its Confirm opened, and where the focus stood once Back had brought Main again. */
interface Step { row: string; opened: string; on: string | null }
/** The rows of that Main, and for each whose Confirm opens another screen its step. */
interface Walk { rows: string[]; steps: Step[] }

/** Each row of that Main pressed on a page of its own; Back until Main stands again (a panel over a screen is left step by step). */
async function walked(window: string, device: Device, doors: boolean): Promise<Walk> {
  const at = `${window}, a ${device} alone, ${doors ? 'the doors earned' : 'no door earned'}`;
  const rows = (await savedPage(window, device, at, doors)).rows();
  const steps: Step[] = [];
  for (const row of rows) {
    const p = await savedPage(window, device, `${at}, ${row}`, doors);
    await p.press(row);
    const opened = p.screen();
    if (opened === MAIN) continue;
    for (let i = 0; i < rows.length && p.screen() !== MAIN; i += 1) await p.back();
    expect(p.screen(), `${at}: Back from ${opened}, opened by ${row}`).toBe(MAIN);
    steps.push({ row, opened, on: p.picture() });
  }
  return { rows, steps };
}

/** A walk is made once for a cell and a Main, and read by every clause that asks it. */
const WALKS = new Map<string, Promise<Walk>>();
function walk(window: string, device: Device, doors: boolean): Promise<Walk> {
  const name = [window, device, String(doors)].join(' | ');
  const held = WALKS.get(name);
  if (held !== undefined) return held;
  const made = walked(window, device, doors);
  WALKS.set(name, made);
  return made;
}

/** The rows the doors earned open: those that open a screen on the Main with the doors and open none on the Main without. Found, not typed. */
async function doorRows(window: string, device: Device): Promise<string[]> {
  const plain = (await walk(window, device, false)).steps.map((s) => s.row);
  return (await walk(window, device, true)).steps.map((s) => s.row).filter((row) => !plain.includes(row));
}

describe('A Main with the doors earned and a ride saved: Back returns the focus to the row pressed, and the Resume card is the first focus (O2988 with the carry of O3113; fault 27; the lead\'s rulings of Dec 4, (2), and fr7za, (b))', () => {
  it('there is a window with touch, and a door to earn', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
    expect(EARNED.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;

    it(`1. CONTROL, ${at}, no door earned: the Resume card is a row of the Main with a ride saved, and more than one row opens a screen`, async () => {
      const plain = await walk(window, device, false);
      expect(plain.rows, `${at}: the Resume card is a row of this Main`).toContain(RESUME_CARD);
      expect(plain.steps.length, `${at}: more than one row opens a screen`).toBeGreaterThan(1);
    }, TEST_MS);

    it(`2. ${at}, the doors earned: the Resume card is a row still, and one row more for every door opens a screen`, async () => {
      const plain = await walk(window, device, false);
      const earned = await walk(window, device, true);
      expect(earned.rows, `${at}: the Resume card is a row of this Main`).toContain(RESUME_CARD);
      const open = earned.steps.map((s) => s.row);
      expect(plain.steps.map((s) => s.row).filter((row) => !open.includes(row)), `${at}: rows that opened a screen with no door earned and open none now`).toEqual([]);
      expect(await doorRows(window, device), `${at}: the rows that open a screen with the doors earned alone`).toHaveLength(EARNED.length);
    }, TEST_MS);

    it(`3. ${at}, the doors earned: each row that opens a screen: Confirm, then Back: Main stands again with the focus on that row`, async () => {
      const { steps } = await walk(window, device, true);
      console.log(`main-doors-earned-ride-saved-back: ${at}: ${steps.map((s) => `${s.row} > ${s.opened} > ${String(s.on)}`).join('; ')}`);
      const off = steps.filter((s) => s.on !== s.row).map((s) => `${s.row} opened ${s.opened}; after Back the focus stands on ${String(s.on)}`);
      expect(off, `${at}: the rows whose Back loses the focus`).toEqual([]);
    }, TEST_MS);

    // I4: "Codex | Main menu | Returns to Main from the tab shell". Another tab of the screen opened is found, not typed.
    it(`4. ${at}, the doors earned: each door's row: Confirm, each other tab of the screen opened, then one Back: Main stands again with the focus on that row`, async () => {
      const doors = await doorRows(window, device);
      const off: string[] = [];
      let tabs = 0;
      for (const row of doors) {
        const first = await savedPage(window, device, `${at}, ${row}`, true);
        await first.press(row);
        for (const tab of first.shut()) {
          tabs += 1;
          const p = await savedPage(window, device, `${at}, ${row}, ${tab}`, true);
          await p.press(row);
          const opened = p.screen();
          await p.press(tab);
          expect(p.screen(), `${at}, ${row}, ${tab}: the tab opens, Main does not stand`).not.toBe(MAIN);
          await p.back();
          const on = p.screen() === MAIN ? p.picture() : null;
          if (p.screen() !== MAIN) off.push(`${row} opened ${opened}; ${tab}; after one Back ${p.screen()} stands, not Main`);
          else if (on !== row) off.push(`${row} opened ${opened}; ${tab}; after Back the focus stands on ${String(on)}`);
        }
      }
      expect(tabs, `${at}: a screen a door opens has tabs`).toBeGreaterThan(0);
      expect(off, `${at}: the tabs whose Back loses Main or the focus`).toEqual([]);
    }, TEST_MS);

    it(`5. ${at}, the doors earned: LR500 (3) holds: the focus first stands on the Resume card, on that Main met anew and at a launch by the Title's road`, async () => {
      const saved = await savedPage(window, device, at, true);
      expect(saved.anew(), `${at}: the Main after SAVE AND LEAVE, met anew`).toBe(RESUME_CARD);
      const launch = await pageOver(saved.store, window, device, at);
      expect(launch.saves.run(), `${at}: the launch reads the ride saved`).not.toBeNull();
      expect(EARNED.filter((door) => !launch.saves.account().doors.includes(door)), `${at}: the doors earned that the launch does not read`).toEqual([]);
      expect(launch.core.act(TO_MAIN), `${at}: the Title's road to Main`).toBe('screen');
      expect(launch.screen(), `${at}: Main at a launch`).toBe(MAIN);
      expect(launch.picture(), `${at}: the first focus at a launch`).toBe(RESUME_CARD);
    }, TEST_MS);
  }
});
