// THE FIELD UNDER THE RIDE STOPPED PLATE IN A WINDOW LAID WHILE THE PLATE STANDS (row O2202; the lead's order of
// Dec 9, 2026, 2:35 AM MT, row (5): "a door of the core that gives a copy of the stilled state with the view of
// the window as it stands, and ONE scene.draw of it in src/app/game.ts inside the try of the plate; your two
// files, no sim, world or scene; if the draw throws again the field is hidden and the plate stands").
//
// WHAT WENT WRONG: under the plate no step is taken, so a window turned or sized under it is never told to the
// rules (src/app/core.ts `setWindow`: "the window is laid at once, and the rules are told nothing"); the scene
// was told the new size and kept the picture of the old view.
// HELD HERE, the core's half: the door `stilled`. The copy's view is to the letter the view the rules hold after
// the same turn in a twin ride that was not halted (the input `view`, in thousandths of L); the ride's own state
// is not touched (its view, its hash). The page's half (the one drawing) is a browser's; what is held of it
// here is the page's own lines, read: one drawing of the copy, inside the try of the plate, before the plate.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import type { State } from '../../src/sim/contract/index';
import { windowRestS } from '../../src/app/open';
import { stepHz } from '../../src/sim/index';
import { layoutWindow } from '../../src/ui/window-rule';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { makeCore, quietField, SEED, windowOf } from './helpers';

/** The steps of the rest after a window is turned in a ride (LR515 (h)). */
const rest = (): number => Math.round(windowRestS() * stepHz());
/** The door (read through a cast: the red of this test stands before the door does). */
const stilled = (core: Core): State | null => (core as unknown as { stilled(): State | null }).stilled();
/** A ride on a field with no foe, at its HUD. */
function riding(window: string): Core {
  const core = makeCore(window, SEED, quietField);
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  return core;
}

describe('the stilled ride as the window stands, for the picture under the Ride stopped plate', () => {
  it('no plate, no stilled ride: null on a menu and in a ride that runs', () => {
    expect(stilled(makeCore('wide', SEED, quietField))).toBeNull();
    expect(stilled(riding('wide'))).toBeNull();
  }, RIDES_LOOP_MS);

  // The three turns of the Restart's order: upright to sideways, sideways to upright, wide to ipad.
  for (const [from, to] of [['phoneUpright', 'phoneSideways'], ['phoneSideways', 'phoneUpright'], ['wide', 'ipad']] as const) {
    it(`${from} turned to ${to} under the plate: the copy holds the view the rules hold after the same turn in a ride that runs, and the ride's own state is not touched`, () => {
      // The twin: the same ride, not halted, turned and stepped through the rest.
      const twin = riding(from);
      const told = structuredClone(twin.state()!.view);
      twin.setWindow(windowOf(to));
      for (let n = 0; n <= rest() + 1; n += 1) twin.step();
      expect(twin.layout()).toEqual(layoutWindow(windowOf(to)));
      // The windows differ where it matters here: else the test proves nothing.
      expect(twin.state()!.view, `${from} and ${to} are of one view`).not.toEqual(told);

      const core = riding(from);
      core.halt();
      expect(core.halted()).toBe(true);
      const state = core.state()!;
      const view = structuredClone(state.view), hash = core.stateHash();
      core.setWindow(windowOf(to));
      expect(core.layout(), 'the window is laid at once under the plate').toEqual(layoutWindow(windowOf(to)));
      const still = stilled(core)!;
      expect(still, 'a copy').not.toBe(state);
      expect(still.view, 'the view of the window as it stands').toEqual(twin.state()!.view);
      // All else of the copy is the ride's own, as it stood.
      expect({ ...still, view: null }).toEqual({ ...state, view: null });
      expect(state.view, 'the ride\'s own view').toEqual(view);
      expect(core.stateHash(), 'the ride\'s own hash').toBe(hash);
      expect(core.step(), 'no step under the plate').toBe(false);
    }, RIDES_LOOP_MS);
  }

  it('the page draws the copy once, inside the try of the plate and before the plate is laid (src/app/game.ts `paintPlate`)', () => {
    const page = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
    const plate = page.indexOf('function paintPlate(): void {');
    expect(plate, 'the plate\'s painting').toBeGreaterThan(-1);
    const body = page.slice(plate, page.indexOf('\n  }\n', plate));
    const tried = body.indexOf('try {'), asked = body.indexOf('core.stilled()'), drawn = body.indexOf('scene.draw(still,');
    const laid = body.indexOf('refresh();'), caught = body.indexOf('} catch (fault) {');
    expect(asked, 'the door is asked inside the try').toBeGreaterThan(tried);
    expect(drawn, 'the copy is drawn after it is asked').toBeGreaterThan(asked);
    expect(laid, 'before the plate is laid').toBeGreaterThan(drawn);
    expect(caught, 'and before the catch that hides the field').toBeGreaterThan(laid);
    expect(page.split('scene.draw(still,').length - 1, 'ONE drawing of the copy in the page').toBe(1);
    expect(body.slice(caught)).toContain('scene.root.visible = false;');
  }, READS_FILES_MS);
});
