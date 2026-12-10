// THE CLEAR PATCH OF THE FALLEN PROMPT IS MOVED ONTO THE RIDER'S GROUND PIVOT (the keeper's row O1381; the screens
// and app builder's brief of Dec 10, 2026, 8:52 AM MT: "the middle of the composed ground's clear patch stands on
// the rider's ground pivot as the view shows it (src/ui/edge-marker.ts l.103 to l.104), in the four windows, the
// patch's size and stops as the carried file writes them"; game-plan/SCREENS-run.md l.1129, "nothing is tinted
// within 4 L of the rider's ground pivot"). The fault as it was measured: tests/app/revive-patch-follows.test.ts
// (floor reader 4's red: the patch's middle stands at one place of the window, he in a walled corner).
//
// WHAT IS HELD of src/ui/revive-patch.ts `revivePatch`, the pure hand the app calls before it composes the prompt:
//   1. in the four windows of the showcase, at every Text size the prompt is carried at, for the rider's own
//      place at the start of a ride on a walled map and for nine made places across the view (near each corner,
//      each side's middle, the view's middle): the composed prompt holds ONE ground that is clear at its middle,
//      and that middle is the place's own on the window, by the rule the edge marks lay ground on the window by
//      ("Ground to window: the view's rectangle fills the window");
//   2. the patch's fade is the carried file's and its size the carried one on the ground the view shows: the
//      composed stops are those of the file composed as carried, and each radius the carried one by the base's
//      side over the side shown (the reach's own file: tests/ui/revive-patch-reach.test.ts);
//   3. nothing else moves: every other item of the composed prompt is as the carried file composes it, every
//      other element comes back the same, the moved ground differs in its fill alone, and what was given is not
//      written on;
//   4. a list with no such ground comes back as given;
//   5. THE PICK of the file (a pivot off the ground's box): a place far before the view's corner lays the middle
//      on the ground's own corner, and the ground is still told as a gradient (never its first solid colour).
// The composer is the real one: were its rule for a ground that bleeds to move, this file goes red with it.
// No pixel and no length of the game is typed: the places are shares of the view the state holds, the test's own.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { State } from '../../src/sim/index';
import { MOMENT, screens } from '../../src/ui/binders/revive_prompt';
import { compose } from '../../src/ui/compose';
import type { Composed, Item, Radial } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { revivePatch } from '../../src/ui/revive-patch';
import { textScales } from '../../src/ui/window-rule';
import type { WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { SEED, WINDOW_NAMES, layoutFile, makeCore, quietField } from '../app/helpers';

/** The limit of a test of this file, in milliseconds: it reads carried files and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The walled map of the red (tests/app/revive-patch-follows.test.ts). */
const LEVEL = 'LA1.3';
const SCREEN = screens[0];
const HALF = 2;
/** The made places across the view, as shares of its side: near one edge, the middle, near the other. The test's own. */
const EIGHTHS = 8;
const ACROSS: readonly number[] = [1, EIGHTHS / HALF, EIGHTHS - 1].map((n) => n / EIGHTHS);
/** How many sides of the view before its corner the place of the PICK lies: the test's own. */
const FAR = 2;
/** The digits a place in the window is held to: the arithmetic's, not the game's. */
const NEAR = 6;
const SLACK = 1 / 10 ** NEAR;
/** Paint that is no paint: the patch is clear at its middle. */
const CLEAR = 0;

type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
type Patch = Plate & { glow: Radial };
const isPatch = (item: Item): item is Patch => item.kind !== 'text' && item.glow !== undefined && item.glow.stops[0]!.paint.alpha === CLEAR;

interface Ride { state: State; lay: WindowLayout; deviceScale: number }

function ride(window: string): Ride {
  const core = makeCore(window, SEED, quietField);
  core.rideAt(LEVEL);
  return { state: core.state()!, lay: core.layout(), deviceScale: core.window().deviceScale };
}

const composedOf = (file: LayoutFile, r: Ride): Composed => compose(file, r.lay, { overScene: true, words, nameOf, deviceScale: r.deviceScale });
const toX = (v: State['view'], lay: WindowLayout, x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
const toY = (v: State['view'], lay: WindowLayout, y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
/** A place of the ground at a share of the view shown, from its left and top edge. */
const placeAt = (v: State['view'], sx: number, sy: number): { x: number; y: number } => ({ x: v.x - v.w / HALF + sx * v.w, y: v.y - v.h / HALF + sy * v.h });
/** An item with its gradient left out: what of it must not move. */
const bare = (item: Item): unknown => (item.kind === 'text' ? item : { ...item, glow: undefined });

describe("the FALLEN prompt's clear patch, moved onto the rider's ground pivot (revivePatch)", () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window}, Text ${scale}: the composed patch's middle is the place's own on the window; its size, its fade and every other thing are the carried file's`, () => {
      const r = ride(window);
      const { state, lay } = r;
      const file = layoutFile(SCREEN, MOMENT, lay.family, scale);
      const carried = composedOf(file, r);
      const was = carried.items.filter(isPatch);
      expect(was.length, 'the carried prompt holds one ground that is clear at its middle').toBe(1);
      const places = [state.rider.pos, ...ACROSS.flatMap((sx) => ACROSS.map((sy) => placeAt(state.view, sx, sy)))];
      for (const at of places) {
        const given = structuredClone(file.elements);
        const out = revivePatch(file.elements, at, state.view, lay);
        // What was given is not written on.
        expect(file.elements).toEqual(given);
        // The elements: as many, every other the same one, the moved ground another in its fill alone.
        expect(out.length).toBe(file.elements.length);
        // A dim behind the panel is another too, in the word `hold` alone (row O2728: it is held off him;
        // tests/ui/revive-dim-held.test.ts holds what that word does).
        const changed = out.filter((el, i) => el !== file.elements[i]);
        const written = changed.filter((el) => el.fill !== file.elements[out.indexOf(el)]!.fill);
        expect(written.length, 'one ground is written again in its fill').toBe(1);
        const from = file.elements[out.indexOf(written[0]!)]!;
        expect({ ...written[0]!, fill: from.fill }).toEqual(from);
        expect(written[0]!.fill).not.toBe(from.fill);
        for (const el of changed.filter((one) => one !== written[0])) {
          const { hold, ...rest } = el;
          expect(hold, `${el.name}: an element written again that is not the patch is held off him`).toBeDefined();
          expect(rest).toEqual(file.elements[out.indexOf(el)]!);
        }

        const moved = composedOf({ ...file, elements: out }, r);
        const now = moved.items.filter(isPatch);
        expect(now.length, 'the moved prompt holds one ground that is clear at its middle').toBe(1);
        const { glow } = now[0]!;
        // 1. Its middle is the place's own on the window.
        const want = { x: toX(state.view, lay, at.x), y: toY(state.view, lay, at.y) };
        expect(
          { across: Math.abs(glow.centre.x - want.x) <= SLACK, down: Math.abs(glow.centre.y - want.y) <= SLACK },
          `the patch's middle at (${glow.centre.x}, ${glow.centre.y}); the place at (${want.x}, ${want.y}) of the window`,
        ).toEqual({ across: true, down: true });
        // 2. Its fade is the carried file's, and its size the carried one on the ground the view shows: each
        // radius by the view's own measure, the base's side over the side shown (tests/ui/revive-patch-reach.test.ts).
        expect(Math.abs(glow.radii.x - was[0]!.glow.radii.x * (state.view.base.w / state.view.w))).toBeLessThanOrEqual(SLACK);
        expect(Math.abs(glow.radii.y - was[0]!.glow.radii.y * (state.view.base.h / state.view.h))).toBeLessThanOrEqual(SLACK);
        expect(glow.stops).toEqual(was[0]!.glow.stops);
        // 3. Nothing else moves.
        expect(moved.items.length).toBe(carried.items.length);
        moved.items.forEach((item, i) => expect(bare(item), `the item ${i}`).toEqual(bare(carried.items[i]!)));
      }
    }, TEST_MS);
  }

  it('a list with no ground that is clear at its middle comes back as given, each element the same one', () => {
    const r = ride(WINDOWS[0]!);
    const file = layoutFile(SCREEN, MOMENT, r.lay.family);
    const patch = revivePatch(file.elements, r.state.rider.pos, r.state.view, r.lay).findIndex((el, i) => el !== file.elements[i]);
    expect(patch).toBeGreaterThanOrEqual(0);
    const rest: LayoutElement[] = file.elements.filter((_, i) => i !== patch);
    const out = revivePatch(rest, r.state.rider.pos, r.state.view, r.lay);
    expect(out.length).toBe(rest.length);
    out.forEach((el, i) => expect(el).toBe(rest[i]));
  }, TEST_MS);

  it("the pick: a place far before the view's corner lays the middle on the ground's own corner, and the ground is still a gradient", () => {
    for (const window of WINDOWS) {
      const r = ride(window);
      const { state, lay } = r;
      const file = layoutFile(SCREEN, MOMENT, lay.family);
      const out = revivePatch(file.elements, placeAt(state.view, -FAR, -FAR), state.view, lay);
      const now = composedOf({ ...file, elements: out }, r).items.filter(isPatch);
      expect(now.length).toBe(1);
      const { glow, rect } = now[0]!;
      expect(Math.abs(glow.centre.x - rect.x)).toBeLessThanOrEqual(SLACK);
      expect(Math.abs(glow.centre.y - rect.y)).toBeLessThanOrEqual(SLACK);
    }
  }, TEST_MS);
});
