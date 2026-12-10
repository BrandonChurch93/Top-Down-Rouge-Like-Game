// ROUND THE FALLEN RIDER STANDS A RED RING WITH FOUR POINTS (the keeper's row O2727; game-plan/SCREENS-run.md
// l.1129: "Round the fallen rider stands a red ring with four points, 3 L across on every shape: an outline, the
// ground inside it left as it is, not a filled disc (LR499; its painting is owed, and until it lands the ring is
// drawn by code)"; game-plan/LEAD-RULINGS.md l.658, LR499: "The mark round the rider is a red ring, 3 L across,
// the ground inside left as it is (P2-35); its art is owed"; the lead's ruling as the screens and app builder
// quotes it, Dec 10, 2026, 10:47 AM MT: "THE RED RING IS OWED AND A FAULT: 'drawn by code until its painting
// lands'", and his order: "an outline with four points, 3 L across in every window, the ground inside left as
// it is").
//
// THE FAULT AS IT WAS LOOKED AT (floor reader 6, the built page of agent/screens-t64-slot, the prompt raised at
// rest and in the upper left corner of LA1.3, the four windows): no ring is drawn. The carried files hold one
// as a stand-in inside the stand-in of the field, and over a ride that stand-in is left out whole
// (src/ui/compose.ts `overScene`).
//
// A RED, written before its cure.
//
// HOW IT IS HELD, on the screen composed as the page composes it (./helpers `composed`):
//   - THE RIDE is the app's own (Core.rideAt) on the walled map of the corner's stills, with no foe on it; the
//     lethal hit is this test's hand with the revives of the data left, and the rules raise the prompt
//     (tests/app/revive-patch-follows.test.ts has the same). Two places: where the ride has him, and the upper
//     left corner, where the camera stops at the map's edge and he does not.
//   - HIS PLACE ON THE WINDOW is the rules' place of him by the view the camera shows (the edge marks' rule,
//     src/ui/edge-marker.ts `place`).
//   - AN OUTLINE is a composed item of the kind `ring` (a line round an oval, no fill) whose middle is his place.
//     THE RING'S LINE is the strongest of them. It is as wide and as high as the data's
//     `revive_prompt_ring_across_L` on the ground the view shows (the window's side over the view's side).
//   - ITS POINTS are the other things of the line's colour whose middles stand on the line: as many as the
//     data's `revive_prompt_ring_points`, at even turns round him.
//   - THE GROUND INSIDE IS LEFT AS IT IS: no outline has a fill, and no point reaches nearer him than half the
//     ring's radius (the test's own share).
// No pixel and no length of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID, stepHz } from '../../src/sim/index';
import { MOMENT as PROMPT } from '../../src/ui/binders/revive_prompt';
import type { Item } from '../../src/ui/compose';
import { SEED, WINDOW_NAMES, composed, handLimit, makeCore, quietField } from './helpers';

/** The limit of a test of this file, in milliseconds: it rides the real loop (a named number of its own). */
const TEST_MS = 240_000;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The walled map of the corner's stills (tests/app/revive-patch-follows.test.ts has the same). */
const LEVEL = 'LA1.3';
/** The middle of a length: half of it. */
const HALF = 2;
/** The rounding of a place on the screen, in pixels. */
const HAIR = 1 / 100;
/** A whole turn, in the measure Math.atan2 answers in. */
const TURN = HALF * Math.PI;
/** The rounding of a turn: the hair over a pixel's reach is far under it. */
const TURN_HAIR = 1 / 1000;
/** The two legs to the upper left corner: toward the left wall, then up along it (the smaller x, the smaller y). */
const LEGS: readonly (readonly [number, number])[] = [[-STEER_GRID, 0], [0, -STEER_GRID]];
/** The two places he is felled at. */
const PLACES = ['where the ride has him', `in the upper left corner of ${LEVEL}`] as const;

type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
const middleOf = (item: Plate): { x: number; y: number } => ({ x: item.rect.x + item.rect.width / HALF, y: item.rect.y + item.rect.height / HALF });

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

/** The lethal hit by this test's hand, with the revives of the data left; the rules then raise the prompt. */
function fell(core: Core): void {
  const struck = core.state()!;
  struck.rider.reviveLeft = settingNumber('revive_charges');
  struck.rider.hp = 0;
  for (let n = 0; core.state()!.run.overlay === null && core.state()!.run.end === null && n < handLimit(); n++) core.step();
  expect(core.state()!.run.overlay?.kind).toBe('revive');
  expect(core.screen()).toEqual({ id: 'revive_prompt', moment: PROMPT });
}

describe('the FALLEN prompt: round the fallen rider stands a red ring with four points, an outline as wide as the data says', () => {
  for (const window of WINDOWS) for (const place of PLACES) {
    it(`${window}, ${place}: an outline round his ground pivot, as wide as revive_prompt_ring_across_L on the ground shown, with revive_prompt_ring_points points on it and nothing laid inside`, () => {
      const core = makeCore(window, SEED, quietField);
      core.rideAt(LEVEL);
      if (place !== PLACES[0]) {
        for (const [x, y] of LEGS) expect(rideUntilHeld(core, x, y), 'he comes to stand within the limit').toBeLessThan(handLimit());
        core.steer(0, 0);
      }
      fell(core);

      const state = core.state()!;
      const lay = core.layout();
      const { view } = state;
      // His place on the window, and the pixels to the L of the ground shown, across and down.
      const perL = { x: lay.widthPx / view.w, y: lay.heightPx / view.h };
      const at = { x: (state.rider.pos.x - (view.x - view.w / HALF)) * perL.x, y: (state.rider.pos.y - (view.y - view.h / HALF)) * perL.y };
      const about = (p: { x: number; y: number }): boolean => Math.abs(p.x - at.x) <= HAIR && Math.abs(p.y - at.y) <= HAIR;

      const plates = composed(core).items.filter((item): item is Plate => item.kind !== 'text');
      const outlines = plates.filter((item) => item.kind === 'ring' && item.stroke !== null && item.strokeW > 0 && about(middleOf(item)));
      // THE RED: a ring stands round him.
      expect(outlines.length, `the outlines whose middle is his place (${at.x}, ${at.y}) on the window`).toBeGreaterThan(0);
      // An outline, not a filled disc.
      for (const outline of outlines) expect(outline.fill, 'an outline has no fill').toBeNull();

      // The ring's line: the strongest outline. As wide and as high as the data's reach on the ground shown.
      const line = outlines.reduce((best, item) => (item.stroke!.alpha * item.alpha > best.stroke!.alpha * best.alpha ? item : best));
      const across = settingNumber('revive_prompt_ring_across_L');
      expect(
        { across: Math.abs(line.rect.width - across * perL.x) <= HAIR, down: Math.abs(line.rect.height - across * perL.y) <= HAIR },
        `the ring's line is ${line.rect.width / perL.x} L across and ${line.rect.height / perL.y} L down; the data's revive_prompt_ring_across_L is ${across}`,
      ).toEqual({ across: true, down: true });

      // Its points: the other things of the line's colour whose middles stand on the line.
      const radius = { x: line.rect.width / HALF, y: line.rect.height / HALF };
      const out = (p: { x: number; y: number }): number => Math.hypot((p.x - at.x) / radius.x, (p.y - at.y) / radius.y);
      const coloured = plates.filter((item) => !outlines.includes(item) && (item.fill?.color === line.stroke!.color || item.stroke?.color === line.stroke!.color));
      const points = coloured.filter((item) => Math.abs(out(middleOf(item)) - 1) <= HAIR / Math.min(radius.x, radius.y));
      const wanted = settingNumber('revive_prompt_ring_points');
      expect(points.length, "the points on the ring's line; the data's revive_prompt_ring_points").toBe(wanted);
      // At even turns round him: each a share of a whole turn from the first.
      const turns = points.map((item) => Math.atan2(middleOf(item).y - at.y, middleOf(item).x - at.x)).sort((a, b) => a - b);
      turns.forEach((turn, i) => expect(Math.abs(turn - turns[0]! - (i * TURN) / wanted), `the turn of point ${i} from the first`).toBeLessThanOrEqual(TURN_HAIR));

      // The ground inside is left as it is: no point reaches nearer him than half the ring's radius.
      for (const point of points) {
        const corners = [point.rect.x, point.rect.x + point.rect.width].flatMap((x) => [point.rect.y, point.rect.y + point.rect.height].map((y) => ({ x, y })));
        for (const corner of corners) expect(out(corner), 'a corner of a point, in radii of the ring from him').toBeGreaterThan(1 / HALF);
      }
    }, TEST_MS);
  }
});
