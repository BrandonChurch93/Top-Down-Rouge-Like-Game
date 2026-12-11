// THE FIGURE ON THE PLINTH IS NOT TURNED BY A KEY PRESSED WITH CTRL, CMD OR ALT HELD (the keeper's row O3104,
// floor reader 7's fault 38, the page's half; the lead's ruling sa92 of Dec 11, 2026, 5:37 AM MT: "a key
// pressed with Ctrl, Cmd or Alt held gives no intent of the game and its default is not prevented, on every
// ground ... The pages half is yours (the event tells keyIntent of the three ...)").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On the Loadout, the Stable, the Outfitter or the Store he holds
// Cmd and `[` (his browser's Back) or Alt and `J`: the figure on the plinth turns under the browser's command,
// and goes on turning while the two are down.
//
// WHY, by reading (the tree of 13ed0002): the keys' half is laid (src/app/inputs/keyboard.ts `keyIntent`, its
// word `held`); the page's ears of the turn (src/app/inputs/plinth-turn.ts `listenPlinth`) ask the way of a key
// by its code and Shift alone (`wayOf(code, shift)`), so the page has no word of the three to hand on.
//
// WHAT IS HELD HERE, under Node, with no page: the ears as the page hangs them (`listenPlinth`), on a window
// and a canvas of this file's own making that only keep the listeners; the way of a key asked of the keys' own
// reader (`keyIntent`, on the ground of a page, as src/app/game.ts asks it), with every word the ears hand it.
//   1. THE BED: each key of the plan's row, bare, begins a turn to its side (so a red below is the three's own);
//   2. the same key with Ctrl, with Cmd or with Alt held begins none;
//   3. Shift is not one of the three: with Shift alone the key turns as the reader says it does bare of them.
// The page's own listener of the keys (src/app/game.ts `onKeyDown`) is held on a page:
// tests/app/modifier-keys-page-check.mjs. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { listenPlinth } from '../../src/app/inputs/plinth-turn';
import type { PlinthEars, PlinthTurn, Way } from '../../src/app/inputs/plinth-turn';

/** The keys of the plan's row (game-plan/GAME-PLAN-settings.md l.295), by the names the browser gives them (tests/app/plinth-turn-keys.test.ts has the same four). */
const KEYS = ['BracketLeft', 'BracketRight', 'KeyJ', 'KeyL'] as const;
/** The three, by the word a key's event says each with. */
const THREE = ['ctrlKey', 'metaKey', 'altKey'] as const;
type Held = Partial<Record<(typeof THREE)[number] | 'shiftKey', boolean>>;

/** The ears hung on a window and a canvas that only keep their listeners; the turns begun are kept. */
function hung() {
  const heard = new Map<string, ((e: Event) => void)[]>();
  const hears = {
    addEventListener(type: string, on: (e: Event) => void): void { heard.set(type, [...(heard.get(type) ?? []), on]); },
    removeEventListener(type: string, on: (e: Event) => void): void { heard.set(type, (heard.get(type) ?? []).filter((l) => l !== on)); },
  };
  const begun: { code: string; way: Way }[] = [];
  const turn: PlinthTurn = {
    keyDown(code, way) { begun.push({ code, way }); },
    keyUp() { /* nothing is held here */ },
    pointerDown: () => false,
    pointerMove() { /* no pointer here */ },
    pointerUp() { /* no pointer here */ },
    frame() { /* no picture here */ },
    letGo() { /* nothing is held here */ },
    pushed: () => 0,
  } as PlinthTurn;
  // The way of a key, asked as the page asks it: every word the ears hand on goes to the keys' reader.
  const wayOf = ((code: string, shift: boolean, held?: boolean): Way | 0 => {
    const i = keyIntent(code, 'page', shift, undefined, held === true);
    return i !== null && i.kind === 'turn' ? i.step : 0;
  }) as PlinthEars['wayOf'];
  const stop = listenPlinth(turn, { window: hears, canvas: hears, under: (listener) => listener, at: () => ({ x: 0, y: 0 }), wayOf });
  const down = (code: string, held: Held = {}): void => {
    const e = { code, repeat: false, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, ...held } as unknown as Event;
    for (const on of heard.get('keydown') ?? []) on(e);
  };
  return { begun, down, stop };
}

describe('the figure on the plinth is not turned by a key pressed with Ctrl, Cmd or Alt held (fault 38, the page\'s half)', () => {
  it('the bed: each key of the plan\'s row, bare, begins a turn to its side', () => {
    for (const code of KEYS) {
      const { begun, down, stop } = hung();
      down(code);
      const way = keyIntent(code, 'page');
      expect(way?.kind, `${code}: the reader says a turn`).toBe('turn');
      expect(begun, `${code}, bare`).toEqual([{ code, way: way !== null && way.kind === 'turn' ? way.step : 0 }]);
      stop();
    }
  });

  for (const three of THREE) {
    it(`with ${three} the key begins no turn`, () => {
      for (const code of KEYS) {
        const { begun, down, stop } = hung();
        down(code, { [three]: true });
        expect(begun, `${code} with ${three}: the turns begun`).toEqual([]);
        stop();
      }
    });
  }

  it('Shift is not one of the three: with Shift alone a key turns as the reader says it does', () => {
    for (const code of KEYS) {
      const { begun, down, stop } = hung();
      down(code, { shiftKey: true });
      const i = keyIntent(code, 'page', true);
      expect(begun, `${code} with Shift`).toEqual(i !== null && i.kind === 'turn' ? [{ code, way: i.step }] : []);
      stop();
    }
  });
});
