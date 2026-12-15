// THE LOCK TIP OF A LOCKED DOOR OF MAIN LEAVES WHEN THE FOCUS MOVES OFF ITS DOOR.
//
// Floor reader 7, Dec 11, 2026. MEASURED under Node at the app's line 9fa3fcf9 (walk 284, wide window and
// upright phone, no ride saved, the keys in hand): Confirm on the locked Stable opens its lock tip (the
// moment `locked_row_tooltip`, the line of what opens the Stable); the arrow then carries the focus to the
// Codex, and the Stable's line still stands, under a focus that is on the Codex; so too from the Codex's tip to
// the control after it. A player reads the wrong door's condition beside the door in focus; on the upright
// phone the line is a notice plate over the controls with no door at its side at all.
//
// THE PLAN.
//   * The composed proposal of `early_locked`, in every file of src/packs/layouts/main_menu (its note, quoted by
//     the binder itself at `press`, src/ui/binders/main_menu.ts): "its lock line is in the tooltip that opens
//     when it is selected (LR243), one at a time" and "Any tap, on the tooltip too, or a move of the focus
//     puts it away; a tap on it presses nothing under it".
//   * game-plan/GAME-PLAN-exact-rules.md l.145 (I3): "Show Codex locked with the first boss kill condition and
//     Stable locked with the first mutation condition until earned."
//   * game-plan/SCREENS-menus.md l.587: a lock `tooltip` "closes on the next tap or by Back, Escape or B and
//     restores focus to its row (LR243)".
//
// AS BUILT, READ. src/app/inputs/intents.ts, the intent `focus`: `focus.move(screen, controls, intent.step)`
// and no word to the core; the tip is the view's (`MainView.tip`) and the binder's `press` alone lays it and
// puts it away. The same line stands on main c8fa7029 (l.194 of that file, READ by the API; NOT RUN there).
//
// WHAT THIS HOLDS: with a door's tip open, one move of the focus by the keys (the arrows, Tab) or by the
// controller's D-pad leaves no tip on Main: the view holds none and the words drawn are those drawn before the
// tip opened. THE TAKER IS THE APP BUILDER'S (the intents and the core are his; the binder's owner he names).
// No word and no number of the game is typed here: the doors, the keys of the controller and the windows are
// read from the game's own files.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { EARNED, doorKey } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time one test of this file may take: it composes Main from its files a few times. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAIN = 'menu.title.main_menu';
const SCREEN = 'main_menu';
const KEY = { next: 'ArrowDown', confirm: 'Enter' } as const;
/** The moves of the focus a player has on Main: by the keys, and by the controller's D-pad. */
const KEY_MOVES: readonly { name: string; code: string; shift: boolean }[] = [
  { name: 'the Down arrow', code: 'ArrowDown', shift: false },
  { name: 'the Up arrow', code: 'ArrowUp', shift: false },
  { name: 'Tab', code: 'Tab', shift: false },
  { name: 'Shift and Tab', code: 'Tab', shift: true },
];
const PAD_MOVES: readonly { name: string; button: number }[] = [
  { name: 'the D-pad down', button: PAD.down },
  { name: 'the D-pad up', button: PAD.up },
];
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A player with nothing earned and no ride saved, on Main, the keys and a controller in hand. */
function onMain(window: string) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  const focus = new Focus();
  const reader = new PadReader();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.on(core.screen(), controls());
  const key = (code: string, shift = false) => { on(); const took = takeIntent(core, focus, controls(), keyIntent(code, 'page', shift, core.bindings())!); on(); return took; };
  /** A fresh press of a button of the controller, as the page reads it: at rest first, then down, then at rest. */
  const button = (index: number) => {
    on();
    const read = (pad: PadLike) => reader.read(pad, false, tabbed(core.screen().id), core.bindings(), false);
    read(padOf());
    const took = read(padOf([index])).intents.map((intent) => takeIntent(core, focus, controls(), intent));
    read(padOf());
    on();
    return took;
  };
  const to = (id: string): boolean => {
    for (let i = 0; i <= controls().length && on() !== id; i += 1) key(KEY.next);
    return on() === id;
  };
  const words = (): string[] => composed(core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  const tip = () => (core.view() as MainView).tip;
  expect(to(MAIN), `${window}: the keys reach ${MAIN}`).toBe(true);
  expect(key(KEY.confirm), `${window}: ${MAIN}`).toBe('screen');
  expect(core.screen().id, `${window}: Main stands`).toBe(SCREEN);
  return { core, key, button, on, to, words, tip };
}

describe('the lock tip of a locked door of Main leaves when the focus moves off its door', () => {
  for (const window of WINDOWS) for (const door of EARNED) {
    const id = doorKey(door);
    /** Main with the tip of `door` open by Confirm, the focus on the door; the words drawn before it opened. */
    const tipped = () => {
      const at = onMain(window);
      const plain = at.words();
      expect(at.to(id), `${window}: the keys reach ${id}`).toBe(true);
      // The tip is opened by Confirm where the focus alone has not opened it (the lead's ruling fr7r6 (c) of
      // 6:05 PM MT, Dec 11: "the tip opens on focus and closes when the focus leaves", ONE cure with this row;
      // tests/app/main-lock-tip-opens-on-focus.test.ts holds that half). A Confirm on a door whose tip stands
      // open closes it (the binder's `press`), so it is not pressed twice here.
      if (at.tip() !== door) expect(at.key(KEY.confirm), `${window}: Confirm on the locked ${door}`).toBe('screen');
      expect(at.tip(), `${window}: the tip of the ${door} is open`).toBe(door);
      expect(at.words(), `${window}: the tip of the ${door} adds its line`).not.toEqual(plain);
      return { ...at, plain };
    };
    const gone = (at: ReturnType<typeof tipped>, by: string) => {
      const stands = at.core.screen();
      console.log(`main-lock-tip-leaves-with-the-focus: ${window}, ${door}, ${by}: focus ${String(at.on())}, tip ${String(at.tip())}, ${stands.id}/${String(stands.moment)}`);
      expect(at.on(), `${window}, ${by}: the focus left the ${door}`).not.toBe(id);
      expect(stands.id, `${window}, ${by}: Main stands`).toBe(SCREEN);
      expect(at.tip(), `${window}, ${by}: the tip of the ${door} is not left open, the focus being off the ${door}`).not.toBe(door);
      // Where the focus now stands on the other locked door, that door's tip may stand (fr7r6 (c): on focus);
      // on every other control no tip stands and Main is drawn as it was before the tip opened.
      if (EARNED.some((other) => doorKey(other) === at.on())) return;
      expect(at.tip(), `${window}, ${by}: no tip is left open`).toBeNull();
      expect(at.words(), `${window}, ${by}: the words drawn are those of Main with no tip`).toEqual(at.plain);
    };
    for (const move of KEY_MOVES) {
      it(`${window}, the ${door}: ${move.name} moves the focus off the door and its tip leaves`, () => {
        const at = tipped();
        expect(at.key(move.code, move.shift), `${window}: ${move.name} is taken`).toBe('screen');
        gone(at, move.name);
      }, TEST_MS);
    }
    for (const move of PAD_MOVES) {
      it(`${window}, the ${door}: ${move.name} moves the focus off the door and its tip leaves`, () => {
        const at = tipped();
        expect(at.button(move.button), `${window}: ${move.name} is taken`).toContain('screen');
        gone(at, move.name);
      }, TEST_MS);
    }
  }
});
