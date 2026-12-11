// THE CLEAR PATCH OF THE FALLEN PROMPT REACHES AS FAR ON THE GROUND SHOWN AS THE CARRIED FILE WRITES IT ON THE
// VIEW OF 1.00 (game-plan/SCREENS-run.md l.1129: "nothing is tinted within 4 L of the rider's ground pivot"; the
// carried files' own note: "an oval gradient centred on the rider, clear to 4 L on the short axis"; the screens
// and app builder's brief of Dec 10, 2026, 10:04 AM MT: "a failing test first (tests/ui ...; on the real carried
// revive_prompt files of the four windows and a view at the zoom a ride stands at: no stop of the ground's tint
// begins nearer the pivot than the plan's reach, read on the ground shown) ... the patch's radii follow the
// ground the view shows, the fade's shape as the file writes it. No number typed: the reach at the view of 1.00
// is the carried file's own ..., so the view's own measure against it gives the rest").
//
// THE FAULT AS IT WAS MEASURED (floor reader 6, on the built page of agent/screens-t64-slot d761c877, the rider
// held in the upper left corner of LA1.3, the four windows, Text 100, 125 and 150): the tint begins 3.0 L from
// his pivot on the short axis. The carried oval is written for the view that shows the window itself (1.00),
// and a ride stands closer (the field zoom, src/sim/contract/state.ts `fieldZoomStart`), so the same pixels are
// fewer L of the ground shown.
//
// A RED, written before its cure (src/ui/revive-patch.ts `revivePatch`).
//
// HOW IT IS HELD:
//   - THE PLAN'S REACH is read, never typed: the carried file composed as it is carried, its patch's radius
//     times the place of the stop where its tint begins, as L of the ground of the view of 1.00 (the state's
//     own `view.base`: the window's side over the base's side is that view's pixels to the L).
//   - THE REACH SHOWN is the same reading of the prompt as the app lays it (revivePatch, then the real
//     composer), as L of the ground the view shows (the window's side over the view's side: the rule the edge
//     marks lay ground on the window by, src/ui/edge-marker.ts `place`).
//   - THE VIEWS: the one a ride of the app stands at when it begins (the rules' own, by Core.rideAt), and that
//     view made closer, as wide as the window itself and wider (a ring fight), by the state's own base and the
//     test's own shares of it. On each, on each axis, the tint begins no nearer the pivot than the carried reach and
//     no farther: the patch's size follows the ground shown.
//   - THE FADE'S SHAPE is the file's: the stops are the carried ones, and the oval's two radii stand to one
//     another as the carried ones do.
// No pixel and no length of the game is typed.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { State } from '../../src/sim/index';
import { MOMENT, screens } from '../../src/ui/binders/revive_prompt';
import { compose } from '../../src/ui/compose';
import type { Composed, Item, Radial } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { revivePatch } from '../../src/ui/revive-patch';
import { textScales } from '../../src/ui/window-rule';
import type { WindowLayout } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { SEED, WINDOW_NAMES, layoutFile, makeCore, quietField } from '../app/helpers';

/** The limit of a test of this file, in milliseconds: it reads carried files and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The walled map of the corner's stills (tests/app/revive-patch-follows.test.ts). */
const LEVEL = 'LA1.3';
const SCREEN = screens[0];
/** The digits a length is held to: the arithmetic's, not the game's. */
const NEAR = 6;
const SLACK = 1 / 10 ** NEAR;
/** Paint that is no paint: the patch is clear at its middle. */
const CLEAR = 0;
/** The made views, as shares of the view that shows the window itself: half of it (closer than any ride), that view, and one half as wide again (a ring fight). The test's own. */
const HALF = 2;
const MADE: readonly number[] = [1 / HALF, 1, 1 + 1 / HALF];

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

/** The one ground of a composed prompt that is clear at its middle. */
function patchOf(made: Composed): Radial {
  const found = made.items.filter(isPatch);
  expect(found.length, 'the grounds of the prompt that are clear at their middle').toBe(1);
  return found[0]!.glow;
}

/** Where the tint begins, as a share of the radius: the place of the last stop of the clear run from the middle. */
function tintFrom(glow: Radial): number {
  let at = glow.stops[0]!.at;
  for (const stop of glow.stops) {
    if (stop.paint.alpha !== CLEAR) break;
    at = stop.at;
  }
  return at;
}

/** The patch's reach on the ground, across and down, in L: its clear radius in pixels over the pixels to the L of a view of the sides given. */
function reachOf(glow: Radial, lay: WindowLayout, side: { w: number; h: number }): { across: number; down: number } {
  const share = tintFrom(glow);
  return { across: (glow.radii.x * share) / (lay.widthPx / side.w), down: (glow.radii.y * share) / (lay.heightPx / side.h) };
}

/** A view of the same middle, `share` of the view that shows the window itself on each side. */
function viewOf(view: State['view'], share: number): State['view'] {
  return { ...view, w: view.base.w * share, h: view.base.h * share, zoom: share };
}

describe("the FALLEN prompt's clear patch reaches as far on the ground shown as the carried file writes it on the view of 1.00", () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window}, Text ${scale}: on the view a ride stands at, and on made views, the tint begins no nearer his pivot than the carried reach`, () => {
      const r = ride(window);
      const { state, lay } = r;
      const file = layoutFile(SCREEN, MOMENT, lay.family, scale);
      const carried = patchOf(composedOf(file, r));
      // The plan's reach: the carried file's own, on the view that shows the window itself.
      const plan = reachOf(carried, lay, state.view.base);
      expect(plan.across).toBeGreaterThan(0);
      expect(plan.down).toBeGreaterThan(0);

      const views = [{ name: 'the view the ride stands at', view: state.view }, ...MADE.map((share) => ({ name: `a view ${share} of the window's own`, view: viewOf(state.view, share) }))];
      for (const { name, view } of views) {
        const laid = { ...file, elements: revivePatch(file.elements, state.rider.pos, view, lay) };
        const glow = patchOf(composedOf(laid, r));
        const shown = reachOf(glow, lay, view);
        // THE RED: on the ground shown the tint begins where the carried file begins it, on each axis.
        expect(
          { across: shown.across >= plan.across - SLACK, down: shown.down >= plan.down - SLACK },
          `${name} (${view.w} by ${view.h} L, the window's own ${view.base.w} by ${view.base.h}): the tint begins ${shown.across} L across and ${shown.down} L down from his pivot; the carried reach is ${plan.across} across and ${plan.down} down`,
        ).toEqual({ across: true, down: true });
        // The patch's size follows the ground shown: it is no wider than the carried reach either.
        expect(Math.abs(shown.across - plan.across), `${name}: the reach across`).toBeLessThanOrEqual(SLACK);
        expect(Math.abs(shown.down - plan.down), `${name}: the reach down`).toBeLessThanOrEqual(SLACK);
        // The fade's shape is the file's: its stops, and its two radii one to the other.
        expect(glow.stops).toEqual(carried.stops);
        expect(Math.abs(glow.radii.x * carried.radii.y - glow.radii.y * carried.radii.x), `${name}: the oval's shape`).toBeLessThanOrEqual(SLACK * carried.radii.x * carried.radii.y);
      }
    }, TEST_MS);
  }
});
