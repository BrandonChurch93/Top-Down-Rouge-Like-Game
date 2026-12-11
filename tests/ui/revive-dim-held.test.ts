// UNDER THE FALLEN PROMPT NO FADING GROUND OF THE PROMPT LAYS ANY STRENGTH WITHIN THE CLEAR REACH OF THE PATCH
// ABOUT THE RIDER'S GROUND PIVOT (the keeper's row O2728; game-plan/SCREENS-run.md l.1129: "nothing is tinted
// within 4 L of the rider's ground pivot"; the lead's ruling as the screens and app builder quotes it, Dec 10,
// 2026, 10:47 AM MT: "nothing is tinted within 4 L of the ground pivot of the rider, and a dim of the prompt is
// a tint: within that reach the ground and the rider are drawn as they are"; his cure, the same mail: "the
// prompt's dim is held off by the clear stop of the patch (the dim is not drawn within the patch's clear reach
// about the pivot); the carried piece's own reach is NOT shortened").
//
// THE FAULT AS IT WAS MEASURED (floor reader 6, on the built page of agent/screens-t64-slot, the rider at rest on
// LA1.3, the pixels within 1 L of his pivot against the same ground with no prompt): the carried "local dim"
// (the dark ground behind the FALLEN panel) darkens 0.97 of them on the computer, 1.00 on the iPad and the
// upright phone, 0.84 on the sideways phone.
//
// A RED, written before its cure.
//
// HOW IT IS HELD:
//   - THE PROMPT is the real carried file of each window at each Text size, laid as the app lays it
//     (src/ui/revive-patch.ts `revivePatch`, then the real composer) on the view a ride of the app stands at.
//   - THE CLEAR REACH is read, never typed: the one ground of the composed prompt that is clear at its middle
//     (the patch), its middle, and its radii by the place of the stop where its tint begins.
//   - EVERY OTHER FADING GROUND of the composed prompt (a `glow`) is made into the bytes the painter lays
//     (src/ui/paint.ts `glowBytes`: the picture's dots, the strength in the fourth byte), and no dot whose middle
//     lies within the clear reach holds any strength.
//   - WHERE HE STANDS: where the ride has him, at made places of the view (the test's own shares of it), and on
//     the middle of each such ground, where it is strongest.
//   - THE CARRIED PIECE'S OWN REACH IS NOT SHORTENED: each such ground keeps the box, the middle, the radii and
//     the stops the carried file composes to; at and past the patch's rim (where the edge's own tint is whole)
//     its dots are the carried ones, byte for byte; and nowhere is a dot stronger than the carried one.
// No pixel and no length of the game is typed.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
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
/** Paint that is no paint. */
const CLEAR = 0;
/** The bytes of a dot of the painter's picture, the strength the last of them. */
const CHANNELS = 4;
/** The middle of a length: half of it. */
const HALF = 2;
/** The made places of the view he is stood at, as shares of its sides from its corner: a quarter and three quarters each way. The test's own. */
const QUARTER = 4;
const SHARES: readonly number[] = [1 / QUARTER, 1 - 1 / QUARTER];

type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
type Ground = Plate & { glow: Radial };
const isGround = (item: Item): item is Ground => item.kind !== 'text' && item.glow !== undefined;
const isPatch = (item: Ground): boolean => item.glow.stops[0]!.paint.alpha === CLEAR;

interface Ride { state: State; lay: WindowLayout; deviceScale: number }

function ride(window: string): Ride {
  const core = makeCore(window, SEED, quietField);
  core.rideAt(LEVEL);
  return { state: core.state()!, lay: core.layout(), deviceScale: core.window().deviceScale };
}

const composedOf = (file: LayoutFile, r: Ride): Composed => compose(file, r.lay, { overScene: true, words, nameOf, deviceScale: r.deviceScale });

/** The fading grounds of a composed prompt: the one that is clear at its middle, and the others in their order. */
function groundsOf(made: Composed): { patch: Radial; others: Ground[] } {
  const all = made.items.filter(isGround);
  const patches = all.filter(isPatch);
  expect(patches.length, 'the grounds of the prompt that are clear at their middle').toBe(1);
  return { patch: patches[0]!.glow, others: all.filter((item) => !isPatch(item)) };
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

/** A place of the window as a place of the ground the view shows (the edge marks' rule, turned about: src/ui/edge-marker.ts `place`). */
function groundAt(px: { x: number; y: number }, view: State['view'], lay: WindowLayout): { x: number; y: number } {
  return { x: view.x - view.w / HALF + (px.x / lay.widthPx) * view.w, y: view.y - view.h / HALF + (px.y / lay.heightPx) * view.h };
}

let paint: typeof import('../../src/ui/paint');

describe("no fading ground of the FALLEN prompt lays any strength within the patch's clear reach about the rider's ground pivot", () => {
  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    paint = await import('../../src/ui/paint');
  });

  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window}, Text ${scale}: where the ride has him, at made places of the view, and on the middle of each ground`, () => {
      const r = ride(window);
      const { state, lay } = r;
      const { view } = state;
      const file = layoutFile(SCREEN, MOMENT, lay.family, scale);
      const carried = groundsOf(composedOf(file, r)).others;
      // The test holds something: the prompt carries a fading ground besides the patch.
      expect(carried.length, 'the fading grounds of the carried prompt besides the patch').toBeGreaterThan(0);

      const corner = { x: view.x - view.w / HALF, y: view.y - view.h / HALF };
      const places = [
        { name: 'where the ride has him', pivot: state.rider.pos },
        ...SHARES.flatMap((across) => SHARES.map((down) => ({ name: `${across} across and ${down} down the view`, pivot: { x: corner.x + across * view.w, y: corner.y + down * view.h } }))),
        ...carried.map((ground, k) => ({ name: `the middle of ground ${k}`, pivot: groundAt(ground.glow.centre, view, lay) })),
      ];
      const side = paint.GLOW_SIDE;
      const top = 2 ** 8 - 1;
      for (const { name, pivot } of places) {
        const laid = { ...file, elements: revivePatch(file.elements, pivot, view, lay) };
        const { patch, others } = groundsOf(composedOf(laid, r));
        expect(others.length, `${name}: the fading grounds besides the patch`).toBe(carried.length);
        const begins = tintFrom(patch);
        const whole = patch.stops[patch.stops.length - 1]!.at;
        expect(begins, `${name}: the patch is clear some way from its middle`).toBeGreaterThan(0);
        others.forEach((ground, k) => {
          const was = carried[k]!;
          // The carried piece's own reach is not shortened: its box and its fade are the file's.
          expect(ground.rect, `${name}: the box of ground ${k}`).toEqual(was.rect);
          expect({ centre: ground.glow.centre, radii: ground.glow.radii, stops: ground.glow.stops }, `${name}: the fade of ground ${k}`).toEqual({ centre: was.glow.centre, radii: was.glow.radii, stops: was.glow.stops });
          const now = paint.glowBytes(ground.rect, ground.glow);
          const before = paint.glowBytes(was.rect, was.glow);
          let tinted = 0;
          let strongest = 0;
          let changedPastRim = 0;
          let stronger = 0;
          for (let row = 0; row < side; row += 1) for (let col = 0; col < side; col += 1) {
            // A dot's middle, as the painter reads it (src/ui/paint.ts `glowBytes`).
            const dx = ground.rect.x + ((col + 1 / HALF) / side) * ground.rect.width - patch.centre.x;
            const dy = ground.rect.y + ((row + 1 / HALF) / side) * ground.rect.height - patch.centre.y;
            const from = Math.hypot(dx / patch.radii.x, dy / patch.radii.y);
            const at = (row * side + col) * CHANNELS;
            const strength = now[at + CHANNELS - 1]!;
            if (from < begins && strength !== CLEAR) { tinted += 1; strongest = Math.max(strongest, strength); }
            if (strength > before[at + CHANNELS - 1]!) stronger += 1;
            if (from >= whole) for (let c = 0; c < CHANNELS; c += 1) if (now[at + c] !== before[at + c]) { changedPastRim += 1; break; }
          }
          // THE RED: within the clear reach about his pivot the ground is drawn as it is.
          expect(
            { dots: tinted, strongest },
            `${name} (the pivot at ${pivot.x}, ${pivot.y} of the ground): ground ${k} of the prompt lays strength on ${tinted} dots of its picture within the patch's clear reach, the strongest ${strongest} of ${top}`,
          ).toEqual({ dots: 0, strongest: 0 });
          expect(stronger, `${name}: the dots of ground ${k} that are stronger than the carried ones`).toBe(0);
          expect(changedPastRim, `${name}: the dots of ground ${k} at and past the patch's rim that are not the carried ones`).toBe(0);
        });
      }
    }, TEST_MS);
  }
});
