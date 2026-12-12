// A ROW THAT HOLDS AN ARROW IS PLAYED WHERE THE SCREEN READS IT; ELSEWHERE THE ARROW MOVES THE FOCUS AS EVER:
// THE TAKER'S HALF (floor reader 7's fault 43 of Dec 11, 2026, the keeper's row O3135; the lead's ruling fr7zf
// of Dec 11, 2026, 7:33 AM MT: "ONE RULE FOR EVERY KEY A SLOT MAY TAKE: a key that a row holds plays that row
// on the screens where that row is read, before the screens own use of that key, be it Confirm for Space or
// the focus for an arrow. Elsewhere the key does what it did. Tab and Shift+Tab always move the focus and
// Enter always confirms, so no player is shut out ... Owner: the keys half yours, the takers half the app
// builders").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He sets the Down arrow on Pause, on a turn of the plinth, on a
// tab's row or on Open Settings, or on a Move row of another way. On the Title and on Main, where no ride is
// held, no plinth and no tab stand and no stop is to move to, that arrow then does nothing: the focus stays.
// He sets an arrow on Reroll: on the panel of Banish, which reads no Reroll, that arrow is dead too. Before he
// set it, the arrow moved the focus there.
//
// WHY, by reading. The keys' file (src/app/inputs/keyboard.ts) knows a ground, not a screen: for an arrow held
// by a row it says that row's intent on every screen of the ground, marked with the way the arrow moves the
// focus (`moves`; tests/app/arrow-on-a-row-plays-it.test.ts holds that half). The taker
// (src/app/inputs/intents.ts `takeIntent`) knows which screen reads which row, and answers nothing for a row
// the screen showing does not read: it does not yet move the focus by the mark there. THAT HALF IS THE APP
// BUILDER'S, as with Space (tests/app/space-row-or-confirm.test.ts; his word of Dec 11, 2026, 6:59 AM MT).
// NOT BY THE ANSWER 'none' ALONE: a row the screen reads that takes nothing just now (Reroll with none left)
// must not move the focus.
//
// WHAT IS HELD, under Node, on every window, by two pages alike but for the keys set:
//   A. With no ride held, on the Title and on Main:
//      1. THE CONTROL, green before and after: with nothing set an arrow moves the focus there;
//      2. with an arrow on Pause's row, on a turn's row, on a tab's row or on a Move row of another way: that
//         arrow does what it does with nothing set;
//      3. with an arrow on Open Settings: on the Title and on Main, where the gear stands, the arrow opens
//         the Settings (the row is read, before the focus); on a page opened from Main that shows no gear,
//         it does what it does with nothing set.
//   B. On a ride, the first hand at rest and the panel of Banish over its first card:
//      1. THE CONTROL: with nothing set an arrow moves the focus on the hand and on the panel;
//      2. with an arrow on a row the hand does not read (Pause's, a tab's): that arrow on the hand does what
//         it does with nothing set; the same on the panel for the rows the panel does not read (Reroll, Skip,
//         a quick pick, a tab);
//      3. the lead's term (1) on the panel: with all four arrows given to the tools of the hand, every button
//         of the panel is reached by Tab.
// NOT HELD HERE: a chest, the Pause and the screens after a ride; the screens with a plinth and with tabs,
// where the turn and the tabs are read; the World Map's stops under a Move row of another way; the lead's
// term (3), which is the page's (src/app/game.ts drops a repeated key).
// No key of the game is typed: the rows are the keys' file's own names of them, the pages are found by what
// they show. What is typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { KeySteer, QUICKS, ROW, TURN_WAYS, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { screens as mainScreens } from '../../src/ui/binders/main_menu';
import { slotControl } from '../../src/ui/binders/remap_keys';
import { MAIN_MENU, RIDE, momentOf as titleMoment, screens as titleScreens } from '../../src/ui/binders/title';
import { READS_FILES_MS } from '../ui/fit/patience';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, makeCore, stepTo, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and opens a few pages of the menus on one window; it rides nothing. */
const PAGES_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const REMAP_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const ARROWS = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'] as const;
const TAB = 'Tab';
const LISTEN: KeyGround = 'listen';
const TITLE = titleScreens[[].length]!;
const MAIN = mainScreens[[].length]!;
const OWN = ownKeys();
/** The cap of Esc: the fixed binding of Pause's row, which is no slot a player sets (the lead's fr7zh (c) of Dec 11, 2026, 8:07 AM MT). */
const FIXED = codeCap('Escape');
/** The first slot of a row that a player sets: the first but on Pause's row, where the first cap is Esc's. */
const slotOf = (action: string): number => OWN[action]!.findIndex((cap) => cap !== FIXED);
/** A letter no row holds: set on a row it tells a row whose key steers. */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter) => `Key${letter}`).find((code) => codeCap(code) !== null && !Object.values(OWN).flat().includes(codeCap(code)))!;
/** The Move rows, by the keys' file's own steering: the rows whose key steers on a ride. */
const MOVES = Object.keys(OWN).filter((action) => new KeySteer().press(FREE, { keyboard: { ...OWN, [action]: [codeCap(FREE)] } }));
/** A Move row of another way than an arrow's: the first that does not hold that arrow of its own. */
const otherMove = (arrow: string): string => MOVES.find((action) => !OWN[action]!.includes(codeCap(arrow)))!;
/** The rows that the Title and Main do not read, for an arrow: Pause's (no ride is held), a turn's (no plinth), a tab's (no tab) and a Move row of another way (no stop). */
const notReadThere = (arrow: string): string[] => [ROW.pause, TURN_WAYS[[].length]!.action, ROW.previousTab, otherMove(arrow)];

/** Sets keys on rows through Remap keys, each on the first slot of its row that a player sets, as a player sets them, from the Title and back to it. */
function setKeys(core: Core, window: string, set: readonly { action: string; code: string }[]): void {
  if (set.length === [].length) return;
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  for (const { action, code } of set) {
    expect(core.act(slotControl(action, slotOf(action))), `${window}: the slot of ${action}`).toBe('screen');
    expect(listens(core), `${window}: the prompt is up`).toBe(true);
    takeIntent(core, new Focus(), composed(core).controls, keyIntent(code, LISTEN)!);
    expect(listens(core), `${window}: the prompt after ${code}`).toBe(false);
  }
  for (const { action, code } of set) expect(core.bindings().keyboard?.[action]?.[slotOf(action)], `${window}: ${action} holds ${code}`).toBe(codeCap(code));
  // Back out of the Settings to the Title: as many Backs as the road is deep, and no more than the screens passed.
  for (const _ of [REMAP, SETTINGS, TITLE]) if (core.screen().id !== TITLE) core.act(BACK);
  expect(core.screen().id, `${window}: back on the Title`).toBe(TITLE);
}

interface Page { core: Core; on(): string | null; press(code: string): string; shows(id: string): boolean }
/** A page on the Title of a player who has been here before, with keys set or with nothing set. */
function titlePage(window: string, set: readonly { action: string; code: string }[]): Page {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  core.openScreen(TITLE, titleMoment({ fresh: false, run: false }));
  expect(core.screen().id, `${window}: the first screen`).toBe(TITLE);
  setKeys(core, window, set);
  expect(core.state(), `${window}: no ride is held`).toBeNull();
  const focus = new Focus();
  const on = (): string | null => focus.on(core.screen(), composed(core).controls);
  const shows = (id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);
  /** A fresh press of a key as the page takes it off a ride (src/app/game.ts `ground`): the focus before, what was taken, and the screen and the focus after it. */
  const press = (code: string): string => {
    const controls = composed(core).controls;
    const stood = focus.on(core.screen(), controls);
    const intent = keyIntent(code, listens(core) ? LISTEN : 'page', false, core.bindings());
    const taken = intent === null ? 'none' : takeIntent(core, focus, controls, intent);
    return `from ${stood}: ${taken}, then ${core.screen().id}${core.screen().moment === undefined ? '' : `/${core.screen().moment}`}, the focus ${on()}`;
  };
  return { core, on, press, shows };
}
/** The same page on Main. */
function mainPage(window: string, set: readonly { action: string; code: string }[]): Page {
  const page = titlePage(window, set);
  expect(page.core.act(MAIN_MENU), `${window}: Main from the Title`).toBe('screen');
  expect(page.core.screen().id, window).toBe(MAIN);
  return page;
}
const DOORS = [{ name: 'the Title', open: titlePage }, { name: 'Main', open: mainPage }] as const;

describe('a row that holds an arrow is played where the screen reads it; elsewhere the arrow moves the focus as ever: the taker\'s half (fault 43, O3135; the lead\'s fr7zf)', () => {
  it('the rows are there: four Move rows, and for each arrow one of another way', { timeout: PAGES_MS }, () => {
    expect(MOVES.length).toBe(ARROWS.length);
    for (const arrow of ARROWS) expect(otherMove(arrow), arrow).toBeDefined();
  });

  for (const window of WINDOWS) {
    it(`${window}: with nothing set an arrow moves the focus on the Title and on Main (the control)`, { timeout: PAGES_MS }, () => {
      for (const door of DOORS) {
        const moved = ARROWS.filter((arrow) => { const page = door.open(window, []); const stood = page.on(); return /: screen, /.test(page.press(arrow)) && page.on() !== stood; });
        expect(moved.length, `${window}, ${door.name}: the arrows that move the focus`).toBeGreaterThan([].length);
      }
    });

    it(`${window}: with an arrow on a row the Title and Main do not read, that arrow does what it does with nothing set`, { timeout: PAGES_MS }, () => {
      const wrong: string[] = [];
      for (const door of DOORS) for (const arrow of ARROWS) {
        const plain = door.open(window, []).press(arrow);
        for (const action of notReadThere(arrow)) {
          const got = door.open(window, [{ action, code: arrow }]).press(arrow);
          if (got !== plain) wrong.push(`${door.name}, ${arrow} on ${action}: ${got}; with nothing set: ${plain}`);
        }
      }
      expect(wrong, `${window}: an arrow dead`).toEqual([]);
    });

    it(`${window}: with an arrow on Open Settings, the arrow opens the Settings where the gear stands, and moves the focus as ever on a page with no gear`, { timeout: PAGES_MS }, () => {
      const arrow = ARROWS[[].length];
      const set = [{ action: ROW.openSettings, code: arrow }];
      for (const door of DOORS) {
        const page = door.open(window, set);
        expect(page.shows(SETTINGS), `${window}, ${door.name}: the gear`).toBe(true);
        /** The screen the gear opens from there, by a press on the gear itself. */
        const other = door.open(window, []);
        expect(other.core.act(SETTINGS), `${window}, ${door.name}: a press on the gear`).toBe('screen');
        expect(other.core.screen().id, `${window}, ${door.name}: the gear opens another screen`).not.toBe(page.core.screen().id);
        page.press(arrow);
        expect(page.core.screen().id, `${window}, ${door.name}: ${arrow}, which Open Settings holds`).toBe(other.core.screen().id);
      }
      // A page from Main that shows no gear, on which the arrow moves the focus with nothing set: found by what it shows.
      const doors = [...new Set(composed(mainPage(window, []).core).controls.filter((c) => c.enabled && c.id !== SETTINGS && c.id !== BACK).map((c) => c.id))];
      const gearless = doors.find((id) => {
        const page = mainPage(window, []);
        if (page.core.act(id) !== 'screen' || page.core.screen().id === MAIN || page.core.state() !== null || page.shows(SETTINGS)) return false;
        const stood = page.on();
        return /: screen, /.test(page.press(arrow)) && page.on() !== stood;
      });
      expect(gearless, `${window}: a page from Main with no gear`).toBeDefined();
      const open = (keys: typeof set | []): Page => { const page = mainPage(window, keys); page.core.act(gearless!); return page; };
      const [got, plain] = [open(set).press(arrow), open([]).press(arrow)];
      console.log(`arrow-row-or-focus: ${window}: the page with no gear is behind ${gearless}: with nothing set ${plain}; with ${arrow} on Open Settings ${got}`);
      expect(got, `${window}: ${arrow} on the page behind ${gearless}`).toBe(plain);
    });
  }
});

/** The limit of a test of the hand: it begins rides to the first hand, a few on one window (tests/app/hand-head.ts). */
const HAND_MS = RIDES_REAL_LOOP_MS;
const HAND = 'level_up';
const PANEL = 'banish_confirm';
const FIRST_CARD = 'card:0';
const TOOL = 'run.card.tool_banish';
/** The ground of a key while the hand or its panel stands (src/app/game.ts `ground`). */
const ON_HAND: KeyGround = 'hand';
/** The arrows pressed on the hand: one that goes down the ring and one that goes across. */
const HAND_ARROWS = [ARROWS.find((arrow) => keyIntent(arrow, ON_HAND)?.kind === 'focus' && !('across' in keyIntent(arrow, ON_HAND)!))!, ARROWS.find((arrow) => 'across' in (keyIntent(arrow, ON_HAND) ?? {}))!];
/** The rows the hand does not read (l.281 to l.286 name no Pause and no tab there). */
const NOT_READ_ON_THE_HAND = [ROW.pause, ROW.previousTab];
/** The rows the panel does not read (tests/app/banish-panel-keys.test.ts, its last clause). */
const NOT_READ_ON_THE_PANEL = [ROW.reroll, ROW.skip, QUICKS[[].length]!, ROW.nextTab];
/** The four tools of the hand a row plays (l.282 to l.285). */
const TOOL_ROWS = [ROW.reroll, ROW.banish, ROW.hold, ROW.skip];

interface Hand { core: Core; on(): string | null; press(code: string, shift?: boolean): string }
/** A first launch with keys set (through Remap keys), or with nothing set, ridden to the hand at rest; `panel`: the panel opened over the first card. */
function handPage(window: string, set: readonly { action: string; code: string }[], panel: boolean): Hand {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setAttached({ keyboard: true });
  expect(core.screen().id, `${window}: the first screen`).toBe(TITLE);
  setKeys(core, window, set);
  core.act(RIDE);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  if (panel) {
    core.act(TOOL);
    core.act(FIRST_CARD);
    expect(core.step()).toBe(true);
    expect(core.screen().id, `${window}: the panel`).toBe(PANEL);
  }
  const focus = new Focus();
  const on = (): string | null => focus.on(core.screen(), composed(core).controls);
  /** A fresh press as the page takes it on the hand's ground: the focus before, what was taken, and what stands a step after. */
  const press = (code: string, shift = false): string => {
    const controls = composed(core).controls;
    const stood = focus.on(core.screen(), controls);
    const intent = keyIntent(code, ON_HAND, shift, core.bindings());
    const taken = intent === null ? 'none' : takeIntent(core, focus, controls, intent);
    expect(core.step()).toBe(true);
    const overlay = core.state()!.run.overlay;
    return `from ${stood}: ${taken}, then ${core.screen().id}/${core.screen().moment}, the focus ${on()}, the charges ${JSON.stringify(core.state()!.charges)}, the hand ${overlay === null ? 'gone' : JSON.stringify(overlay)}, ${core.replay()!.inputs.length} sent`;
  };
  return { core, on, press };
}

describe('a row that holds an arrow, on the hand and on its panel: the taker\'s half (fault 43, O3135; the lead\'s fr7zf)', () => {
  it('the arrows pressed on the hand are two, one down the ring and one across', { timeout: PAGES_MS }, () => {
    expect(HAND_ARROWS.every((arrow) => arrow !== undefined)).toBe(true);
    expect(new Set(HAND_ARROWS).size).toBe(HAND_ARROWS.length);
  });

  for (const window of WINDOWS) {
    it(`${window}: with nothing set an arrow moves the focus on the hand and on the panel (the control)`, { timeout: HAND_MS }, () => {
      for (const panel of [false, true]) {
        const moved = HAND_ARROWS.filter((arrow) => { const page = handPage(window, [], panel); const stood = page.on(); return /: screen, /.test(page.press(arrow)) && page.on() !== stood; });
        expect(moved.length, `${window}, ${panel ? 'the panel' : 'the hand'}: the arrows that move the focus`).toBeGreaterThan([].length);
      }
    });

    it(`${window}: with an arrow on a row the hand does not read, that arrow moves the focus on the hand as with nothing set`, { timeout: HAND_MS }, () => {
      const wrong: string[] = [];
      for (const arrow of HAND_ARROWS) {
        const plain = handPage(window, [], false).press(arrow);
        for (const action of NOT_READ_ON_THE_HAND) {
          const got = handPage(window, [{ action, code: arrow }], false).press(arrow);
          if (got !== plain) wrong.push(`${arrow} on ${action}: ${got}; with nothing set: ${plain}`);
        }
      }
      expect(wrong, `${window}: an arrow dead on the hand`).toEqual([]);
    });

    it(`${window}: with an arrow on a row the panel does not read, that arrow moves the focus on the panel as with nothing set`, { timeout: HAND_MS }, () => {
      const wrong: string[] = [];
      for (const arrow of HAND_ARROWS) {
        const plain = handPage(window, [], true).press(arrow);
        for (const action of NOT_READ_ON_THE_PANEL) {
          const got = handPage(window, [{ action, code: arrow }], true).press(arrow);
          if (got !== plain) wrong.push(`${arrow} on ${action}: ${got}; with nothing set: ${plain}`);
        }
      }
      expect(wrong, `${window}: an arrow dead on the panel`).toEqual([]);
    });

    it(`${window}: with all four arrows given to the tools of the hand, every button of the panel is reached by Tab (the lead's term (1))`, { timeout: HAND_MS }, () => {
      const set = TOOL_ROWS.map((action, i) => ({ action, code: ARROWS[i]! }));
      const page = handPage(window, set, true);
      const stops = [...new Set(composed(page.core).controls.filter((c) => c.enabled).map((c) => c.id))];
      expect(stops.length, `${window}: the buttons of the panel`).toBeGreaterThan([].length);
      const reached = [page.on()];
      for (const _ of stops) { page.press(TAB); reached.push(page.on()); }
      expect([...new Set(reached)].sort(), `${window}: reached by Tab on the panel`).toEqual([...stops].sort());
      expect(page.core.screen().id, `${window}: the panel stands`).toBe(PANEL);
    });
  }
});
