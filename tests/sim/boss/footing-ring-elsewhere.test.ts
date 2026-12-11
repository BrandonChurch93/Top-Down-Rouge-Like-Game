// THE GROUND A ROLE'S BODY STANDS AND RIDES ON IS THE SAME GROUND, MOVED, WHERE ITS RING IS NOT ABOUT THE
// WORLD'S MIDDLE (src/sim/boss/role.ts: freeSpot, rideGoal, roundSolids, fleeStep with a footing;
// src/sim/boss/runner.ts: runnerLeaves, runnerGateShut, runnerGateBlind), found by the sweep the lead asked
// for (br176 of Dec 10, 2026, 3:28 PM MT) and held by his br182 of 7:00 PM MT: "YES to a fifth head: the 21
// ring sums and the rest lines, tests alone".
//
// The sweep: every sum of the roles' files that takes the ring's place away from a place, with a plus in
// the minus's place, one at a time, against tests/sim/boss/roles-ring-elsewhere.test.ts. Those of the
// footing's readers stood green there: a fight on bare ground rides none of them (no solid prop, no wall of
// a map, no place asked beyond the ring's wall), and every other test of them lays its ring about the
// world's middle, where the plus and the minus are one sum. In the game the ring locks where the rider is
// (ENEMIES-bosses.md l.133), which is anywhere, and the props "stay when a ring forms" (lead ruling LR71;
// GAME-PLAN-systems.md l.449).
//
// So: one ground is laid twice, once about the fixture's ring and once with the whole of it (the ring, its
// props, the map's walls) laid the test's own length away along both of the world's lines. Every reader is
// asked the same thing of both, the places asked moved as the ground is, and answers the same, moved:
//   - the nearest free place to a place, and the goal of a ride to it, of a lattice of places that reaches
//     beyond the ring's wall (role.ts, heldIn, onGround, outTo);
//   - a stride among the props from every free place of the lattice, to eight sides (roundSolids, heldIn);
//   - every stride of the Runner's flight before a rider who chases it, on an open field and on a way
//     walled on two sides (fleeStep: the corner of a map's wall and the ring's);
//   - where the Runner leaves by a gate, whether the gate is shut, and whether it is blind, with a prop
//     that stands in the reach of its whole body beyond the ring's band, one a hair beyond that reach, and
//     one to each side of its way out (runner.ts, runnerGateBlind; lead ruling LR277 names the gates).
// No number of the game is typed here: every length is read by its name from the data or is a share of the
// ring's own radius, and the test's own counts and shares are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import { placeFree, solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { fleeStep, footingOf, freeSpot, noRound, rideGoal, roundSolids } from '../../../src/sim/boss/role';
import type { Flight, Footing, Ring } from '../../../src/sim/boss/role';
import { runner, runnerGateBlind, runnerGateShut, runnerLeaves } from '../../../src/sim/boss/runner';
import { at, NEAR, roleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ask pure readers of a ground the test lays; they
 * ride no real loop and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The places a length is compared to, and the base they are counted in. */
const PLACES = 6;
const TEN = 10;
/**
 * The test's own stand-ins, no number of the game: how far the ground is laid away; the lattice (so many
 * places a side, reaching a share of the ring's radius beyond its middle); the sides a stride is asked to;
 * the props round the ring and at a third of its radius; the seconds of the flight, the rider's lag in
 * strides, and where the rider sets out (a share of the ring's radius from its middle); the skew (shares of
 * the lattice's step, and a turn) that keeps a place asked off the lines through the props' middles, where
 * a body may round a prop by either side alike and the last bit of a sum picks the side.
 */
const T = {
  off: { x: 7 / 2, y: -5 / 2 }, side: 21, reach: 5 / 4, sides: 8, round: 12, inner: 4, third: 1 / 3,
  seconds: 60, lag: 9, start: 1 / 4, gates: 8, wall: 1 / 2, skew: { x: 1 / 7, y: 1 / 11, turn: 1 / 13 },
};

type GroundName = 'an open field' | 'a way walled on two sides' | 'an open field with a long block across the ring';

/** A ground: the ring, what stands on it, the Runner's body and the ring's band, and the lengths a stride is reckoned by. */
interface Ground {
  ring: Ring;
  footing: Footing;
  bodyR: number;
  bandL: number;
  propR: number;
  stride: number;
  hz: number;
}

const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const moved = (p: Vec, off: Vec): Vec => ({ x: p.x + off.x, y: p.y + off.y });

/**
 * The ground of the Runner's first fight of the data, with props as a field may hold them (round ones of
 * the data's medium size, each with its edge way_out_clear_L from the ring's wall, round the ring, one in
 * the ring's middle and some at a third of its radius; each laid only where it keeps prop_min_gap_L from
 * those laid before it and, on a walled map, stands whole inside the walls) and, where asked, the walls of
 * a way: two, the test's share of the ring's radius to each side of its middle. Where asked, a long block
 * lies across the ring from wall to wall and beyond (a capsule as deep as a medium prop is broad, off the
 * ring's middle and turned by `blockTurn` and a little more, off the world's lines), so that the ground
 * inside the ring is two grounds, and the round props are laid only where they keep their gap from it.
 */
function ground(name: GroundName, extra: Vec[] = [], blockTurn = NONE): Ground {
  const f = roleFixture(runner, 'Runner');
  const ring: Ring = { x: f.fight.ring!.x, y: f.fight.ring!.y, r: f.fight.ring!.r };
  const n = (key: Parameters<typeof f.data.number>[0]) => f.data.number(key);
  const propR = n('prop_medium_radius_L');
  const bounds: Bounds | null = name !== 'a way walled on two sides' ? null : { x0: null, x1: null, y0: ring.y - ring.r * T.wall, y1: ring.y + ring.r * T.wall };
  const wished: Vec[] = [];
  for (let k = NONE; k < T.round; k += ONE) wished.push(at(ring, Math.PI / T.inner + (k * TWICE * Math.PI) / T.round, ring.r - n('way_out_clear_L') - propR));
  wished.push({ x: ring.x, y: ring.y });
  for (let k = NONE; k < T.inner; k += ONE) wished.push(at(ring, Math.PI / T.inner + (k * TWICE * Math.PI) / T.inner, ring.r * T.third));
  // The block's middle: a little off the ring's middle, to the side the block does not lie along.
  const middle = at(ring, blockTurn + Math.PI / TWICE + T.skew.turn, ring.r * T.third * T.third);
  const block: SolidShape | null = name === 'an open field with a long block across the ring'
    ? solidCapsule(middle.x, middle.y, TWICE * ring.r * T.reach, TWICE * propR, blockTurn + T.skew.turn)
    : null;
  const laid: Vec[] = [];
  for (const p of wished) {
    const inside = bounds === null || (p.y - propR >= bounds.y0! && p.y + propR <= bounds.y1!);
    const offBlock = block === null || solidGap(block, p.x, p.y, propR) >= n('prop_min_gap_L');
    if (inside && offBlock && laid.every((q) => far(p, q) - propR - propR >= n('prop_min_gap_L'))) laid.push(p);
  }
  expect(laid.length).toBeGreaterThan(ONE);
  const round = [...laid, ...extra].map((p, i): Solid => ({ id: i + ONE, class: 'medium', shape: solidCircle(p.x, p.y, propR) }));
  f.state.field.solids = block === null ? round : [...round, { id: round.length + ONE, class: 'long', shape: block }];
  if (bounds !== null) f.state.field.bounds = bounds;
  return {
    ring, footing: footingOf(f.state), bodyR: f.body.radius, bandL: proseNumber('boss_arena_band_L'), propR,
    stride: (n('speed_run') * n('knight_ride_speed_L_s')) / f.data.stepHz, hz: f.data.stepHz,
  };
}

/** The same ground laid `off` away: the ring, every prop and the map's walls. */
function laidAway(g: Ground, off: Vec): Ground {
  const b = g.footing.bounds;
  return {
    ...g,
    ring: { x: g.ring.x + off.x, y: g.ring.y + off.y, r: g.ring.r },
    footing: {
      ...g.footing,
      solids: g.footing.solids.map((s): Solid => ({ ...s, shape: { ...s.shape, x: s.shape.x + off.x, y: s.shape.y + off.y } })),
      bounds: b === null ? null : {
        x0: b.x0 === null ? null : b.x0 + off.x, x1: b.x1 === null ? null : b.x1 + off.x,
        y0: b.y0 === null ? null : b.y0 + off.y, y1: b.y1 === null ? null : b.y1 + off.y,
      },
    },
  };
}

/** The lattice of places asked: so many a side, across the ring and beyond its wall, skewed off the props' lines. */
function lattice(g: Ground): Vec[] {
  const out: Vec[] = [];
  const span = g.ring.r * T.reach;
  const step = (TWICE * span) / (T.side - ONE);
  for (let i = NONE; i < T.side; i += ONE) {
    for (let j = NONE; j < T.side; j += ONE) out.push({ x: g.ring.x - span + step * (i + T.skew.x), y: g.ring.y - span + step * (j + T.skew.y) });
  }
  return out;
}

/** Is a place there the place here, moved, to the test's places. */
function same(here: Vec, there: Vec, off: Vec): boolean {
  const near = Math.pow(TEN, -PLACES);
  return Math.abs(here.x + off.x - there.x) < near && Math.abs(here.y + off.y - there.y) < near;
}

const said = (p: Vec) => `(${p.x}, ${p.y})`;

/**
 * Every place of the lattice asked of a ground and of the same ground laid away: the nearest free place,
 * the nearest a body from the ring's middle may reach, and the goal of a ride to it with and without where
 * the ride sets out. Gives how many places lay beyond the wall, in a solid, and how many have a nearest
 * free place that a body from the middle does not reach.
 */
function askedOfEveryPlace(name: GroundName, blockTurn = NONE): { beyond: number; inProp: number; notReached: number } {
  const here = ground(name, [], blockTurn);
  const there = laidAway(here, T.off);
  // Where a ride sets out from: the nearest free place to the ring's middle (a prop stands on the middle itself).
  const from = freeSpot(here.footing, here.ring, here.bodyR, { x: here.ring.x, y: here.ring.y });
  const fromThere = freeSpot(there.footing, there.ring, there.bodyR, { x: there.ring.x, y: there.ring.y });
  expect(same(from, fromThere, T.off), `the middle: ${said(from)} here, ${said(fromThere)} there`).toBe(true);
  let beyond = NONE;
  let inProp = NONE;
  let notReached = NONE;
  for (const p of lattice(here)) {
    const q = moved(p, T.off);
    const asked: [string, Vec, Vec][] = [
      ['the nearest free place', freeSpot(here.footing, here.ring, here.bodyR, p), freeSpot(there.footing, there.ring, there.bodyR, q)],
      ['the nearest free place a body may reach', freeSpot(here.footing, here.ring, here.bodyR, p, from), freeSpot(there.footing, there.ring, there.bodyR, q, fromThere)],
      ['the goal of a ride', rideGoal(here.footing, here.ring, here.bodyR, p), rideGoal(there.footing, there.ring, there.bodyR, q)],
      ['the goal of a ride from the middle', rideGoal(here.footing, here.ring, here.bodyR, p, from), rideGoal(there.footing, there.ring, there.bodyR, q, fromThere)],
    ];
    for (const [what, a, b] of asked) expect(same(a, b, T.off), `${what} to ${said(p)}: ${said(a)} here, ${said(b)} there (not moved back)`).toBe(true);
    // Every answer is a place over no prop.
    const stood = asked[NONE]![ONE];
    expect(placeFree(here.footing.solids, stood.x, stood.y, here.bodyR, -NEAR)).toBe(true);
    if (far(p, here.ring) > here.ring.r - here.bodyR) beyond += ONE;
    else if (!placeFree(here.footing.solids, p.x, p.y, here.bodyR)) inProp += ONE;
    if (far(asked[ONE]![ONE], stood) > NEAR) notReached += ONE;
  }
  console.info(`READING ${name}: of ${T.side * T.side} places ${beyond} beyond the ring's wall, ${inProp} in a solid, ${notReached} whose nearest free place a body from the middle does not reach`);
  return { beyond, inProp, notReached };
}

describe.each(['an open field', 'a way walled on two sides'] as const)('the footing of a ring laid elsewhere than about the world\'s middle, on %s', (name) => {
  it('the nearest free place to a place, and the goal of a ride to it, are the same places, moved: of every place of a lattice that reaches beyond the ring\'s wall', () => {
    const { beyond, inProp } = askedOfEveryPlace(name);
    // The lattice asks what the sums are for: places beyond the wall, and places in a prop.
    expect(beyond).toBeGreaterThan(NONE);
    expect(inProp).toBeGreaterThan(NONE);
  });

  it('a stride among the props is the same stride, moved: from every free place of the lattice to eight sides, a body\'s own radius long', () => {
    const here = ground(name);
    const there = laidAway(here, T.off);
    let asked = NONE;
    let turned = NONE;
    let atWall = NONE;
    for (const p of lattice(here)) {
      const free = far(p, here.ring) <= here.ring.r - here.bodyR && placeFree(here.footing.solids, p.x, p.y, here.bodyR)
        && (here.footing.bounds === null || (p.y - here.bodyR >= here.footing.bounds.y0! && p.y + here.bodyR <= here.footing.bounds.y1!));
      if (!free) continue;
      const q = moved(p, T.off);
      for (let k = NONE; k < T.sides; k += ONE) {
        const to = at(p, T.skew.turn + (k * TWICE * Math.PI) / T.sides, here.bodyR);
        const round = [noRound(), noRound()] as const;
        const a = roundSolids(here.footing, here.ring, here.bodyR, p, to, here.footing.aheadL, round[NONE]);
        const b = roundSolids(there.footing, there.ring, there.bodyR, q, moved(to, T.off), there.footing.aheadL, round[ONE]);
        expect(same(a, b, T.off), `from ${said(p)} to side ${k}: ${said(a)} here, ${said(b)} there (not moved back)`).toBe(true);
        expect(round[ONE], `from ${said(p)} to side ${k}: the turn kept`).toEqual(round[NONE]);
        asked += ONE;
        if (far(a, to) > NEAR) turned += ONE;
        if (far(to, here.ring) > here.ring.r - here.bodyR) atWall += ONE;
      }
    }
    // The strides ask what the sums are for: some end elsewhere than where they were aimed, some were aimed beyond the wall.
    expect(turned).toBeGreaterThan(NONE);
    expect(atWall).toBeGreaterThan(NONE);
    console.info(`READING ${name}: ${asked} strides, ${turned} that end elsewhere than where they were aimed, ${atWall} aimed beyond the ring's wall`);
  });

  it('every stride of the Runner\'s flight before a rider who chases it is the same stride, moved', () => {
    const here = ground(name);
    const there = laidAway(here, T.off);
    const begin = (g: Ground): Flight => {
      const p = freeSpot(g.footing, g.ring, g.bodyR, at(g.ring, NONE, g.ring.r * T.start));
      return { x: p.x, y: p.y, head: NONE, turn: ONE, wall: false, round: noRound() };
    };
    let a = begin(here);
    expect(same(a, begin(there), T.off)).toBe(true);
    const trail: Vec[] = [];
    const strides = T.seconds * here.hz;
    let walled = NONE;
    let rounded = NONE;
    for (let k = NONE; k < strides; k += ONE) {
      trail.push({ x: a.x, y: a.y });
      // The rider is where the Runner was the test's lag of strides ago; before that, at the ring's middle.
      const rider = k >= T.lag ? trail[k - T.lag]! : { x: here.ring.x, y: here.ring.y };
      // Each stride of the flight here is asked there from the same place, moved: a flight ridden apart on
      // each ground would carry the last bit of every sum on into the next stride, and a chase makes it grow.
      const from: Flight = { ...a, x: a.x + T.off.x, y: a.y + T.off.y, round: a.round ? { ...a.round } : noRound() };
      a = fleeStep(here.ring, here.bodyR, rider, a, here.stride, here.footing);
      const b = fleeStep(there.ring, there.bodyR, moved(rider, T.off), from, there.stride, there.footing);
      expect(same(a, b, T.off), `stride ${k}: ${said(a)} here, ${said(b)} there (not moved back)`).toBe(true);
      expect({ turn: b.turn, wall: b.wall, round: b.round }, `stride ${k}`).toEqual({ turn: a.turn, wall: a.wall, round: a.round });
      expect(Math.abs(a.head - b.head), `stride ${k}: the way it heads`).toBeLessThan(Math.pow(TEN, -PLACES));
      expect(far(a, here.ring)).toBeLessThanOrEqual(here.ring.r - here.bodyR + NEAR);
      if (a.wall) walled += ONE;
      if (a.round !== undefined && a.round.turn !== NONE) rounded += ONE;
    }
    // The flight asks what the sums are for: it rode along a wall, and round a prop.
    expect(walled).toBeGreaterThan(NONE);
    expect(rounded).toBeGreaterThan(NONE);
    console.info(`READING ${name}: ${strides} strides of flight, ${walled} along a wall, ${rounded} round a prop`);
  });
});

describe('the footing of a ring laid elsewhere than about the world\'s middle, a long block across it (role.ts, reachOf, outTo)', () => {
  it.each([
    ['along the world\'s one line', NONE],
    ['along the world\'s other line', Math.PI / TWICE],
  ] as const)('the ground a body may reach is the same ground, moved, the block %s: of every place of the lattice, and some of them lie on the ground beyond the block', (_how, blockTurn) => {
    const { beyond, inProp, notReached } = askedOfEveryPlace('an open field with a long block across the ring', blockTurn);
    expect(beyond).toBeGreaterThan(NONE);
    expect(inProp).toBeGreaterThan(NONE);
    // The block cuts the ring's ground in two: the nearest free place to some places is one a body from the middle cannot come to.
    expect(notReached).toBeGreaterThan(NONE);
  });
});

describe('the Runner\'s gates of a ring laid elsewhere than about the world\'s middle (ENEMIES-bosses.md l.542; runner.ts, runnerLeaves, runnerGateShut, runnerGateBlind)', () => {
  /** A gate's point on the ring's wall, the test's k-th of so many round it, and the unit way out through it. */
  const gateOf = (ring: Ring, k: number) => {
    const turn = T.skew.turn + (k * TWICE * Math.PI) / T.gates;
    const gate = at(ring, turn, ring.r);
    return { gate, out: { x: (gate.x - ring.x) / ring.r, y: (gate.y - ring.y) / ring.r } };
  };

  it('where it leaves by a gate, and whether the gate is shut, are the same, moved: of gates all round a ring with props', () => {
    const here = ground('an open field');
    const there = laidAway(here, T.off);
    let shut = NONE;
    for (let k = NONE; k < T.gates * T.inner; k += ONE) {
      const turn = T.skew.turn + (k * TWICE * Math.PI) / (T.gates * T.inner);
      const gate = at(here.ring, turn, here.ring.r);
      const a = runnerLeaves(here.footing, here.ring, here.bodyR, gate);
      const b = runnerLeaves(there.footing, there.ring, there.bodyR, moved(gate, T.off));
      expect(same(a, b, T.off), `gate ${k}: it leaves at ${said(a)} here, ${said(b)} there (not moved back)`).toBe(true);
      const isShut = runnerGateShut(here.footing, here.ring, here.bodyR, gate);
      expect(runnerGateShut(there.footing, there.ring, there.bodyR, moved(gate, T.off)), `gate ${k}: shut`).toBe(isShut);
      if (isShut) shut += ONE;
    }
    // The props round the wall stand before some gates and not before others.
    expect(shut).toBeGreaterThan(NONE);
    expect(shut).toBeLessThan(T.gates * T.inner);
  });

  it('a gate is blind where a prop stands in the reach of its whole body beyond the band, and not where it stands a hair beyond that reach or beside its way: the same of every gate, here and moved', () => {
    const bare = ground('an open field');
    // How far out from the gate's point a prop's middle lies when the body, its whole self beyond the band, just touches it.
    const touch = bare.bodyR + bare.bandL + bare.bodyR + bare.propR;
    // How far to a side of the way out a prop's middle lies when the body passes it by a hair, and how far out: beside the middle of the body's way.
    const beside = bare.bodyR + bare.propR;
    const midway = (bare.bodyR + bare.bandL) / TWICE;
    for (let k = NONE; k < T.gates; k += ONE) {
      const { gate, out } = gateOf(bare.ring, k);
      const side = { x: -out.y, y: out.x };
      const along = (awayL: number, toSide: number): Vec => ({ x: gate.x + out.x * awayL + side.x * toSide, y: gate.y + out.y * awayL + side.y * toSide });
      const cases: [string, Vec, boolean][] = [
        ['a prop in the reach of its whole body', along(touch - NEAR, NONE), true],
        ['a prop a hair beyond that reach', along(touch + NEAR, NONE), false],
        ['a prop beside its way out, to the one side', along(midway, beside + NEAR), false],
        ['a prop beside its way out, to the other side', along(midway, -beside - NEAR), false],
        ['a prop that leans into its way out from the one side', along(midway, beside - NEAR), true],
        ['a prop that leans into its way out from the other side', along(midway, -beside + NEAR), true],
      ];
      for (const [what, prop, blind] of cases) {
        const here = ground('an open field', [prop]);
        const there = laidAway(here, T.off);
        expect(runnerGateBlind(here.footing, here.ring, here.bodyR, here.bandL, gate), `gate ${k}, ${what}, here`).toBe(blind);
        expect(runnerGateBlind(there.footing, there.ring, there.bodyR, there.bandL, moved(gate, T.off)), `gate ${k}, ${what}, moved`).toBe(blind);
      }
    }
  });
});
