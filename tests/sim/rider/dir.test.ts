// THE FACING AS A DIRECTION (the lead's ruling of Dec 5, 2026, 10:10 PM MT; game-plan/GAME-PLAN-systems.md
// l.92, the forward weapons lie on the direction last ridden): "State tells it as rider.dir, a Vec of length
// 1, the last direction ridden, kept at a standstill, (1, 0) at a runs start ... the rider field builder
// writes it in the riders step from his private pair (own.dirX, own.dirY)". The rider's step 5, clause by clause:
//  (a) at a run's start it is the way a run starts facing, of length 1;
//  (b) on every tick he is steered it is his steering's own direction, of length 1, whatever the tilt;
//  (c) it turns at once with his steering (rider_turn_instant), while his speed still rises or falls;
//  (d) at a standstill it is kept: through the stop and for as long as he stands;
//  (e) a side told (the input `face`) does not move it: it is the direction RIDDEN, not the side faced;
//  (f) while a carry stands it stands as it was at the ask, and is his steering's again on the first whole step after;
//  (g) it is the rider's private pair, to the bit, on every tick: one fact, told once.
// No number of the game is typed: the times are settings, the directions sums of the steering's own grid.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Rider, RiderCarry, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const fixture = (): Fixture => makeFixture({ modules: { rider } });
const TWO = 1 + 1;
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** Long enough to be at his whole speed, and to have stopped from it. */
const WHILE = (ACCEL + STOP) * TWO;
/** The side a run starts facing, as rider.facing names it. */
const START: Rider['facing'] = fixture().state.rider.facing;
const OTHER = -START as Rider['facing'];

/** Steerings on the grid: the compass, the diagonals, small tilts and tilts off every axis. */
const HALF = STEER_GRID / TWO;
const THIRD = Math.round(STEER_GRID / (TWO + 1));
const STEERS: readonly Vec[] = [
  { x: STEER_GRID, y: 0 }, { x: -STEER_GRID, y: 0 }, { x: 0, y: STEER_GRID }, { x: 0, y: -STEER_GRID },
  { x: STEER_GRID, y: STEER_GRID }, { x: -STEER_GRID, y: STEER_GRID }, { x: STEER_GRID, y: -STEER_GRID }, { x: -STEER_GRID, y: -STEER_GRID },
  { x: HALF, y: 0 }, { x: 0, y: -HALF }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 1 },
  { x: THIRD, y: STEER_GRID }, { x: -STEER_GRID, y: THIRD }, { x: THIRD, y: -HALF }, { x: -HALF, y: -THIRD }, { x: 1, y: -STEER_GRID },
];

function steer(f: Fixture, s: Vec): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: s.x, y: s.y, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1, each?: () => void): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
    each?.();
  }
}
/** A steering's own direction, as the step makes it: the tilt over the grid, over its length. */
function wayOf(s: Vec): Vec {
  const tx = s.x / STEER_GRID;
  const ty = s.y / STEER_GRID;
  const len = hypot(tx, ty);
  return { x: tx / len, y: ty / len };
}
const dirOf = (f: Fixture): Vec => ({ x: f.state.rider.dir.x, y: f.state.rider.dir.y });
/** How far a length is from 1: under a few of the machine's own steps of a number. */
const offOne = (v: Vec): number => Math.abs(hypot(v.x, v.y) - 1);
const ROUNDING = Number.EPSILON * TWO * TWO;
const speedOf = (f: Fixture): number => hypot(f.state.rider.vel.x, f.state.rider.vel.y);

describe('rider.dir, the last direction ridden (the lead\'s ruling of Dec 5, 2026, 10:10 PM MT)', () => {
  it('(a) at a run\'s start it is the way a run starts facing, of length 1, and a step with no steering leaves it so', () => {
    const f = fixture();
    expect(dirOf(f)).toEqual({ x: START, y: 0 });
    expect(offOne(dirOf(f))).toBe(0);
    tick(f, WHILE, () => expect(dirOf(f)).toEqual({ x: START, y: 0 }));
  });

  it('(b) on every tick he is steered it is his steering\'s own direction, of length 1, whatever the tilt', () => {
    for (const s of STEERS) {
      const f = fixture();
      steer(f, s);
      const way = wayOf(s);
      expect(offOne(way)).toBeLessThanOrEqual(ROUNDING);
      tick(f, WHILE, () => {
        expect(dirOf(f), `steer ${s.x}, ${s.y}`).toEqual(way);
        expect(offOne(dirOf(f))).toBeLessThanOrEqual(ROUNDING);
      });
    }
  });

  it('(c) it turns at once with his steering, on the step of the turn, while his speed is still on its way', () => {
    const f = fixture();
    let last = STEERS[0]!;
    for (const s of STEERS) {
      steer(f, s);
      tick(f);
      expect(dirOf(f), `from ${last.x}, ${last.y} to ${s.x}, ${s.y}`).toEqual(wayOf(s));
      // His velocity lies along it wherever he moves.
      const v = f.state.rider.vel;
      const speed = speedOf(f);
      if (speed > 0) {
        expect(Math.abs(v.x - dirOf(f).x * speed)).toBeLessThanOrEqual(ROUNDING * (1 + speed));
        expect(Math.abs(v.y - dirOf(f).y * speed)).toBeLessThanOrEqual(ROUNDING * (1 + speed));
      }
      last = s;
    }
  });

  it('(d) at a standstill it is kept: through the stop and for as long as he stands, from every direction', () => {
    for (const s of STEERS) {
      const f = fixture();
      steer(f, s);
      tick(f, WHILE);
      const way = wayOf(s);
      steer(f, { x: 0, y: 0 });
      tick(f, WHILE, () => expect(dirOf(f), `after ${s.x}, ${s.y}`).toEqual(way));
      expect(speedOf(f)).toBe(0);
      tick(f, WHILE, () => expect(dirOf(f), `standing after ${s.x}, ${s.y}`).toEqual(way));
    }
  });

  it('(e) a side told does not move it: he faces the told side and the direction is the one he rides, or last rode', () => {
    for (const s of STEERS) {
      const f = fixture();
      steer(f, s);
      for (const told of [OTHER, START]) {
        f.state.rider.faceTold = told;
        tick(f, WHILE, () => {
          expect(f.state.rider.facing).toBe(told);
          expect(dirOf(f), `steer ${s.x}, ${s.y}, told ${told}`).toEqual(wayOf(s));
        });
      }
      steer(f, { x: 0, y: 0 });
      f.state.rider.faceTold = OTHER;
      tick(f, WHILE, () => expect(dirOf(f)).toEqual(wayOf(s)));
    }
  });

  it('(f) while a carry stands it stands as it was at the ask, whatever he steers; on the first whole step after it is his steering\'s', () => {
    const f = fixture();
    const before = STEERS[STEERS.length - 1]!;
    steer(f, before);
    tick(f, WHILE);
    const way = wayOf(before);
    const { x, y } = f.state.rider.pos;
    const now = f.state.clock.tick;
    const wait = STOP + ACCEL;
    const ask: RiderCarry = { to: { x, y: y + settingNumber('rider_body_radius_L') }, at: now + wait, safeUntil: now + wait, by: -1, source: 'test-carry' };
    expect(rider.carry!(f.state, f.ctx, ask)).toBe(true);
    const during = STEERS[1]!;
    steer(f, during);
    while (f.state.rider.carry !== undefined) {
      tick(f);
      expect(dirOf(f)).toEqual(way);
    }
    tick(f);
    expect(dirOf(f)).toEqual(wayOf(during));
  });

  it('(g) it is the rider\'s private pair, to the bit, on every tick of a ride that turns, stops and starts', () => {
    const f = fixture();
    const own = (): Vec => {
      const o = f.state.rider.own as unknown as { dirX: number; dirY: number };
      return { x: o.dirX, y: o.dirY };
    };
    expect(dirOf(f)).toEqual(own());
    for (const s of [...STEERS, { x: 0, y: 0 }, ...STEERS]) {
      steer(f, s);
      tick(f, STOP, () => expect(dirOf(f)).toEqual(own()));
    }
  });
});
