// THE MAP'S WALLS, the clauses no test held (the sweep of Dec 9, 2026, batch L; src/sim/rider/index.ts,
// holdInWalls, wallSpan, holdBySolids):
//  (a) the corner between a solid and a wall of the map. game-plan/BALANCE-feel.md l.330: the knight slides
//      off a solid and a wall and is in neither; l.251: the grace "skips enemy bodies only, never terrain
//      walls, solid props, or Sand Ridges". By l.324 no prop stands nearer to a map wall than
//      prop_min_gap_L, so the plan's own maps have no such corner; a timed solid (a Sand Ridge) may be
//      raised against a wall, and the rider's record says of it: "Where a field breaks that ... the corner's
//      rule above holds here too". Asked here, at a wall on each of the map's four sides: riding into the
//      corner and then every way of the compass, his body is never in the solid and never past the wall,
//      and he rides out of it at his own speed;
//  (b) "Ground narrower than the circle holds it on its middle line": he is on that line on every tick,
//      whatever he steers, and free along it.
// The corners are those of ./corner.test.ts with a wall of the state's bounds for one of the two solids. The
// solid is the real field's own shape; every length is a setting's or computed from one; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, solidGap, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Bounds, Fixture, Solid } from '../../../src/sim/contract/index';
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
/** How far the wall stands from the start: the Courtyard's own (not about the solid, not about him). */
const FAR = settingNumber('courtyard_size_L') / TWO;
/** The eight ways of the compass, by whole steps: no angle is worked. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

const real = makeFixture({ seed: BED_SEEDS[0], modules: { rider, field } });
const SIDE = cellSide(real.ctx);
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * FAR * FAR * FAR * FAR;
/** A round solid of the real field: the nearest the start within a few cells. */
const ROUND: Solid = ((): Solid => {
  const far = (s: Solid): number => s.shape.x * s.shape.x + s.shape.y * s.shape.y;
  return solidsNear(real.state, real.ctx, { x: 0, y: 0 }, SIDE * WAYS.length).filter((s) => s.class === 'medium' && s.shape.kind === 'circle').sort((a, b) => far(a) - far(b))[0]!;
})();
const R = ROUND.shape.r;
const ticksFor = (way: number): number => ACCEL + Math.ceil(way / (FULL * DT));

interface Corner {
  name: string;
  bounds: Bounds;
  solid: Solid;
  /** A place in the corner's mouth, clear of the solid and of the wall; and the corner's own point, where the solid touches the wall. */
  mouth: { x: number; y: number };
  point: { x: number; y: number };
  /** How far his body is inside the wall: under zero he is through it. */
  inside: (f: Fixture) => number;
}

/**
 * The corners: a wall on one side of the map and the round solid against its inner face, touching it in one
 * point. `out` is the way from the ground to the wall (one step of one axis), `along` the way along it to
 * the corner's mouth.
 */
function corners(): Corner[] {
  const open: Bounds = { x0: null, y0: null, x1: null, y1: null };
  const far = (R + BODY) * TWO;
  const walls: readonly { name: string; side: keyof Bounds; out: readonly [number, number] }[] = [
    { name: 'the east wall', side: 'x1', out: [1, 0] },
    { name: 'the west wall', side: 'x0', out: [-1, 0] },
    { name: 'the south wall', side: 'y1', out: [0, 1] },
    { name: 'the north wall', side: 'y0', out: [0, -1] },
  ];
  return walls.map((w) => {
    const [ox, oy] = w.out;
    // Along the wall: the way out turned a quarter of a round.
    const ax = -oy;
    const ay = ox;
    const face = FAR * (ox + oy);
    const at = (deep: number, side: number): { x: number; y: number } => ({ x: ox * (FAR - deep) + ax * side, y: oy * (FAR - deep) + ay * side });
    const middle = at(R, 0);
    return {
      name: w.name,
      bounds: { ...open, [w.side]: face },
      solid: { ...ROUND, id: 1, shape: { ...ROUND.shape, x: middle.x, y: middle.y } },
      mouth: at(BODY + BODY, far),
      point: at(0, 0),
      inside: (f: Fixture): number => FAR - BODY - (f.state.rider.pos.x * ox + f.state.rider.pos.y * oy),
    };
  });
}

function bed(c: Corner): Fixture {
  const f = makeFixture({ seed: BED_SEEDS[0], modules: { rider } });
  f.state.field.solids = [c.solid];
  f.state.field.bounds = { ...c.bounds };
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
/** One tick steered at the corner's point, as a thumb that holds on it. */
function into(f: Fixture, c: Corner): void {
  const dx = c.point.x - f.state.rider.pos.x;
  const dy = c.point.y - f.state.rider.pos.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  steer(f, dx / d, dy / d);
  tick(f);
}
/** The clear ground between his body and the solid; under zero he is in it. */
const clearOf = (f: Fixture, c: Corner): number => solidGap(c.solid.shape, f.state.rider.pos.x, f.state.rider.pos.y, BODY);
const wayOf = (c: Corner): number => Math.sqrt((c.mouth.x - c.point.x) * (c.mouth.x - c.point.x) + (c.mouth.y - c.point.y) * (c.mouth.y - c.point.y));

describe('the hold in the corner between a solid and a wall of the map', () => {
  it('the bed: the solid is wider than he is, so the wall\'s hold alone can put him into it; it touches the wall; the mouth is clear of both', () => {
    expect(R).toBeGreaterThan(BODY);
    for (const c of corners()) {
      const f = bed(c);
      expect(Math.abs(solidGap(c.solid.shape, c.point.x, c.point.y, 0)), c.name).toBeLessThanOrEqual(SMALL);
      expect(clearOf(f, c), c.name).toBeGreaterThan(0);
      expect(c.inside(f), c.name).toBeGreaterThan(0);
    }
  });

  for (const c of corners()) {
    it(`${c.name}: riding at the corner's point from its mouth, then every way of the compass, he is never in the solid and never through the wall`, () => {
      const f = bed(c);
      const n = ticksFor(wayOf(c) + wayOf(c));
      const whole = (at: string): void => {
        expect(clearOf(f, c), `${at}: in the solid`).toBeGreaterThanOrEqual(-SMALL);
        expect(c.inside(f), `${at}: through the wall`).toBeGreaterThanOrEqual(-SMALL);
      };
      for (let i = 0; i < n; i++) {
        into(f, c);
        whole(`into the corner, tick ${i}`);
      }
      // He came to the corner: the solid and the wall both within one tick's ride of his body.
      expect(clearOf(f, c)).toBeLessThan(FULL * DT * TWO);
      expect(c.inside(f)).toBeLessThan(FULL * DT * TWO);
      for (const [wx, wy] of WAYS) {
        const len = Math.sqrt(wx * wx + wy * wy);
        steer(f, wx / len, wy / len);
        for (let i = 0; i < ACCEL + ACCEL; i++) {
          tick(f);
          whole(`in the corner, steering ${wx}, ${wy}, tick ${i}`);
        }
        for (let i = 0; i < n; i++) {
          into(f, c);
          whole(`back into the corner after ${wx}, ${wy}, tick ${i}`);
        }
      }
    });

    it(`${c.name}: he is not pinned: from the corner he rides back to its mouth at his own speed`, () => {
      const f = bed(c);
      const n = ticksFor(wayOf(c) + wayOf(c));
      for (let i = 0; i < n; i++) into(f, c);
      const ox = c.mouth.x - f.state.rider.pos.x;
      const oy = c.mouth.y - f.state.rider.pos.y;
      const out = Math.sqrt(ox * ox + oy * oy);
      steer(f, ox / out, oy / out);
      // Past the turn of his speed he rides a whole stride each tick, straight at the mouth.
      for (let i = 0; i < ACCEL + ACCEL; i++) tick(f);
      const before = { ...f.state.rider.pos };
      tick(f);
      const moved = Math.sqrt((f.state.rider.pos.x - before.x) * (f.state.rider.pos.x - before.x) + (f.state.rider.pos.y - before.y) * (f.state.rider.pos.y - before.y));
      expect(moved).toBeCloseTo(f.state.build.derived.mountSpeed * DT, WAYS.length);
      expect(clearOf(f, c)).toBeGreaterThan(0);
      expect(c.inside(f)).toBeGreaterThan(0);
    });
  }
});

describe('"Ground narrower than the circle holds it on its middle line"', () => {
  /** Ground one body wide (half of what he needs), not about the start: from one body off it to two. */
  const grounds: readonly { name: string; bounds: Bounds; across: 'x' | 'y'; along: 'x' | 'y' }[] = [
    { name: 'between two walls across', bounds: { x0: BODY, x1: BODY + BODY, y0: null, y1: null }, across: 'x', along: 'y' },
    { name: 'between two walls up and down', bounds: { x0: null, x1: null, y0: BODY, y1: BODY + BODY }, across: 'y', along: 'x' },
  ];
  for (const g of grounds) {
    it(`${g.name}: on the middle line on every tick, whatever he steers, and free along it`, () => {
      const f = makeFixture({ seed: BED_SEEDS[0], modules: { rider } });
      f.state.field.bounds = { ...g.bounds };
      const line = (BODY + BODY + BODY) / TWO;
      let farthest = 0;
      for (const [wx, wy] of WAYS) {
        const len = Math.sqrt(wx * wx + wy * wy);
        steer(f, wx / len, wy / len);
        for (let i = 0; i < ACCEL + ACCEL; i++) {
          tick(f);
          expect(f.state.rider.pos[g.across], `steering ${wx}, ${wy}, tick ${i}`).toBe(line);
          farthest = Math.max(farthest, Math.abs(f.state.rider.pos[g.along]));
        }
      }
      // Free along the line: he rode more than his body along it.
      expect(farthest).toBeGreaterThan(BODY);
    });
  }
});
