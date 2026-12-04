// The hold in a corner of two solids that touch (OWED O8; the report of Dec 3, 2026, 1:45 AM MT: "two solids
// that touch make a corner the t21 hold does not close; his riding into it left him 0.00005 L inside one").
// game-plan/BALANCE-feel.md l.330: the knight slides off a solid and is never in it; l.251: "never terrain
// walls, solid props, or Sand Ridges". On the Open Field no two solids touch (prop_min_gap_L, l.324); a
// timed solid (a ridge) or a walled map's solids may. Asked here: riding into such a corner from every way
// of the compass, his body's circle is in neither solid on any tick, he comes to rest in the corner, and he
// rides out of it again at his own speed. The solids are the real field's own shapes, moved to touch; every
// expected number is read from the data or computed from it; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, solidGap, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Solid, SolidShape } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { cellSide, solidsNear } from '../../../src/sim/field/solids';
import { rider } from '../../../src/sim/rider/index';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
const DT = stepSeconds();
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const TWO = 1 + 1;
/** The eight ways of the compass, by whole steps: no angle is worked. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

const real = makeFixture({ seed: BED_SEEDS[0], modules: { rider, field } });
const SIDE = cellSide(real.ctx);
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * SIDE * SIDE * SIDE * SIDE;
/** A solid of a class of the real field: the nearest the start within a few cells. */
function oneOf(cls: Solid['class']): Solid {
  const far = (s: Solid): number => s.shape.x * s.shape.x + s.shape.y * s.shape.y;
  return solidsNear(real.state, real.ctx, { x: 0, y: 0 }, SIDE * WAYS.length).filter((s) => s.class === cls).sort((a, b) => far(a) - far(b))[0]!;
}
const MEDIUM = oneOf('medium');
const SMALLER = oneOf('small');
const LONG = oneOf('long');
const ticksFor = (way: number): number => ACCEL + Math.ceil(way / (FULL * DT));

/** A solid's shape with its middle at a place; a capsule's half vector turned to lie along a way of the compass. */
function at(solid: Solid, id: number, x: number, y: number, way: readonly [number, number] = WAYS[0]!): Solid {
  const s = solid.shape;
  if (s.kind === 'circle') return { ...solid, id, shape: { ...s, x, y } };
  const half = Math.sqrt(s.hx * s.hx + s.hy * s.hy);
  const len = Math.sqrt(way[0] * way[0] + way[1] * way[1]);
  return { ...solid, id, shape: { ...s, x, y, hx: (half * way[0]) / len, hy: (half * way[1]) / len } };
}
const halfOf = (s: SolidShape): number => (s.kind === 'circle' ? 0 : Math.sqrt(s.hx * s.hx + s.hy * s.hy));

/** The place `far` from the joint on the line that halves the corner of two ways of the compass. */
function between(a: readonly [number, number], b: readonly [number, number], far: number): { x: number; y: number } {
  const la = Math.sqrt(a[0] * a[0] + a[1] * a[1]);
  const lb = Math.sqrt(b[0] * b[0] + b[1] * b[1]);
  const x = a[0] / la + b[0] / lb;
  const y = a[1] / la + b[1] / lb;
  const len = Math.sqrt(x * x + y * y);
  return { x: (x / len) * far, y: (y / len) * far };
}

interface Corner { name: string; solids: Solid[]; /** A place in the corner's mouth, clear of both, and the corner's own point between the two. */ mouth: { x: number; y: number }; point: { x: number; y: number } }

/** The corners: two solids that touch in one point or lie over each other at a joint. */
function corners(): Corner[] {
  const m = MEDIUM.shape.r;
  const s = SMALLER.shape.r;
  const l = LONG.shape.r;
  const h = halfOf(LONG.shape);
  const far = (m + BODY) * TWO;
  // Past the far ends of two long solids from one joint: no point of either lies farther from the joint.
  const past = h + h + l + BODY + BODY;
  return [
    // Two round solids side by side, touching in one point on the x axis: the cusp above it.
    { name: 'two round solids that touch', solids: [at(MEDIUM, 1, -m, 0), at(MEDIUM, 1 + 1, m, 0)], mouth: { x: 0, y: far }, point: { x: 0, y: 0 } },
    // A round solid and a smaller one, touching.
    { name: 'a round solid and a smaller one that touch', solids: [at(MEDIUM, 1, -m, 0), at(SMALLER, 1 + 1, s, 0)], mouth: { x: 0, y: far }, point: { x: 0, y: 0 } },
    // A long solid along the x axis and a round one that touches its upper edge at its middle.
    { name: 'a long solid and a round one on its edge', solids: [at(LONG, 1, 0, 0), at(MEDIUM, 1 + 1, 0, l + m)], mouth: { x: far, y: l + far }, point: { x: 0, y: l } },
    // Two long solids from one joint: one along the x axis, one turned an eighth of a round: a sharp corner.
    { name: 'two long solids at a sharp corner', solids: [at(LONG, 1, h, 0), at(LONG, 1 + 1, h * Math.SQRT1_2, h * Math.SQRT1_2, WAYS[1]!)], mouth: between(WAYS[0]!, WAYS[1]!, past), point: { x: 0, y: 0 } },
    // Two long solids from one joint at a quarter of a round.
    { name: 'two long solids at a square corner', solids: [at(LONG, 1, h, 0), at(LONG, 1 + 1, 0, h, WAYS[1 + 1]!)], mouth: between(WAYS[0]!, WAYS[1 + 1]!, past), point: { x: 0, y: 0 } },
  ];
}

function bed(c: Corner): Fixture {
  const f = makeFixture({ seed: BED_SEEDS[0], modules: { rider } });
  f.state.field.solids = c.solids;
  f.state.rider.pos = { ...c.mouth };
  f.state.rider.prev = { ...c.mouth };
  return f;
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
/** The clear ground between his body and the corner's solids; under zero he is in one. */
const clearOf = (f: Fixture, c: Corner): number => Math.min(...c.solids.map((s) => solidGap(s.shape, f.state.rider.pos.x, f.state.rider.pos.y, BODY)));

describe('the hold in a corner of two solids that touch (O8)', () => {
  for (const c of corners()) {
    it(`${c.name}: riding at the corner's point from its mouth, then every way of the compass, he is in neither solid on any tick`, () => {
      const f = bed(c);
      expect(clearOf(f, c)).toBeGreaterThan(0);
      const way = Math.sqrt((c.mouth.x - c.point.x) * (c.mouth.x - c.point.x) + (c.mouth.y - c.point.y) * (c.mouth.y - c.point.y));
      const n = ticksFor(way + way);
      let least = Infinity;
      // Into the corner: at its point, steered anew each tick as a thumb that holds on it.
      for (let i = 0; i < n; i++) {
        const dx = c.point.x - f.state.rider.pos.x;
        const dy = c.point.y - f.state.rider.pos.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        steer(f, dx / d, dy / d);
        tick(f);
        least = Math.min(least, clearOf(f, c));
        expect(clearOf(f, c), `into the corner, tick ${i}`).toBeGreaterThanOrEqual(-SMALL);
      }
      // He came to the corner: both solids within one tick's ride of his body.
      for (const s of c.solids) expect(solidGap(s.shape, f.state.rider.pos.x, f.state.rider.pos.y, BODY)).toBeLessThan(FULL * DT * TWO);
      // In the corner, every way of the compass in turn, a few ticks each: never in a solid.
      for (const [wx, wy] of WAYS) {
        const len = Math.sqrt(wx * wx + wy * wy);
        steer(f, wx / len, wy / len);
        for (let i = 0; i < ACCEL + ACCEL; i++) {
          tick(f);
          expect(clearOf(f, c), `in the corner, steering ${wx}, ${wy}, tick ${i}`).toBeGreaterThanOrEqual(-SMALL);
        }
        // Back into the corner for the next way.
        for (let i = 0; i < n; i++) {
          const dx = c.point.x - f.state.rider.pos.x;
          const dy = c.point.y - f.state.rider.pos.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          steer(f, dx / d, dy / d);
          tick(f);
          expect(clearOf(f, c), `back into the corner after ${wx}, ${wy}, tick ${i}`).toBeGreaterThanOrEqual(-SMALL);
        }
      }
      expect(least).toBeGreaterThanOrEqual(-SMALL);
    });

    it(`${c.name}: he is not pinned: from the corner he rides back to its mouth at his own speed`, () => {
      const f = bed(c);
      const way = Math.sqrt((c.mouth.x - c.point.x) * (c.mouth.x - c.point.x) + (c.mouth.y - c.point.y) * (c.mouth.y - c.point.y));
      const n = ticksFor(way + way);
      for (let i = 0; i < n; i++) {
        const dx = c.point.x - f.state.rider.pos.x;
        const dy = c.point.y - f.state.rider.pos.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        steer(f, dx / d, dy / d);
        tick(f);
      }
      const from = { ...f.state.rider.pos };
      const ox = c.mouth.x - from.x;
      const oy = c.mouth.y - from.y;
      const out = Math.sqrt(ox * ox + oy * oy);
      steer(f, ox / out, oy / out);
      // Past the turn of his speed he rides a whole stride each tick, straight at the mouth.
      for (let i = 0; i < ACCEL + ACCEL; i++) tick(f);
      const before = { ...f.state.rider.pos };
      tick(f);
      const moved = Math.sqrt((f.state.rider.pos.x - before.x) * (f.state.rider.pos.x - before.x) + (f.state.rider.pos.y - before.y) * (f.state.rider.pos.y - before.y));
      expect(moved).toBeCloseTo(f.state.build.derived.mountSpeed * DT, WAYS.length);
      expect(clearOf(f, c)).toBeGreaterThan(0);
    });
  }
});
