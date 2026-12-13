// THE KEY CAPS OF A SCREEN'S FILE READ THE KEYS THE PLAYER SET (row O3174 of the keeper, floor reader 7's find
// and his test tests/app/caps-show-the-bound-key.test.ts; game-plan/GAME-PLAN-settings.md l.308, of Remap keys:
// "Every on-screen prompt, tooltip and teaching caption updates immediately to show the bound key.").
//
// READ: a composed file bears a row's own key on a cap as a letter of the file, and no binder but the Remap
// view's and the hand's four tools' (row O3081, src/ui/binders/level_up.ts `bindToolKeys`) was told the keys.
// HERE: a cap of the keyboard that bears a word the app names for the binder's ground (`RunFacts.keyCaps`:
// said by src/app/core.ts `ui` from src/app/caps-now.ts, which asks the keys' readers) takes the key that
// plays there now what the file's key played. Where the app names none for it (`null`: no key the row holds
// plays it there) the cap is hidden: row O3081's pick (b), for the same reason; to undo, `continue` in place
// of the hiding and the file's letter stands. Left as the file bears them: a word the app does not name (Esc,
// Enter: the plan's fixed keys, l.309), every cap of the controller, and every cap where the fact is absent
// (no key was set, or a file bound by hand with no app behind it).
// CALLED ONCE on a file, on the letters it bears, before any other hand turns a cap's word: a word laid here
// may be another row's own key (two rows that swapped, l.307) and must not be read again.
// CALLED BY the binders of the Settings, the Pause and its prompts (`page`), the first ride's caption (`ride`)
// and the hand and its Banish prompt (`hand`). OWED, not this row's: the tabs' and the turn's caps of the
// screens of the menus (the store, the outfitter, the loadout, the stable and the prompts over them), whose
// binders call nothing here yet; whether a key of more marks than one fits a square cap (row O3081's OWED,
// tests/app/hand-cap-key-roads.test.ts).
import { each } from './bind';
import type { RunUi } from './flow';
import type { LayoutElement } from './layouts';
import type { RunUiFacts } from './run-moments';

/** The grounds of the keys' readers on which a cap is read (src/app/inputs/keyboard.ts `KeyGround`, but for the slot that listens: the Remap view lays its own caps). */
export const CAP_GROUNDS = ['ride', 'hand', 'page'] as const;
export type CapGround = (typeof CAP_GROUNDS)[number];
/** By ground, the word of each key a row has with nothing set that plays there, beside the key that plays the same there now; null where none does. */
export type KeyCaps = Readonly<Record<CapGround, Readonly<Record<string, string | null>>>>;
/** The beginning of the parts of the keyboard's caps (src/ui/tail-plates.json `caps`: "a key of the keyboard"; the other is the controller's). */
const KEYS_CAP = 'key.';

/** The caps of the keyboard in a file take the keys the app names for the ground the file's screen is read on. */
export function bindKeyCaps(elements: LayoutElement[], ui: RunUi, ground: CapGround): void {
  const words = (ui as RunUiFacts).keyCaps?.[ground];
  if (words === undefined) return;
  for (const cap of each(elements)) {
    if (cap.part?.startsWith(KEYS_CAP) !== true || cap.text === undefined) continue;
    const now = Object.hasOwn(words, cap.text) ? words[cap.text] : undefined;
    if (now === undefined) continue;
    if (now === null) cap.hidden = true; else cap.text = now;
  }
}
