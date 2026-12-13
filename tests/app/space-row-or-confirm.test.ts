// A ROW THAT HOLDS SPACE IS PLAYED WHERE THE SCREEN READS IT; ELSEWHERE SPACE CONFIRMS AS EVER: THE TAKER'S
// HALF (the lead's correction fr7zc of Dec 11, 2026, 6:33 AM MT, on floor reader 7's fault 39, O3109: "SPACE IS
// OPEN TO A SLOT. What it then does, a working pick (floor reader 4s, by l.308: a cap may not lie): a key that
// a row holds plays that row on the screens where that row is read, before Confirm; elsewhere Space confirms
// as ever; Enter is the Confirm that stays everywhere").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He sets Space on Pause, on a turn of the plinth, on a Move row or
// on Open Settings. On the Title and on Main, where no ride is held, no plinth stands and no stop is to move
// to, Space then does nothing: the button in focus is not pressed. Before he set it, Space pressed it.
//
// WHY, by reading. The keys' file (src/app/inputs/keyboard.ts) knows a ground, not a screen: for Space held by
// a row it says that row's intent on every page, marked as pressed on Confirm's own key (`confirms`;
// tests/app/space-is-open-to-a-slot.test.ts holds that half). The taker (src/app/inputs/intents.ts
// `takeIntent`) knows which screen reads which row, and answers nothing for a row the screen showing does not
// read: it does not yet take the marked press as Confirm there. THAT HALF IS THE APP BUILDER'S (his word of
// Dec 11, 2026, 6:59 AM MT: "The taker's half is mine, behind your failing test under Node").
// NOT BY THE ANSWER 'none' ALONE: a row the screen reads that takes nothing just now (Reroll with none left)
// must not press the card in focus.
//
// WHAT IS HELD, under Node, on every window, with no ride held, by two pages alike but for the key pressed:
//   1. THE CONTROL, green before and after: with nothing set, Space does on the Title and on Main what Enter
//      does there, and that is a press taken;
//   2. with Space on Pause's row, on a turn's row or on a Move row: the same, on the Title and on Main;
//   3. with Space on Open Settings: on the Title and on Main, where the gear stands, Space opens the Settings
//      (the row is read, before Confirm); on a page opened from Main that shows no gear, Space does what
//      Enter does.
//   4. ON THE HAND AND ON ITS PANEL (a ride begun on the first launch, the hand at rest; game-plan/
//      GAME-PLAN-settings.md l.281 to l.286, the rows of "Level-up cards": the focus, the pick, Reroll, Banish,
//      Hold, Skip and the quick picks, no Pause and no tab; tests/app/banish-panel-keys.test.ts: on the panel
//      "every other key and button of the hand's rows (Reroll, Hold, Skip, the quick picks, the tabs) is taken
//      by nothing"):
//        - the control: with nothing set Space does what Enter does on the hand and on the panel;
//        - with Space on Pause's row or on a tab's row, Space on the hand does what Enter does: the card in
//          focus is picked;
//        - with Space on Reroll, on Skip, on a quick pick or on a tab's row, Space on the panel does what
//          Enter does: the button in focus is pressed;
//        - with Space on Reroll, Space on the hand spends a Reroll and picks no card (green before and after:
//          the row is read, before Confirm).
// NOT HELD HERE: a chest, the Pause and the screens after a ride; the World Map's stops (the keeper's row
// O3112 moves its Enter); the look of the press on the button and the lift of a card (the page's,
// src/app/game.ts); the Confirm caps of such a screen (the keeper's row O3121, the app builder's).
// No key of the game is typed: the rows are the keys' file's own names of them, the pages are found by what
// they show. What is typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { QUICKS, ROW, TURN_WAYS, codeCap, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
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
const SPACE = 'Space';
const ENTER = 'Enter';
const TITLE = titleScreens[[].length]!;
const MAIN = mainScreens[[].length]!;
/** A Move row, by the keys' file's own list: the first row it names. */
const MOVE = Object.keys(ownKeys())[[].length]!;
/** The cap of Esc: the fixed binding of Pause's row, which is no slot a player sets (the lead's fr7zh (c) of Dec 11, 2026, 8:07 AM MT). */
const FIXED = codeCap('Escape');
/** The first slot of a row that a player sets: the first but on Pause's row, where the first cap is Esc's. */
const slotOf = (action: string): number => ownKeys()[action]!.findIndex((cap) => cap !== FIXED);
/** The rows that the Title and Main do not read: Pause's (no ride is held), a turn's (no plinth) and a Move row's (no stop). */
const NOT_READ_THERE = [ROW.pause, TURN_WAYS[[].length]!.action, MOVE];

interface Page { core: Core; press(code: string): string; shows(id: string): boolean }
/** A page on the Title with Space set on a row, on the first slot of it that a player sets (through Remap keys, as a player sets it), or with nothing set. */
function titlePage(window: string, action: string | null): Page {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  // The Title of a profile that has ridden: MAIN MENU stands on it (src/ui/binders/title.ts, `press`).
  core.openScreen(TITLE, titleMoment({ fresh: false, run: false }));
  expect(core.screen().id, `${window}: the first screen`).toBe(TITLE);
  if (action !== null) {
    expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
    expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
    expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
    expect(core.act(slotControl(action, slotOf(action))), `${window}: the slot of ${action}`).toBe('screen');
    expect(listens(core), `${window}: the prompt is up`).toBe(true);
    takeIntent(core, new Focus(), composed(core).controls, { kind: 'heard', key: codeCap(SPACE)! });
    expect(core.bindings().keyboard?.[action]?.[slotOf(action)], `${window}: ${action} holds Space`).toBe(codeCap(SPACE));
    // Back out of the Settings to the Title: as many Backs as the road is deep, and no more than the screens passed.
    for (const _ of [REMAP, SETTINGS, TITLE]) if (core.screen().id !== TITLE) core.act(BACK);
    expect(core.screen().id, `${window}: back on the Title`).toBe(TITLE);
  }
  expect(core.state(), `${window}: no ride is held`).toBeNull();
  const focus = new Focus();
  const shows = (id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);
  /** A fresh press of a key as the page takes it off a ride (src/app/game.ts `ground`): what was taken and the screen after it. */
  const press = (code: string): string => {
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const intent = keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings());
    const taken = intent === null ? 'none' : takeIntent(core, focus, controls, intent);
    return `${taken}, then ${core.screen().id}${core.screen().moment === undefined ? '' : `/${core.screen().moment}`}`;
  };
  return { core, press, shows };
}
/** The same page on Main. */
function mainPage(window: string, action: string | null): Page {
  const page = titlePage(window, action);
  expect(page.core.act(MAIN_MENU), `${window}: Main from the Title`).toBe('screen');
  expect(page.core.screen().id, window).toBe(MAIN);
  return page;
}
const DOORS = [{ name: 'the Title', open: titlePage }, { name: 'Main', open: mainPage }] as const;
/** What Space does and what Enter does on two pages alike. */
function both(open: () => Page): { space: string; enter: string } {
  return { space: open().press(SPACE), enter: open().press(ENTER) };
}

describe('a row that holds Space is played where the screen reads it; elsewhere Space confirms as ever: the taker\'s half (the lead\'s fr7zc; O3109)', () => {
  for (const window of WINDOWS) {
    it(`${window}: with nothing set Space does what Enter does on the Title and on Main (the control)`, { timeout: PAGES_MS }, () => {
      for (const door of DOORS) {
        const { space, enter } = both(() => door.open(window, null));
        expect(enter, `${window}, ${door.name}: Enter`).toMatch(/^screen/);
        expect(space, `${window}, ${door.name}: Space`).toBe(enter);
      }
    });

    it(`${window}: with Space on a row the Title and Main do not read, Space still does there what Enter does`, { timeout: PAGES_MS }, () => {
      const wrong: string[] = [];
      for (const action of NOT_READ_THERE) for (const door of DOORS) {
        const { space, enter } = both(() => door.open(window, action));
        expect(enter, `${window}, ${door.name}, Space on ${action}: Enter`).toMatch(/^screen/);
        if (space !== enter) wrong.push(`Space on ${action}, ${door.name}: Space ${space}; Enter ${enter}`);
      }
      expect(wrong, `${window}: Space dead where the row is not read`).toEqual([]);
    });

    it(`${window}: with Space on Open Settings, Space opens the Settings where the gear stands, and does what Enter does on a page with no gear`, { timeout: PAGES_MS }, () => {
      for (const door of DOORS) {
        const page = door.open(window, ROW.openSettings);
        expect(page.shows(SETTINGS), `${window}, ${door.name}: the gear stands`).toBe(true);
        page.press(SPACE);
        expect(page.core.screen().id, `${window}, ${door.name}: Space on Open Settings`).toBe(SETTINGS);
      }
      // A page opened from Main that shows no gear and where Enter is a press taken: found, not named.
      const doors = composed(mainPage(window, ROW.openSettings).core).controls.filter((c) => c.enabled && c.id !== SETTINGS && c.id !== BACK).map((c) => c.id);
      const gearless = [...new Set(doors)].find((id) => {
        const page = mainPage(window, ROW.openSettings);
        return page.core.act(id) === 'screen' && page.core.screen().id !== MAIN && page.core.state() === null && !page.shows(SETTINGS) && /^screen/.test(page.press(ENTER));
      });
      expect(gearless, `${window}: a page from Main with no gear`).toBeDefined();
      const open = (): Page => { const page = mainPage(window, ROW.openSettings); page.core.act(gearless!); return page; };
      const { space, enter } = both(open);
      console.log(`space-row-or-confirm: ${window}: the page with no gear is behind ${gearless}: Enter ${enter}; Space ${space}`);
      expect(space, `${window}: Space on the page behind ${gearless}`).toBe(enter);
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
const TAB_ROWS = [ROW.previousTab, ROW.nextTab];
/** The rows the hand does not read (l.281 to l.286 name no Pause and no tab there). */
const NOT_READ_ON_THE_HAND = [ROW.pause, ...TAB_ROWS];
/** The rows the panel does not read (tests/app/banish-panel-keys.test.ts, its last clause). */
const NOT_READ_ON_THE_PANEL = [ROW.reroll, ROW.skip, QUICKS[[].length]!, ...TAB_ROWS];

interface Hand { core: Core; press(code: string): string; rerolls(): number }
/** A first launch with Space set on a row, on the first slot of it that a player sets (through Remap keys), or with nothing set, ridden to the hand at rest; `panel`: the panel opened over the first card. */
function handPage(window: string, action: string | null, panel: boolean): Hand {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setAttached({ keyboard: true });
  expect(core.screen().id, `${window}: the first screen`).toBe(TITLE);
  if (action !== null) {
    expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
    expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
    expect(core.act(REMAP_ROW), `${window}: the row REMAP KEYS`).toBe('screen');
    expect(core.act(slotControl(action, slotOf(action))), `${window}: the slot of ${action}`).toBe('screen');
    expect(listens(core), `${window}: the prompt is up`).toBe(true);
    takeIntent(core, new Focus(), composed(core).controls, { kind: 'heard', key: codeCap(SPACE)! });
    expect(core.bindings().keyboard?.[action]?.[slotOf(action)], `${window}: ${action} holds Space`).toBe(codeCap(SPACE));
    for (const _ of [REMAP, SETTINGS, TITLE]) if (core.screen().id !== TITLE) core.act(BACK);
    expect(core.screen().id, `${window}: back on the Title`).toBe(TITLE);
  }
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
  const rerolls = (): number => core.state()!.charges.reroll;
  /** A fresh press as the page takes it on the hand's ground: what was taken, and what stands a step after. */
  const press = (code: string): string => {
    const controls = composed(core).controls;
    const on = focus.on(core.screen(), controls);
    const intent = keyIntent(code, ON_HAND, false, core.bindings());
    const taken = intent === null ? 'none' : takeIntent(core, focus, controls, intent);
    expect(core.step()).toBe(true);
    const overlay = core.state()!.run.overlay;
    return `on ${on}: ${taken}, then ${core.screen().id}/${core.screen().moment}, the charges ${JSON.stringify(core.state()!.charges)}, the hand ${overlay === null ? 'gone' : JSON.stringify(overlay)}, ${core.replay()!.inputs.length} sent`;
  };
  return { core, press, rerolls };
}
const bothOnHand = (window: string, action: string | null, panel: boolean): { space: string; enter: string } => ({ space: handPage(window, action, panel).press(SPACE), enter: handPage(window, action, panel).press(ENTER) });

describe('a row that holds Space, on the hand and on its panel: the taker\'s half (the lead\'s fr7zc; O3109)', () => {
  for (const window of WINDOWS) {
    it(`${window}: with nothing set Space does what Enter does on the hand and on the panel (the control)`, { timeout: HAND_MS }, () => {
      for (const panel of [false, true]) {
        const { space, enter } = bothOnHand(window, null, panel);
        expect(enter, `${window}, ${panel ? 'the panel' : 'the hand'}: Enter`).toMatch(/: input,/);
        expect(space, `${window}, ${panel ? 'the panel' : 'the hand'}: Space`).toBe(enter);
      }
    });

    it(`${window}: with Space on a row the hand does not read, Space picks the card in focus as Enter does`, { timeout: HAND_MS }, () => {
      const wrong: string[] = [];
      for (const action of NOT_READ_ON_THE_HAND) {
        const { space, enter } = bothOnHand(window, action, false);
        expect(enter, `${window}, Space on ${action}: Enter`).toMatch(/: input,/);
        if (space !== enter) wrong.push(`Space on ${action}: Space ${space}; Enter ${enter}`);
      }
      expect(wrong, `${window}: Space dead on the hand`).toEqual([]);
    });

    it(`${window}: with Space on a row the panel does not read, Space presses the button in focus as Enter does`, { timeout: HAND_MS }, () => {
      const wrong: string[] = [];
      for (const action of NOT_READ_ON_THE_PANEL) {
        const { space, enter } = bothOnHand(window, action, true);
        expect(enter, `${window}, Space on ${action}: Enter`).toMatch(/: input,/);
        if (space !== enter) wrong.push(`Space on ${action}: Space ${space}; Enter ${enter}`);
      }
      expect(wrong, `${window}: Space dead on the panel`).toEqual([]);
    });

    it(`${window}: with Space on Reroll, Space on the hand spends a Reroll and picks no card`, { timeout: HAND_MS }, () => {
      const page = handPage(window, ROW.reroll, false);
      const before = page.rerolls();
      expect(before, `${window}: a Reroll to spend`).toBeGreaterThan([].length);
      page.press(SPACE);
      expect(page.rerolls(), `${window}: the Rerolls after Space`).toBeLessThan(before);
      expect(page.core.screen().id, `${window}: the hand stands`).toBe(HAND);
      const other = handPage(window, ROW.reroll, false);
      other.press(ENTER);
      expect(other.rerolls(), `${window}: the Rerolls after Enter`).toBe(before);
    });
  }
});
