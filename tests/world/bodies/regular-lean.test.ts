// THE REGULAR BODIES' LEAN GOES BY THE WAY THEY GO (the rule of row O2633 of work/OWED.md, built for the big
// bodies in src/world/bodies/big/way.ts; the giants painter's mail of Dec 10, 2026, 7:03 PM MT and my answer of
// 7:11 PM MT: the rule stays in his file, src/world/bodies/clip.ts reads it).
// THE PLAN (game-plan/ENEMIES-behaviours.md l.618): "A code tilt of up to `enemy_facing_tilt_deg` 8 degrees into
// travel can sell direction but never change the hurt shape."
// BEFORE: a regular body that walked leaned by its walk's share of that limit to the side it faced, whatever way
// it went: walking up the screen it held its head down it.
// THE RED CONTROL: the walk's line of clip.ts (keyPose) without `leanOf`: the tests of the way fail.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { PAINTED } from '../../../src/world/bodies/index';
import { leanOf } from '../../../src/world/bodies/big/way';
import { poseAt } from '../../../src/world/bodies/clip';
import type { Moment } from '../../../src/world/bodies/clip';
import { momentOf, regularBody, regularPainter } from '../../../src/world/bodies/regular';
import type { FrameBook } from '../../../src/world/bodies/regular';
import { BODY_TEST_LIMIT_MS } from './limit';
import { withWord } from './made';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const QUARTER = Math.PI / 2;
/** The ways of the test: right, down, left, up (the contract's `moveAngle`: 0 to the right, a quarter turn down). */
const RIGHT = 0, DOWN = QUARTER, LEFT = Math.PI, UP = -QUARTER;
/** Ticks enough to pass through every key of a walk more than once: a count of the test, no time of the game. */
const TICKS = Array.from({ length: 240 }, (_, t) => t);
const item = (look: string, form: string, over: Record<string, unknown> = {}): WorldItem =>
  ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, ...over }) as WorldItem;
const every: FrameBook = (name) => (name.startsWith('body-ice/') ? null : { wL: 1, hL: 2, ax: 0.5, ay: 1 });

describe('a regular body leans by the way it goes, never past the lean it had', () => {
  for (const B of PAINTED) {
    const body = regularBody(B.id, B.part, B.elite === true);
    const clips = body.clips;
    const walk = (way?: number): Moment => (way === undefined ? { id: 0 } : { id: 0, way });
    const name = `${B.part}`;

    it(`${name}: going down it leans as it did, going up it leans back by as much, going level it stands as painted`, () => {
      let leans = 0;
      for (const t of TICKS) {
        const whole = poseAt(clips, walk(), t).tilt;
        if (whole !== 0) leans += 1;
        expect(poseAt(clips, walk(DOWN), t).tilt).toBeCloseTo(whole, 12);
        expect(poseAt(clips, walk(UP), t).tilt).toBeCloseTo(-whole, 12);
        expect(poseAt(clips, walk(RIGHT), t).tilt).toBeCloseTo(0, 12);
        expect(poseAt(clips, walk(LEFT), t).tilt).toBeCloseTo(0, 12);
      }
      // a body whose plan gives it no lean at all (a planted or a level one) holds nothing here: said, not hidden
      expect(leans === 0 || leans === TICKS.length).toBe(true);
    });

    it(`${name}: on every way the lean is the walk's own times the rule of big/way.ts, and never above the walk's own`, () => {
      for (let k = 0; k < 24; k += 1) {
        const way = (k / 24) * 4 * QUARTER - 2 * QUARTER;
        for (const t of [0, 7, 31]) {
          const whole = poseAt(clips, walk(), t).tilt, got = poseAt(clips, walk(way), t).tilt;
          expect(got).toBeCloseTo(whole * leanOf(way), 12);
          expect(Math.abs(got)).toBeLessThanOrEqual(Math.abs(whole) + 1e-12);
        }
      }
    });

    it(`${name}: the key, the squash and the fade of the walk are the same on every way`, () => {
      for (const t of TICKS) {
        const a = poseAt(clips, walk(), t), b = poseAt(clips, walk(UP), t);
        expect({ ...b, tilt: 0 }).toEqual({ ...a, tilt: 0 });
      }
    });

    it(`${name}: a body that stands, is hit, is held or is dead leans the same with a way as without`, () => {
      const others: Moment[] = [{ id: 0, speed: 0 }, { id: 0, hitAt: 0 }, { id: 0, held: true }, { id: 0, deadAt: 0 }, { id: 0, since: 0 }];
      let held = 0;
      for (const m of others) for (const t of [0, 1, 2, 5, 9]) {
        const plain = poseAt(clips, m, t);
        // (a hit or an arrival that is over by this tick walks again: the walk is the tests' above)
        if (plain.clip === poseAt(clips, walk(), t).clip && m.speed === undefined && m.held !== true) continue;
        expect(poseAt(clips, { ...m, way: UP }, t)).toEqual(plain);
        held += 1;
      }
      expect(held).toBeGreaterThan(0);
    });

    it(`${name}: the painter turns the walking key by the item's own way, mirrored with its facing`, () => {
      const paint = regularPainter(body, every);
      const rotOf = (over: Record<string, unknown>): number => {
        const rots: number[] = [];
        paint(item(B.id, B.elite ? 'elite' : 'regular', over), withWord({ now: 0, add: () => undefined, picture: (frame, _x, _y, _sx, _sy, rot) => { if (frame.startsWith(`${B.part}/`)) rots.push(rot); } } as WorldSink));
        expect(rots.length).toBeGreaterThan(0);
        return rots[0]!;
      };
      // against the same item saying no way (a tree whose scene writes none, a proof's still: the lean it had),
      // so that a turn the painter adds of its own (a bird's heading) falls out of the sum
      const whole = poseAt(clips, walk(), 0).tilt, none = rotOf({}), noneLeft = rotOf({ facing: -1 });
      if (body.turned === true) {
        // a body turned to its heading (the Crow-Swarm's bird): its turn tells its way whole; it keeps the lean it had
        for (const way of [DOWN, UP, RIGHT, LEFT]) expect(rotOf({ moveAngle: way }) - none).toBeCloseTo(0, 12);
        return;
      }
      expect(rotOf({ moveAngle: DOWN }) - none).toBeCloseTo(0, 12);
      expect(rotOf({ moveAngle: UP }) - none).toBeCloseTo(-2 * whole, 12);
      expect(rotOf({ moveAngle: RIGHT }) - none).toBeCloseTo(-whole, 12);
      expect(rotOf({ moveAngle: UP, facing: -1 }) - noneLeft).toBeCloseTo(2 * whole, 12);
    });
  }

  it('the moment carries the item\'s way by the word of big/way.ts, and none where the item says none', () => {
    const B = PAINTED[0]!;
    expect(momentOf(item(B.id, 'regular', { moveAngle: RIGHT })).way).toBe(0);
    expect(momentOf(item(B.id, 'regular', { moveAngle: UP })).way).toBe(UP);
    expect(momentOf(item(B.id, 'regular')).way).toBeUndefined();
  });
});
