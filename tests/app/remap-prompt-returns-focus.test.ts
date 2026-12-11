// WHEN THE CAPTURE PROMPT OF REMAP KEYS CLOSES, THE FOCUS IS BACK ON THE SLOT THAT OPENED IT (the lead's order
// fr7m of Dec 10, 2026, 7:00 PM MT: "go on reading the Settings screens as a player meets them, a failing test
// for each fault").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys. In Remap keys he brings the focus down the
// list to a slot, presses Enter, and at "Press any key, or Esc to cancel" presses the key he wants. The key is
// set, the prompt closes, and the focus stands on `RESET TO DEFAULTS`, the first control of the view. He
// presses Enter to go on: every key he has set is gone, the one he set a moment ago with them. So too after
// Esc, and after Enter on `CANCEL`: the focus is on `RESET TO DEFAULTS`, not on the slot he came from.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.306: "Selecting a slot opens a small prompt over the view, `Press
// any key, or Esc to cancel`, with one `CANCEL` button". l.316: "opening any modal ... moves focus into the
// modal and traps focus inside until closed. ... Closing a modal restores focus to the exact button or grid
// tile that opened it."
// A PICK, MARKED: l.316 names its modals by example and the capture prompt is not among the names; this file
// reads the prompt as one of them (a thing over the view that takes the focus and is closed). UNDO: hold the
// least instead, that the focus after the prompt does not stand on `RESET TO DEFAULTS` (the test `harmless`).
//
// WHY, by reading (the tree of ec052ce0). While the prompt is up the slot takes no press and the focus is
// `CANCEL`, the one live control (src/app/inputs/intents.ts `Focus.peek`); the page stores it at each picture
// (src/app/game.ts: `focus.on` where the pointer does not lead). When the prompt closes `CANCEL` is gone and
// the focus falls to the first control of the screen that is not of the header: `RESET TO DEFAULTS`.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard attached: the
// road to Remap keys as tests/app/remap-key-played.test.ts takes it; the page's reader of the keys and taker;
// the focus told at each picture as the page tells it; the prompt closed each of its three ways.
// NOT HELD HERE: the ring drawn on the page; the controller's list and its buttons; the swap's highlight.
//
// No key of the game is typed: the row is the first the composed list bears, the new key a letter no cap of
// that list bears. What is typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { CONTROL, keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files and walks the list of Remap keys once on one window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
/** The Controls group's tab and the row that opens the view (tests/app/remap-key-played.test.ts has the same). */
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const ENTER = 'Enter', ESCAPE = 'Escape', TAB = 'Tab';

const view = (core: Core): RemapView => core.view() as RemapView;
/** The keys the list on the screen bears, row by row (tests/app/remap-key-played.test.ts has the same). */
const borne = (core: Core): Keys => keysOn(layoutFile(REMAP, core.screen().moment!, core.layout().family).elements);
/** A letter no cap of a list bears, by the keyboard's name of its key. Found, not typed. */
function freeKey(keys: Keys): { cap: string; code: string } {
  const taken = new Set(Object.values(keys).flat());
  const cap = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  const code = cap === undefined ? null : capCode(cap);
  if (cap === undefined || code === null) throw new Error('every letter is on a cap of the list');
  return { cap, code };
}

/** A page on Remap keys with the focus on a slot and its prompt open, as a player by the keys comes to it. */
function listening(window: string) {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen (src/app/game.ts). */
  const picture = (): string | null => focus.on(core.screen(), controls());
  const key = (code: string): string => {
    picture();
    const intent = keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings());
    const took = intent === null ? 'none' : takeIntent(core, focus, controls(), intent);
    picture();
    return took;
  };
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.act(ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, window).toBe(REMAP);
  const own = borne(core);
  const action = Object.keys(own)[0]!;
  const slot = slotControl(action, 0);
  for (let i = 0; i < controls().length && picture() !== slot; i += 1) key(TAB);
  expect(picture(), `${window}: Tab comes to ${slot}`).toBe(slot);
  expect(key(ENTER), `${window}: Enter on ${slot}`).toBe('screen');
  expect(view(core).listening, `${window}: the prompt is up`).toEqual({ action, slot: 0 });
  expect(picture(), `${window}: the focus is in the prompt`).toBe(CONTROL.cancel);
  return { core, key, picture, own, action, slot };
}

describe('when the capture prompt of Remap keys closes, the focus is back on the slot that opened it', () => {
  for (const window of WINDOWS) {
    it(`${window}: closed by Esc`, () => {
      const { core, key, picture, slot } = listening(window);
      expect(key(ESCAPE)).toBe('screen');
      expect(view(core).listening).toBeNull();
      expect(picture(), `${window}: the focus after Esc`).toBe(slot);
    }, TEST_MS);

    it(`${window}: closed by Enter on CANCEL`, () => {
      const { core, key, picture, slot } = listening(window);
      expect(key(ENTER)).toBe('screen');
      expect(view(core).listening).toBeNull();
      expect(picture(), `${window}: the focus after CANCEL`).toBe(slot);
    }, TEST_MS);

    it(`${window}: closed by the key heard, and the Enter after it does not take the key away`, () => {
      const { core, key, picture, own, action, slot } = listening(window);
      const free = freeKey(own);
      expect(key(free.code), `${window}: ${free.cap} is heard`).toBe('screen');
      expect(view(core).listening).toBeNull();
      expect(core.bindings().keyboard?.[action]?.[0], `${window}: ${action} holds ${free.cap}`).toBe(free.cap);
      const after = picture();
      // The Enter a player presses to go on, and Esc for the prompt it opens where the focus is a slot.
      key(ENTER);
      if (view(core).listening !== null) key(ESCAPE);
      expect(core.bindings().keyboard?.[action]?.[0], `${window}: after one more Enter (the focus stood on ${String(after)}) ${action} still holds ${free.cap}`).toBe(free.cap);
      expect(after, `${window}: the focus after the key`).toBe(slot);
    }, TEST_MS);

    it(`${window}: harmless at the least: the focus after the prompt is not on RESET TO DEFAULTS`, () => {
      const { key, picture } = listening(window);
      expect(key(ESCAPE)).toBe('screen');
      expect(picture(), `${window}: the focus after Esc`).not.toBe(CONTROL.reset);
    }, TEST_MS);
  }
});
