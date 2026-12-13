// "PRESS ANY KEY" HEARS NO KEY THAT BEARS A MARK (floor reader 7's fault 39 of Dec 11, 2026; found by walking
// Remap keys as a player meets it, under Node).
//
// WHAT A PLAYER MEETS. On Remap keys he picks a slot; the prompt says "Press any key, or Esc to cancel". He
// presses the comma, the full stop, the slash, the semicolon, the quote, the backslash, the minus, the equals
// or the backquote: nothing. The prompt stays, the slot keeps its key, and no word says why. MEASURED Dec 11,
// 2026, 5:49 AM MT on the window `wide` (a scratch walk in no sha): each of the nine gives no intent while the
// slot listens; a letter, a figure, `[`, PageUp and an arrow are each taken. The same walk measured the same
// silence for the number pad (Numpad4, Numpad8, NumpadEnter), Shift, Ctrl, Alt, CapsLock, Backspace, Delete,
// Home, End, Insert, F1 and F5: THOSE ARE NOT HELD HERE, the lead is asked which of them a slot may take.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.306: "Selecting a slot opens a small prompt over the view, `Press
// any key, or Esc to cancel`"; l.301: the file "owns the allowlist of rebindable keys and buttons and the fixed
// safety bindings", and writes the fixed ones alone (l.309: Esc cancels, Enter confirms): no line of it takes a
// key that bears a mark away from a slot. The plan's own default map gives two such keys to rows, `[` and `]`
// (l.295), and both are heard.
//
// THE CAUSE, by reading: src/app/inputs/keyboard.ts `codeCap` knows the word of a cap for a letter, a figure
// and the twelve keys of `NAMED_KEYS`; `keyIntent` on the ground `listen` hands no slot a key whose cap it
// knows no word of ("the prompt stays": a PICK written there).
//
// WHAT IS HELD: on every window, with the first slot of the first row listening, each of the nine keys is the
// slot's: the press is taken, the prompt closes, and the slot bears a cap that reads back to that same key
// (`capCode`), whatever its word. The control: a letter no cap of the list bears is taken the same way, and Esc
// closes the prompt with nothing set.
// No key of the game is typed: the row is the first the composed list bears. What is typed is the keyboard's
// own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { keysOn, slotControl } from '../../src/ui/binders/remap_keys';
import type { Keys, RemapView } from '../../src/ui/binders/remap_keys';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files and opens Remap keys a few times on one window; it rides nothing. */
const MARK_KEYS_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const REMAP = 'remap_keys';
const CONTROLS = 'menu.settings.group_controls';
const ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === REMAP)![0];
const ESCAPE = 'Escape';
/** The keys of the main block that bear a mark and no letter or figure, beside `[` and `]`, which the plan's own map uses (l.295). */
// THE MINUS IS OUT OF THE LIST SINCE THE CURE (the red held nine): its mark is the word the composed empty cap
// bears, so a slot holding it would read as a slot holding nothing (measured Dec 11, 2026, 5:55 AM MT, wide and
// ipad: the same word in the same colour, size and weight). It stays silent at the prompt: the lead's to rule.
const MARK_KEYS = ['Comma', 'Period', 'Slash', 'Semicolon', 'Quote', 'Backslash', 'Equal', 'Backquote'] as const;

const view = (core: Core): RemapView => core.view() as RemapView;
/** The keys the list on the screen bears, row by row: the defaults. */
const borne = (core: Core): Keys => keysOn(layoutFile(REMAP, core.screen().moment!, core.layout().family).elements);
/** A letter no cap of a list bears, by the keyboard's name of its key. Found, not typed. */
function freeLetter(keys: Keys): string {
  const taken = new Set(Object.values(keys).flat());
  const cap = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((letter) => !taken.has(letter));
  const code = cap === undefined ? null : capCode(cap);
  if (code === null) throw new Error('every letter is on a cap of the list');
  return code;
}

/** A page on Remap keys with the first slot of the first row listening, by the keyboard's list. */
function listening(window: string): { core: Core; action: string; row: readonly (string | null)[] } {
  const core = makeCore(window);
  core.setAttached({ keyboard: true });
  expect(core.act(SETTINGS), `${window}: the gear`).toBe('screen');
  expect(core.act(CONTROLS), `${window}: the Controls tab`).toBe('screen');
  expect(core.act(ROW), `${window}: the row REMAP KEYS`).toBe('screen');
  expect(core.screen().id, window).toBe(REMAP);
  const own = borne(core);
  const action = Object.keys(own)[0]!;
  expect(core.act(slotControl(action, 0)), `${window}: the slot`).toBe('screen');
  expect(view(core).listening, `${window}: the prompt is up`).toEqual({ action, slot: 0 });
  return { core, action, row: own[action]! };
}
/** A fresh press of a key while the slot listens, as the page takes it (src/app/game.ts: the ground is `listen`). */
function key(core: Core, code: string): Taken {
  const intent = keyIntent(code, 'listen');
  return intent === null ? 'none' : takeIntent(core, new Focus(), composed(core).controls, intent);
}
/** The slot's cap after the press: what the view shows on it. */
const capOn = (core: Core, action: string, row: readonly (string | null)[]): string | null => (view(core).keys.keyboard?.[action] ?? row)[0] ?? null;

describe('at "Press any key" a key that bears a mark is heard', () => {
  for (const window of WINDOWS) {
    it(`${window}: a letter no cap bears is the slot's, and Esc closes the prompt with nothing set (the control)`, { timeout: MARK_KEYS_MS }, () => {
      const a = listening(window);
      const letter = freeLetter(borne(a.core));
      expect(key(a.core, letter), `${window}: ${letter}`).toBe('screen');
      expect(view(a.core).listening, `${window}: the prompt after ${letter}`).toBeNull();
      expect(capCode(capOn(a.core, a.action, a.row) ?? ''), `${window}: the slot's cap reads back to ${letter}`).toBe(letter);
      const b = listening(window);
      key(b.core, ESCAPE);
      expect(view(b.core).listening, `${window}: the prompt after Esc`).toBeNull();
      expect(capOn(b.core, b.action, b.row), `${window}: Esc sets nothing`).toBe(b.row[0]);
    });

    it(`${window}: each of the keys held that bear a mark is the slot's: the prompt closes and the slot's cap reads back to that key`, { timeout: MARK_KEYS_MS }, () => {
      const silent: string[] = [];
      for (const code of MARK_KEYS) {
        const { core, action, row } = listening(window);
        const took = key(core, code);
        const cap = capOn(core, action, row);
        if (took !== 'screen' || view(core).listening !== null || capCode(cap ?? '') !== code) silent.push(`${code}: the press ${took}, the prompt ${view(core).listening === null ? 'closed' : 'still up'}, the slot bears ${JSON.stringify(cap)}`);
      }
      expect(silent, `${window}: the keys the prompt did not hear`).toEqual([]);
    });
  }
});
