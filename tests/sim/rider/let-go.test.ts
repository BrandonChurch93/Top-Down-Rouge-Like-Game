// THE LET-GO (the lead's ruling of Dec 6, 2026, 9:19 PM MT, read against game-plan/GAME-PLAN-systems.md l.92,
// "Facing is the last direction ridden; he keeps it while standing still"): "T IS THE WORKING RULE ... At a
// let-go the way kept is the one he had rider_stop_s before his last sample; a tap from a standstill is kept
// as built; no new number."
//
// Why (tests/sim/rider/lift-measure.test.ts, the measure of 51173862): a thumb rolls as it lifts and a stick
// let go swings past its middle, so the last samples of a ride are no way he meant, and as built they were the
// way his forward weapons struck for as long as he stood.
//
// The rider's step 5, clause by clause. A "step" is a step 5 of his own; a "sample" is his steer at one:
//  (a) a turn of no more than rider_stop_s steps before he lets go is not kept: he stands the way he held;
//  (b) a turn of more than rider_stop_s steps is kept, as built;
//  (c) a tap from a standstill turns him, however short, and so does the first ride of a run;
//  (d) the look back is counted in his own steps, through a rest: where he stood at rest rider_stop_s before
//      his last sample the way is as built, and where he rode then it is the way he rode then;
//  (e) the side his picture shows goes back with the way;
//  (f) a side told still rules his side, and the way kept is the ride's;
//  (g) ONE FACT: on every step his private pair is rider.dir, his velocity lies along it and his rear hoof
//      point lies behind him along it, so he comes to rest along the way he keeps;
//  (h) nothing is looked back at across a carry;
//  (i) a rider who has stood for more than rider_stop_s steps holds no more in his own part than at the start,
//      so the look back moves no hash of a standing state;
//  (j) a let-go whose last steps flipped no side leaves him the side he has, also one a telling left him
//      (tests/sim/rider/face-told.test.ts, R102 (e): "he keeps the side he has until he rides sideways past it").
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
/** Long enough to be at his whole speed, to have stopped from it, and to be past every look back. */
const WHILE = (ACCEL + STOP) * TWO;
const FLIP = settingNumber('facing_flip_deadzone');
const REST: Vec = { x: 0, y: 0 };

/** Steerings on the grid: the compass, a diagonal, small tilts and tilts off every axis. */
const HALF = STEER_GRID / TWO;
const THIRD = Math.round(STEER_GRID / (TWO + 1));
const STEERS: readonly Vec[] = [
  { x: STEER_GRID, y: 0 }, { x: -STEER_GRID, y: 0 }, { x: 0, y: STEER_GRID }, { x: 0, y: -STEER_GRID },
  { x: -STEER_GRID, y: STEER_GRID }, { x: HALF, y: 0 }, { x: -1, y: 1 },
  { x: THIRD, y: STEER_GRID }, { x: -HALF, y: -THIRD }, { x: 1, y: -STEER_GRID },
];
/** Every pair of them that is not one way twice. */
const PAIRS: readonly (readonly [Vec, Vec])[] = STEERS.flatMap((a) => STEERS.filter((b) => !sameWay(a, b)).map((b) => [a, b] as const));
/** The counts of steps from 1 to rider_stop_s: every turn the look back reaches over. */
const SHORT: readonly number[] = Array.from({ length: STOP }, (_, i) => i + 1);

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
/** `n` steps under one steering. */
function hold(f: Fixture, s: Vec, n: number, each?: () => void): void {
  steer(f, s);
  tick(f, n, each);
}
/** A steering's own direction, as the step makes it: the tilt over the grid, over its length. */
function wayOf(s: Vec): Vec {
  const tx = s.x / STEER_GRID;
  const ty = s.y / STEER_GRID;
  const len = hypot(tx, ty);
  return { x: tx / len, y: ty / len };
}
function sameWay(a: Vec, b: Vec): boolean {
  const p = wayOf(a);
  const q = wayOf(b);
  return p.x === q.x && p.y === q.y;
}
const dirOf = (f: Fixture): Vec => ({ x: f.state.rider.dir.x, y: f.state.rider.dir.y });
const said = (a: Vec, b: Vec, n: number): string => `held ${a.x}, ${a.y}; then ${b.x}, ${b.y} for ${n} steps`;
/** The side a steering's sideways part shows, past facing_flip_deadzone; undefined where it is not past it. */
function sideOf(s: Vec): Rider['facing'] | undefined {
  const tx = s.x / STEER_GRID;
  return tx > FLIP ? 1 : tx < -FLIP ? -1 : undefined;
}
const ROUNDING = Number.EPSILON * TWO * TWO;

describe('the let-go: the way he keeps is the one he had rider_stop_s before his last sample (the lead\'s ruling of Dec 6, 2026, 9:19 PM MT)', () => {
  it('(a) a turn of no more than rider_stop_s steps before he lets go is not kept: he stands the way he held', () => {
    for (const [held, turn] of PAIRS) {
      for (const n of SHORT) {
        const f = fixture();
        hold(f, held, WHILE);
        // While he is steered the way is his steering's, on the step of the turn, as ever.
        hold(f, turn, n, () => expect(dirOf(f), said(held, turn, n)).toEqual(wayOf(turn)));
        // On the step he lets go, through the stop and for as long as he stands.
        hold(f, REST, WHILE + WHILE, () => expect(dirOf(f), said(held, turn, n)).toEqual(wayOf(held)));
      }
    }
  });

  it('(b) a turn of more than rider_stop_s steps is kept, as built', () => {
    for (const [held, turn] of PAIRS) {
      for (const n of [STOP + 1, WHILE]) {
        const f = fixture();
        hold(f, held, WHILE);
        hold(f, turn, n);
        hold(f, REST, WHILE + WHILE, () => expect(dirOf(f), said(held, turn, n)).toEqual(wayOf(turn)));
      }
    }
  });

  it('(c) a tap from a standstill turns him, however short, and so does the first ride of a run', () => {
    for (const [held, tap] of PAIRS) {
      for (const n of SHORT) {
        // The first ride of a run: before it he stood.
        const first = fixture();
        hold(first, tap, n);
        hold(first, REST, WHILE, () => expect(dirOf(first), `a first ride of ${n} steps`).toEqual(wayOf(tap)));
        // A tap after a ride and a standstill.
        const f = fixture();
        hold(f, held, WHILE);
        hold(f, REST, WHILE);
        hold(f, tap, n);
        hold(f, REST, WHILE, () => expect(dirOf(f), `${said(held, tap, n)}, from a standstill`).toEqual(wayOf(tap)));
      }
    }
  });

  it('(d) the look back is counted in his own steps, through a rest: at rest then, as built; riding then, the way he rode then', () => {
    const [held, turn] = PAIRS[PAIRS.length - 1]!;
    for (const rest of SHORT) {
      for (const n of SHORT) {
        const f = fixture();
        hold(f, held, WHILE);
        hold(f, REST, rest);
        hold(f, turn, n);
        // His last sample is the turn's last; rider_stop_s before it he rode the held way, or was at rest.
        const rodeThen = rest + n <= STOP;
        hold(f, REST, WHILE, () => expect(dirOf(f), `${said(held, turn, n)} after a rest of ${rest}`).toEqual(wayOf(rodeThen ? held : turn)));
      }
    }
  });

  it('(e) the side his picture shows goes back with the way', () => {
    const sided = PAIRS.filter(([held, turn]) => sideOf(held) !== undefined && sideOf(turn) !== undefined && sideOf(held) !== sideOf(turn));
    expect(sided.length).toBeGreaterThan(0);
    for (const [held, turn] of sided) {
      for (const n of SHORT) {
        const f = fixture();
        hold(f, held, WHILE);
        expect(f.state.rider.facing).toBe(sideOf(held));
        // While he is steered the side flips where the sideways input passes facing_flip_deadzone, as ever.
        hold(f, turn, n, () => expect(f.state.rider.facing, said(held, turn, n)).toBe(sideOf(turn)));
        hold(f, REST, WHILE, () => expect(f.state.rider.facing, said(held, turn, n)).toBe(sideOf(held)));
      }
    }
  });

  it('(f) a side told still rules his side, and the way kept is the ride\'s', () => {
    const [held, turn] = PAIRS.find(([a, b]) => sideOf(a) !== undefined && sideOf(b) !== undefined && sideOf(a) !== sideOf(b))!;
    for (const told of [sideOf(turn)!, sideOf(held)!]) {
      for (const n of SHORT) {
        const f = fixture();
        hold(f, held, WHILE);
        f.state.rider.faceTold = told;
        hold(f, turn, n);
        hold(f, REST, WHILE, () => {
          expect(f.state.rider.facing, said(held, turn, n)).toBe(told);
          expect(dirOf(f), said(held, turn, n)).toEqual(wayOf(held));
        });
      }
    }
  });

  it('(g) ONE FACT: on every step his private pair is rider.dir, his velocity lies along it and his rear hoof point lies behind him along it', () => {
    const back = settingNumber('rider_rear_hoof_back_L');
    for (const [held, turn] of PAIRS) {
      const f = fixture();
      const own = (): Vec => {
        const o = f.state.rider.own as unknown as { dirX: number; dirY: number };
        return { x: o.dirX, y: o.dirY };
      };
      let moved = 0;
      const each = (): void => {
        const r = f.state.rider;
        expect(dirOf(f)).toEqual(own());
        expect(Math.abs(hypot(r.dir.x, r.dir.y) - 1)).toBeLessThanOrEqual(ROUNDING);
        const speed = hypot(r.vel.x, r.vel.y);
        expect(Math.abs(r.vel.x - r.dir.x * speed)).toBeLessThanOrEqual(ROUNDING * (1 + speed));
        expect(Math.abs(r.vel.y - r.dir.y * speed)).toBeLessThanOrEqual(ROUNDING * (1 + speed));
        expect(r.rearHoof).toEqual({ x: r.pos.x - r.dir.x * back, y: r.pos.y - r.dir.y * back });
        if (speed > 0) moved += 1;
      };
      hold(f, held, WHILE, each);
      hold(f, turn, 1, each);
      moved = 0;
      hold(f, REST, WHILE, each);
      // He was still moving as he let go: the clause is held over a stop, not over a standstill alone.
      expect(moved).toBeGreaterThan(0);
      expect(dirOf(f)).toEqual(wayOf(held));
    }
  });

  it('(h) nothing is looked back at across a carry: a short ride after one is kept as built', () => {
    const [held, turn] = PAIRS[0]!;
    for (const n of SHORT) {
      const f = fixture();
      hold(f, held, WHILE);
      const { x, y } = f.state.rider.pos;
      const now = f.state.clock.tick;
      const ask: RiderCarry = { to: { x, y: y + settingNumber('rider_body_radius_L') }, at: now + 1, safeUntil: now + 1, by: -1, source: 'test-carry' };
      expect(rider.carry!(f.state, f.ctx, ask)).toBe(true);
      while (f.state.rider.carry !== undefined) tick(f);
      hold(f, turn, n);
      hold(f, REST, WHILE, () => expect(dirOf(f), `${said(held, turn, n)} after a carry`).toEqual(wayOf(turn)));
    }
  });

  it('(i) a rider who has stood for more than rider_stop_s steps holds no more in his own part than at the start', () => {
    const keys = (f: Fixture): string[] => Object.keys(f.state.rider.own).filter((k) => f.state.rider.own[k] !== undefined).sort();
    const atStart = keys(fixture());
    for (const [held, turn] of PAIRS) {
      const f = fixture();
      hold(f, held, WHILE);
      hold(f, turn, 1);
      hold(f, REST, STOP + 1);
      expect(keys(f)).toEqual(atStart);
    }
  });

  it('(j) a let-go whose last steps flipped no side leaves him the side he has, also one a telling left him', () => {
    const sideways = STEERS.find((s) => sideOf(s) !== undefined)!;
    const up = STEERS.find((s) => s.x === 0 && s.y < 0)!;
    const down = STEERS.find((s) => s.x === 0 && s.y > 0)!;
    const other = -sideOf(sideways)! as Rider['facing'];
    for (const n of SHORT) {
      const f = fixture();
      // He rides to a side, then straight up, with the other side told; the telling is taken away as he rides.
      hold(f, sideways, WHILE);
      f.state.rider.faceTold = other;
      hold(f, up, WHILE);
      delete f.state.rider.faceTold;
      hold(f, up, WHILE, () => expect(f.state.rider.facing).toBe(other));
      // His last steps swing straight down: no side is passed.
      hold(f, down, n);
      hold(f, REST, WHILE, () => {
        expect(f.state.rider.facing, `${n} steps down`).toBe(other);
        expect(dirOf(f), `${n} steps down`).toEqual(wayOf(up));
      });
    }
  });
});
