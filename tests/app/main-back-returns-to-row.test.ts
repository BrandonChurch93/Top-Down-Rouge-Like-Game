// BACK FROM A SCREEN A ROW OF MAIN OPENED RETURNS THE FOCUS TO THAT ROW (the lead's order fr7m of Dec 10, 2026,
// 7:00 PM MT: "a failing test for each fault"; floor reader 7's fault 19, met beside the Settings).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. On Main he walks the
// focus down to `UPGRADES` or to `STORE` and presses Confirm; the screen opens; he presses Back. Main stands
// again and the focus is on `LEVEL SELECT` at the head of the list, not on the row he pressed: he walks down
// again, each time.
//
// THE PLAN AND THE RULING. game-plan/GAME-PLAN-exact-rules.md, the table of I4: "Upgrades | Main, Victory or
// Defeat | Returns to the exact opener with new wallet shown"; "Store | Main or calling preview | Returns to
// caller with tab and item focus restored when relevant"; "World Map | Main menu | Returns to Main". The
// lead's ruling of Dec 4, 2026, 6:56 PM MT, (2), as src/app/inputs/intents.ts keeps its words: "after BACK
// the keys' focus returns to the control that was pressed".
// A PICK, MARKED: I4 names the screen that stands again and, of the focus, the Store's "when relevant"
// alone; this file reads the ruling of Dec 4 as the rule for every row of Main. UNDO: this file out.
//
// WHY, by reading (the tree of df83e748): the press that led away is kept and given back for the rows of
// the Settings and for the control that opened the Settings (`Focus.leaves`, `RETURNS_TO_ROW`,
// `RETURNS_TO_OPENER`), kept to those so that a hand of cards stays new each time. Main, standing again
// after another screen, is new to the focus: its first control that is not of the header.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone, and on
// each window with touch with a controller alone, on the Main a returning player's Title leads to: each
// control of Main that is not of the header and whose Confirm opens another screen (found by pressing, not
// typed), reached by the focus; Confirm; Back; Main as it stood, and the focus told at that picture.
// The row at the head of the list is green today (the focus falls there anyway).
// And the Defeat of a ride ended by a real death (./helpers `toDefeat`), an opener of the Upgrades by I4:
// its row that opens a screen a row of Main opens too; Confirm; Back; the Defeat as it stood and the focus.
// NOT HELD HERE: the Victory as an opener of the Upgrades (a whole level ridden to its Clear: not ridden
// here; the same row of the results, src/app/core.ts); the tab and the item of the Store (I4, "when
// relevant"); a pointer or a finger; the ring drawn on a page.
//
// A MAIN FURTHER ON, THE DOORS EARNED (floor reader 7's fault 27, met Dec 10, 2026, 11:19 PM MT). On the Main
// above the Stable and the Codex are locked: Confirm shows their tooltip and Main stays (I4, "Locked
// tooltip"). A player who has earned them (game-plan/GAME-PLAN-exact-rules.md l.145, I3) opens them from
// Main; I4: "Stable | Main or calling preview | Returns to caller"; "Codex | Main menu | Returns to Main from
// the tab shell". He presses Back and the focus is on `LEVEL SELECT`, not on the row he pressed. The second
// list of this file is the same asking on the Main of an account with every door earned
// (src/ui/binders/main_menu.ts, `EARNED`), for the rows that Main opens and the Main above does not. The Settings' own way back: tests/app/settings-back-returns-to-opener.test.ts.
//
// No control of Main is typed: its rows are found on the composed screen. Typed are the Title's road to Main
// as the carried Title names it, and the keyboard's own names of keys (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { DEVICES } from '../../src/ui/binders/remap_keys';
import type { Device } from '../../src/ui/binders/remap_keys';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, toDefeat, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and, for the Defeat, rides to a death (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows with touch, where a controller can be alone (src/app/core.ts, `padAlone`). */
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const [KEYBOARD, CONTROLLER] = DEVICES;
const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
/** The Title a returning player has, and its control that leads to Main (the carried Title's; tests/app/settings-rows.test.ts shows it so). */
const TITLE = 'title', RETURNING = 'returning_main', TO_MAIN = 'menu.title.main_menu';
/** The Title's road to a ride, as tests/app/results.test.ts presses it on its way to the Defeat. */
const RIDE = 'menu.title.ride';
/** The role of a tab in the file laid (src/app/inputs/intents.ts reads the same). */
const TAB = 'tab';
/** The two screens a page of this file begins on. */
type Where = 'main' | 'defeat' | 'earned';

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/**
 * A page on Main, on the Main of an account with every door earned, or on the Defeat of a ride ended by a
 * real death (./helpers `toDefeat`), played by one device alone.
 */
function page(window: string, device: Device, at: string, where: Where = 'main') {
  const core = where === 'earned' ? makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] }) : makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  if (where !== 'defeat') {
    core.openScreen(TITLE, RETURNING);
    expect(core.act(TO_MAIN), `${at}: the Title's road to Main`).toBe('screen');
    expect(core.screen().id, `${at}: Main stands, not the Title`).not.toBe(TITLE);
  } else {
    expect(core.act(RIDE), `${at}: the ride`).toBe('screen');
    core.step();
    toDefeat(core);
    expect(core.state()?.run.end ?? null, `${at}: the ride ended`).not.toBeNull();
  }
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
  const key = (code: string): void => { picture(); take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]); };
  const button = (place: number): void => { picture(); take(said(place)); };
  const confirm = (): void => (device === KEYBOARD ? key(ENTER) : button(placeOf('confirm')));
  const back = (): void => (device === KEYBOARD ? key(ESCAPE) : button(placeOf('back')));
  const next = (): void => (device === KEYBOARD ? key(DOWN) : button(placeOf('focus', 1)));
  /** The focus brought to a control by steps, as many at most as the screen has controls. */
  const to = (id: string): void => {
    for (let i = 0; i < controls().length && picture() !== id; i += 1) next();
    expect(picture(), `${at}: the focus comes to ${id} by steps`).toBe(id);
  };
  const stands = (): string => `${core.screen().id}/${core.screen().moment}`;
  /** The rows of the screen that stands: its controls that take a press and are not of the header. */
  const rows = (): string[] => [...new Set(controls().filter((c) => c.enabled && c.aside !== true && c.id !== BACK && c.id !== SETTINGS).map((c) => c.id))];
  /** Where a focus that has seen nothing stands on the screen showing. */
  const anew = (): string | null => new Focus().on(core.screen(), controls());
  /** The tabs of the screen that stands that take a press and are not the open one. */
  const shut = (): string[] => [...new Set(controls().filter((c) => c.enabled && c.role === TAB && c.picked !== true).map((c) => c.id))];
  return { core, picture, confirm, back, to, step: next, stands, rows, anew, shut };
}

/** The cells: a keyboard alone on every window, a controller alone on every window with touch. */
const CELLS: readonly { window: string; device: Device }[] = [
  ...WINDOWS.map((window) => ({ window, device: KEYBOARD })),
  ...TOUCH.map((window) => ({ window, device: CONTROLLER })),
];

/** The rows of Main on a window, and of them those whose Confirm opens another screen: found by pressing each on a page of its own. */
function rowsOf(window: string, device: Device, where: Where = 'main'): { rows: string[]; open: string[] } {
  const at = `${window}, a ${device} alone`;
  const rows = page(window, device, at, where).rows();
  const open = rows.filter((row) => {
    const p = page(window, device, at, where), main = p.core.screen().id;
    p.to(row);
    p.confirm();
    return p.core.screen().id !== main;
  });
  return { rows, open };
}
/** The screens the rows of Main open on the first window by a keyboard: the Upgrades are known among them by the screen Main's row opens. */
function opensOf(window: string, device: Device, row: string): string {
  const p = page(window, device, `${window}, a ${device} alone`);
  p.to(row);
  p.confirm();
  return p.core.screen().id;
}

describe('Back from a screen a row of Main opened returns the focus to that row (the lead\'s ruling of Dec 4, (2); GAME-PLAN-exact-rules.md I4)', () => {
  it('there is a window with touch', () => {
    expect(TOUCH.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;
    const { rows, open } = rowsOf(window, device);

    it(`${at}: Main has rows, and more than one opens a screen`, () => {
      expect(rows.length).toBeGreaterThan(1);
      expect(open.length).toBeGreaterThan(1);
    }, TEST_MS);

    // I4: "Upgrades | Main, Victory or Defeat | Returns to the exact opener". The Defeat's row of the Upgrades is found, not
    // typed: the control of the Defeat whose Confirm opens a screen a row of Main opens too, and Back from it shows the Defeat again.
    it(`${at}: the Defeat: Confirm on its row that opens a screen of Main's, then Back: the Defeat stands again with the focus on that row`, () => {
      const shared = new Set(open.map((row) => opensOf(window, device, row)));
      const first = page(window, device, at, 'defeat');
      const defeat = first.stands();
      const found = first.rows().filter((row) => {
        const p = page(window, device, at, 'defeat');
        p.to(row);
        p.confirm();
        if (!shared.has(p.core.screen().id)) return false;
        p.back();
        return p.stands() === defeat;
      });
      expect(found.length, `${at}: the Defeat has a row that opens a screen of Main's and comes back`).toBeGreaterThan(0);
      for (const row of found) {
        const p = page(window, device, at, 'defeat');
        p.to(row);
        p.confirm();
        p.back();
        expect(p.stands(), `${at}, ${row}: Back returns to the Defeat as it stood`).toBe(defeat);
        expect(p.picture(), `${at}, ${row}: the focus after Back`).toBe(row);
      }
    }, TEST_MS);

    for (const row of open) {
      it(`${at}: Confirm on ${row}, then Back: Main stands again with the focus on ${row}`, () => {
        const p = page(window, device, `${at}, ${row}`);
        const from = p.stands();
        p.to(row);
        p.confirm();
        expect(p.core.screen().id, `${at}, ${row}: Confirm opens another screen`).not.toBe(from.split('/')[0]);
        p.back();
        expect(p.stands(), `${at}, ${row}: Back returns to Main as it stood`).toBe(from);
        expect(p.picture(), `${at}, ${row}: the focus after Back`).toBe(row);
      }, TEST_MS);

      // The guard of a cure (green before it): the screen opened a second time is new to the focus, as the first time.
      it(`${at}: ${row} opened again after Back: its screen is new to the focus`, () => {
        const p = page(window, device, `${at}, ${row}`);
        p.to(row);
        p.confirm();
        const opened = p.core.screen().id, first = p.picture();
        expect(first, `${at}, ${row}: the screen opened is new to the focus`).toBe(p.anew());
        p.step();
        p.back();
        p.to(row);
        p.confirm();
        expect(p.core.screen().id, `${at}, ${row}: Confirm opens the same screen again`).toBe(opened);
        expect(p.picture(), `${at}, ${row}: the screen opened again is new to the focus`).toBe(first);
      }, TEST_MS);
    }
  }
});

describe('A Main with every door earned: Back from the Stable or the Codex returns the focus to its row (fault 27; the lead\'s ruling of Dec 4, (2); I4)', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone, the doors earned`;
    const plain = rowsOf(window, device).open;
    const earned = rowsOf(window, device, 'earned').open.filter((row) => !plain.includes(row));

    it(`${at}: every door earned opens a screen from Main that the Main above does not`, () => {
      expect(earned).toHaveLength(EARNED.length);
    }, TEST_MS);

    for (const row of earned) {
      it(`${at}: Confirm on ${row}, then Back: Main stands again with the focus on ${row}`, () => {
        const p = page(window, device, `${at}, ${row}`, 'earned');
        const from = p.stands();
        p.to(row);
        p.confirm();
        expect(p.core.screen().id, `${at}, ${row}: Confirm opens another screen`).not.toBe(from.split('/')[0]);
        p.back();
        expect(p.stands(), `${at}, ${row}: Back returns to Main as it stood`).toBe(from);
        expect(p.picture(), `${at}, ${row}: the focus after Back`).toBe(row);
      }, TEST_MS);

      // I4: "Codex | Main menu | Returns to Main from the tab shell". Another tab of the screen opened is found, not typed.
      it(`${at}: Confirm on ${row}, each other tab of the screen opened, then Back: Main stands again with the focus on ${row}`, () => {
        const first = page(window, device, `${at}, ${row}`, 'earned');
        const from = first.stands();
        first.to(row);
        first.confirm();
        for (const tab of first.shut()) {
          const p = page(window, device, `${at}, ${row}, ${tab}`, 'earned');
          p.to(row);
          p.confirm();
          p.to(tab);
          p.confirm();
          expect(p.stands(), `${at}, ${row}, ${tab}: the tab opens, Main does not stand`).not.toBe(from);
          p.back();
          expect(p.stands(), `${at}, ${row}, ${tab}: Back returns to Main as it stood`).toBe(from);
          expect(p.picture(), `${at}, ${row}, ${tab}: the focus after Back`).toBe(row);
        }
      }, TEST_MS);
    }

    it(`${at}: a screen a door opens has tabs`, () => {
      const tabs = earned.map((row) => {
        const p = page(window, device, `${at}, ${row}`, 'earned');
        p.to(row);
        p.confirm();
        return p.shut().length;
      });
      expect(Math.max(0, ...tabs)).toBeGreaterThan(0);
    }, TEST_MS);
  }
});
