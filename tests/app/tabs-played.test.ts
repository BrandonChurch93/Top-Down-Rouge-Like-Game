// THE TABS OF THE STORE, THE OUTFITTER AND THE CODEX ARE SWITCHED BY THE KEYS AND BY THE SHOULDERS (lent by the
// screens app builder, Dec 10, 2026, 4:02 AM MT: "(3) the tabs of Store, Outfitter, Loadout, Stable by Q/E and
// LB/RB (l.294; intents.ts, yours)").
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.294 ("Store (Layout B), Outfitter, Loadout, Stable | Change tab
// (Store 6 tabs; Outfitter 5 tabs) | Tap tab | `Q` (previous tab), `E` (next tab), or click tab | `LB` (previous
// tab), `RB` (next tab)"); l.296 (the Codex: "`Q`/`E` switch tab", "`LB`/`RB` switch tab"); l.262, l.263 (the
// logical actions Previous tab and Next tab and the key and the button of each); l.297 (the Settings' own tabs,
// already taken: the rule this file asks of the others); l.303 (the two are rows of Remap keys).
//
// WHAT STOOD, READ and MEASURED on 4da65418 before this file was written: the keyboard's reader says `tab` for
// `Q` and `E` on every page, and the taker (src/app/inputs/intents.ts, `takeIntent`) knows the tabs of the
// Settings and of the Pause alone, so on the Store, the Outfitter and the Codex the two keys are nothing; the
// page (src/app/game.ts, `pollPad`) tells the controller's reader that the shoulders are tabs on the Pause and
// the Settings alone, so there `LB` and `RB` are the hand's Hold and Skip, which a page takes as nothing.
// The Loadout and the Stable hold no tab in any composed file (MEASURED below, window by window: no control of
// the role `tab`), and l.294 itself counts the tabs of two screens only: there the keys and the shoulders have
// nothing to switch, and this file holds that as it stands.
//
// THE PAGE, as this file stands in for it (src/app/game.ts, `onKeyDown` and `pollPad`): the ground of a page
// or of a slot that listens, the bindings the core holds, the readers, the taker. The door that is not there yet (`tabbed`: the screens
// whose tabs the shoulders switch) is named below so the file is whole to the compiler while it is red; where
// it is not there the page's own word of today stands in for it.
//
// Every press on the way is on a control that is live on the screen that stands (`tap`). No number of the game
// is typed, and no key or button: the two keys and the two buttons are the plan's table's (l.262, l.263), the
// counts of the tabs the plan's own cell's (l.294). What is typed is the names of the controls of the road.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { PAD, PadReader, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import * as taker from '../../src/app/inputs/intents';
import { Focus, listens, oneEach, takeIntent } from '../../src/app/inputs/intents';
import { ROW as ACTION, capCode, keyIntent } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { planTable } from '../../src/data/index';
import { TABS as CODEX_TABS } from '../../src/ui/binders/codex_armoury';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { LOOK_TABS } from '../../src/ui/binders/outfitter';
import { keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { TABS as STORE_TABS, tabControl } from '../../src/ui/binders/store';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

/** The time one case may take, in ms: it reads carried layouts, window by window (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const TABS_PLAYED_MS = READS_FILES_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TAB = 'tab';
const MAIN = 'menu.title.main_menu';
const BACK = 'back';
const PAUSE = 'pause';
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
/** The road from Main to the Loadout: the map, the land that stands picked, its view. */
const TO_LOADOUT = [MAIN, 'level_select', 'menu.map.enter', 'menu.land.start'];

// ---- the plan's own words: the two keys, the two buttons, the counts ----
const capsIn = (cell: string | undefined): string[] => [...(cell ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
const tables = planTable('GAME-PLAN-settings').tables;
const logical = tables.find((t) => t.header.includes('Logical action') && t.header.includes('Keyboard default'));
const map = tables.find((t) => t.header.includes('Screen group') && t.header.includes('Action'));
/** The first cap a column of the plan's table of the logical actions gives the row whose action opens with these words (l.262: "Previous tab / Hold"). */
function planCap(action: string, column: string): string {
  const cap = capsIn(logical?.rows.find((r) => r[0]?.startsWith(action) === true)?.[logical.header.findIndex((h) => h.startsWith(column))])[0];
  if (cap === undefined) throw new Error(`the plan's table names no ${column} of ${action}`);
  return cap;
}
const codeOf = (cap: string): string => { const code = capCode(cap); if (code === null) throw new Error(`the cap "${cap}" is no key this file knows the name of`); return code; };
const placeOf = (cap: string): number => { const place = padPlace(cap); if (place === null) throw new Error(`the cap "${cap}" is on no button the reader knows`); return place; };
const PREVIOUS = 'Previous tab', NEXT = 'Next tab';
const KEY = { previous: codeOf(planCap(PREVIOUS, 'Keyboard')), next: codeOf(planCap(NEXT, 'Keyboard')) };
const SHOULDER = { previous: placeOf(planCap(PREVIOUS, 'Xbox')), next: placeOf(planCap(NEXT, 'Xbox')) };
/** The count of the tabs l.294's cell gives a screen ("Store 6 tabs; Outfitter 5 tabs"); undefined where the cell names none. */
function planCount(screen: string): number | undefined {
  const cell = map?.rows.find((r) => r[map.header.indexOf('Action')]?.startsWith('Change tab') === true)?.[map.header.indexOf('Action')];
  const found = new RegExp(`${screen} (\\d+) tabs`).exec(cell ?? '')?.[1];
  return found === undefined ? undefined : Number(found);
}

// ---- the door that is not there yet, named so the compiler holds the file while it is red ----
/** The screens whose tabs the shoulders switch, as the taker says them; where it does not say yet, the page's word of today (src/app/game.ts, `pollPad`). */
const tabbed = (screen: string): boolean =>
  (taker as unknown as { tabbed?: (screen: string) => boolean }).tabbed?.(screen) ?? (screen === PAUSE || screen === SETTINGS);

/** A controller with these buttons down and its sticks at rest. */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

const controlsOf = (core: Core) => composed(core).controls;
/** A press on a control, as a finger's or a pointer's: only on one that is live on the screen that stands. */
function tap(core: Core, id: string, at: string): Taken {
  const on = core.screen();
  expect(controlsOf(core).some((c) => c.id === id && c.enabled), `${at}: ${id} is live on ${on.id}/${on.moment}`).toBe(true);
  return core.act(id);
}
/** A fresh press of a key, as the page takes it: on a page, or while a slot of Remap keys listens (src/app/game.ts, `ground`; none of this file's screens is a ride or a hand). */
function key(core: Core, focus: Focus, code: string): Taken[] {
  const intent = keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings());
  return intent === null ? [] : [takeIntent(core, focus, controlsOf(core), intent)];
}
/** A fresh press of a button on a page, as the page takes it: what each intent of the read became. */
function button(core: Core, focus: Focus, place: number): Taken[] {
  const read = new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), false);
  return read.intents.map((i) => takeIntent(core, focus, controlsOf(core), i));
}
/** The two devices' two presses. */
const BY = [
  { name: `the keys ${planCap(PREVIOUS, 'Keyboard')} and ${planCap(NEXT, 'Keyboard')}`, previous: (core: Core, focus: Focus) => key(core, focus, KEY.previous), next: (core: Core, focus: Focus) => key(core, focus, KEY.next) },
  { name: `the shoulders ${planCap(PREVIOUS, 'Xbox')} and ${planCap(NEXT, 'Xbox')}`, previous: (core: Core, focus: Focus) => button(core, focus, SHOULDER.previous), next: (core: Core, focus: Focus) => button(core, focus, SHOULDER.next) },
] as const;

/** A returning player's game, on Main's own Title. */
function returning(window: string): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  return core;
}
/** Along a road, each of its controls tapped where it is live. */
function walk(core: Core, road: readonly string[], at: string): Core {
  for (const id of road) expect(tap(core, id, at), `${at}: ${id}`).toBe('screen');
  return core;
}
/** The tabs a screen shows, one of each, in the order they are read: row by row, and along a row. */
const tabsOf = (core: Core): string[] =>
  oneEach(controlsOf(core)).filter((c) => c.role === TAB).sort((a, b) => a.drawn.y - b.drawn.y || a.drawn.x - b.drawn.x).map((c) => c.id);
const storeTab = (core: Core): string | undefined => { const tab = (core.view() as { tab?: string } | undefined)?.tab; return tab === undefined ? undefined : tabControl(tab); };

/** The screens with tabs: the road to each from Main's Title, the tabs the build's own lists give it, the count the plan gives it, and the tab that is open. */
const TABBED: readonly { name: string; road: readonly string[]; tabs: readonly string[]; plan: number | undefined; open: (core: Core) => string | undefined }[] = [
  { name: 'Store', road: [MAIN, 'menu.main.store'], tabs: STORE_TABS.map(tabControl), plan: planCount('Store'), open: storeTab },
  { name: 'Outfitter', road: [...TO_LOADOUT, 'menu.loadout.outfitter'], tabs: LOOK_TABS.map(tabControl), plan: planCount('Outfitter'), open: storeTab },
  { name: 'Codex', road: [MAIN, 'menu.main.codex'], tabs: Object.keys(CODEX_TABS), plan: undefined, open: (core) => Object.entries(CODEX_TABS).find(([, screen]) => screen === core.screen().id)?.[0] },
];
/** The two screens l.294 names beside them that hold no tab. */
const UNTABBED: readonly { name: string; road: readonly string[] }[] = [
  { name: 'Loadout', road: TO_LOADOUT },
  { name: 'Stable', road: [MAIN, 'menu.main.stable'] },
];

describe('the plan\'s own words of the tabs are read (l.262, l.263, l.294)', () => {
  it('the two keys and the two shoulders are two and two, and l.294 counts the tabs of the Store and of the Outfitter', () => {
    expect(new Set([KEY.previous, KEY.next]).size).toBe(Object.keys(KEY).length);
    expect(new Set([SHOULDER.previous, SHOULDER.next]).size).toBe(Object.keys(SHOULDER).length);
    for (const screen of TABBED.filter((s) => s.name !== 'Codex')) expect(screen.plan, `${screen.name}: l.294's count is the count of the build's own list`).toBe(screen.tabs.length);
  }, TABS_PLAYED_MS);
});

describe('Previous tab and Next tab switch the tabs of the Store, the Outfitter and the Codex', () => {
  for (const window of WINDOWS) for (const screen of TABBED) for (const by of BY) {
    it(`${window}, ${screen.name}, ${by.name}: Next walks to the last tab and Previous back to the first, each press the tap of the tab beside; at an end, nothing, and no way round`, () => {
      const at = `${window}, ${screen.name}`;
      const core = walk(returning(window), screen.road, at), twin = walk(returning(window), screen.road, `${at}, the twin`);
      const focus = new Focus();
      const tabs = tabsOf(core);
      expect([...tabs].sort(), `${at}: the tabs the screen shows are the build's own`).toEqual([...screen.tabs].sort());
      expect(screen.open(core), `${at}: the screen opens on the first tab as it is read`).toBe(tabs[0]);
      /** One press, and what stands after: the tab `to` open, as the tap of that tab leaves the twin; or, where `to` is the one open, nothing moved. */
      const press = (way: 'previous' | 'next', from: number, to: number): void => {
        const told = `${at}: ${way} from ${tabs[from]}`;
        const was = { screen: core.screen(), view: core.view(), focus: focus.on(core.screen(), controlsOf(core)) };
        const took = by[way](core, focus);
        if (to === from) {
          expect(took.filter((t) => t !== 'none'), `${told}: the end, nothing is taken`).toEqual([]);
          expect(core.screen(), told).toEqual(was.screen);
          expect(core.view(), told).toEqual(was.view);
          return;
        }
        expect(took, told).toEqual(['screen']);
        expect(screen.open(core), `${told}: the tab beside is open`).toBe(tabs[to]);
        expect(tap(twin, tabs[to]!, `${told}, the twin`), `${told}: the twin's tap`).toBe('screen');
        expect(core.screen(), `${told}: the screen is the tap's`).toEqual(twin.screen());
        expect(core.view(), `${told}: the view is the tap's`).toEqual(twin.view());
        expect(tabsOf(core), `${told}: the tabs stand as they stood`).toEqual(tabs);
        // TURNED Dec 11, 2026 by the lead's rulings fr7zw and fr7zy (a) (the keeper's row O3165), in the place of
        // the pick this line held ("the press is on no control in focus ... a control in focus that still takes
        // a press keeps it"): on a screen that stays, the plate of a tab in focus gives the focus to the plate of
        // the tab now open; a control that is no tab and still takes a press keeps it
        // (tests/app/tab-change-focus-on-open-tab.test.ts holds the rule whole).
        if (core.screen().id === was.screen.id && controlsOf(core).some((c) => c.id === was.focus && c.enabled)) expect(focus.on(core.screen(), controlsOf(core)), `${told}: the focus`).toBe(tabs.some((tab) => tab === was.focus) ? tabs[to] : was.focus);
      };
      const last = tabs.length - 1;
      press('previous', 0, 0);
      for (let i = 0; i < last; i += 1) press('next', i, i + 1);
      press('next', last, last);
      for (let i = last; i > 0; i -= 1) press('previous', i, i - 1);
      press('previous', 0, 0);
    }, TABS_PLAYED_MS);
  }
});

describe('a key the player set on a row of the tabs in Remap keys is the key that switches them', () => {
  /** A letter no cap of a list bears: the key a player sets. Found, not typed. */
  function freeLetter(keys: Keys): string {
    const taken = new Set(Object.values(keys).flat());
    const free = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
    if (free === undefined) throw new Error('every letter is on a cap of the list');
    return free;
  }
  for (const window of WINDOWS) {
    it(`${window}: Next tab's first slot set to a free key on the keyboard's list: on the Store the new key opens the tab beside, and the old key nothing`, () => {
      const core = returning(window), focus = new Focus();
      walk(core, [MAIN, SETTINGS, CONTROLS, REMAP_ROW], window);
      expect(core.screen().id, window).toBe(REMAP);
      const view = core.view() as RemapView;
      const letter = freeLetter(keysOn(layoutFile(REMAP, core.screen().moment!, core.layout().family).elements));
      expect(tap(core, slotControl(ACTION.nextTab, 0), window), `${window}: the slot`).toBe('screen');
      expect(key(core, focus, codeOf(letter)), `${window}: the key, while the slot listens`).toEqual(['screen']);
      expect(core.bindings()[view.device]?.[ACTION.nextTab]?.[0], `${window}: the slot holds the key`).toBe(letter);
      while (core.screen().id !== 'main_menu') expect(tap(core, BACK, window), `${window}: the way back from ${core.screen().id}`).toBe('screen');
      walk(core, ['menu.main.store'], window);
      const tabs = tabsOf(core);
      expect(key(core, focus, KEY.next).filter((t) => t !== 'none'), `${window}: the old key`).toEqual([]);
      expect(storeTab(core), `${window}: the old key moved nothing`).toBe(tabs[0]);
      expect(key(core, focus, codeOf(letter)), `${window}: the new key`).toEqual(['screen']);
      expect(storeTab(core), `${window}: the new key opened the tab beside`).toBe(tabs[1]);
    }, TABS_PLAYED_MS);
  }
});

describe('the Loadout and the Stable hold no tab (l.294 counts the Store\'s and the Outfitter\'s alone): the keys and the shoulders switch nothing there', () => {
  for (const window of WINDOWS) for (const screen of UNTABBED) {
    it(`${window}, ${screen.name}: no control of the role tab; ${BY.map((by) => by.name).join(', ')} leave the screen and its view as they stand`, () => {
      const at = `${window}, ${screen.name}`;
      const core = walk(returning(window), screen.road, at), focus = new Focus();
      expect(tabsOf(core), `${at}: no tab`).toEqual([]);
      expect(tabbed(core.screen().id), `${at}: the shoulders are no tabs here`).toBe(false);
      const was = { screen: core.screen(), view: core.view() };
      for (const by of BY) for (const way of ['previous', 'next'] as const) {
        expect(by[way](core, focus).filter((t) => t !== 'none'), `${at}: ${by.name}, ${way}`).toEqual([]);
        expect(core.screen(), at).toEqual(was.screen);
        expect(core.view(), at).toEqual(was.view);
      }
    }, TABS_PLAYED_MS);
  }
});

describe('the screens whose tabs the shoulders switch, as the page is told them', () => {
  for (const window of WINDOWS) {
    it(`${window}: every screen of this file that shows a tab is one, and the Pause and the Settings as before; a screen with none is not`, () => {
      for (const screen of TABBED) {
        const core = walk(returning(window), screen.road, `${window}, ${screen.name}`);
        // Every tab of the screen in its turn (the Codex's three are three screens).
        for (const tab of tabsOf(core)) {
          if (screen.open(core) !== tab) tap(core, tab, `${window}, ${screen.name}`);
          expect(tabsOf(core).length, `${window}, ${core.screen().id}: it shows tabs`).toBeGreaterThan(0);
          expect(tabbed(core.screen().id), `${window}, ${core.screen().id}: its tabs are the shoulders'`).toBe(true);
        }
      }
      expect(tabbed(PAUSE), PAUSE).toBe(true);
      expect(tabbed(SETTINGS), SETTINGS).toBe(true);
      const main = walk(returning(window), [MAIN], window);
      expect(tabsOf(main), `${window}: Main shows no tab`).toEqual([]);
      expect(tabbed(main.screen().id), `${window}: Main`).toBe(false);
    }, TABS_PLAYED_MS);
  }
});
