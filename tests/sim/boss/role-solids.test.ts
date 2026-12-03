// A role's ground body and the solid props (src/sim/boss/role.ts: footingOf, roundSolids, rideToward, freeSpot,
// toSolid, and fleeStep with a footing).
//
// The plan: GAME-PLAN-systems.md l.449 and LR71 (LEAD-RULINGS.md l.97), the props "stop bodies (the knight,
// ground enemies, bosses)" and stay when a ring forms; ENEMIES-behaviours.md l.25, a ground body "walks
// straight if clear, and otherwise keeps the nearer free side of a solid object until the goal opens";
// BALANCE-feel.md l.331, the feelers; ENEMIES-bosses.md l.154, "A travelling body stops with its front edge
// at the first solid thing on its lane".
//
// Every length of the game is read by its name from the data. A test sets its own conditions: it lays the
// props it asks about, of the data's medium size and no nearer each other than the data's least gap.
import { describe, expect, it } from 'vitest';
import { moveRound, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { fleeStep, footingOf, freeSpot, noRound, rideToward, roundSolids, toSolid } from '../../../src/sim/boss/role';
import type { Flight, Role, RoleKit, Frame } from '../../../src/sim/boss/role';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { warlord } from '../../../src/sim/boss/warlord';
import { at, loopOf, rideTo, roleFixture, tick } from './role-helpers';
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
 * a ring's lock leaves, kit/addenda/007, rule 2), round the ring, and one in the ring's middle; each is laid
 * only where it keeps prop_min_gap_L from those laid before it and lies over neither body at the start.
 */
function props(f: RoleFixture): Solid[] {
  const ring = f.fight.ring!;
  const r = propR(f);
  const least = n(f, 'prop_min_gap_L');
  const wished: Vec[] = [];
  for (let k = 0; k < 12; k += 1) wished.push(at(ring, Math.PI / 4 + (k * Math.PI) / 6, ring.r - n(f, 'way_out_clear_L') - r));
  wished.push({ x: ring.x, y: ring.y });
  const laid: Vec[] = [];
  for (const p of wished) {
    const clearOfBodies = far(p, f.body.pos) > r + f.body.radius && far(p, f.state.rider.pos) > r + n(f, 'rider_body_radius_L');
    if (clearOfBodies && laid.every((q) => far(p, q) - r - r >= least)) laid.push(p);
  }
  expect(laid.length).toBeGreaterThan(2);
  return lay(f, laid);
}

/** The rider chases the body at a Run, round the props and inside the wall: a rider of the test's own. */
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
  rideTo(f, to);
}

/**
 * The rider circles the ring's middle at a third of its radius, at a Run: a body that keeps away from the
 * rider is driven round the wall, through every prop that stands by it. A rider of the test's own.
 */
function circle(f: RoleFixture, solids: Solid[], tickNo: number): void {
  const ring = f.fight.ring!;
  const out = ring.r / 3;
  const goal = at(ring, (tickNo * run(f)) / out, out);
  const from = f.state.rider.pos;
  const away = far(from, goal);
  const step = Math.min(run(f), away);
  rideTo(f, away > 0 ? moveRound(solids, from.x, from.y, n(f, 'rider_body_radius_L'), ((goal.x - from.x) / away) * step, ((goal.y - from.y) / away) * step) : from);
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
    const solids = lay(f, [{ x: mid.x + front + gap + propR(f), y: mid.y }]);
    expect(toSolid(solids, mid, 1, 0, front, f.body.radius, f.fight.ring!.r)).toBeCloseTo(gap, 9);
  });

  it('stops where its body\'s side meets a prop that stands beside the middle line', () => {
    const f = fox();
    const mid = middle(f);
    const reach = propR(f) + f.body.radius;
    // The prop's middle is off the line by more than its own radius and less than prop and body together.
    const off = propR(f) + f.body.radius / 2;
    const ahead = f.fight.ring!.r / 2;
    const solids = lay(f, [{ x: mid.x + ahead, y: mid.y + off }]);
    const length = toSolid(solids, mid, 1, 0, f.body.hurtRadius, f.body.radius, f.fight.ring!.r);
    expect(length).toBeCloseTo(ahead - Math.sqrt(reach * reach - off * off), 6);
    expect(solidGap(solids[0]!.shape, mid.x + length, mid.y, f.body.radius)).toBeGreaterThanOrEqual(-TOUCH);
  });

  it('a prop the body passes clear of takes nothing off the lane', () => {
    const f = fox();
    const mid = middle(f);
    const whole = f.fight.ring!.r;
    const solids = lay(f, [{ x: mid.x + whole / 2, y: mid.y + propR(f) + f.body.radius + f.body.radius }]);
    expect(toSolid(solids, mid, 1, 0, f.body.hurtRadius, f.body.radius, whole)).toBe(whole);
    expect(toSolid([], mid, 1, 0, f.body.hurtRadius, f.body.radius, whole)).toBe(whole);
  });
});

describe('the ground roles among the props of a ring: the body lies over a prop on no tick of a fight (GAME-PLAN-systems.md l.449)', () => {
  /** A fight ridden tick by tick until a thing holds: the body is free and inside the wall on every tick. */
  function ridden<K extends RoleKit>(f: RoleFixture<K>, solids: Solid[], done: () => boolean, rider: 'chases' | 'circles' = 'chases'): number {
    const ring = f.fight.ring!;
    const cap = f.ctx.ticks(n(f, 'level_length_s'));
    let ticks = 0;
    while (!done()) {
      ticks += 1;
      expect(ticks).toBeLessThan(cap);
      if (rider === 'chases') chase(f, solids);
      else circle(f, solids, ticks);
      tick(f);
      expect(gapOf(f, solids), `tick ${ticks}, phase ${loopOf(f).phase} ${loopOf(f).attack}`).toBeGreaterThanOrEqual(-TOUCH);
      expect(far(f.body.pos, ring)).toBeLessThanOrEqual(ring.r - f.body.radius + TOUCH);
    }
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    return ticks;
  }
  const role = <K extends RoleKit>(make: (frame: Frame) => Role<K>, name: 'Runner' | 'Marksman' | 'Bombardier' | 'Warlord', strong: boolean) => roleFixture(make, name, strong);

  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    it(`the Runner, ${form}: chased through its loop to its gate, it gets away`, () => {
      const f = role(runner, 'Runner', strong);
      const solids = props(f);
      ridden(f, solids, () => runnerOwn(f.fight).escaped);
      expect(runnerOwn(f.fight).phase).toBe('gone');
    });

    it(`the Marksman, ${form}: chased through two loops`, () => {
      const f = role(marksman, 'Marksman', strong);
      ridden(f, props(f), () => loopOf(f).loop >= 2);
    });

    it(`the Bombardier, ${form}: chased through two loops, its ride on`, () => {
      const f = role(bombardier, 'Bombardier', strong);
      Object.assign(f.kit, { keepFromL: f.kit.keepFromL ?? RIDE.keepFromL, keepToL: f.kit.keepToL ?? RIDE.keepToL, fleeL: f.kit.fleeL ?? RIDE.fleeL });
      ridden(f, props(f), () => loopOf(f).loop >= 2);
    });

    it(`the Warlord, ${form}: driven round the wall through two loops by a rider who circles the middle`, () => {
      const f = role(warlord, 'Warlord', strong);
      // The condition this test asks about: the Warlord keeps away from a rider, so a rider can drive it.
      expect(f.kit.keepL).not.toBe(null);
      ridden(f, props(f), () => loopOf(f).loop >= 2, 'circles');
    });
  }
});
