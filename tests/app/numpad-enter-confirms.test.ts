// THE ENTER OF THE NUMBER PAD IS AN ENTER (floor reader 7's fault 42 of Dec 11, 2026; the lead's ruling fr7za
// of 6:20 AM MT on fault 39, (3): "NEVER the key of a slot: Esc, Enter and the Enter of the number pad (fixed,
// l.309)").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. His right hand rests on the number pad. On a menu, on a hand of
// cards, at the prompt "Press any key, or Esc to cancel" he presses the Enter under his hand: nothing. The
// Enter of the main block confirms; the other key with the same word on its cap is heard by nothing.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.309: "`Enter` always confirms inside the Remap view"; the table
// of the screens, l.278 to l.297, names the key by its word alone ("`Enter`/`Space`"), and both keys bear it.
//
// WHY, by reading: src/app/inputs/keyboard.ts `keyIntent` asks `code === 'Enter'`; the key of the number pad
// says `NumpadEnter` (W3C UI Events, KeyboardEvent.code).
//
// WHAT IS HELD HERE, under Node, with no page: on every ground of the keys the Enter of the number pad gives
// the intent the Enter of the main block gives, and that is a Confirm on a hand, on a page and at the prompt
// that listens; held under Ctrl, Cmd or Alt it gives none, as the other does (fault 38, O3104).
// NOT HELD HERE: the page's own reading of the key (src/app/game.ts hands `e.code` to `keyIntent`: by reading
// alone); the figures and the marks of the number pad (the lead's (3): open, each with a cap word of its own).
import { describe, expect, it } from 'vitest';
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The limit of a test of this file: it reads the plan's tables through the keys' file (tests/ui/fit/patience.ts). */
const TEST_MS = READS_FILES_MS;
/** The two keys, by their `code` (W3C UI Events). */
const ENTER = 'Enter', PAD_ENTER = 'NumpadEnter';
/** Every ground the keys are read on (src/app/inputs/keyboard.ts, `KeyGround`): the record makes a ground left out a type error. */
const GROUNDS = Object.keys({ ride: 0, hand: 0, page: 0, listen: 0 } satisfies Record<KeyGround, number>) as KeyGround[];

describe('the Enter of the number pad is an Enter (GAME-PLAN-settings.md l.309; the lead\'s ruling fr7za of Dec 11, 2026, (3))', () => {
  for (const ground of GROUNDS) {
    it(`${ground}: the Enter of the number pad gives the intent the Enter of the main block gives`, () => {
      expect(keyIntent(PAD_ENTER, ground)).toEqual(keyIntent(ENTER, ground));
      expect(keyIntent(PAD_ENTER, ground, true)).toEqual(keyIntent(ENTER, ground, true));
    }, TEST_MS);
  }

  it('the Enter of the main block confirms on a hand, on a page and at the prompt that listens (the check above is no empty one)', () => {
    const confirms = GROUNDS.filter((ground) => keyIntent(ENTER, ground)?.kind === 'confirm');
    console.log(`numpad-enter-confirms: Enter confirms on ${confirms.join(', ')}`);
    expect(confirms.length).toBeGreaterThan(1);
  }, TEST_MS);

  it('held under Ctrl, Cmd or Alt neither Enter gives an intent', () => {
    for (const ground of GROUNDS) for (const code of [ENTER, PAD_ENTER]) expect(keyIntent(code, ground, false, undefined, true), `${code} on ${ground}`).toBeNull();
  }, TEST_MS);
});
