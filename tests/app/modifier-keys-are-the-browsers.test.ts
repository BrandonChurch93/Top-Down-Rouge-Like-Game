// A KEY PRESSED WITH CTRL, CMD OR ALT HELD IS THE BROWSER'S, NOT THE GAME'S: THE KEYS' HALF
// (floor reader 7's fault 38 of Dec 11, 2026; found by reading src/app/game.ts `onKeyDown`, measured on a page).
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.147 (I4): "A top-level browser Back command outside the app
// remains the browser's own action." The browser's Back command is Alt and the left arrow (Windows, Linux) and
// Cmd and `[` (Mac). No line of the plan gives the game a key pressed with Ctrl, Cmd or Alt: every key of
// game-plan/GAME-PLAN-settings.md l.256 to l.295 is a bare key, and Shift is named with Tab alone (l.281).
//
// WHAT A PLAYER MEETS, MEASURED Dec 11, 2026, 5:28 AM MT on a built page (the build of 563078d2 in RAM, the
// window `wide`, Chromium 159.0.8154.6, the browser's own keyboard, a listener hung on the window after the
// game's; a scratch probe in no sha):
//   the hand, Ctrl and R (reload)        the three cards were dealt anew (a Reroll spent), the default prevented
//   the hand, Cmd and R, Ctrl and 1      the default prevented
//   the Title, Alt and the left arrow    the focus stepped (the gear to RIDE), the default prevented
//   the Title, Cmd and `[`               the default prevented
//   the Title, Ctrl and G                Settings opened, the default prevented
//   the ride, Ctrl and P (print)         the ride paused, the default prevented
// So the browser's command is not done and a move of the game is made in its place, one of them at a cost.
//
// THE CAUSE, in two files. src/app/game.ts `onKeyDown` (the screens app builder's) asks `keyIntent` with the
// key's code and Shift alone and prevents the default of every key that gave an intent; no line of src reads
// `ctrlKey`, `metaKey` or `altKey`. src/app/inputs/keyboard.ts `keyIntent` (this half) has no word for them.
//
// WHAT IS HELD HERE, of `keyIntent` alone, with no page: told that Ctrl, Cmd or Alt is held, it gives no intent
// on any ground, for every key that gives one bare and for a key the player set on a row; Shift is no such
// key; the keys that steer are held as before (a hand that rests on Ctrl does not stop the mount: PICK, with
// its undo at the cure). THE PAGE'S HALF IS NOT HELD HERE and is not this file's to hold: the page must tell
// `keyIntent` of the three and must not prevent the default of a key that gave no intent and steers nothing
// (src/app/game.ts; no test under Node stands a page up, and a page check needs a build).
import { describe, expect, it } from 'vitest';
import { KeySteer, ROW, keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import type { Intent } from '../../src/app/inputs/intents';
import type { Bindings } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';

/** This file's own named time limit: it reads the plan's tables once and runs no ride. */
const MODIFIER_KEYS_MS = READS_FILES_MS;

/**
 * `keyIntent` as the page is to ask it: the fifth word says a key was pressed with Ctrl, Cmd or Alt held.
 * A call of fewer words is a call of more, so this stands before the cure and after it.
 */
const ask = keyIntent as (code: string, ground: KeyGround, shift?: boolean, bindings?: Bindings, held?: boolean) => Intent | null;

const GROUNDS: readonly KeyGround[] = ['ride', 'hand', 'page', 'listen'];
/** The keys of a keyboard by the names the browser gives them (W3C UI Events, KeyboardEvent.code): the letters, the figures and the named keys. */
const LETTERS = Array.from({ length: 26 }, (_, n) => `Key${String.fromCharCode('A'.charCodeAt(0) + n)}`);
const FIGURES = Array.from({ length: 10 }, (_, n) => `Digit${n}`);
const NAMED = ['Escape', 'Enter', 'Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'BracketLeft', 'BracketRight', 'PageUp', 'PageDown'];
const CODES = [...LETTERS, ...FIGURES, ...NAMED];

/** What a player meets, each with the browser's command it stands on. */
const MET: readonly { ground: KeyGround; code: string; bare: Intent['kind']; says: string }[] = [
  { ground: 'hand', code: 'KeyR', bare: 'reroll', says: 'Ctrl or Cmd and R reloads the page' },
  { ground: 'hand', code: 'KeyS', bare: 'skip', says: 'Ctrl or Cmd and S saves the page' },
  { ground: 'hand', code: 'Digit1', bare: 'quick', says: 'Ctrl or Cmd and 1 is the browser\'s first tab' },
  { ground: 'page', code: 'ArrowLeft', bare: 'focus', says: 'Alt and the left arrow is the browser\'s Back (l.147)' },
  { ground: 'page', code: 'BracketLeft', bare: 'turn', says: 'Cmd and [ is the browser\'s Back (l.147)' },
  { ground: 'page', code: 'KeyG', bare: 'settings', says: 'Ctrl or Cmd and G finds the next' },
  { ground: 'ride', code: 'KeyP', bare: 'pause', says: 'Ctrl or Cmd and P prints the page' },
];

describe('a key pressed with Ctrl, Cmd or Alt held is the browser\'s: the keys\' half', () => {
  it('bare, each of the keys a player meets says what the plan gives it (the control)', { timeout: MODIFIER_KEYS_MS }, () => {
    for (const met of MET) expect(ask(met.code, met.ground)?.kind, `${met.ground}, ${met.code} bare`).toBe(met.bare);
    for (const ground of GROUNDS) expect(CODES.filter((code) => ask(code, ground) !== null).length, `${ground}: the keys that give an intent bare`).toBeGreaterThan(0);
  });

  for (const met of MET) {
    it(`${met.ground}, ${met.code} with Ctrl, Cmd or Alt held gives no intent (${met.says})`, { timeout: MODIFIER_KEYS_MS }, () => {
      expect(ask(met.code, met.ground, false, undefined, true)).toBeNull();
    });
  }

  it('on every ground, every key that gives an intent bare gives none with Ctrl, Cmd or Alt held, with Shift or without', { timeout: MODIFIER_KEYS_MS }, () => {
    const taken: string[] = [];
    for (const ground of GROUNDS) for (const code of CODES) for (const shift of [false, true]) {
      if (ask(code, ground, shift) === null) continue;
      const got = ask(code, ground, shift, undefined, true);
      if (got !== null) taken.push(`${ground} ${shift ? 'Shift+' : ''}${code}: ${got.kind}`);
    }
    expect(taken, 'the keys taken as the game\'s').toEqual([]);
  });

  it('a key the player set on a row is the browser\'s too with one of the three held', { timeout: MODIFIER_KEYS_MS }, () => {
    const set: Bindings = { keyboard: { [ROW.reroll]: ['T', null] } };
    expect(ask('KeyT', 'hand', false, set)?.kind, 'T set on Reroll, bare').toBe('reroll');
    expect(ask('KeyR', 'hand', false, set), 'R, the row\'s own key, once T is set in its place').toBeNull();
    expect(ask('KeyT', 'hand', false, set, true)).toBeNull();
  });

  it('Shift is none of the three: Shift and Tab steps the focus back, as the plan gives it (the control)', { timeout: MODIFIER_KEYS_MS }, () => {
    // Tab's own word on its step (`tab`, the list's order kept on a grid: the keeper's row O3024) rides with it.
    expect(ask('Tab', 'page', true)).toEqual({ kind: 'focus', step: -1, tab: true });
    expect(ask('Tab', 'page', true, undefined, false)).toEqual({ kind: 'focus', step: -1, tab: true });
    expect(ask('KeyR', 'hand', false, undefined, false)).toEqual({ kind: 'reroll' });
  });

  it('the keys that steer are held as before: the steering is not asked of the three (the control)', { timeout: MODIFIER_KEYS_MS }, () => {
    const keys = new KeySteer();
    expect(keys.press('KeyD')).toBe(true);
    expect(keys.steer().x).toBeGreaterThan(0);
  });
});
