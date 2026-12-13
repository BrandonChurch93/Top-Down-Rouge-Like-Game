// IN A COMPOSED MOMENT THE CONTROL ITS FILE PUTS THE FOCUS ON IS A CONTROL THE KEYS MAY COME TO (the keeper's
// rows O3470, O3471 and O3472 of work/OWED.md: the capture builder's three finds of cap86 (3); the screens app
// builder's YES BY PATH of Dec 13, 2026, 11:13 AM MT, for this one file, tests alone).
//
// WHAT IS MET WHERE THIS FILE FAILS. A moment of a screen is shown as its carried file composes it
// (`Core.openScreen`, the page's door for a still and for the walk). The file marks one element as the one in
// focus (`"focus": true`). With the keys alone (Tab, and Shift with Tab) the focus goes round every control it
// may stand on and never stands on that one: the picture of the moment as its file means it, the ring on that
// control, cannot be had from the page. The walk (tools/walk.mjs) asks the page for exactly this before a still
// and failed at three moments, MEASURED by the capture builder on Dec 12, 2026, 5:02 to 5:56 PM MT, twice
// (STATED here from his mail of Dec 13, 11:15 AM MT; the built page of his head 53e41a17, not this tree):
//  O3470  controller_lost / ctrl_lost_over_overlay, all four windows: "tab BUILD" (run.pause.tab_build), the
//         tab of the Pause under the prompt;
//  O3471  settings / focus_rail_and_row_forced_zero_not_approved, the iPad and both phones: "row Screen shake";
//  O3472  title / first_ride_other_tab_not_approved, the computer alone: "RIDE" (menu.title.ride).
//
// THE PLAN. game-plan/LEAD-RULINGS.md l.493, LR370: "CONTROLLER LOST over a hand, a chest or Pause ... What is
// under it keeps its choices, its focus and its layout and is drawn dimmed as a whole". The two other moments
// are named by their files alone (src/ui/layouts/settings, src/ui/layouts/title); no line of the plan is read
// here for them: the row's ground is the file, which the page is to show.
//
// WHAT IS HELD HERE, under Node, with no page: for each of the three moments, on each window of the showcase
// whose family carries the moment with an element in focus, at the first Text size: the moment is opened as
// the page's door opens it, composed as the page composes it (./helpers), and the keys' focus is walked by Tab
// once round, and by Shift with Tab once round, each key read and taken by the app's own parts
// (src/app/inputs/keyboard.ts `keyIntent`, src/app/inputs/intents.ts `Focus`, `takeIntent`); every control the
// focus stood on is noted while the moment stands. EVERY ELEMENT THE FILE PUTS THE FOCUS ON IS AMONG THEM: its
// own control, or, where the element is no control (a row that is read), a control laid in it.
// The moments, the windows, the elements and the controls are read off the files; none is typed but the three
// names of the rows. No number of the game is typed here.
// RED TODAY, each cell of the three rows: 16 cells (8 of O3470, 6 of O3471, 2 of O3472), MEASURED on
// 494348faa228512b2d6efe46ff122db2774f13f5 with the mark off, Dec 13, 2026, 11:18:53 AM MT: the cells the
// capture builder named, and no other. So each stands under `it.fails` until its cure (`OWED`, below).
// NOT HELD HERE: the page itself and its picture (the walk's, in a browser); the ring drawn; a controller; the
// two larger Text sizes; any other composed moment (the walk rides them all); which side is to move, the app
// or the file: that is the owner's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { Focus, oneEach, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { FOCUS_KEY } from '../../tools/lib/walk-list.mjs';
import { composed, layoutFile, makeCore, WINDOW_NAMES } from './helpers';

/** The three moments of the rows, by screen and moment: the names of their carried files (src/ui/layouts). */
const ROWS = [
  { row: 'O3470', screen: 'controller_lost', moment: 'ctrl_lost_over_overlay' },
  { row: 'O3471', screen: 'settings', moment: 'focus_rail_and_row_forced_zero_not_approved' },
  { row: 'O3472', screen: 'title', moment: 'first_ride_other_tab_not_approved' },
] as const;

/**
 * THE ROWS WHOSE CURE IS OWED: each cell of such a row is EXPECTED TO FAIL (`it.fails`; its place has its row in
 * tests/tools/skips.list.ts). The cure is the screens app builder's (his YES BY PATH names it his: "the cure in
 * src stays mine"). TO LIFT: with the cure of a row, its name out of this list in the same sha (a cell that
 * passes under the mark is red); with the last name out, the mark's line and its row of the list go too.
 */
const OWED: readonly string[] = ['O3470', 'O3471', 'O3472'];

/** The key that moves the focus, and its two ways (game-plan/GAME-PLAN-settings.md l.281: Shift is named with Tab). */
const TAB = 'Tab';
const WAYS = [{ shift: false, said: TAB }, { shift: true, said: `Shift with ${TAB}` }] as const;

/** An element a file puts the focus on: its name, and the names of the elements laid in it, at any depth. */
interface InFocus { name: string; within: string[] }

/** The elements a file puts the focus on, at any depth, in the file's order. */
function inFocus(file: unknown): InFocus[] {
  const found: InFocus[] = [];
  const names = (node: unknown, into: string[]): string[] => {
    if (Array.isArray(node)) { for (const child of node) names(child, into); return into; }
    if (node === null || typeof node !== 'object') return into;
    const element = node as Record<string, unknown>;
    if (typeof element.name === 'string') into.push(element.name);
    for (const child of Object.values(element)) names(child, into);
    return into;
  };
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) { for (const child of node) walk(child); return; }
    if (node === null || typeof node !== 'object') return;
    const element = node as Record<string, unknown>;
    if (element[FOCUS_KEY] === true && typeof element.name === 'string') found.push({ name: element.name, within: names(Object.values(element), []) });
    for (const child of Object.values(element)) walk(child);
  };
  walk(file);
  return found;
}

/** The windows of the showcase: the keys of its `windows` that hold a window (one holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** The family a window of the showcase is laid by (the window rule, read off the core). */
const familyOf = (window: string): string => makeCore(window).layout().family;

/** The file of a moment in a family at the first Text size, or null where the family carries none. */
function carried(screen: string, moment: string, family: string): unknown | null {
  try { return layoutFile(screen, moment, family); } catch { return null; }
}

/** The controls the keys' focus stands on, walked one way once round, while the moment stands. */
function stops(window: string, screen: string, moment: string, shift: boolean): { stood: string[]; all: { id: string; name: string; enabled: boolean }[] } {
  const core = makeCore(window);
  core.openScreen(screen, moment);
  const focus = new Focus();
  const laid = () => composed(core).controls;
  const stands = (): boolean => core.screen().id === screen && core.screen().moment === moment;
  const all = oneEach(laid()).map((c) => ({ id: c.id, name: c.name, enabled: c.enabled }));
  const stood: string[] = [];
  const note = (): void => {
    // The picture: the page tells the focus the screen that stands and asks where the ring is (src/app/game.ts).
    focus.sees(core.screen());
    const on = stands() ? focus.on(core.screen(), laid()) : null;
    if (on !== null && !stood.includes(on)) stood.push(on);
  };
  note();
  // Once round: as many presses as the screen holds controls brings a ring back to where it began.
  for (let n = 0; n < all.length && stands(); n += 1) {
    const intent = keyIntent(TAB, 'page', shift, core.bindings());
    if (intent !== null) takeIntent(core, focus, laid(), intent);
    note();
  }
  return { stood, all };
}

describe('In a composed moment the control its file puts the focus on is one the keys may come to (rows O3470, O3471, O3472)', () => {
  for (const { row, screen, moment } of ROWS) {
    const cells = WINDOWS.map((window) => ({ window, family: familyOf(window) }))
      .map((cell) => ({ ...cell, names: inFocus(carried(screen, moment, cell.family)) }))
      .filter((cell) => cell.names.length > 0);

    it(`${row}: ${screen}/${moment} is carried with an element in focus for a window of the showcase`, () => {
      expect(cells.map((cell) => cell.window), `${screen}/${moment}: no family of the showcase's windows carries it with a focus`).not.toEqual([]);
    });

    for (const { window, family, names } of cells) {
      const told = names.map((n) => `"${n.name}"`).join(' and ');
      for (const { shift, said } of WAYS) {
        (OWED.includes(row) ? it.fails : it)(`${row}: ${screen}/${moment}, ${window} (${family}): ${said} comes to ${told}`, () => {
          const { stood, all } = stops(window, screen, moment, shift);
          for (const { name, within } of names) {
            // The control of the element; where the element is none (a row that is read), the controls laid in it.
            const own = all.filter((c) => c.name === name);
            const controls = own.length > 0 ? own : all.filter((c) => within.includes(c.name));
            const at = `${screen}/${moment}, ${window} (${family}), "${name}"`;
            expect(controls.map((c) => c.id), `${at}: no control of the composed moment is of that element or laid in it; its controls: ${all.map((c) => `${c.name} (${c.id})`).join(', ')}`).not.toEqual([]);
            const never = controls.map((c) => `${c.name} (${c.id}, ${c.enabled ? 'takes a press' : 'takes no press'})`).join(', ');
            expect(controls.filter((c) => stood.includes(c.id)).map((c) => c.id), `${at}: ${said} stood on ${stood.join(', ') || 'nothing'} and never on ${never}`).not.toEqual([]);
          }
        });
      }
    }
  }
});
