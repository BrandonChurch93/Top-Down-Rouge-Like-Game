// A KEY THE PROMPT DOES NOT TAKE IS HANDED ON AS A REFUSAL, NOT DROPPED (the keys' half of the lead's ruling
// fr7za of Dec 11, 2026, 6:20 AM MT, (4), on floor reader 7's fault 39, O3109: "A KEY THE PROMPT DOES NOT TAKE
// IS NOT MET WITH SILENCE: the prompt stays open and answers at once in a manner a player sees ... YOUR HALF:
// your file hands the view a refusal of its own kind for such a key, behind a failing test. THE VIEWS HALF is
// a row at the keeper for the owner of the Remap view" (O3117)).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On Remap keys he picks a slot; the prompt says "Press any key, or
// Esc to cancel". He presses Shift, Ctrl, CapsLock, the minus, Backspace or a key of the number pad: nothing.
// The prompt stays, the slot keeps its key, and nothing tells him the key was heard and is not a slot's.
//
// WHY, by reading: src/app/inputs/keyboard.ts `keyIntent`, on the ground `listen`, gives no intent for a key
// whose cap it knows no word of, so the view is told nothing and can answer nothing.
//
// WHAT IS HELD HERE, under Node, with no page:
//   1. at the prompt that listens, each key of the lists below that no slot takes (its cap has no word,
//      `codeCap`) gives the intent `{ kind: 'refused' }`: Shift, Ctrl, Alt and the Cmd or Windows key alone
//      (pressed alone a page says Ctrl, Cmd or Alt is held: the key is still the one refused), CapsLock, the
//      minus, and the keys of the editing block, the locks and the number pad. A key of them that later gets
//      a cap word of its own (the lead's (3)) leaves the list by itself.
//   2. GREEN TODAY, the meanings kept: Esc backs out, the two Enters confirm, Tab moves the focus, a key a
//      slot takes is heard with its cap; the F keys give no intent (PICK, under); another key held under
//      Ctrl, Cmd or Alt gives none (fault 38, O3104); a key with no code gives none; and off the prompt, on a
//      ride, a hand and a page, no key of the lists is refused.
// SPACE IS NOT ASKED HERE: the lead's correction fr7zc of Dec 11, 2026, 6:33 AM MT opens it to a slot; its own
// test holds it.
// PICK, MARKED: THE F KEYS STAY WITH NO INTENT, and PrintScreen with them. The lead's (3) counts the first
// among the keys no slot takes, "the F keys, which are the browsers"; the page prevents the default of every
// key that gives an intent (src/app/game.ts `onKeyDown`), so a refusal for F5 or F11 would take the key from
// the browser while the prompt stands; PrintScreen is the system's the same way. UNDO: the F keys and
// PrintScreen into the first list and out of the second.
// NOT HELD HERE: what the view shows for a refusal (O3117); what `takeIntent` and the page do with the kind
// (the app builder's); the controller's prompt (src/app/inputs/gamepad.ts, his).
//
// Typed here: the keyboard's own names of keys (W3C UI Events, KeyboardEvent.code), no key of the game.
import { describe, expect, it } from 'vitest';
import { codeCap, keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The limit of a test of this file: it reads the plan's tables through the keys' file (tests/ui/fit/patience.ts). */
const TEST_MS = READS_FILES_MS;
const LISTEN: KeyGround = 'listen';
/** The grounds off the prompt (src/app/inputs/keyboard.ts, `KeyGround`): the record makes a ground left out a type error. */
const OFF_PROMPT = (Object.keys({ ride: 0, hand: 0, page: 0, listen: 0 } satisfies Record<KeyGround, number>) as KeyGround[]).filter((ground) => ground !== LISTEN);
/** The refusal, as the keys' file hands it on. */
const REFUSED = { kind: 'refused' };

/** The keys held with another, each side. Pressed alone, the page says of Ctrl, Cmd and Alt that one is held. */
const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta'].flatMap((name) => [`${name}Left`, `${name}Right`]);
/** The figures of the number pad: as many as a hand has fingers. */
const PAD_FIGURES = Array.from({ length: '0123456789'.length }, (_, n) => `Numpad${n}`);
/** Keys of a full keyboard beside the letters, the figures and the marks; the ones a slot takes today or later are sifted out below. */
const OTHERS = [
  'CapsLock', 'Minus', 'Backspace', 'Delete', 'Home', 'End', 'Insert', 'NumLock', 'ScrollLock', 'Pause', 'ContextMenu', 'IntlBackslash',
  ...PAD_FIGURES, 'NumpadAdd', 'NumpadSubtract', 'NumpadMultiply', 'NumpadDivide', 'NumpadDecimal',
];
/** The keys of the two lists no slot takes: a key whose cap has no word. */
const NOT_TAKEN = [...MODIFIERS, ...OTHERS].filter((code) => codeCap(code) === null);
/** The F keys of a keyboard, twelve on most, by their names, and the key that takes a picture of the screen: the browser's and the system's. */
const F_KEYS = [...Array.from({ length: 'F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12'.split(' ').length }, (_, n) => `F${n + 1}`), 'PrintScreen'];
/** Keys a slot takes: a letter, a figure, a mark and an arrow. */
const TAKEN = ['KeyG', 'Digit7', 'BracketLeft', 'ArrowUp'];

describe('a key the prompt does not take is handed on as a refusal (the lead\'s ruling fr7za of Dec 11, 2026, (4); O3109)', () => {
  it('there are keys no slot takes, and the modifiers are among them', () => {
    console.log(`remap-refuses-a-key-not-taken: no slot takes ${NOT_TAKEN.join(' ')}`);
    expect(NOT_TAKEN.length).toBeGreaterThan(MODIFIERS.length);
    for (const code of MODIFIERS) expect(NOT_TAKEN, code).toContain(code);
  }, TEST_MS);

  it('at the prompt each key no slot takes gives a refusal', () => {
    const silent = NOT_TAKEN.filter((code) => keyIntent(code, LISTEN) === null);
    expect(silent, 'the keys met with silence').toEqual([]);
    for (const code of NOT_TAKEN) expect(keyIntent(code, LISTEN), code).toEqual(REFUSED);
  }, TEST_MS);

  it('at the prompt a modifier pressed alone, which the page tells as held, gives a refusal', () => {
    const silent = MODIFIERS.filter((code) => keyIntent(code, LISTEN, false, undefined, true) === null);
    expect(silent, 'the modifiers met with silence').toEqual([]);
    for (const code of MODIFIERS) expect(keyIntent(code, LISTEN, false, undefined, true), code).toEqual(REFUSED);
  }, TEST_MS);

  it('the meanings kept at the prompt: Esc, the two Enters, Tab, and a key a slot takes', () => {
    expect(keyIntent('Escape', LISTEN)).toEqual({ kind: 'back' });
    for (const code of ['Enter', 'NumpadEnter']) expect(keyIntent(code, LISTEN), code).toEqual({ kind: 'confirm' });
    expect(keyIntent('Tab', LISTEN)?.kind).toBe('focus');
    for (const code of TAKEN) expect(keyIntent(code, LISTEN), code).toEqual({ kind: 'heard', key: codeCap(code) });
  }, TEST_MS);

  it('the browser\'s own: an F key gives no intent at the prompt, nor another key held under Ctrl, Cmd or Alt, nor a key with no code', () => {
    for (const code of F_KEYS) expect(keyIntent(code, LISTEN), code).toBeNull();
    for (const code of [...TAKEN, ...OTHERS, ...F_KEYS]) expect(keyIntent(code, LISTEN, false, undefined, true), `${code}, held`).toBeNull();
    for (const code of ['', 'Unidentified']) expect(keyIntent(code, LISTEN), `the code "${code}"`).toBeNull();
  }, TEST_MS);

  it('off the prompt no key of the lists is refused', () => {
    for (const ground of OFF_PROMPT) for (const code of [...MODIFIERS, ...OTHERS, ...F_KEYS]) {
      expect(keyIntent(code, ground) ?? {}, `${code} on ${ground}`).not.toEqual(REFUSED);
      expect(keyIntent(code, ground, false, undefined, true), `${code} on ${ground}, held`).toBeNull();
    }
  }, TEST_MS);
});
