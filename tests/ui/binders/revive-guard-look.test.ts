// WHILE THE GUARD OF THE FALLEN PROMPT HOLDS A PRESS OFF, ITS TWO BUTTONS SHOW IT (the keeper's row O2689: "a
// press of RISE AGAIN or FALL in the Revive prompt's first 20 steps does nothing, and the buttons show nothing
// of it"; lent by the screens app builder, Dec 10, 2026, 5:18 PM MT: "the look of the buttons alone, the guard
// is the rider's").
//
// THE PLAN: game-plan/SCREENS-run.md l.1141 ("so a frantic button press at death never throws away a revive")
// and game-plan/STORES.md l.637 ("the input guard of the card hands applies, so a press meant for the fight
// starts nothing"): the guard is the plan's, and the rider's builder's pick of its length (src/sim/rider/index.ts
// `promptGuard`). It is not touched here. No line of the plan says how a guarded button looks (the floors'
// builder's and floor reader 6's readings on the row); what was MEASURED by floor reader 6 on main's built page
// in the four windows: inside the guard the two buttons are composed live, a press of RISE AGAIN answers
// nothing, and between the picture inside the guard and the picture after it no pixel differs.
//
// WHAT IS HELD HERE, of the binder alone (src/ui/binders/revive_prompt.ts), in every carried file of the prompt:
//   - while the rules' guard holds (the run's `gateTick` under the overlay's `inputFrom`), neither button is a
//     live control of the composed prompt, and each is drawn in a state the composer draws dim;
//   - from the step the guard ends, both are live and as the file carries them;
//   - nothing else of the prompt is another thing inside the guard than after it;
//   - a list of elements bound inside the guard and bound again after it bears the buttons live again.
// WHICH dim state the binder gives is its PICK and is not pinned here: any state of the composer's own list
// of dim states (src/ui/compose.ts `DIM_STATES`), or the binder's word that a control takes no press (`off`).
//
// No number of the game is typed: the guard is read from the state the rules make, the buttons from the binder's
// own names, the windows from the showcase.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import type { Sim, State } from '../../../src/sim/index';
import { each } from '../../../src/ui/bind';
import { FALL, MOMENT, RISE, bind, inputOf, screens } from '../../../src/ui/binders/revive_prompt';
import { DIM_STATES, compose } from '../../../src/ui/compose';
import type { Composed } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { layoutWindow, referenceWindow } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { fallen, fallingModules, rideOn } from './run_screens_helpers';
import { WINDOWS, boundBy, everyFile } from './screens3_helpers';

const SCREEN = screens[0];
const files = everyFile(SCREEN).filter((c) => c.moment === MOMENT);
const BUTTONS = [RISE, FALL];
const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;

/** A ride with the Revive bought, stepped until the prompt stands and NOT a step further: the guard holds. */
function guarded(): Sim {
  const sim = rideOn({ purchases: { extraReroll: false, chestRedraw: false, revive: true } }, fallingModules());
  while (sim.state.run.overlay === null && sim.state.run.end === null) sim.step([]);
  expect(sim.state.run.overlay?.kind).toBe('revive');
  return sim;
}
/** Whether the rules' guard of the overlay that stands holds a press off. */
const guards = (state: State): boolean => state.run.overlay !== null && state.run.gateTick < state.run.overlay.inputFrom;

/** The window of the showcase whose family a file is carried for. */
function windowOf(family: string): string {
  const name = WINDOWS.find((w) => layoutWindow(referenceWindow(w, windows[w]!)).family === family);
  if (name === undefined) throw new Error(`no window of the showcase is of the family ${family}`);
  return name;
}
/** A carried file with the binder's content for a state, composed in its family's window over a ride. */
function made(file: LayoutFile, family: string, elements: LayoutElement[]): Composed {
  const win = referenceWindow(windowOf(family), windows[windowOf(family)]!);
  return compose({ ...file, elements }, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale });
}
/** The element of a button, by the binder's name of it (a control with no id of its own takes its text key). */
function button(elements: LayoutElement[], id: string): LayoutElement {
  const found = [...each(elements)].filter((el) => el.text_key === id && el.role !== undefined);
  expect(found.length, `the elements that are the control ${id}`).toBe(1);
  return found[0]!;
}
/** Whether the binder left a button shown as one that takes no press now. */
const shownOff = (el: LayoutElement): boolean => el.off === true || (el.state !== undefined && DIM_STATES.includes(el.state));
/** What is drawn in a control's own box, as words: the picture of it. */
function pictureOf(composed: Composed, id: string): string {
  const control = composed.controls.find((k) => k.id === id)!;
  const { x, y, width, height } = control.drawn;
  const inside = composed.items.filter((item) => item.rect.x >= x && item.rect.y >= y && item.rect.x + item.rect.width <= x + width && item.rect.y + item.rect.height <= y + height);
  return JSON.stringify(inside);
}
/** The elements with the two buttons taken out: all else of the prompt. */
const rest = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => !(el.text_key !== undefined && BUTTONS.includes(el.text_key)));

describe('the FALLEN prompt: while the guard holds a press off, the two buttons show it (O2689)', () => {
  it('the ground: at the prompt\'s first step the rules\' guard holds and an answer chooses nothing; a ride stepped past it is answered', () => {
    const inside = guarded();
    expect(guards(inside.state), 'the guard holds at the step the prompt opens').toBe(true);
    inside.step([inputOf(RISE)!]);
    expect(inside.state.run.overlay?.kind, 'an answer inside the guard leaves the prompt standing').toBe('revive');
    const after = fallen();
    expect(guards(after.state), 'the guard is over on a ride stepped past it').toBe(false);
    expect(files.length, 'the carried files of the prompt').toBeGreaterThan(0);
    expect([...new Set(files.map((c) => c.family))].sort(), 'a file for every family of the four windows').toEqual([...new Set(WINDOWS.map((w) => layoutWindow(referenceWindow(w, windows[w]!)).family))].sort());
  });

  it('inside the guard neither button is a live control and each is drawn dim, in every carried file', () => {
    const { state } = guarded();
    const faults: string[] = [];
    for (const { family, size, file } of files) {
      const elements = boundBy(bind, SCREEN, file, state);
      const composed = made(file, family, elements);
      for (const id of BUTTONS) {
        const control = composed.controls.filter((k) => k.id === id);
        if (control.length !== 1) faults.push(`${family}${size}: ${id} is composed ${control.length} times`);
        else if (control[0]!.enabled) faults.push(`${family}${size}: ${id} is a live control inside the guard`);
        if (!shownOff(button(elements, id))) faults.push(`${family}${size}: ${id} is drawn as it is after the guard`);
      }
    }
    expect(faults).toEqual([]);
  });

  it('the picture of each button inside the guard is not its picture after it, in every carried file', () => {
    const inside = guarded().state;
    const after = fallen().state;
    const same: string[] = [];
    for (const { family, size, file } of files) {
      const before = made(file, family, boundBy(bind, SCREEN, file, inside));
      const then = made(file, family, boundBy(bind, SCREEN, file, after));
      for (const id of BUTTONS) if (pictureOf(before, id) === pictureOf(then, id)) same.push(`${family}${size}: ${id}`);
    }
    expect(same, 'the buttons whose picture inside the guard is their picture after it').toEqual([]);
  });

  it('after the guard both buttons are live and as the file carries them, in every carried file (the guard of this file)', () => {
    const { state } = fallen();
    for (const { family, size, file } of files) {
      const elements = boundBy(bind, SCREEN, file, state);
      const composed = made(file, family, elements);
      expect(composed.controls.filter((k) => k.enabled).map((k) => k.id).sort(), `${family}${size}: the live controls after the guard`).toEqual([...BUTTONS].sort());
      for (const id of BUTTONS) {
        const carried = button(structuredClone(file.elements), id);
        const bound = button(elements, id);
        expect({ state: bound.state, off: bound.off }, `${family}${size}: ${id} after the guard`).toEqual({ state: carried.state, off: carried.off });
      }
    }
  });

  it('nothing else of the prompt is another thing inside the guard than after it; and elements bound inside it and again after it bear the buttons live', () => {
    const inside = guarded().state;
    const after = fallen().state;
    for (const { family, size, file } of files) {
      expect(rest(boundBy(bind, SCREEN, file, inside)), `${family}${size}: all but the two buttons`).toEqual(rest(boundBy(bind, SCREEN, file, after)));
      // One list of elements, the binder run on it twice, as a page that keeps its copy would.
      const kept = boundBy(bind, SCREEN, file, inside);
      bind(kept, { screen: SCREEN, state: after, ui: freshRunUi(), file });
      expect(kept, `${family}${size}: bound inside the guard and again after it`).toEqual(boundBy(bind, SCREEN, file, after));
    }
  });
});
