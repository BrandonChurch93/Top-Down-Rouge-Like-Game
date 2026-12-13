// AFTER A CHANGE OF TAB THE FOCUS STANDS ON THE PLATE OF THE TAB NOW OPEN (the keeper's row O3165; the lead's
// ruling fr7zw of Dec 11, 2026, 12:41 PM MT, on floor reader 7's mail of 12:33 PM: "TAB FOCUS: A FAULT.
// GAME-PLAN-settings.md l.314: on tabbed screens the focus starts on the active tab or the category rail. So
// after a change of tab by Q, E, LB, RB (and the arrows of Settings) the focus stands on the plate of the tab
// that is now open, wherever it stood before; a Confirm there never opens another tab than the one shown.
// Where the focus stood inside the old list, it goes to the open tabs plate too (l.317: the focus never rests
// on a hidden thing). This is a working pick on l.314, which names the start and not the moment of the
// change").
// NARROWED by the lead's ruling fr7zy of Dec 11, 2026, 1:12 PM MT, (a), a working pick: "After a change of tab
// the focus goes to the plate of the tab now open where it stood on a tabs plate or on a thing of the list
// that left. Where it stood on a control that is still drawn and live after the change and is the same
// control, it KEEPS the focus. Why: no line of the plan asks a player to lose the control he holds when he
// looks at another tab. So part 3 of your test narrows: it asks the tabs plate only where the first control
// under the rail left with its list; read from the composed file whether a control stays, and type none."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or a controller. The Store opens with the
// focus on `WEAPONS`, the tab open. He presses Next tab (`E`, `RB`): the Armour shows, and the ring still
// stands on `WEAPONS`. He presses Confirm to act on what he sees and is sent back to the Weapons. The same on
// the Settings, the Outfitter, the Codex and the Pause, at every step along the rail and back along it by
// Previous tab (`Q`, `LB`). And where his focus stood on a thing of the list that left (a row of the
// Settings, an item of the Store), Next tab leaves it on a thing of the new list, not on the plate of the tab
// that opened.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.314: "On tabbed screens (Settings, Store, Outfitter, Codex,
// Pause), focus starts on the active tab or category rail, moves right/down into the content list or grid,
// then into the primary action bar (Buy/Equip/Confirm), and finally Back." l.294: "`Q` (previous tab), `E`
// (next tab)", "`LB` (previous tab), `RB` (next tab)"; l.296 and l.297 the same of the Codex and the Settings;
// l.288 of the Pause. l.317: "Focus never moves to an off-screen or hidden element".
//
// WHY, by reading (the tree of 9fa3fcf9). src/app/inputs/intents.ts, `takeIntent`, `case 'tab'`: the press is
// the tap on the tab beside the one open (`core.act`), and the focus is not told: "PICK ... the focus stays
// where it is, the press being on no control in focus". Where the focus stood on a row that left with its
// list, `Focus.peek` gives the new list's first live row (the app builder's form of Dec 10, 2026, 7:27 PM MT).
// THE TAKER IS THE APP BUILDER'S; by the ruling his pick gives way.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, by a keyboard and by a
// controller, on the five screens l.314 names, each opened by its own road:
//   1. the focus on the open tab, Next tab at each step along the rail, then Previous tab at each step back:
//      after every change the focus stands on the tab now open;
//   2. after each of those changes Confirm opens no other tab than the one shown (one press after each change,
//      on a page of its own, so that a tab opened astray does not hide the next);
//   3. the focus on the first control under the rail, Next tab at each step along the rail: where that control
//      left with its list, the focus stands on the tab now open; where the composed file still bears it live
//      after the change (the same control: its id), the focus stays on it. Which of the two is read from the
//      composed file after the change; none is typed. The change is Next tab while a tab stands beside the one
//      open after the walk under the rail, Previous tab from the last (the walk itself opens groups on the
//      Settings once the row O3167 is cured).
// THE CONTROL, green before and after: every press of Next tab and Previous tab opens the tab beside the one
// open (asked in each test before the focus is read), and the rail bears more than one tab.
// NOT HELD HERE: the arrows and the D-pad of the Settings, which move the focus along the rail and open no
// group today (l.297 "Arrows/`Q`/`E` switch category": the row O3167, its own red,
// tests/app/settings-rail-arrows-open-the-group.test.ts on the head agent/floor_reader_7-settingsrail);
// tests/app/tab-switch-keeps-focus-near.test.ts and tests/app/codex-tab-keeps-focus.test.ts (fault 32), which
// take "the tab it opened or a control of that list" and are turned in the cure's commit (the same ruling);
// the ring drawn; a built page.
//
// No tab and no control is typed here: the tabs are those the composed file bears with the role of a tab, the
// open one is the one it draws picked. Typed: the roads to the five screens, as tests/app/road.test.ts and
// tests/app/pause-page.ts press them, and the keyboard's own names of keys (W3C UI Events, KeyboardEvent.code);
// the buttons are those the app's reader reads as the intent, found.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { SETTINGS } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files, opens five screens on one window many times over and, for the Pause, steps a ride just begun. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TAB_ROLE = 'tab';
const KEY = { nextTab: 'KeyE', previousTab: 'KeyQ', next: 'ArrowDown', confirm: 'Enter' } as const;
const DEVICES = ['keyboard', 'controller'] as const;
type Device = (typeof DEVICES)[number];
const MAIN = 'menu.title.main_menu', RIDE = 'menu.title.ride', PAUSE = 'pause';
/** The tabbed screens of the plan's l.314, each with the presses that open it. */
const SCREENS: readonly { name: string; road: readonly string[]; ride?: true }[] = [
  { name: 'Settings', road: [SETTINGS] },
  { name: 'Store', road: [MAIN, 'menu.main.store'] },
  { name: 'Outfitter', road: [MAIN, 'level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.outfitter'] },
  { name: 'Codex', road: [MAIN, 'menu.main.codex'] },
  { name: 'Pause', road: [RIDE, PAUSE], ride: true },
];
type Screen = (typeof SCREENS)[number];
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page on a tabbed screen, played by one device alone: the app's core with the app's own Focus beside it, told as src/app/game.ts tells it. */
function page(window: string, device: Device, screen: Screen) {
  const at = `${window}, ${device}, ${screen.name}`;
  const core: Core = screen.ride === true ? makeCore(window) : makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.setAttached({ keyboard: device === 'keyboard', controller: device === 'controller' });
  if (screen.ride !== true) core.openScreen('title', 'returning_main');
  for (const id of screen.road) {
    expect(core.act(id), `${at}: ${id}`).not.toBe('none');
    for (let i = 0; i < WINDOWS.length && core.state() !== null && id === PAUSE && core.screen().id !== PAUSE; i += 1) core.step();
    if (id === RIDE) core.step();
  }
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.on(core.screen(), controls());
  const take = (intents: readonly (Intent | null)[]): void => {
    on();
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    if (core.state() !== null) core.step();
    on();
  };
  /** What the page's reader of the controller says of a fresh press of a button on the screen that stands (src/app/game.ts, `pollPad`). */
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  /** The button the reader reads as this intent on the screen that stands. Found, not typed. */
  const placeOf = (kind: Intent['kind'], step?: number): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind && (step === undefined || (i as { step?: number }).step === step)));
    if (place === undefined) throw new Error(`${at}: the reader reads no button as ${kind}`);
    return place;
  };
  const press = (code: string, kind: Intent['kind'], step?: number): void =>
    (device === 'keyboard' ? take([keyIntent(code, 'page', false, core.bindings())]) : take(said(placeOf(kind, step))));
  const nextTab = (): void => press(KEY.nextTab, 'tab', 1);
  const previousTab = (): void => press(KEY.previousTab, 'tab', -1);
  const next = (): void => press(KEY.next, 'focus', 1);
  const confirm = (): void => press(KEY.confirm, 'confirm');
  const tabs = (): string[] => [...new Set(controls().filter((c) => c.role === TAB_ROLE && c.enabled).map((c) => c.id))];
  const open = (): string | undefined => controls().find((c) => c.role === TAB_ROLE && c.picked === true)?.id;
  /** The composed file bears this control live (src/ui/compose.ts, `enabled`: not covered, not spent, not off). */
  const bears = (id: string): boolean => controls().some((c) => c.id === id && c.enabled);
  /** The focus walked on, a stop a press, until it stands on a control that is no tab: the first under the rail. */
  const under = (): string | null => { for (let i = 0; i <= controls().length && tabs().includes(String(on())); i += 1) next(); return tabs().includes(String(on())) ? null : on(); };
  const to = (id: string): boolean => { for (let i = 0; i <= controls().length && on() !== id; i += 1) next(); return on() === id; };
  return { at, on, nextTab, previousTab, confirm, tabs, open, bears, to, under, where: () => `${core.screen().id}/${String(core.screen().moment)}` };
}
/** A page of a screen with the focus on its open tab and `presses` changes of tab taken: Next tab while a tab stands beside, then Previous tab. */
function changed(window: string, device: Device, screen: Screen, presses: number) {
  const p = page(window, device, screen);
  const rail = p.tabs();
  expect(p.to(p.open()!), `${p.at}: the focus comes to the open tab`).toBe(true);
  let shown = 0;
  for (let i = 0; i < presses; i += 1) {
    const forward = i < rail.length - 1;
    if (forward) p.nextTab(); else p.previousTab();
    shown += forward ? 1 : -1;
    expect(p.open(), `${p.at}: change ${i + 1} opened the tab beside`).toBe(rail[shown]);
  }
  return { p, rail, shown };
}

describe('the rail of each tabbed screen (l.314): it bears tabs, the first is open, the focus comes to it', () => {
  for (const window of WINDOWS) for (const device of DEVICES) {
    it(`${window}, ${device}`, () => {
      for (const screen of SCREENS) {
        const p = page(window, device, screen);
        const rail = p.tabs();
        expect(rail.length, `${p.at}: the screen bears tabs`).toBeGreaterThan(1);
        expect(p.open(), `${p.at}: the first tab is open`).toBe(rail[0]);
        expect(p.to(rail[0]!), `${p.at}: the focus comes to the open tab`).toBe(true);
      }
    }, TEST_MS);
  }
});

describe('OWED (O3165), the focus on the open tab: after Next tab and after Previous tab it stands on the tab now open', () => {
  for (const window of WINDOWS) for (const device of DEVICES) {
    it(`${window}, ${device}: along the rail of each tabbed screen and back`, () => {
      const astray: string[] = [];
      let changes = 0;
      for (const screen of SCREENS) {
        const p = page(window, device, screen);
        const rail = p.tabs();
        expect(p.to(rail[0]!), `${p.at}: the focus comes to the open tab`).toBe(true);
        const step = (way: 'Next tab' | 'Previous tab', to: number): void => {
          if (way === 'Next tab') p.nextTab(); else p.previousTab();
          expect(p.open(), `${p.at}: ${way} opened the tab beside`).toBe(rail[to]);
          changes += 1;
          const now = p.on();
          if (now !== rail[to]) astray.push(`${p.at}: ${way} opened ${rail[to]!} (${p.where()}): the focus stands on ${String(now)}`);
        };
        for (let i = 1; i < rail.length; i += 1) step('Next tab', i);
        for (let i = rail.length - 2; i >= 0; i -= 1) step('Previous tab', i);
      }
      console.log(`tab-focus: ${window}, ${device}: focus on the open tab: ${changes} changes of tab, ${astray.length} left the focus off the tab now open`);
      expect(astray).toEqual([]);
    }, TEST_MS);
  }
});

describe('OWED (O3165), the focus on the open tab: Confirm after a change of tab opens no other tab than the one shown', () => {
  for (const window of WINDOWS) for (const device of DEVICES) {
    it(`${window}, ${device}: after each change along the rail of each tabbed screen and back`, () => {
      const astray: string[] = [];
      let confirms = 0;
      for (const screen of SCREENS) {
        const rail = page(window, device, screen).tabs();
        for (let presses = 1; presses <= 2 * (rail.length - 1); presses += 1) {
          const { p, shown } = changed(window, device, screen, presses);
          p.confirm();
          confirms += 1;
          if (p.open() !== rail[shown]) astray.push(`${p.at}: after ${presses} changes ${rail[shown]!} was shown; Confirm opened ${String(p.open())} (${p.where()})`);
        }
      }
      console.log(`tab-focus: ${window}, ${device}: ${confirms} Confirms after a change of tab, ${astray.length} opened another tab than the one shown`);
      expect(astray).toEqual([]);
    }, TEST_MS);
  }
});

describe('OWED (O3165), the focus on a control under the rail: after Next tab it stands on the tab now open where that control left with its list, and stays on the control where it is still borne live (the ruling fr7zy, (a))', () => {
  for (const window of WINDOWS) for (const device of DEVICES) {
    it(`${window}, ${device}: along the rail of each tabbed screen`, () => {
      const astray: string[] = [];
      let changes = 0;
      let left = 0;
      for (const screen of SCREENS) {
        const p = page(window, device, screen);
        const rail = p.tabs();
        for (let i = 1; i < rail.length; i += 1) {
          const from = p.under();
          expect(from, `${p.at}: the focus comes to a control under the rail`).not.toBeNull();
          // The tab open is read after the walk under the rail and the change goes to a tab that stands beside
          // it: Next tab, or Previous tab from the last. (On the Settings the walk itself opens groups once the
          // row O3167 is cured: the arrows open the group the focus passes.)
          const stood = rail.indexOf(p.open()!);
          const beside = stood < rail.length - 1 ? stood + 1 : stood - 1;
          if (beside > stood) p.nextTab(); else p.previousTab();
          expect(p.open(), `${p.at}: the change of tab opened the tab beside`).toBe(rail[beside]);
          changes += 1;
          // The control he held is still borne live: it keeps the focus. It left with its list: the open tab's plate takes it.
          const stays = p.bears(from!);
          if (!stays) left += 1;
          const owed = stays ? from! : rail[beside]!;
          const now = p.on();
          if (now !== owed) astray.push(`${p.at}: ${beside > stood ? 'Next' : 'Previous'} tab from ${from!} (${stays ? 'still borne live' : 'left with its list'}) opened ${rail[beside]!} (${p.where()}): the focus stands on ${String(now)}, owed ${owed}`);
        }
      }
      console.log(`tab-focus: ${window}, ${device}: focus under the rail: ${changes} changes of tab, the control left with its list at ${left}; ${astray.length} left the focus where it is not owed`);
      expect(astray).toEqual([]);
    }, TEST_MS);
  }
});
