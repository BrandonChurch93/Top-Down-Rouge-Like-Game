// THE OUTFITTER'S WORD OF A LOOK DOES NOT FOLLOW THE FOCUS (floor reader 7, a walk of the Outfitter by the
// keys and by the controller, Dec 11, 2026; a fault by the lead's ruling fr7r6 (d) of 6:05 PM MT, Dec 11:
// "The word follows the focus. One red by you; how the word is held while the ring stands on the dock is the
// owners to pick.").
//
// THE RULE. game-plan/SCREENS-menus.md l.506: "the worn look in focus shows the `Equipped` pill where
// `EQUIP` stands, and no button (LR503); focusing an unowned look replaces `EQUIP` with how to get it
// (`menu.outfitter.get_in_store`: `Buy this look in the Store.`, or `ACHIEVEMENT` with its task and count; a
// land armour locked behind a lord shows `Beat {lord}` while that lord stands".
//
// THE FAULT, MEASURED under Node on the app's line 9fa3fcf9 (main c8fa7029 by READ of
// src/ui/binders/outfitter.ts: `press` alone writes the look picked, l.347):
//   1. the focus moved onto a look not owned, by the arrows or by the D-pad, changes no word: the foot still
//      reads `Equipped`, the worn look's word, under a ring that stands on another look; how the look is had
//      is read only after a Confirm on its tile;
//   2. after that Confirm the word stays for good: the focus moved onto another look not owned, or back onto
//      the worn look, leaves the first look's word standing.
//
// WHAT IS EXPECTED IS READ FROM THE APP ITSELF, no word typed here: the words of the worn look are those the
// Outfitter draws as it opens; the words of a look not owned are those a touch on its tile adds, and those
// it takes away (that road works and is held here as it stands).
//
// NOT HELD HERE: what stands while the ring is on the dock, the tabs, the turn arrows or Back (the owner's
// pick, by the ruling); whether the figure on the plinth follows the focus or the look picked; a look owned
// and not worn (a new save owns none); the other tabs; the larger text sizes; a touch or the mouse.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { lookControl, looksOf, stateOf, wornOf } from '../../src/ui/binders/outfitter';
import type { LookState, OutfitView } from '../../src/ui/binders/outfitter';
import { ENTER } from '../../src/ui/binders/world_map';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time one test of this file may take: it composes the Outfitter from its files a few times. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAIN = 'menu.title.main_menu';
const SCREEN = 'outfitter';
const CONFIRM = 'Enter';
/** The states of a look the player has: worn, or owned and not worn. Every other is a look not owned. */
const HAD: readonly LookState[] = ['worn', 'owned'];
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** The devices that move a focus, each by its steps along the Outfitter. */
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];

/** A player with a new save, on the Outfitter opened from the Loadout of the first level, on its first tab. */
function onOutfitter(window: string) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN, LEVEL_SELECT, ENTER, START, OUTFITTER]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Outfitter stands`).toBe(SCREEN);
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
  const steps: Record<Device, (() => unknown)[]> = {
    'the arrows': [() => key('ArrowRight'), () => key('ArrowDown'), () => key('ArrowLeft'), () => key('ArrowUp')],
    'the D-pad': [() => button(PAD.right), () => button(PAD.down), () => button(PAD.left), () => button(PAD.up)],
  };
  /** The focus walked to `id` by the device, a press of nothing: the moves of the focus alone. */
  const to = (id: string, by: Device): boolean => {
    for (const step of steps[by]) {
      for (let i = 0; i <= controls().length && on() !== id; i += 1) step();
      if (on() === id) return true;
    }
    return false;
  };
  const words = (): string[] => composed(core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  const view = () => core.view() as OutfitView;
  return { core, key, button, on, to, words, view };
}

/** The worn look of the tab open and the looks of it the player has not, as the Outfitter's own view tells them, in the catalogue's order. */
function looksIn(view: OutfitView): { worn: string; notOwned: string[] } {
  const worn = wornOf(view, view.tab);
  expect(worn, `the tab ${view.tab} has a worn look`).toBeDefined();
  return { worn: worn!.id, notOwned: looksOf(view.tab).filter((item) => !HAD.includes(stateOf(view, item))).map((item) => item.id) };
}

/** What a touch on the tile of `look` changes of the words drawn as the Outfitter opens: those it adds, those it takes away. */
function touched(window: string, look: string): { added: string[]; gone: string[] } {
  const at = onOutfitter(window);
  const opening = at.words();
  expect(at.core.act(lookControl(look)), `${window}: a touch on ${look}`).toBe('screen');
  const [added, gone] = [at.words().filter((w) => !opening.includes(w)), opening.filter((w) => !at.words().includes(w))];
  expect(added.length, `${window}: a touch on ${look} adds how it is had`).toBeGreaterThan(0);
  expect(gone.length, `${window}: and takes the worn look's word away`).toBeGreaterThan(0);
  return { added, gone };
}

describe('the Outfitter\'s word of a look follows the focus from tile to tile', () => {
  for (const window of WINDOWS) {
    const told = (at: ReturnType<typeof onOutfitter>, what: string) =>
      console.log(`outfitter-word-follows-the-focus: ${window}, ${what}: focus ${String(at.on())}, picked ${String(at.view().picked)}, tab ${at.view().tab}`);

    it(`${window}: as it stands, a Confirm on a look not owned shows how it is had and wears nothing`, () => {
      const at = onOutfitter(window);
      const { worn, notOwned: [first] } = looksIn(at.view());
      const word = touched(window, first!);
      expect(at.to(lookControl(first!), 'the arrows'), `${window}: the arrows reach ${first}`).toBe(true);
      expect(at.key(CONFIRM)).toBe('screen');
      for (const w of word.added) expect(at.words()).toContain(w);
      expect(wornOf(at.view(), at.view().tab)?.id, `${window}: the worn look stays`).toBe(worn);
    }, TEST_MS);

    for (const by of DEVICES) {
      it(`${window}, ${by}: the focus alone on a look not owned puts how it is had where the worn look's word stood`, () => {
        const at = onOutfitter(window);
        const { notOwned: [first] } = looksIn(at.view());
        const word = touched(window, first!);
        expect(at.to(lookControl(first!), by), `${window}: ${by} reach ${first}`).toBe(true);
        told(at, `${by} onto ${first}`);
        expect(at.core.screen().id).toBe(SCREEN);
        for (const w of word.added) expect(at.words(), `${window}, ${by}: the word of ${first}, the look in focus`).toContain(w);
        for (const w of word.gone) expect(at.words(), `${window}, ${by}: and no longer the worn look's`).not.toContain(w);
      }, TEST_MS);

      it(`${window}, ${by}: the focus moved from one look not owned to the next puts the next look's word there`, () => {
        const at = onOutfitter(window);
        const { notOwned: [first, second] } = looksIn(at.view());
        const [one, two] = [touched(window, first!), touched(window, second!)];
        expect(two.added, `${window}: ${first} and ${second} are had in two ways, so the word tells them apart`).not.toEqual(one.added);
        expect(at.to(lookControl(first!), by)).toBe(true);
        expect(at.key(CONFIRM), `${window}: Confirm on ${first}`).toBe('screen');
        for (const w of one.added) expect(at.words(), `${window}: the word of ${first}`).toContain(w);
        expect(at.to(lookControl(second!), by), `${window}: ${by} reach ${second}`).toBe(true);
        told(at, `${by} from ${first} onto ${second}`);
        for (const w of two.added) expect(at.words(), `${window}, ${by}: the word of ${second}, the look in focus`).toContain(w);
        for (const w of one.added.filter((x) => !two.added.includes(x))) expect(at.words(), `${window}, ${by}: and no longer that of ${first}`).not.toContain(w);
      }, TEST_MS);

      it(`${window}, ${by}: the focus moved from a look not owned back to the worn look puts the worn look's word back`, () => {
        const at = onOutfitter(window);
        const { worn, notOwned: [first] } = looksIn(at.view());
        const word = touched(window, first!);
        expect(at.to(lookControl(first!), by)).toBe(true);
        expect(at.key(CONFIRM), `${window}: Confirm on ${first}`).toBe('screen');
        for (const w of word.added) expect(at.words(), `${window}: the word of ${first}`).toContain(w);
        expect(at.to(lookControl(worn), by), `${window}: ${by} reach the worn ${worn}`).toBe(true);
        told(at, `${by} from ${first} onto the worn ${worn}`);
        expect(at.core.screen().id).toBe(SCREEN);
        for (const w of word.gone) expect(at.words(), `${window}, ${by}: the worn look's word, the worn look being in focus`).toContain(w);
        for (const w of word.added) expect(at.words(), `${window}, ${by}: and no longer that of ${first}`).not.toContain(w);
      }, TEST_MS);
    }
  }
});
