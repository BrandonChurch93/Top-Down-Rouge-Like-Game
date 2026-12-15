// ROW O3224 OF THE KEEPER'S LIST: THE RIDER KEEPS NO MINUS ZERO (the rider and field's builder's own piece,
// rule 24; the lead's question ct108 (3) of Dec 11, 2026, asked through the contract's builder: "can a minus
// zero in state.rider.vel move a hash of the state?").
//
// Why: the contract's builder told that the rides of his bed print a minus zero at `state.rider.vel.x` (his
// mail of Dec 11, 2026, 4:57 PM MT; his measure, not this file's). By itself it moves no hash
// (src/sim/contract/hash.ts, rule 4: "Minus zero is hashed as zero"). But the sign of a zero is read where a
// reader takes atan2 of rider.vel while he moves (src/core/math.ts, atan2: a y of minus zero with x below
// zero gives minus PI, a plain zero PI): src/sim/director/index.ts (heading), src/sim/boss/lords/baron.ts and
// pharaoh.ts (the rider's line of travel). And a save's text holds a minus zero as a plain zero
// (tests/sim/enemies/minus-zero.test.ts: "the state would not come back from it as it went"), so a ride taken
// up from a save could part from the ride that went on. The bodies keep none (the engine-math ruling: the
// sign of a zero is never read, so none is kept); the rider keeps none either.
//
// Where the rider made one, by reading:
//  - `steer`: Math.round of a tilt between a half below zero and zero is a minus zero, and a stick told as a
//    minus zero stays one;
//  - step 5: the velocity is the direction times the speed, and a direction below zero times a speed of
//    nothing is a minus zero: every knight who rode left or up and stands; and a velocity below zero times a
//    share of nothing, where a body or a solid takes his whole step.
//
// The clauses: on a stage of the rider alone, every way of the compass and the diagonals ridden up to speed and
// let go to a stand, and the small tilts that round to nothing; then the real loop: the bed's kiter on the
// first level, both seeds of the bed, the rider and the view read after every step.
//
// No number of the game is typed: the grid is the contract's, the times are settings.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Json, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { rider } from '../../../src/sim/rider/index';
import { BED_SEEDS, CAP_STEPS, EveryTickRider, start } from '../integration/bed';
import { LEVEL_LIMIT_MS, TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** Every place of a value where a minus zero stands. */
function minusZeros(value: unknown, path: string, out: string[] = []): string[] {
  if (typeof value === 'number') {
    if (Object.is(value, -0)) out.push(path);
  } else if (Array.isArray(value)) value.forEach((v, i) => minusZeros(v, `${path}[${i}]`, out));
  else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) minusZeros(v, `${path}.${k}`, out);
  return out;
}

const fixture = (): Fixture => makeFixture({ modules: { rider } });
const TWO = 1 + 1;
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** Long enough to be at his whole speed, and to have stopped from it and stood a while. */
const WHILE = (ACCEL + STOP) * TWO;
const REST: Vec = { x: 0, y: 0 };
/** The eight ways of the compass and the diagonals, at the whole tilt. */
const WAYS: readonly Vec[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => ({ x: x! * STEER_GRID, y: y! * STEER_GRID }));
/** A tilt below zero that the grid rounds to nothing: a part of one grid step, under its half. */
const SMALL = 0 - 1 / (TWO + TWO);
/** The most places one clause prints. */
const SHOWN = 5;

function steer(f: Fixture, s: Vec): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: s.x, y: s.y, tick: f.state.run.gateTick });
}
/** `n` steps of step 5; after each, the places of the rider and the view where a minus zero stands. */
function ride(f: Fixture, n: number, found: string[]): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
    if (found.length < SHOWN) found.push(...zerosOf(f.state, `tick ${f.state.clock.tick}: `));
  }
}
function zerosOf(state: { rider: unknown; view: unknown }, at: string): string[] {
  return [...minusZeros(state.rider, `${at}rider`), ...minusZeros(state.view, `${at}view`)];
}

describe('no minus zero in the rider (row O3224)', () => {
  it('the search finds a minus zero where one stands, and none in plain zeros', () => {
    const held: Json = { a: [0, { b: -0 }], c: 0 };
    expect(minusZeros(held, 's')).toEqual(['s.a[1].b']);
    expect(minusZeros({ a: [0, { b: 0 }] }, 's')).toEqual([]);
    // The small tilt of these clauses is one the grid rounds to a minus zero.
    expect(Object.is(Math.round(SMALL), -0)).toBe(true);
  });

  it('a fresh rider holds none', () => {
    const f = fixture();
    expect(zerosOf(f.state, '')).toEqual([]);
  });

  it.each(WAYS)('a tilt that rounds to nothing beside the whole tilt ($x, $y): none in the stick as it is stored', (way) => {
    const f = fixture();
    for (const s of [{ x: way.x, y: SMALL }, { x: SMALL, y: way.y }, { x: SMALL, y: SMALL }, { x: -0, y: way.y }, { x: way.x, y: -0 }, { x: -0, y: -0 }]) {
      steer(f, s);
      expect(minusZeros(f.state.rider.steer, 'steer'), `${s.x}, ${s.y}`).toEqual([]);
    }
  });

  it.each(WAYS)('ridden ($x, $y) up to speed, then let go to a stand: none on any step', (way) => {
    const f = fixture();
    const found: string[] = [];
    steer(f, way);
    ride(f, WHILE, found);
    steer(f, REST);
    ride(f, WHILE, found);
    expect(found).toEqual([]);
    // He stands: the clause has met the speed of nothing along a way below zero.
    expect(f.state.rider.vel.x === 0 && f.state.rider.vel.y === 0).toBe(true);
  });

  it.each(WAYS)('ridden ($x, $y) with the other part a tilt that rounds to nothing, and let go: none on any step', (way) => {
    const f = fixture();
    const found: string[] = [];
    for (const s of [{ x: way.x, y: SMALL }, { x: SMALL, y: way.y }]) {
      steer(f, s);
      ride(f, WHILE, found);
      steer(f, { x: SMALL, y: SMALL });
      ride(f, WHILE, found);
    }
    expect(found).toEqual([]);
  });
});

describe('no minus zero in the rider on the real loop (row O3224)', () => {
  it.each(BED_SEEDS.map((seed) => ({ seed })))('the bed\'s kiter on the first level, seed $seed: none in the rider or the view after any step', ({ seed }) => {
    const sim = createSim(start, seed, 'computer', buildModules());
    const kiter = new EveryTickRider(seed);
    // Each place once, with the first step it stood there.
    const found = new Map<string, number>();
    let steps = 0;
    while (sim.state.run.end === null && steps < CAP_STEPS) {
      sim.step(kiter.inputs(sim.state));
      steps += 1;
      for (const place of zerosOf(sim.state, '')) if (!found.has(place)) found.set(place, steps);
    }
    expect([...found].map(([place, step]) => `${place} first after step ${step}`)).toEqual([]);
    // The ride was a ride: he rode longer than a start and a stop.
    expect(steps).toBeGreaterThan(ACCEL + STOP);
  }, LEVEL_LIMIT_MS);
});
