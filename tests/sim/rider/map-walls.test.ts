// The knight and the map's walls laid as solids (the walls' seam: the contract's words of Dec 3, 2026,
// 10:48 PM MT, point 3: "A reader holds a body by the solid OR by the bounds, never by both ... B's to
// choose"; the lead's ruling of 10:51 PM MT: "THE KNIGHT STAYS HELD BY THE BOUNDS ALONE (step 5, freeAt and
// the way out leave the classes wall and gate out of his solids), so nothing of his hold moves and no stored
// ride of his"). Every expected number is a setting, a number computed from settings, or what the same ride
// gives with no wall laid; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, solidCapsule, solidCircle, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, LaidShape, Solid, SolidClass } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD, boundsOf } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { wayOut } from '../../../src/sim/rider/way-out';
import { fieldFixture } from '../field/helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const BODY = settingNumber('rider_body_radius_L');
const HURT = settingNumber('rider_hurt_radius_L');
const PAD = settingNumber('ClearancePad');
const SPEED = settingNumber('knight_ride_speed_L_s');
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STEP = ticksOf(settingNumber('route_probe_step_s'));
const N = settingNumber('route_probe_directions');
/** How far the map's wall of these tests is from his start: a second of riding. */
const FAR = SPEED;
/** Ticks enough to ride to that wall from a stand. */
const RIDE = ticksOf(TWO) + ACCEL;
const OF_MAP: readonly SolidClass[] = ['wall', 'gate'];

function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.clock.tick });
}
/** A knight at tick 1 with the field's stub: the solids are the state's list. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
/** A wall of the map to his right, FAR from his start. */
function walled(f: Fixture): number {
  const face = f.state.rider.pos.x + FAR;
  f.state.field.bounds = { x0: null, y0: null, x1: face, y1: null };
  return face;
}
/** A solid of a class on his line, half way to the wall: where no wall of a map is. */
function inTheWay(f: Fixture, cls: SolidClass): Solid {
  const { x, y } = f.state.rider.pos;
  const s: Solid = { id: 0, class: cls, shape: solidCircle(x + FAR / TWO, y, BODY) };
  f.state.field.solids = [s];
  return s;
}

describe('step 5 on a walled map: the bounds hold him, and no solid of class wall or gate does', () => {
  for (const cls of OF_MAP) {
    it(`he rides through where a solid of class ${cls} is told and stands against the bound`, () => {
      const f = bed();
      const face = walled(f);
      inTheWay(f, cls);
      steer(f, STEER_GRID, 0);
      tick(f, RIDE);
      expect(f.state.rider.pos.x).toBe(face - BODY);
    });
  }

  it('a pillar on the same line stops him short of it: the ride of these tests is a real one', () => {
    const f = bed();
    walled(f);
    const s = inTheWay(f, 'pillar');
    steer(f, STEER_GRID, 0);
    tick(f, RIDE);
    expect(f.state.rider.pos.x).toBeLessThanOrEqual(s.shape.x - s.shape.r - BODY + Number.EPSILON * FAR);
  });

  for (const cls of OF_MAP) {
    it(`on a map with no wall a solid of class ${cls} holds him as any solid does`, () => {
      const f = bed();
      const s = inTheWay(f, cls);
      steer(f, STEER_GRID, 0);
      tick(f, RIDE);
      expect(f.state.rider.pos.x).toBeLessThanOrEqual(s.shape.x - s.shape.r - BODY + Number.EPSILON * FAR);
    });
  }
});

describe('a free place on a walled map (carryFree): by the bounds, and by no solid of class wall or gate', () => {
  const ask = (f: Fixture, x: number, y: number): boolean =>
    rider.carryFree(f.state, f.ctx, { to: { x, y }, at: f.state.clock.tick + STEP, safeUntil: f.state.clock.tick + STEP, by: -1, source: 'test-walls' });

  for (const cls of OF_MAP) {
    it(`the middle of a solid of class ${cls} is free; a place past the bound is not`, () => {
      const f = bed();
      const face = walled(f);
      const s = inTheWay(f, cls);
      expect(ask(f, s.shape.x, s.shape.y)).toBe(true);
      expect(ask(f, face - BODY / TWO, s.shape.y)).toBe(false);
    });
  }

  it('the middle of a pillar there is not free', () => {
    const f = bed();
    walled(f);
    const s = inTheWay(f, 'pillar');
    expect(ask(f, s.shape.x, s.shape.y)).toBe(false);
  });
});

describe('the way out on a walled map: by the bounds, and by no solid of class wall or gate', () => {
  /** A shape on him that hurts some steps on, and a thick solid of a class along his right, half a pad off his body. */
  function pressed(cls: SolidClass | null): { f: Fixture; laid: LaidShape[] } {
    const f = bed();
    walled(f);
    const { x, y } = f.state.rider.pos;
    if (cls !== null) {
      const thick = FAR;
      f.state.field.solids = [{ id: 0, class: cls, shape: solidCapsule(x + BODY + PAD / TWO + thick / TWO, y, thick * N, thick, Math.PI / TWO) }];
    }
    const now = f.state.clock.tick;
    return { f, laid: [{ shape: { kind: 'circle', x, y, r: HURT }, from: now + STEP * N, to: now + STEP * (N + 1) }] };
  }
  const answer = (cls: SolidClass | null): unknown => {
    const { f, laid } = pressed(cls);
    return wayOut(f.state, f.ctx, laid);
  };

  for (const cls of OF_MAP) {
    it(`a solid of class ${cls} at his side changes nothing of the answer`, () => {
      expect(answer(null)).not.toBeNull();
      expect(answer(cls)).toEqual(answer(null));
    });
  }

  it('a pillar\'s class at his side changes it: the ground of these tests is a real one', () => {
    expect(answer('pillar')).not.toEqual(answer(null));
  });
});

describe('the real field\'s walls: nothing of his ride moves', () => {
  const SHAPE_OF: ReadonlyMap<number, string> = ((): Map<number, string> => {
    const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
    return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
  })();
  const levelOf = (shape: string): number => [...SHAPE_OF].find(([, s]) => s === shape)![0];
  /** The real rider on the real field of a level; `bare`: the same field that gives no wall and no gate, as before the seam. */
  function onLevel(shape: string, bare: boolean): Fixture {
    const start = { level: levelId({ land: 1, level: levelOf(shape) }) };
    if (!bare) return fieldFixture(start);
    return fieldFixture(start, {
      field: { ...field, solidsNear: (s, c, pos, reach) => field.solidsNear!(s, c, pos, reach).filter((x) => !OF_MAP.includes(x.class)) },
    });
  }
  interface Trace { x: number; y: number; vx: number; vy: number; events: unknown[] }
  /** He starts a body's width off the wall at y1, rides slantwise into it, along it, and away. */
  function ride(f: Fixture): { trace: Trace[]; touched: number } {
    const face = boundsOf(f.state, f.ctx)!.y1 as number;
    const r = f.state.rider;
    r.pos.x = r.prev.x = 0;
    r.pos.y = r.prev.y = face - BODY - BODY;
    const trace: Trace[] = [];
    let touched = 0;
    const legs: [number, number][] = [[STEER_GRID, STEER_GRID], [-STEER_GRID, STEER_GRID], [0, STEER_GRID], [STEER_GRID, 0], [STEER_GRID, -STEER_GRID]];
    for (const [sx, sy] of legs) {
      steer(f, sx, sy);
      for (let i = 0; i < RIDE; i++) {
        tick(f);
        if (r.pos.y === face - BODY) touched += 1;
        trace.push({ x: r.pos.x, y: r.pos.y, vx: r.vel.x, vy: r.vel.y, events: f.ctx.takeEvents() });
      }
    }
    return { trace, touched };
  }

  for (const shape of [WALLED_COURTYARD, BRIDGE]) {
    it(`${shape}: the field gives him its wall and its gates, and he rides into the map's edge, along it and off it as with none laid, to the last digit`, () => {
      const real = onLevel(shape, false);
      const face = boundsOf(real.state, real.ctx)!.y1 as number;
      // The map's edge is among what the field gives at his place against it: a wall, or a gate as the wall
      // (the gate's rev: the Courtyard's south gate stands where this ride meets the wall).
      expect(field.solidsNear!(real.state, real.ctx, { x: 0, y: face - BODY }, BODY).some((s) => OF_MAP.includes(s.class))).toBe(true);
      const with_ = ride(real);
      const without = ride(onLevel(shape, true));
      expect(with_.touched).toBeGreaterThan(RIDE);
      expect(with_.trace).toEqual(without.trace);
    });
  }

  it('one tick of riding is less than his body, so the rides above meet the wall on a tick of their own', () => {
    expect(SPEED * stepSeconds()).toBeLessThan(BODY);
  });
});
