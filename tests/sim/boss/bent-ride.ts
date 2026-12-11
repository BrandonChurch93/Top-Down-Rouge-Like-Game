// THE TESTS' OWN RIDE ROUND A SOLID (the keeper's row O3090: the way-out check finds a ride bent round a
// solid, src/sim/boss/index.ts, placeOf, "THE BENT RIDE"). No test of its own: a file of the tests' hands.
// Written in angles: the module has its own arithmetic (pastSolid, square roots alone), and a test that
// rides a kept way again must not read the module's hand to do it.
import { moveRound, solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Enemy, Solid, SolidShape, State, Vec } from '../../../src/sim/contract/index';
import { NEAR } from './helpers';

/** A hair of the tests' arithmetic. */
const HAIR = NEAR * NEAR;
/** The step of a test along a line it reads for solids, in L: a limit of the tests. */
const LINE_STEP_L = 1 / 64;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const lean = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** True when the straight line between two places is clear of the solid for a body: read a step of the tests at a time. */
export function lineClear(shape: SolidShape, from: Vec, to: Vec, body: number): boolean {
  const n = Math.max(1, Math.ceil(away(from, to) / LINE_STEP_L));
  for (let i = 0; i <= n; i++) {
    if (solidGap(shape, from.x + ((to.x - from.x) * i) / n, from.y + ((to.y - from.y) * i) / n, body) < -HAIR) return false;
  }
  return true;
}

/**
 * The heading that passes a solid by a side: of the lines from the place that touch a round end of the solid
 * grown by his body, the one turned farthest to that side of the way to the solid's middle.
 */
export function headingPast(shape: SolidShape, p: Vec, body: number, side: 1 | -1): number {
  const ends: Vec[] = shape.kind === 'circle'
    ? [{ x: shape.x, y: shape.y }]
    : [{ x: shape.x - shape.hx, y: shape.y - shape.hy }, { x: shape.x + shape.hx, y: shape.y + shape.hy }];
  const toMiddle = Math.atan2(shape.y - p.y, shape.x - p.x);
  let best = toMiddle;
  let most = -Infinity;
  for (const c of ends) {
    const heading = Math.atan2(c.y - p.y, c.x - p.x) + side * Math.asin(Math.min(1, (shape.r + body) / away(c, p)));
    const turned = side * lean(heading - toMiddle);
    if (turned > most) {
      most = turned;
      best = heading;
    }
  }
  return best;
}

/** A ride round a solid by a side, a stride a tick, each the field's own step over the solids given: where he stands after each tick, the first his start. */
export function steered(solids: readonly Solid[], solid: Solid, from: Vec, body: number, stride: number, side: 1 | -1, ticks: number): Vec[] {
  const path: Vec[] = [{ ...from }];
  let p = from;
  for (let i = 0; i < ticks; i++) {
    const heading = headingPast(solid.shape, p, body, side);
    p = moveRound(solids, p.x, p.y, body, Math.cos(heading) * stride, Math.sin(heading) * stride);
    path.push(p);
  }
  return path;
}

/**
 * The solid and the side a kept way's turn was ridden round: of the props that stand and the boss's body, the
 * one whose ride by `steered` from his place ends nearest the turn, within his body of it; null with none.
 */
export function solidOfTurn(state: State, boss: Enemy, from: Vec, body: number, stride: number, turn: { at: Vec; ticks: number }): { shape: SolidShape; side: 1 | -1 } | null {
  const solids: Solid[] = [...solidsOf(state), { id: -1, class: 'small', shape: solidCircle(boss.pos.x, boss.pos.y, boss.radius) }];
  let best: { shape: SolidShape; side: 1 | -1 } | null = null;
  let least = body;
  for (const solid of solids) {
    if (solidGap(solid.shape, from.x, from.y, body) > turn.ticks * stride) continue;
    for (const side of [1, -1] as const) {
      const off = away(steered(solids, solid, from, body, stride, side, turn.ticks)[turn.ticks]!, turn.at);
      if (off < least) {
        least = off;
        best = { shape: solid.shape, side };
      }
    }
  }
  return best;
}
