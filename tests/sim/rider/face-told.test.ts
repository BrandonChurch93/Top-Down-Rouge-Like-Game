// R102 (kit/REQUESTS.md; the contract's R101, `state.rider.faceTold`, written by the loop alone from the
// input `face`; game-plan/GAME-PLAN-systems.md l.93, D4: "on a computer or controller, the mouse or right
// stick sets the facing for forward weapons only. Everything else still aims itself. When the right stick is
// let go, facing follows the riding direction again"). The rider's step 5, clause by clause:
//  (a) where a side is told, rider.facing is that side, riding or standing, whichever way he rides;
//  (b) riderTurned is sent once when the told side flips him, as for a flip by riding;
//  (c) nothing else of him changes: his place, his speed, his heading and his rear hoof point are the ride's;
//  (d) where none is told, facing follows the riding direction as before (l.92, facing_flip_deadzone);
//  (e) when the told side is taken away he follows the riding direction again: at once where he rides
//      sideways past the dead zone, and he keeps the side he has where he does not (a marked pick of
//      src/sim/rider/index.ts, step 5);
//  (f) while a carry stands his facing stands as it was at the ask (the carry's own rule); the told side is
//      his at the first whole step after it.
// No number is typed: the sides are read from the run's start, the lengths from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Rider, RiderCarry, SimEvent } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const fixture = (): Fixture => makeFixture({ modules: { rider } });
/** The two sides, as rider.facing names them: where a run starts facing, and the other. */
const START: Rider['facing'] = fixture().state.rider.facing;
const OTHER = -START as Rider['facing'];
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** The greatest sideways input, on the grid, that is still inside facing_flip_deadzone. */
const DEAD = Math.floor(settingNumber('facing_flip_deadzone') * STEER_GRID);

/** Steers him toward a side (as rider.facing names it) and up or down, in whole tilts. */
function steer(f: Fixture, side: number, y = 0): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: side * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
/** The loop's write of the input `face` (src/sim/contract/state.ts, setFaceTold): the key, or none. */
function tell(f: Fixture, side?: Rider['facing']): void {
  if (side === undefined) delete f.state.rider.faceTold;
  else f.state.rider.faceTold = side;
}
const turns = (f: Fixture): object[] => f.ctx.takeEvents().filter((e) => e.type === 'riderTurned').map((e) => {
  const { tick: _tick, ...rest } = e as SimEvent & { tick?: number };
  return rest;
});
/**
 * Him but for his facing and the told side, and but for those two as the let-go's memory keeps them: each of
 * his last steps remembers the side his picture showed and the side told on it (src/sim/rider/index.ts,
 * Rode; the lead's ruling of Dec 7, 2026, 3:58 AM MT), which are his facing and the told side again. The
 * ways of those steps, and every other key of his own part, stay in.
 */
function rest(f: Fixture): unknown {
  const { facing: _facing, faceTold: _told, ...others } = f.state.rider;
  const all = JSON.parse(JSON.stringify(others)) as { own: { rode?: { f?: number; t?: number }[] } };
  for (const step of all.own.rode ?? []) {
    delete step.f;
    delete step.t;
  }
  return all;
}

describe('R102 (a): where a side is told, his facing is that side', () => {
  it('he rides toward the side he started facing and the other is told: he faces the told side on that tick and on every tick it stands', () => {
    const f = fixture();
    steer(f, START);
    tick(f, ACCEL);
    expect(f.state.rider.facing).toBe(START);
    tell(f, OTHER);
    for (let i = 0; i < ACCEL; i++) {
      tick(f);
      expect(f.state.rider.facing).toBe(OTHER);
    }
    expect(Math.sign(f.state.rider.vel.x)).toBe(START);
  });

  it('he rides toward the other side and the start\'s side is told: he faces the told side', () => {
    const f = fixture();
    steer(f, OTHER);
    tick(f, ACCEL);
    expect(f.state.rider.facing).toBe(OTHER);
    tell(f, START);
    tick(f);
    expect(f.state.rider.facing).toBe(START);
    expect(Math.sign(f.state.rider.vel.x)).toBe(OTHER);
  });

  it('standing still, with no input, a told side turns him on the next tick', () => {
    const f = fixture();
    tick(f);
    expect(f.state.rider.facing).toBe(START);
    tell(f, OTHER);
    tick(f);
    expect(f.state.rider.facing).toBe(OTHER);
    expect(f.state.rider.vel).toEqual({ x: 0, y: 0 });
    tell(f, START);
    tick(f);
    expect(f.state.rider.facing).toBe(START);
  });

  it('the side he rides toward, told: nothing parts', () => {
    const f = fixture();
    tell(f, OTHER);
    steer(f, OTHER, 1);
    tick(f, ACCEL);
    expect(f.state.rider.facing).toBe(OTHER);
  });
});

describe('R102 (b): riderTurned is sent once when the told side flips him', () => {
  it('one event with the new facing on the tick of the flip, none while the told side stands, one when it is told back', () => {
    const f = fixture();
    steer(f, START);
    tick(f, ACCEL);
    f.ctx.takeEvents();
    tell(f, OTHER);
    tick(f);
    expect(turns(f)).toEqual([{ type: 'riderTurned', facing: OTHER }]);
    tick(f, ACCEL);
    expect(turns(f)).toEqual([]);
    tell(f, START);
    tick(f);
    expect(turns(f)).toEqual([{ type: 'riderTurned', facing: START }]);
  });
});

describe('R102 (c): nothing else of him changes', () => {
  it('a ride of every heading with a side told is, but for his facing, the same ride with none told, on every tick', () => {
    let kept = 0;
    for (const side of [START, OTHER]) {
      const f = fixture();
      const bare = fixture();
      tell(f, side);
      for (const [x, y] of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [0, 0]] as const) {
        for (const g of [f, bare]) steer(g, x, y);
        for (let i = 0; i < ACCEL + STOP; i++) {
          for (const g of [f, bare]) tick(g);
          expect(rest(f)).toEqual(rest(bare));
          expect(f.state.view).toEqual(bare.state.view);
          expect(f.state.rider.facing).toBe(side);
          // The ways of his last steps are compared above, and there were some to compare.
          kept += ((f.state.rider.own as unknown as { rode?: unknown[] }).rode ?? []).length;
        }
      }
    }
    expect(kept).toBeGreaterThan(0);
  });

  it('the compare above leaves out those two sides and nothing else: on a ride with no side told all of him is equal, the memory with it, on every tick', () => {
    // The lead's clause of Dec 7, 2026, 4:11 AM MT: "on a ride with NO side told, all of him compares equal as
    // today, the memory with it, so the narrowing lets nothing else through." All of him: every key of
    // state.rider, his facing and the let-go's memory whole, with the sides it keeps.
    const all = (f: Fixture): unknown => JSON.parse(JSON.stringify(f.state.rider));
    type Kept = { x: number; y: number; f: Rider['facing']; t?: Rider['facing'] };
    const memory = (f: Fixture): Kept[] => (f.state.rider.own as unknown as { rode?: Kept[] }).rode ?? [];
    const f = fixture();
    const bare = fixture();
    let kept = 0;
    for (const [x, y] of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [0, 0]] as const) {
      for (const g of [f, bare]) steer(g, x, y);
      for (let i = 0; i < ACCEL + STOP; i++) {
        for (const g of [f, bare]) tick(g);
        expect('faceTold' in f.state.rider).toBe(false);
        expect(all(f)).toEqual(all(bare));
        // The memory was there to compare: each kept step holds the side his picture showed, and none a told side.
        for (const step of memory(f)) {
          expect([1, -1]).toContain(step.f);
          expect('t' in step).toBe(false);
        }
        expect(memory(f)[memory(f).length - 1]?.f ?? f.state.rider.facing).toBe(f.state.rider.facing);
        kept += memory(f).length;
      }
    }
    expect(kept).toBeGreaterThan(0);
  });

  it('the two sides left out are in the memory of a ride with a side told: the side his picture showed and the side told, on every kept step', () => {
    type Kept = { f: Rider['facing']; t?: Rider['facing'] };
    const memory = (f: Fixture): Kept[] => (f.state.rider.own as unknown as { rode?: Kept[] }).rode ?? [];
    let kept = 0;
    for (const side of [START, OTHER]) {
      const f = fixture();
      tell(f, side);
      for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
        steer(f, x, y);
        for (let i = 0; i < ACCEL + STOP; i++) {
          tick(f);
          for (const step of memory(f)) expect([step.f, step.t]).toEqual([side, side]);
          kept += memory(f).length;
        }
      }
    }
    expect(kept).toBeGreaterThan(0);
  });
});

describe('R102 (d): where none is told, facing follows the riding direction as before', () => {
  it('a run that tells none holds no key, and flips only when the sideways input passes facing_flip_deadzone', () => {
    const f = fixture();
    steer(f, OTHER * DEAD / STEER_GRID, 1);
    tick(f);
    expect('faceTold' in f.state.rider).toBe(false);
    expect(f.state.rider.facing).toBe(START);
    steer(f, OTHER * (DEAD + 1) / STEER_GRID, 1);
    tick(f);
    expect(f.state.rider.facing).toBe(OTHER);
    expect('faceTold' in f.state.rider).toBe(false);
  });
});

describe('R102 (e): the told side is taken away', () => {
  it('he rides sideways past the dead zone: on the next tick he faces the way he rides again', () => {
    const f = fixture();
    steer(f, START);
    tell(f, OTHER);
    tick(f, ACCEL);
    expect(f.state.rider.facing).toBe(OTHER);
    tell(f);
    tick(f);
    expect(f.state.rider.facing).toBe(START);
    expect(turns(f).at(-1)).toEqual({ type: 'riderTurned', facing: START });
  });

  it('he stands, or rides straight up or down, or sideways inside the dead zone: he keeps the side he has until he rides sideways past it', () => {
    const f = fixture();
    tell(f, OTHER);
    tick(f);
    tell(f);
    tick(f, ACCEL);
    expect(f.state.rider.facing).toBe(OTHER);
    steer(f, 0, 1);
    tick(f, ACCEL);
    expect(f.state.rider.facing).toBe(OTHER);
    steer(f, START * DEAD / STEER_GRID, -1);
    tick(f, ACCEL);
    expect(f.state.rider.facing).toBe(OTHER);
    steer(f, START * (DEAD + 1) / STEER_GRID, -1);
    tick(f);
    expect(f.state.rider.facing).toBe(START);
  });
});

describe('R102 (f): while a carry stands his facing stands as it was at the ask', () => {
  it('a side told in the wait does not turn him; at the first whole step after the carry he faces it', () => {
    const f = fixture();
    steer(f, START);
    tick(f, ACCEL);
    const now = f.state.clock.tick;
    const { x, y } = f.state.rider.pos;
    const wait = ticksOf(settingNumber('rider_accel_s'));
    const ask: RiderCarry = { to: { x, y: y + settingNumber('rider_body_radius_L') }, at: now + wait, safeUntil: now + wait, by: -1, source: 'test-carry' };
    expect(rider.carry!(f.state, f.ctx, ask)).toBe(true);
    tell(f, OTHER);
    // The carry lands at its own tick: the loop is bounded by the wait it was asked with, fails by name and never hangs.
    let waited = 0;
    while (f.state.rider.carry !== undefined) {
      tick(f);
      waited += 1;
      expect(waited, 'the ticks the carry was held').toBeLessThanOrEqual(wait + 1);
      expect(f.state.rider.facing).toBe(START);
    }
    tick(f);
    expect(f.state.rider.facing).toBe(OTHER);
  });
});
