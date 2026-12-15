// THE LOCK TIP OF A LOCKED DOOR OF MAIN OPENS ON FOCUS (floor reader 7, Dec 11, 2026; a fault by the lead's
// ruling fr7r6 (c) of 6:05 PM MT, Dec 11: "A FAULT by LR243 (3) ... with a controller, on focus. MY RULING:
// the ring of the keys is read as the controllers. It goes with O3232 (your red on that row) as ONE cure:
// the tip opens on focus and closes when the focus leaves.").
//
// THE RULE. game-plan/LEAD-RULINGS.md l.330, LR243 (3): where the screen has no detail area, selecting the
// locked thing opens the `tooltip` part; it closes on the next tap, or by Back, Escape or B; with a mouse it
// also shows on hover; with a controller, on focus. game-plan/GAME-PLAN-exact-rules.md l.145 (I3): "Show
// Codex locked with the first boss kill condition and Stable locked with the first mutation condition until
// earned."
//
// THE FAULT, MEASURED under Node on the app's line 9fa3fcf9 (walk 284; main c8fa7029 by READ of
// src/app/inputs/intents.ts, the intent `focus`: the ring moves and no word goes to the core): the focus
// walked onto the locked Stable or Codex, by the arrows, by Tab or by the D-pad, shows no condition; a
// Confirm or a touch alone opens the tip.
//
// WHAT IS EXPECTED IS READ FROM THE APP ITSELF, no word typed here: the words of a door's tip are those a
// touch on the door adds to Main (that road works and is held here as it stands). The closing half is
// tests/app/main-lock-tip-leaves-with-the-focus.test.ts (the keeper's row O3232), on this same head.
//
// NOT HELD HERE: what a Confirm does on a door whose tip stands open by the focus (the binder's `press`
// closes it today; the owner's pick); the mouse's hover (the page's); the tip of a door of a save with a
// ride kept (the keeper's rows O2838 and O3005).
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
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** The ways a player moves the focus down Main. */
const WAYS = ['the Down arrow', 'Tab', 'the D-pad down'] as const;
type Way = (typeof WAYS)[number];

/** A player with nothing earned and no ride saved, on Main, the keys and a controller in hand. */
function onMain(window: string) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  expect(core.act(MAIN), `${window}: ${MAIN}`).toBe('screen');
  expect(core.screen().id, `${window}: Main stands`).toBe(SCREEN);
  const focus = new Focus();
  const reader = new PadReader();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.on(core.screen(), controls());
  const key = (code: string) => { on(); const took = takeIntent(core, focus, controls(), keyIntent(code, 'page', false, core.bindings())!); on(); return took; };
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
  const step: Record<Way, () => unknown> = { 'the Down arrow': () => key('ArrowDown'), Tab: () => key('Tab'), 'the D-pad down': () => button(PAD.down) };
  /** The focus walked to `id`, a press of nothing: the moves of the focus alone. */
  const to = (id: string, by: Way): boolean => {
    for (let i = 0; i <= controls().length && on() !== id; i += 1) step[by]();
    return on() === id;
  };
  const words = (): string[] => composed(core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  const tip = () => (core.view() as MainView).tip;
  return { core, on, to, words, tip };
}

/** The words a touch on the locked `door` adds to Main: its tip's. */
function tipWords(window: string, door: (typeof EARNED)[number]): string[] {
  const at = onMain(window);
  const plain = at.words();
  expect(at.core.act(doorKey(door)), `${window}: a touch on the locked ${door}`).toBe('screen');
  expect(at.tip(), `${window}: a touch opens the tip of the ${door}`).toBe(door);
  const added = at.words().filter((w) => !plain.includes(w));
  expect(added.length, `${window}: the tip of the ${door} adds its line`).toBeGreaterThan(0);
  return added;
}

describe('the lock tip of a locked door of Main opens when the focus comes onto its door', () => {
  for (const window of WINDOWS) for (const door of EARNED) {
    const id = doorKey(door);
    it(`${window}, the ${door}: as it stands, a touch on the locked door opens its tip and Main stays`, () => {
      expect(tipWords(window, door).length).toBeGreaterThan(0);
    }, TEST_MS);

    for (const by of WAYS) {
      it(`${window}, the ${door}: the focus brought onto the locked door by ${by} opens its tip`, () => {
        const line = tipWords(window, door);
        const at = onMain(window);
        expect(at.to(id, by), `${window}: ${by} reaches ${id}`).toBe(true);
        console.log(`main-lock-tip-opens-on-focus: ${window}, ${door}, ${by}: focus ${String(at.on())}, tip ${String(at.tip())}`);
        expect(at.core.screen().id, `${window}, ${by}: Main stands`).toBe(SCREEN);
        expect(at.tip(), `${window}, ${by}: the tip of the ${door} is open, the focus being on the ${door}`).toBe(door);
        for (const w of line) expect(at.words(), `${window}, ${by}: the line of the ${door}'s tip is drawn`).toContain(w);
      }, TEST_MS);
    }
  }
});
