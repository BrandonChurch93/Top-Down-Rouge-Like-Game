// A role's ground body and the solid props (src/sim/boss/role.ts: footingOf, roundSolids, rideToward, freeSpot,
// toSolid, and fleeStep with a footing).
//
// The plan: GAME-PLAN-systems.md l.449 and LR71 (LEAD-RULINGS.md l.97), the props "stop bodies (the knight,
// ground enemies, bosses)" and stay when a ring forms; ENEMIES-behaviours.md l.25, a ground body "walks
// straight if clear, and otherwise keeps the nearer free side of a solid object until the goal opens";
// BALANCE-feel.md l.331, the feelers; ENEMIES-bosses.md l.154, "A travelling body stops with its front edge
// at the first solid thing on its lane".
//
// The walls of a map: contract 3 (S3), state.field.bounds, "the legal ground, written by the field at init on
// a walled map" (BALANCE-feel.md l.304 to l.306: the Courtyard's four walls, the Bridge's two). A test here
// writes the bounds it asks about itself, by the ring's own measures: no map's size is typed.
//
// Every length of the game is read by its name from the data. A test sets its own conditions: it lays the
// props it asks about, of the data's medium size and no nearer each other than the data's least gap.
import { describe, expect, it } from 'vitest';
import { moveRound, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { fleeStep, footingOf, freeSpot, inBounds, noRound, rideToward, roundSolids, toSolid } from '../../../src/sim/boss/role';
import type { Flight, Role, RoleKit, Frame } from '../../../src/sim/boss/role';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import { at, loopOf, rideTo, roleFixture, tick, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** No measure of the game: the rounding two bodies that touch may differ by. */
const TOUCH = 1e-9;
/** The test's own lengths of a Bombardier's ride, for a tree whose data names none: stand-ins, no number of the game. */
const RIDE = { keepFromL: 5 / 2, keepToL: 7 / 2, fleeL: 3 / 2 };

const n = (f: RoleFixture, name: Parameters<RoleFixture['data']['number']>[0]) => f.data.number(name);
const propR = (f: RoleFixture) => n(f, 'prop_medium_radius_L');
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (f: RoleFixture): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const run = (f: RoleFixture) => (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;

/** The props of a test stand on the field: round ones of the data's medium size, at the places given. */
function lay(f: RoleFixture, places: Vec[]): Solid[] {
  const solids = places.map((p, i): Solid => ({ id: i + 1, class: 'medium', shape: solidCircle(p.x, p.y, propR(f)) }));
  f.state.field.solids = solids;
  return solids;
}

/** How far the body is from the nearest prop's edge: under zero it lies over one. */
function gapOf(f: RoleFixture, solids: Solid[], body: { pos: Vec; radius: number } = f.body): number {
  return Math.min(...solids.map((s) => solidGap(s.shape, body.pos.x, body.pos.y, body.radius)));
}

/**
 * A ring's props as a field may hold them: each with its edge way_out_clear_L from the ring's wall (the least
 * a ring's lock leaves, kit/addenda/007, rule 2), round the ring, one in the ring's middle and four at a third of its radius; each is laid
 * only where it keeps prop_min_gap_L from those laid before it and lies over neither body at the start.
 */
function props(f: RoleFixture): Solid[] {
  const ring = f.fight.ring!;
  const r = propR(f);
  const least = n(f, 'prop_min_gap_L');
  const wished: Vec[] = [];
  for (let k = 0; k < 12; k += 1) wished.push(at(ring, Math.PI / 4 + (k * Math.PI) / 6, ring.r - n(f, 'way_out_clear_L') - r));
  wished.push({ x: ring.x, y: ring.y });
  for (let k = 0; k < 4; k += 1) wished.push(at(ring, Math.PI / 4 + (k * Math.PI) / 2, ring.r / 3));
  const laid: Vec[] = [];
  const b = f.state.field.bounds ?? null;
  for (const p of wished) {
    // On a walled map a prop stands whole inside the walls.
    if (b !== null && wallGapOf(b, { pos: p, radius: r }) < 0) continue;
    const clearOfBodies = far(p, f.body.pos) > r + f.body.radius && far(p, f.state.rider.pos) > r + n(f, 'rider_body_radius_L');
    if (clearOfBodies && laid.every((q) => far(p, q) - r - r >= least)) laid.push(p);
  }
  expect(laid.length).toBeGreaterThan(b === null ? 2 : 0);
  return lay(f, laid);
}

/** How far the body's edge is inside the nearest wall of the map: under zero it is through one. */
function wallGapOf(b: Bounds, body: { pos: Vec; radius: number }): number {
  return Math.min(
    b.x0 === null ? Infinity : body.pos.x - body.radius - b.x0,
    b.x1 === null ? Infinity : b.x1 - body.radius - body.pos.x,
    b.y0 === null ? Infinity : body.pos.y - body.radius - b.y0,
    b.y1 === null ? Infinity : b.y1 - body.radius - body.pos.y,
  );
}

/** The grounds a fight of these tests is ridden on. */
type Ground = 'the open field' | 'a way walled on two sides' | 'a walled square';
const GROUNDS: Ground[] = ['the open field', 'a way walled on two sides', 'a walled square'];

/**
 * The walls of a test's map, written as the field writes them: a way as wide as the ring's radius through
 * the ring's middle (both gates of the ring lie beyond its walls, as a Bridge's do), or a square of that
 * side round the ring's middle (wholly inside the ring: its four corners are the ground's). The body is
 * staged inside them, where the ring's lock would find it.
 */
function walls(f: RoleFixture, ground: Ground): Bounds | null {
  if (ground === 'the open field') return null;
  const ring = f.fight.ring!;
  const half = ring.r / 2;
  const b: Bounds = { x0: ground === 'a walled square' ? ring.x - half : null, x1: ground === 'a walled square' ? ring.x + half : null, y0: ring.y - half, y1: ring.y + half };
  f.state.field.bounds = b;
  const stood = inBounds(b, f.body.radius, f.body.pos);
  f.body.pos = { x: stood.x, y: stood.y };
  f.body.prev = { x: stood.x, y: stood.y };
  return b;
}

/** The rider chases the body at a Run, round the props and inside the walls: a rider of the test's own. */
function chase(f: RoleFixture, solids: Solid[]): void {
  const ring = f.fight.ring!;
  const riderR = n(f, 'rider_body_radius_L');
  const from = f.state.rider.pos;
  const away = far(from, f.body.pos);
  if (away <= f.body.radius + riderR) return;
  const step = Math.min(run(f), away - f.body.radius - riderR);
  let to = moveRound(solids, from.x, from.y, riderR, ((f.body.pos.x - from.x) / away) * step, ((f.body.pos.y - from.y) / away) * step);
  const out = far(to, ring);
  if (out > ring.r - riderR) to = { x: ring.x + ((to.x - ring.x) / out) * (ring.r - riderR), y: ring.y + ((to.y - ring.y) / out) * (ring.r - riderR) };
  rideTo(f, inBounds(f.state.field.bounds ?? null, riderR, to));
}

const fox = () => roleFixture(runner, 'Runner');

describe('a stride among the solid props (role.ts, roundSolids)', () => {
  it('with no prop in its reach it is the role\'s own stride, bit for bit', () => {
    const f = fox();
    const ring = f.fight.ring!;
    // A prop beyond the ring, farther than the feelers reach.
    lay(f, [{ x: ring.x + ring.r + ring.r, y: ring.y }]);
    const footing = footingOf(f.state);
    const from = middle(f);
    const to = { x: from.x + run(f), y: from.y };
    expect(roundSolids(footing, ring, f.body.radius, from, to, footing.aheadL, noRound())).toBe(to);
    const flight: Flight = { x: from.x, y: from.y, head: 0, turn: 1, wall: false };
    const rider = { x: from.x - ring.r / 2, y: from.y };
    const plain = fleeStep(ring, f.body.radius, rider, flight, run(f));
    expect(fleeStep(ring, f.body.radius, rider, flight, run(f), footing)).toEqual({ ...plain, round: noRound() });
  });

  it('a body that rides to a place behind a prop goes round it: it lies over the prop on no tick, leaves the straight way and stands on the place', () => {
    const f = fox();
    const ring = f.fight.ring!;
    const mid = middle(f);
    const solids = lay(f, [mid]);
    const reach = propR(f) + f.body.radius;
    f.body.pos = { x: mid.x - reach - reach, y: mid.y };
    const goal = { x: mid.x + reach + reach, y: mid.y };
    const straight = Math.ceil(far(f.body.pos, goal) / run(f));
    const round = noRound();
    let ticks = 0;
    let aside = 0;
    while (!rideToward(footingOf(f.state), ring, f.body, goal, run(f), round)) {
      ticks += 1;
      expect(ticks).toBeLessThan(straight + straight);
      expect(gapOf(f, solids)).toBeGreaterThanOrEqual(-TOUCH);
      aside = Math.max(aside, Math.abs(f.body.pos.y - mid.y));
    }
    expect(ticks).toBeGreaterThan(straight);
    expect(aside).toBeGreaterThanOrEqual(reach - TOUCH);
    expect(f.body.pos.x).toBeCloseTo(goal.x, 9);
    expect(f.body.pos.y).toBeCloseTo(goal.y, 9);
    // The prop is behind it: it keeps no turn.
    expect(round.turn === 0 || round.of === 1).toBe(true);
  });

  it('a place that lies in a prop is reached at the nearest free place to it: the body stands against the prop, over it by nothing', () => {
    const f = fox();
    const ring = f.fight.ring!;
    const mid = middle(f);
    const solids = lay(f, [mid]);
    const reach = propR(f) + f.body.radius;
    f.body.pos = { x: mid.x - reach - reach, y: mid.y + reach / 2 };
    const goal = { x: mid.x - propR(f) / 2, y: mid.y };
    const free = freeSpot(footingOf(f.state), ring, f.body.radius, goal);
    expect(far(free, mid)).toBeCloseTo(reach, 9);
    const round = noRound();
    let ticks = 0;
    while (!rideToward(footingOf(f.state), ring, f.body, goal, run(f), round)) {
      ticks += 1;
      expect(ticks).toBeLessThan(f.ctx.ticks(n(f, 'runner.escape_s')));
      expect(gapOf(f, solids)).toBeGreaterThanOrEqual(-TOUCH);
    }
    expect(gapOf(f, solids)).toBeGreaterThanOrEqual(-TOUCH);
    expect(far(f.body.pos, free)).toBeLessThanOrEqual(TOUCH);
  });

  it('where the ring\'s wall shuts the nearer side of a prop it takes the other: past a prop that stands way_out_clear_L from the wall it rides on the inner side, inside the wall and over no prop', () => {
    const f = fox();
    const ring = f.fight.ring!;
    const mid = middle(f);
    const clear = n(f, 'way_out_clear_L');
    // The condition this test asks about: the slot between prop and wall is narrower than the body.
    expect(clear).toBeLessThan(f.body.radius + f.body.radius);
    const propAt = { x: mid.x + ring.r - clear - propR(f), y: mid.y };
    const solids = lay(f, [propAt]);
    // Along the wall, from one side of the prop to the other.
    const swing = (propR(f) + f.body.radius + f.body.radius) / (ring.r - f.body.radius);
    f.body.pos = at(mid, -swing - swing, ring.r - f.body.radius);
    const goal = at(mid, swing + swing, ring.r - f.body.radius);
    const round = noRound();
    let ticks = 0;
    let passed: number | null = null;
    while (!rideToward(footingOf(f.state), ring, f.body, goal, run(f), round)) {
      ticks += 1;
      expect(ticks).toBeLessThan(f.ctx.ticks(n(f, 'runner.escape_s')));
      expect(gapOf(f, solids)).toBeGreaterThanOrEqual(-TOUCH);
      expect(far(f.body.pos, mid)).toBeLessThanOrEqual(ring.r - f.body.radius + TOUCH);
      if (passed === null && f.body.pos.y >= mid.y) passed = far(f.body.pos, mid);
    }
    expect(far(f.body.pos, goal)).toBeLessThanOrEqual(TOUCH);
    // It passed the prop nearer the ring's middle than the prop's own middle is.
    expect(passed).not.toBe(null);
    expect(passed!).toBeLessThan(far(propAt, mid));
  });

  it('a body that flees with a prop on its way goes round it and rides on: over the prop on no tick, and it never stands', () => {
    const f = fox();
    const ring = f.fight.ring!;
    const mid = middle(f);
    const solids = lay(f, [mid]);
    const reach = propR(f) + f.body.radius;
    // The rider straight behind it, the prop straight before it.
    let flight: Flight = { x: mid.x - reach - reach, y: mid.y, head: 0, turn: 1, wall: false, round: noRound() };
    const rider = { x: flight.x - reach, y: mid.y };
    let turned = false;
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.burst_every_s')); i += 1) {
      const next = fleeStep(ring, f.body.radius, rider, flight, run(f), footingOf(f.state));
      expect(Math.min(...solids.map((s) => solidGap(s.shape, next.x, next.y, f.body.radius)))).toBeGreaterThanOrEqual(-TOUCH);
      expect(far(next, flight)).toBeGreaterThan(run(f) / 2);
      expect(far(next, mid)).toBeLessThanOrEqual(ring.r - f.body.radius + TOUCH);
      if (next.round!.turn !== 0) turned = true;
      flight = next;
    }
    expect(turned).toBe(true);
    // It is past the prop, on the far side of it from the rider.
    expect(flight.x).toBeGreaterThan(mid.x + reach);
    // The bag's part of it can be saved.
    expect(JSON.parse(JSON.stringify(flight))).toEqual(flight);
  });
});

describe('a travelling body and a solid block on its lane (role.ts, toSolid; ENEMIES-bosses.md l.154)', () => {
  it('stops with its front edge at a prop that stands on the lane\'s middle line', () => {
    const f = fox();
    const mid = middle(f);
    const front = f.body.hurtRadius;
    const gap = f.body.radius;
    lay(f, [{ x: mid.x + front + gap + propR(f), y: mid.y }]);
    expect(toSolid(footingOf(f.state), mid, 1, 0, front, f.body.radius, f.fight.ring!.r)).toBeCloseTo(gap, 9);
  });

  it('stops where its body\'s side meets a prop that stands beside the middle line', () => {
    const f = fox();
    const mid = middle(f);
    const reach = propR(f) + f.body.radius;
    // The prop's middle is off the line by more than its own radius and less than prop and body together.
    const off = propR(f) + f.body.radius / 2;
    const ahead = f.fight.ring!.r / 2;
    const solids = lay(f, [{ x: mid.x + ahead, y: mid.y + off }]);
    const length = toSolid(footingOf(f.state), mid, 1, 0, f.body.hurtRadius, f.body.radius, f.fight.ring!.r);
    expect(length).toBeCloseTo(ahead - Math.sqrt(reach * reach - off * off), 6);
    expect(solidGap(solids[0]!.shape, mid.x + length, mid.y, f.body.radius)).toBeGreaterThanOrEqual(-TOUCH);
  });

  it('a prop the body passes clear of takes nothing off the lane', () => {
    const f = fox();
    const mid = middle(f);
    const whole = f.fight.ring!.r;
    lay(f, [{ x: mid.x + whole / 2, y: mid.y + propR(f) + f.body.radius + f.body.radius }]);
    expect(toSolid(footingOf(f.state), mid, 1, 0, f.body.hurtRadius, f.body.radius, whole)).toBe(whole);
    f.state.field.solids = [];
    expect(toSolid(footingOf(f.state), mid, 1, 0, f.body.hurtRadius, f.body.radius, whole)).toBe(whole);
  });
});

describe('a body and the walls of a map (contract 3, S3: state.field.bounds)', () => {
  it('the footing carries the walls the field wrote, and none on an open field', () => {
    const f = fox();
    expect(footingOf(f.state).bounds).toBe(null);
    const b = walls(f, 'a way walled on two sides')!;
    expect(footingOf(f.state).bounds).toEqual(b);
  });

  it('a travelling body stops with its front edge at a wall that stands across its lane, and with its side at a wall its lane leans into', () => {
    const f = fox();
    const mid = middle(f);
    const b = walls(f, 'a way walled on two sides')!;
    const whole = f.fight.ring!.r;
    const front = f.body.hurtRadius;
    // Straight at the wall: the front edge is at it.
    expect(toSolid(footingOf(f.state), mid, 0, 1, front, f.body.radius, whole)).toBeCloseTo(b.y1! - mid.y - Math.max(front, f.body.radius), 9);
    // Along the wall: nothing is taken off.
    expect(toSolid(footingOf(f.state), mid, 1, 0, front, f.body.radius, whole)).toBe(whole);
    // Leaning into it: no farther than where its front edge or its side is at the wall.
    const lean = at({ x: 0, y: 0 }, Math.PI / 6, 1);
    const length = toSolid(footingOf(f.state), mid, lean.x, lean.y, front, f.body.radius, whole + whole);
    expect(length).toBeLessThan(whole + whole);
    const reach = Math.min((b.y1! - mid.y) / lean.y - front, (b.y1! - f.body.radius - mid.y) / lean.y);
    expect(length).toBeCloseTo(reach, 9);
    expect(mid.y + lean.y * length + f.body.radius).toBeLessThanOrEqual(b.y1! + TOUCH);
  });

  it('a body that rides to a place beyond a wall stands at the nearest place inside it, and is through the wall on no tick', () => {
    const f = fox();
    const ring = f.fight.ring!;
    const mid = middle(f);
    const b = walls(f, 'a way walled on two sides')!;
    f.body.pos = { x: mid.x, y: mid.y };
    // The ring's top gate: beyond the wall.
    const goal = { x: mid.x + ring.r / 4, y: mid.y + ring.r - f.body.radius };
    const round = noRound();
    let ticks = 0;
    while (!rideToward(footingOf(f.state), ring, f.body, goal, run(f), round)) {
      ticks += 1;
      expect(ticks).toBeLessThan(f.ctx.ticks(n(f, 'runner.escape_s')));
      expect(wallGapOf(b, f.body)).toBeGreaterThanOrEqual(-TOUCH);
    }
    expect(f.body.pos.x).toBeCloseTo(goal.x, 9);
    expect(f.body.pos.y).toBeCloseTo(b.y1! - f.body.radius, 9);
  });

  for (const ground of GROUNDS.slice(1)) {
    it(`a body that flees a rider who comes straight at it on ${ground}: it is through a wall on no tick, it never stands, and it is not held in a corner`, () => {
      const f = fox();
      const ring = f.fight.ring!;
      const mid = middle(f);
      const b = walls(f, ground)!;
      const riderR = n(f, 'rider_body_radius_L');
      let flight: Flight = { x: f.body.pos.x, y: f.body.pos.y, head: 0, turn: 1, wall: false, round: noRound() };
      let rider = { x: mid.x, y: mid.y };
      let nearest = Infinity;
      for (let i = 0; i < f.ctx.ticks(n(f, 'runner.escape_s')); i += 1) {
        // The rider rides straight at it, at the body's own stride, held inside the same walls.
        const away = far(rider, flight);
        const step = Math.min(run(f), Math.max(0, away - f.body.radius - riderR));
        rider = inBounds(b, riderR, { x: rider.x + ((flight.x - rider.x) / away) * step, y: rider.y + ((flight.y - rider.y) / away) * step });
        const next = fleeStep(ring, f.body.radius, rider, flight, run(f), footingOf(f.state));
        const body = { pos: next, radius: f.body.radius };
        expect(wallGapOf(b, body), `tick ${i}`).toBeGreaterThanOrEqual(-TOUCH);
        expect(far(next, mid)).toBeLessThanOrEqual(ring.r - f.body.radius + TOUCH);
        expect(far(next, flight), `tick ${i}`).toBeGreaterThan(run(f) / 2);
        flight = next;
        nearest = Math.min(nearest, far(rider, flight));
      }
      // The same stride as the rider's, and he never closed on it to a touch: it was not cornered.
      expect(nearest).toBeGreaterThan(f.body.radius + riderR);
    });
  }
});

describe('the ground roles in a ring with props, on an open field and inside the walls of a map: the body lies over a prop and through a wall on no tick of a fight (GAME-PLAN-systems.md l.449)', () => {
  /** A fight ridden tick by tick, by a rider who chases, until a thing holds: the body is free, inside the ring's wall and inside the map's on every tick. */
  function ridden<K extends RoleKit>(f: RoleFixture<K>, solids: Solid[], done: () => boolean): number {
    const ring = f.fight.ring!;
    const b = f.state.field.bounds ?? null;
    const cap = f.ctx.ticks(n(f, 'level_length_s'));
    let ticks = 0;
    while (!done()) {
      ticks += 1;
      expect(ticks).toBeLessThan(cap);
      chase(f, solids);
      tick(f);
      const where = `tick ${ticks}, phase ${loopOf(f).phase} ${loopOf(f).attack}`;
      expect(gapOf(f, solids), where).toBeGreaterThanOrEqual(-TOUCH);
      expect(far(f.body.pos, ring), where).toBeLessThanOrEqual(ring.r - f.body.radius + TOUCH);
      if (b !== null) expect(wallGapOf(b, f.body), where).toBeGreaterThanOrEqual(-TOUCH);
    }
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    return ticks;
  }
  const role = <K extends RoleKit>(make: (frame: Frame) => Role<K>, name: 'Runner' | 'Marksman' | 'Bombardier' | 'Warlord', strong: boolean) => roleFixture(make, name, strong);

  for (const ground of GROUNDS) {
    for (const strong of [false, true]) {
      const form = `${strong ? 'the stronger form' : 'the plain form'}, ${ground}`;

      it(`the Runner, ${form}: chased through its loop to its gate, it gets away${ground === 'the open field' ? '' : ' (where its gate lies beyond a wall: at the nearest place inside)'}`, () => {
        const f = role(runner, 'Runner', strong);
        walls(f, ground);
        ridden(f, props(f), () => runnerOwn(f.fight).escaped);
        expect(runnerOwn(f.fight).phase).toBe('gone');
      });

      it(`the Marksman, ${form}: chased through two loops`, () => {
        const f = role(marksman, 'Marksman', strong);
        walls(f, ground);
        ridden(f, props(f), () => loopOf(f).loop >= 2);
      });

      it(`the Bombardier, ${form}: chased through two loops, its ride on`, () => {
        const f = role(bombardier, 'Bombardier', strong);
        Object.assign(f.kit, { keepFromL: f.kit.keepFromL ?? RIDE.keepFromL, keepToL: f.kit.keepToL ?? RIDE.keepToL, fleeL: f.kit.fleeL ?? RIDE.fleeL });
        walls(f, ground);
        ridden(f, props(f), () => loopOf(f).loop >= 2);
      });
    }
  }
});

describe('the Warlord and a prop behind it (ENEMIES-bosses.md l.477, l.513)', () => {
  const lord = (strong: boolean) => roleFixture(warlord, 'Warlord', strong);

  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    it(`${form}: hanging back from a rider with a prop at its back, it goes round the prop: over it on no tick, and it does not stand`, () => {
      const f = lord(strong);
      // The condition this test asks about: the Warlord keeps a length from the rider.
      expect(f.kit.keepL).not.toBe(null);
      untilPhase(f, 'rest');
      const mid = middle(f);
      const reach = propR(f) + f.body.radius;
      // A stage of the test: the Warlord in the ring's middle, the rider at half its keeping length before
      // it, and a prop a hand behind it, its middle a little to one side of the line from the rider.
      f.body.pos = { x: mid.x, y: mid.y };
      rideTo(f, { x: mid.x - f.kit.keepL! / 2, y: mid.y });
      const solids = lay(f, [{ x: mid.x + reach + f.body.radius / 4, y: mid.y + f.body.radius / 4 }]);
      let ticks = 0;
      while (loopOf(f).phase === 'rest') {
        tick(f);
        ticks += 1;
        expect(gapOf(f, solids), `tick ${ticks}`).toBeGreaterThanOrEqual(-TOUCH);
      }
      expect(ticks).toBeGreaterThan(1);
      // It went on from the rider, to the side the prop left it: farther from him, and off the straight line.
      expect(far(f.body.pos, f.state.rider.pos)).toBeGreaterThan(f.kit.keepL! / 2 + f.body.radius / 2);
      expect(Math.abs(f.body.pos.y - mid.y)).toBeGreaterThan(f.body.radius / 4);
    });

    it(`${form}: its step back toward the banner after a Reave ends at a prop that stands on the step: over it on no tick, and what follows comes`, () => {
      const f = lord(strong);
      rideTo(f, at(f.body.pos, Math.PI, f.kit.reave.withinL / 2));
      untilPhase(f, 'recovery', 'reave');
      const own = warlordOwn(f.fight);
      // A stage of the test: the banner stands away from the Warlord, farther than the step, and a prop
      // stands on the step, its edge a quarter of the step from the body.
      const back = f.kit.reave.backL;
      const way = 2;
      own.banner = at(f.body.pos, way, back + back + propR(f) + propR(f));
      const from = { ...f.body.pos };
      const solids = lay(f, [at(from, way, f.body.radius + back / 4 + propR(f))]);
      let ticks = 0;
      const cap = f.ctx.ticks(n(f, 'level_length_s'));
      while (own.phase === 'recovery' || own.phase === 'back') {
        tick(f);
        ticks += 1;
        expect(ticks).toBeLessThan(cap);
        expect(gapOf(f, solids), `tick ${ticks}, phase ${own.phase}`).toBeGreaterThanOrEqual(-TOUCH);
      }
      // It stepped back as far as the prop let it: less than the card's step, and more than nothing.
      expect(far(f.body.pos, from)).toBeGreaterThan(back / 8);
      expect(far(f.body.pos, from)).toBeLessThan(back);
    });
  }
});
