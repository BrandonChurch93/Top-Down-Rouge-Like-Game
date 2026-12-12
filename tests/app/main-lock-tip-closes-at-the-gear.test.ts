// THE LOCK TIP OF A LOCKED DOOR OF MAIN STAYS OPEN THROUGH A TAP ON THE GEAR (floor reader 7, a walk of Main
// by touch, Dec 11, 2026).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On Main he taps the locked `STABLE` (or `CODEX`): its lock tip
// opens. His next tap is the gear: the Settings open. He comes back: the tip still stands over the row, the
// tap after it long taken. From every other entry of Main (Level Select, Upgrades, Store) the tip is gone at
// the return.
//
// THE RULE. game-plan/LEAD-RULINGS.md LR243 (3): the `tooltip` part "closes on the next tap, or by Back,
// Escape or B". game-plan/SCREENS-menus.md l.587: a lock `tooltip` "closes on the next tap or by Back, Escape
// or B and restores focus to its row (LR243)". The binder's own word (src/ui/binders/main_menu.ts, `press`):
// "a press on a control puts the tip away and is taken".
//
// WHY, by reading (the app's line 9fa3fcf9; main c8fa7029 bears the same `press` of main_menu.ts, read by the
// API): the gear's press is taken by the core (src/app/core.ts, `control === SETTINGS` on the Title and on
// Main), not by Main's binder, so the binder's rule that every press puts the tip away is never asked, and
// the view kept under the Settings keeps its tip.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, by touch alone (the core's
// `act`, no focus): with the tip of a locked door open, a tap on the gear opens the Settings, and at the
// return Main shows no tip: its view names none and its words are those it opened with.
// NOT HELD HERE: the keys and the controller (the ring that leaves the door is the row O3232, one cure with
// the tip that opens on focus); a tap on the ground beside the controls, which is the page's; the banners'
// offers; the Title.
//
// No word and no number of the game is typed here: the doors, the entries and the gear are the names the
// binder and the core export.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { doorKey, EARNED, LEVEL_SELECT, STORE, UPGRADES } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time one test of this file may take: it composes Main and the screens behind its entries a few times. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAIN = 'menu.title.main_menu';
const SCREEN = 'main_menu';
/** The entries of Main that open a screen for a new save, each left again by Back. */
const ENTRIES = [LEVEL_SELECT, UPGRADES, STORE] as const;

/** A player with a new save on Main, by touch: both doors locked, no tip open. */
function onMain(window: string) {
  const core: Core = makeCore(window);
  core.openScreen('title', 'returning_main');
  expect(core.act(MAIN), `${window}: ${MAIN}`).toBe('screen');
  expect(core.screen().id, `${window}: Main stands`).toBe(SCREEN);
  const view = () => core.view() as MainView;
  const words = (): string[] => composed(core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  for (const door of EARNED) expect(view().doors, `${window}: ${door} is locked on a new save`).not.toContain(door);
  expect(view().tip, `${window}: no tip as Main opens`).toBeNull();
  /** A tap on a locked door: its tip opens, and Main says more than it did. */
  const tipped = (door: (typeof EARNED)[number], opening: readonly string[]): void => {
    expect(core.act(doorKey(door)), `${window}: a tap on ${door}`).toBe('screen');
    expect(view().tip, `${window}: the tip of ${door} is open`).toBe(door);
    expect(words(), `${window}: the tip of ${door} is drawn`).not.toEqual(opening);
  };
  /** A tap on an entry, the screen behind it, and Back to Main. */
  const visit = (entry: string): string => {
    expect(core.act(entry), `${window}: a tap on ${entry}`).toBe('screen');
    const stood = core.screen().id;
    expect(stood, `${window}: ${entry} leaves Main`).not.toBe(SCREEN);
    expect(core.act(BACK), `${window}: Back from ${stood}`).toBe('screen');
    expect(core.screen().id, `${window}: Main stands again`).toBe(SCREEN);
    return stood;
  };
  return { core, view, words, tipped, visit };
}

describe('the lock tip of a locked door of Main closes on the next tap, the gear as every entry', () => {
  for (const window of WINDOWS) {
    it(`${window}: as it stands, a tap on Level Select, Upgrades or the Store puts the tip away: it is gone at the return`, () => {
      for (const door of EARNED) for (const entry of ENTRIES) {
        const at = onMain(window);
        const opening = at.words();
        at.tipped(door, opening);
        at.visit(entry);
        expect(at.view().tip, `${window}: the tip of ${door} after ${entry}`).toBeNull();
        expect(at.words(), `${window}: Main after ${entry} as it opened`).toEqual(opening);
      }
    }, TEST_MS);

    for (const door of EARNED) {
      it(`${window}: the tip of ${door} open, a tap on the gear: it is gone at the return from the Settings`, () => {
        const at = onMain(window);
        const opening = at.words();
        at.tipped(door, opening);
        const stood = at.visit(SETTINGS);
        console.log(`main-lock-tip-closes-at-the-gear: ${window}, ${door}: the gear opened ${stood}; at the return the tip is ${String(at.view().tip)}`);
        expect(stood, `${window}: the gear opens the Settings`).toBe(SETTINGS);
        expect(at.view().tip, `${window}: the tip of ${door} after the gear`).toBeNull();
        expect(at.words(), `${window}: Main after the Settings as it opened`).toEqual(opening);
      }, TEST_MS);
    }
  }
});
