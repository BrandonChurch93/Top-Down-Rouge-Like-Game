// THE WORD A KEY CAP BEARS NOW (row O3174 of the keeper, floor reader 7's find and his test
// tests/app/caps-show-the-bound-key.test.ts; game-plan/GAME-PLAN-settings.md l.308, of Remap keys: "Every
// on-screen prompt, tooltip and teaching caption updates immediately to show the bound key.").
//
// READ: a composed file bears a row's own key on a cap as a letter of the file (the tabs' `Q` and `E` on the
// rails of the Settings and the Pause, `W` `A` `S` `D` on the first ride's caption, `1` `2` `3` on the hand's
// cards), and no file says which row a cap is drawn for. Row O3081 laid the keys the core holds on the hand's
// four tools by the words of their buttons (`RunFacts.toolKeys`); these caps stand on no such word.
//
// HERE: for each ground of the keys' readers (src/ui/key-caps.ts `CAP_GROUNDS`), the word of each key a row
// has with nothing set (./inputs/keyboard `ownKeys`) that plays something there, beside the key that plays
// there now what that key played. NO LIST OF THE ROWS OF A GROUND IS WRITTEN HERE: the readers themselves are
// asked (./inputs/keyboard `keyIntent`, `KeySteer`), so a cap says what the keys do and a row that moves to
// another ground in that file moves here with it. `S` is two rows' own key (Move Down on the ride, Skip on a
// hand): each ground takes the row whose key plays there.
// PICK (a) (the plan gives a row two slots and a file gives it one cap): the key of the slot whose own key the
// cap bears, where it plays the same; else the first key of the row that does. UNDO: `held[slot]` out of `now`.
// PICK (b) (no key the row holds plays there what its own key played: both slots empty, or the key heard on
// that ground by a row asked before it): null, and the binder hides the cap (src/ui/key-caps.ts), as row
// O3081's pick (b) hides a tool's. A cap that named a key which plays nothing would be the other reading.
// UNDO: `continue` there in place of the hiding, and the file's letter stands.
// NOT HERE: Esc, the key the plan holds fixed (l.309; the lead's ruling fr7zh of Dec 11, 2026, 8:07 AM MT:
// "not a slot a player sets"): its caps stay as their files bear them. The controller's caps (./inputs/gamepad).
// Pure: no page, no clock. The last answer is kept by the keys it was asked for, so a frame asks the readers
// nothing while the keys stand as they were.
import type { Keys } from '../ui/binders/remap_keys';
import { CAP_GROUNDS } from '../ui/key-caps';
import type { CapGround, KeyCaps } from '../ui/key-caps';
import type { Intent } from './inputs/intents';
import { KeySteer, capCode, codeCap, keyIntent, ownKeys } from './inputs/keyboard';

/** The ground on which a key that says no intent may steer (./inputs/keyboard `KeySteer`). */
const RIDE: CapGround = 'ride';
/** The cap of Esc: the fixed key, no slot a player sets. */
const FIXED = codeCap('Escape');
/** What a row's intent bears beside its deed where its key is a screen's own too (./inputs/intents `Intent`: Space, an arrow): no part of what the key plays. */
const MARKS: readonly (keyof Intent)[] = ['confirms', 'moves'];

/** What the key of a cap's word plays on a ground with the keys given (none given: every row's own): its deed as one word, or the way it steers on the ride; null where it plays nothing. */
function played(word: string, ground: CapGround, keys: Keys | undefined): string | null {
  const code = capCode(word);
  if (code === null) return null;
  const bindings = keys === undefined ? undefined : { keyboard: keys };
  const intent = keyIntent(code, ground, false, bindings);
  if (intent !== null) return JSON.stringify(Object.fromEntries(Object.entries(intent).filter(([part]) => !(MARKS as readonly string[]).includes(part))));
  if (ground !== RIDE) return null;
  const steer = new KeySteer();
  return steer.press(code, bindings) ? JSON.stringify(steer.steer()) : null;
}

/** The caps' words on one ground: each row's own key that plays there, with the key of that row that plays the same now; null where none does. */
function capsOn(ground: CapGround, own: Keys, keys: Keys): Record<string, string | null> {
  const words: Record<string, string | null> = {};
  for (const [row, slots] of Object.entries(own)) {
    slots.forEach((word, slot) => {
      if (word === null || word === FIXED) return;
      const was = played(word, ground, undefined);
      // A word some row before this one gave its key keeps it (`S`: the row of the ground, whichever is asked first).
      if (was === null || (words[word] ?? null) !== null) return;
      const held = keys[row] ?? slots;
      const now = [held[slot] ?? null, ...held].find((key) => key !== null && played(key, ground, keys) === was);
      words[word] = now ?? null;
    });
  }
  return words;
}

/** The last answer, with the keys it was asked for. */
let last: { keys: Keys; caps: KeyCaps } | null = null;
/** The word each key cap bears now, by ground, for the keys the app holds of the keyboard; nothing where it holds none (no key was set: every cap keeps its file's letter). */
export function capsNow(keys: Keys | undefined): KeyCaps | undefined {
  if (keys === undefined) return undefined;
  if (last === null || last.keys !== keys) {
    const own = ownKeys();
    last = { keys, caps: Object.fromEntries(CAP_GROUNDS.map((ground) => [ground, capsOn(ground, own, keys)])) as KeyCaps };
  }
  return last.caps;
}
