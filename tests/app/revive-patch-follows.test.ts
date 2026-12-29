// UNDER THE FALLEN PROMPT THE CLEAR PATCH FOLLOWS THE RIDER (row O1381 of the keeper's list: "under the Revive
// prompt the untinted patch stands at one place of the window and does not follow the rider, so in a corner the
// knight's own paint is tinted", MEASURED by the knight's painter on main f66c178e, LA1.3, the upper left corner;
// asked there: "the patch's middle is the rider's ground pivot on the window on that step, by the camera's own
// numbers; red first by a test with him in a walled map's corner in the four windows". The plan's line:
// game-plan/SCREENS-run.md l.1129, "nothing is tinted within 4 L of the rider's ground pivot". The screens and
// app builder's yes of Dec 10, 2026, 7:25 AM MT: "a RED of yours, ONE new file under tests/app ... the four
// windows ... Write it as shares (the rider's pivot as a share of the view against the fade's middle as a share
// of the window), so no pixel is pinned").
//
// A RED, written before its cure: the cure is the screens and app builder's.
//
// HOW IT IS HELD:
//   - THE RIDE is the app's own (Core.rideAt: the view the window is handed, src/ui/hud-top.ts `windowView`), on
//     the walled map of the corner's stills, with no foe on it. He is steered to one wall until he stands, then
//     along it to the next until he stands: the upper left corner. (A ride straight at the corner meets a pillar.)
//   - THE LETHAL HIT is this test's hand, with the revives of the data left, as tests/app/death-moment.test.ts
//     `struck` has it; the rules then raise the prompt.
//   - THE PATCH is the one ground of the composed prompt that fades round a middle and is clear at that middle
//     (src/ui/compose.ts `Radial`: before the first stop the first colour stands): the carried file's edge
//     vignette. Its middle is read as a share of the window (the WindowLayout's widthPx and heightPx).
//   - THE RIDER'S GROUND PIVOT is the rules' own place of him (state.rider.pos), as a share of the view the
//     camera shows on that step: from the view's left and top edge, over its side. That is the rule the app's
//     edge marks use to lay ground on the window (src/ui/edge-marker.ts, `toX` and `toY`: "the view's rectangle
//     fills the window").
// No pixel and no length of the game is typed: every place is read from the state, the layout and the composed
// screen, and the two are held equal as shares.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID, stepHz } from '../../src/sim/index';
import type { State } from '../../src/sim/index';
import { MOMENT as PROMPT } from '../../src/ui/binders/revive_prompt';
import { SEED, WINDOW_NAMES, composed, handLimit, makeCore, quietField } from './helpers';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The walled map of the corner's stills (tests/world/rider/ride-view.test.ts has the same). */
const LEVEL = 'LA1.3';
/** The middle of a rectangle: half its side (src/ui/edge-marker.ts l.42 says the same). */
const HALF = 2;
/** The rounding of a place on the screen, in pixels; held here as a share of the window's side. */
const HAIR = 1 / 100;
/** Paint that is no paint: the patch is clear at its middle. */
const CLEAR = 0;
/** The two legs to the upper left corner: toward the left wall, then up along it (the smaller x, the smaller y). */
const LEGS: readonly (readonly [number, number])[] = [[-STEER_GRID, 0], [0, -STEER_GRID]];

/** A point of the ground as a share of the view shown: from the view's left and top edge, over its side. */
function shareOfView(state: State, at: { x: number; y: number }): { x: number; y: number } {
  const { view } = state;
  return { x: (at.x - (view.x - view.w / HALF)) / view.w, y: (at.y - (view.y - view.h / HALF)) / view.h };
}

/** Steer one way until he has stood a second where he is (a wall holds him). Returns the steps taken. */
function rideUntilHeld(core: Core, x: number, y: number): number {
  core.steer(x, y);
  let stood = 0;
  let steps = 0;
  let was = { x: Number.NaN, y: Number.NaN };
  while (stood < stepHz() && steps < handLimit()) {
    const { pos } = core.state()!.rider;
    stood = pos.x === was.x && pos.y === was.y ? stood + 1 : 0;
    was = { x: pos.x, y: pos.y };
    core.step();
    steps += 1;
  }
  return steps;
}

/** The middle of the composed prompt's clear patch, as a share of the window. Throws where there is not exactly one such ground. */
function patchMiddle(core: Core): { x: number; y: number } {
  const lay = core.layout();
  const middles: { x: number; y: number }[] = [];
  for (const item of composed(core).items) {
    if (item.kind === 'text' || item.glow === undefined) continue;
    if (item.glow.stops[0]!.paint.alpha !== CLEAR) continue;
    middles.push({ x: item.glow.centre.x / lay.widthPx, y: item.glow.centre.y / lay.heightPx });
  }
  expect(middles.length, 'the grounds of the prompt that are clear at their middle').toBe(1);
  return middles[0]!;
}

it('keeps the four-point FALLEN outline on the live field at the rider’s ground pivot', () => {
  const core = makeCore('wide', SEED, quietField);
  core.rideAt(LEVEL);
  rideUntilHeld(core, -STEER_GRID, 0);
  const state = core.state()!;
  state.rider.reviveLeft = settingNumber('revive_charges');
  state.rider.hp = 0;
  core.step();
  expect(core.screen().id).toBe('revive_prompt');
  const { widthPx, heightPx } = core.layout();
  const pivot = shareOfView(state, state.rider.pos);
  const diameter = settingNumber('revive_prompt_ring_across_L') * widthPx / state.view.w;
  const items = composed(core).items;
  const ring = items.find(i => i.kind === 'ring' && Math.abs(i.rect.width - diameter) < HAIR);
  if (!ring || ring.kind !== 'ring') throw Error('missing FALLEN outline on live field');
  expect(ring.fill).toBeNull();
  const cx = pivot.x * widthPx, cy = pivot.y * heightPx;
  expect(ring.rect.x + diameter / 2).toBeCloseTo(cx);
  expect(ring.rect.y + diameter / 2).toBeCloseTo(cy);
  const points = items.filter(i => i.kind === 'rect' && i.turn && i.fill?.color === ring.stroke?.color);
  expect(points).toHaveLength(settingNumber('revive_prompt_ring_points'));
  for (const { rect } of points) {
    expect(Math.hypot(rect.x + rect.width / 2 - cx, rect.y + rect.height / 2 - cy)).toBeCloseTo(diameter / 2, 0);
  }
});

describe("the FALLEN prompt: the clear patch stands on the rider's ground pivot", () => {
  for (const window of WINDOWS) {
    it(`${window}: in the upper left corner of ${LEVEL} the patch's middle, as a share of the window, is his pivot's share of the view`, () => {
      const core = makeCore(window, SEED, quietField);
      core.rideAt(LEVEL);
      // A walled map: the legal ground has a left and an upper edge.
      const bounds = core.state()!.field.bounds;
      expect(bounds?.x0 ?? null, 'the left wall of the map').not.toBeNull();
      expect(bounds?.y0 ?? null, 'the upper wall of the map').not.toBeNull();
      // Where he is shown in the open, at the start: his rest place.
      const open = shareOfView(core.state()!, core.state()!.rider.pos);
      for (const [x, y] of LEGS) expect(rideUntilHeld(core, x, y), 'he comes to stand within the limit').toBeLessThan(handLimit());
      core.steer(0, 0);
      // The lethal hit by this test's hand, with the revives of the data left.
      const struck = core.state()!;
      struck.rider.reviveLeft = settingNumber('revive_charges');
      struck.rider.hp = 0;
      for (let n = 0; core.state()!.run.overlay === null && core.state()!.run.end === null && n < handLimit(); n++) core.step();
      expect(core.state()!.run.overlay?.kind).toBe('revive');
      expect(core.screen()).toEqual({ id: 'revive_prompt', moment: PROMPT });

      const state = core.state()!;
      const lay = core.layout();
      const rider = shareOfView(state, state.rider.pos);
      // THE CORNER: the camera stops at the map's edge and he does not, so he is shown left of and above his rest place.
      expect(rider.x, 'in the corner he is shown left of his rest place').toBeLessThan(open.x);
      expect(rider.y, 'in the corner he is shown above his rest place').toBeLessThan(open.y);
      // THE RED: the patch's middle is where he is shown.
      const patch = patchMiddle(core);
      expect(
        { across: Math.abs(patch.x - rider.x) <= HAIR / lay.widthPx, down: Math.abs(patch.y - rider.y) <= HAIR / lay.heightPx },
        `the patch's middle at (${patch.x}, ${patch.y}) of the window; his pivot at (${rider.x}, ${rider.y}) of the view`,
      ).toEqual({ across: true, down: true });
    });
  }
});
