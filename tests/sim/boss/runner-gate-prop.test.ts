// The Runner at a gate a prop leaves no room at (the lead's order of Dec 4, 2026, 9:11 AM MT; MEASURED by
// the weapons' builder at 9:09 AM MT on LA6.5, seed 3: the Ashen Tithe-Rider left for its bottom gate and
// never came through; it stood beside a medium prop whose edge was nearer the gate's point than the body
// is wide, for ever).
//
// The plan: ENEMIES-bosses.md l.542 "the Runner rides for it at Run with its usual Sprint bursts ... If its
// way to the gate is blocked by a solid block, it steers round it along the wall", l.543 "it rides through
// the gate and is gone". kit/addenda/007, rule 2: a prop may stand inside a ring with its edge
// way_out_clear_L from the ring's wall, and rule 8: "whether one of its two gates may face a prop or a map
// wall after a slide is not ruled here". runner.ts's built rule: through at the nearest free place to its
// gate (role.ts, freeSpot).
//
// THE BOUND, named from the plan's lines: the ring's whole wall once at Run (l.540 the ring's radius, l.542
// "at Run"): the straight way is no longer than the ring is wide, and a way "round it along the wall" is no
// longer than half the wall; the whole wall holds both with room for a prop's turn.
//
// Every length of the game is read by its name from the data. The places of the made case are that ride's
// own, measured: places, no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: the sweep rides many hundreds of fixtures to the gate,
// and a whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });
import { TAU } from '../../../src/core/math';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { longSize } from '../../../src/sim/field/solids';
import { proseNumber } from '../../../src/data/index';
import { footingOf, freeSpot, noRound } from '../../../src/sim/boss/role';
import { runner, runnerGatePoints, runnerLeaves, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { fightOf, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<RunnerKit>;
type Gate = 'top' | 'bottom';

/** No measure of the game: the rounding two bodies that touch may differ by. */
const TOUCH = 1e-9;
/** The made case: how far the prop's middle stood off the gate's axis in that ride, in L (measured there). */
const OFF_AXIS = 0.115;

const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const own = (f: F) => runnerOwn(f.fight);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** y grows down the screen: the bottom gate is where y is most. */
const sign = (gate: Gate) => (gate === 'bottom' ? 1 : -1);
const gatePoint = (f: F, gate: Gate): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y + sign(gate) * f.fight.ring!.r });
/** The place it rides for: the gate's point drawn in by its radius (runner.ts). */
const gatePlace = (f: F, gate: Gate): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y + sign(gate) * (f.fight.ring!.r - f.body.radius) });
/** THE BOUND in ticks: the ring's whole wall once at Run. */
const bound = (f: F) => f.ctx.ticks((TAU * f.fight.ring!.r) / f.kit.runLs);

/** A Runner whose escape time has run out, riding for the gate named: the rider stands toward the other. */
function leaving(gate: Gate, strong = false, inLand?: number): F {
  const f = roleFixture(runner, 'Runner', strong, inLand);
  const ring = f.fight.ring!;
  rideTo(f, { x: ring.x, y: ring.y - (sign(gate) * ring.r) / 2 });
  f.body.pos = { x: ring.x, y: ring.y };
  f.body.prev = { ...f.body.pos };
  tick(f);
  own(f).lived = f.ctx.ticks(n(f, 'runner.escape_s'));
  until(f, () => own(f).phase === 'gate', 'the ride for the gate');
  expect(own(f).gate).toEqual(gatePoint(f, gate));
  return f;
}

/** The body put where a case starts it, with no turn kept. */
function start(f: F, at: Vec): void {
  f.body.pos = { ...at };
  f.body.prev = { ...at };
  own(f).round = noRound();
}

function gapOf(f: F, solids: Solid[], at: Vec = f.body.pos): number {
  return Math.min(Infinity, ...solids.map((s) => solidGap(s.shape, at.x, at.y, f.body.radius)));
}

function wallGap(b: Bounds | null, r: number, at: Vec): number {
  if (b === null) return Infinity;
  return Math.min(
    b.x0 === null ? Infinity : at.x - r - b.x0,
    b.x1 === null ? Infinity : b.x1 - r - at.x,
    b.y0 === null ? Infinity : at.y - r - b.y0,
    b.y1 === null ? Infinity : b.y1 - r - at.y,
  );
}

/** Is this a place the body can stand on: inside the ring's wall and the map's, clear of every prop. */
function free(f: F, solids: Solid[], at: Vec, slack = TOUCH): boolean {
  const ring = f.fight.ring!;
  return far(at, ring) <= ring.r - f.body.radius + slack && wallGap(f.state.field.bounds ?? null, f.body.radius, at) >= -slack && gapOf(f, solids, at) >= -slack;
}

/** It rides until it is through: free on every tick, and through within THE BOUND. Gives the ticks it took. */
function through(f: F, solids: Solid[], what: string): number {
  const most = bound(f);
  let ticks = 0;
  while (!own(f).escaped) {
    ticks += 1;
    if (ticks > most) expect.fail(`${what}: not through its gate in ${most} ticks; it stands at (${f.body.pos.x.toFixed(3)}, ${f.body.pos.y.toFixed(3)}), phase ${own(f).phase}, the turn it keeps ${JSON.stringify(own(f).round)}; the props ${JSON.stringify(solids.map((p) => p.shape))}`);
    tick(f);
    if (!free(f, solids, f.body.pos)) expect.fail(`${what}: tick ${ticks}: the body lies over a prop or through a wall at (${f.body.pos.x}, ${f.body.pos.y})`);
  }
  expect(own(f).phase).toBe('gone');
  return ticks;
}

/**
 * The nearest free place to a place, by search (the test's own way, not the role's): a grid of the ring
 * `step` L apart. No free place of the grid is nearer the place than what it gives, less the grid's reach.
 */
function nearestByGrid(f: F, solids: Solid[], to: Vec, step: number): number {
  const ring = f.fight.ring!;
  let best = Infinity;
  for (let x = ring.x - ring.r; x <= ring.x + ring.r; x += step) {
    for (let y = ring.y - ring.r; y <= ring.y + ring.r; y += step) {
      const p = { x, y };
      if (far(p, to) < best && free(f, solids, p, 0)) best = far(p, to);
    }
  }
  return best;
}

/**
 * The nearest place to a place that a body at `from` can come to, by search (the test's own way, not the
 * role's): the grid's free places joined to `from`'s by free neighbours. A way narrower than the grid is
 * not found by it, so what it gives is no nearer than the truth.
 */
function nearestReached(f: F, solids: Solid[], from: Vec, to: Vec, step: number): number {
  const ring = f.fight.ring!;
  const side = Math.ceil((ring.r + ring.r) / step) + 1;
  const place = (i: number, j: number): Vec => ({ x: ring.x - ring.r + i * step, y: ring.y - ring.r + j * step });
  const open = new Uint8Array(side * side);
  for (let i = 0; i < side; i += 1) for (let j = 0; j < side; j += 1) open[i * side + j] = free(f, solids, place(i, j), 0) ? 1 : 0;
  // The grid's free places next to where the body stands.
  const queue: number[] = [];
  const i0 = Math.floor((from.x - (ring.x - ring.r)) / step);
  const j0 = Math.floor((from.y - (ring.y - ring.r)) / step);
  for (const [i, j] of [[i0, j0], [i0 + 1, j0], [i0, j0 + 1], [i0 + 1, j0 + 1]] as [number, number][]) {
    if (i >= 0 && j >= 0 && i < side && j < side && open[i * side + j] === 1) {
      open[i * side + j] = 2;
      queue.push(i * side + j);
    }
  }
  let best = Infinity;
  while (queue.length > 0) {
    const k = queue.pop()!;
    const i = Math.floor(k / side);
    const j = k - i * side;
    best = Math.min(best, far(place(i, j), to));
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]] as [number, number][]) {
      if (a >= 0 && b >= 0 && a < side && b < side && open[a * side + b] === 1) {
        open[a * side + b] = 2;
        queue.push(a * side + b);
      }
    }
  }
  return best;
}

/** The made case's prop: of the data's medium size, its edge way_out_clear_L from the ring's wall, its middle OFF_AXIS off the gate's axis. */
function madeProp(f: F, gate: Gate): Solid {
  const ring = f.fight.ring!;
  const r = n(f, 'prop_medium_radius_L');
  const out = ring.r - n(f, 'way_out_clear_L') - r;
  return { id: 1, class: 'medium', shape: solidCircle(ring.x + OFF_AXIS, ring.y + sign(gate) * Math.sqrt(out * out - OFF_AXIS * OFF_AXIS), r) };
}

describe('the made case: a medium prop stands a lawful way_out_clear_L from the ring\'s wall, before the gate, and the Runner is wider than the room it leaves (LA6.5, seed 3)', () => {
  it('the case is what was measured: the prop is lawful, and between its edge and the gate\'s point the body has no room', () => {
    const f = leaving('bottom');
    const prop = madeProp(f, 'bottom');
    const ring = f.fight.ring!;
    // Lawful (kit/addenda/007, rule 2): its edge is way_out_clear_L from the wall, no nearer.
    expect(ring.r - far(prop.shape, ring) - prop.shape.r).toBeCloseTo(n(f, 'way_out_clear_L'), 9);
    const room = solidGap(prop.shape, gatePoint(f, 'bottom').x, gatePoint(f, 'bottom').y);
    expect(room).toBeGreaterThanOrEqual(n(f, 'way_out_clear_L'));
    expect(room).toBeLessThan(f.body.radius + f.body.radius);
    // The place it rides for lies in the prop.
    expect(free(f, [prop], gatePlace(f, 'bottom'))).toBe(false);
  });

  for (const gate of ['bottom', 'top'] as Gate[]) {
    it(`the place it rides for is FOUND: free, and the nearest free place to its gate (the ${gate} gate)`, () => {
      const f = leaving(gate);
      const prop = madeProp(f, gate);
      f.state.field.solids = [prop];
      const to = gatePlace(f, gate);
      const found = freeSpot(footingOf(f.state), f.fight.ring!, f.body.radius, to);
      expect(free(f, [prop], found), `(${found.x}, ${found.y})`).toBe(true);
      expect(far(found, to)).toBeLessThanOrEqual(nearestByGrid(f, [prop], to, f.body.radius / 20) + TOUCH);
      // And no place nearer the gate's than the found one is free: a fine grid of the round about the
      // gate's place, drawn in by a hair of the found one's distance, holds none.
      const reach = far(found, to) * (1 - 1 / 100);
      expect(reach).toBeGreaterThan(0);
      const step = reach / 60;
      for (let x = to.x - reach; x <= to.x + reach; x += step) {
        for (let y = to.y - reach; y <= to.y + reach; y += step) {
          if (far({ x, y }, to) <= reach) expect(free(f, [prop], { x, y }, 0), `(${x}, ${y})`).toBe(false);
        }
      }
      // It touches the prop and the ring's wall both: where the two leave the body its nearest room.
      expect(Math.abs(gapOf(f, [prop], found))).toBeLessThanOrEqual(TOUCH);
      expect(Math.abs(far(found, f.fight.ring!) - (f.fight.ring!.r - f.body.radius))).toBeLessThanOrEqual(TOUCH);
    });

    it(`it is through its ${gate} gate within the bound, from the ring's middle and from each side of the prop at the wall, where it stood for ever`, () => {
      const probe = leaving(gate);
      const ring = probe.fight.ring!;
      const prop = madeProp(probe, gate);
      const reach = prop.shape.r + probe.body.radius;
      const most = ring.r - probe.body.radius;
      // Beside the prop at the wall: where the body touches both (the measured stand was such a place).
      const beside = (side: number): Vec => {
        const d = far(prop.shape, ring);
        const along = (d * d + most * most - reach * reach) / (d + d);
        const up = Math.sqrt(most * most - along * along);
        const ux = (prop.shape.x - ring.x) / d;
        const uy = (prop.shape.y - ring.y) / d;
        // Drawn in by a hair, so that it stands free.
        const k = 1 - TOUCH;
        return { x: ring.x + (ux * along - uy * up * side) * k, y: ring.y + (uy * along + ux * up * side) * k };
      };
      const starts: [string, Vec][] = [
        ['the ring\'s middle', { x: ring.x, y: ring.y }],
        ['beside the prop, one side', beside(1)],
        ['beside the prop, the other side', beside(-1)],
        ['the far gate', gatePlace(probe, gate === 'top' ? 'bottom' : 'top')],
      ];
      for (const [name, at] of starts) {
        const f = leaving(gate);
        f.state.field.solids = [prop];
        // A start drawn off the prop by the hair it may lie in it.
        const from = free(f, [prop], at) ? at : freeSpot(footingOf(f.state), ring, f.body.radius, at);
        expect(free(f, [prop], from), name).toBe(true);
        start(f, from);
        through(f, [prop], `${gate} gate, from ${name}`);
        // It is through at the nearest free place to its gate.
        const to = gatePlace(f, gate);
        expect(far(f.body.pos, to), name).toBeLessThanOrEqual(nearestByGrid(f, [prop], to, f.body.radius / 20) + TOUCH);
      }
    });
  }

  // The lead's ruling of Dec 4, 2026, 10:11 PM MT (ENEMIES-bosses.md l.542): a gate with a solid on its place
  // stays barred where the other one is open. Until then this one test held that the farther gate unbarred
  // with the prop on it; it is now two, and the ride for a gate with the prop on it is kept in the second.
  it('the whole fight with the prop standing before the farther gate from the start: chased, THE OTHER GATE UNBARS and it is through within the bound of its leaving', () => {
    const f = roleFixture(runner, 'Runner', false);
    const ring = f.fight.ring!;
    const prop = madeProp(f, 'bottom');
    f.state.field.solids = [prop];
    // The rider keeps toward the top: the bottom gate is the farther.
    rideTo(f, { x: ring.x, y: ring.y - ring.r / 2 });
    until(f, () => own(f).phase === 'gate', 'the ride for the gate');
    expect(own(f).gate).toEqual(gatePoint(f, 'top'));
    through(f, [prop], 'the whole fight, the other gate');
    expect(far(f.body.pos, gatePlace(f, 'top'))).toBeLessThanOrEqual(TOUCH);
  });

  it('the whole fight with a prop standing before each gate from the start: chased, the farther gate unbars as l.542 has it, and it is through within the bound of its leaving', () => {
    const f = roleFixture(runner, 'Runner', false);
    const ring = f.fight.ring!;
    const props = [madeProp(f, 'bottom'), { ...madeProp(f, 'top'), id: 2 }];
    f.state.field.solids = props;
    // The rider keeps toward the top: the bottom gate is the farther.
    rideTo(f, { x: ring.x, y: ring.y - ring.r / 2 });
    until(f, () => own(f).phase === 'gate', 'the ride for the gate');
    expect(own(f).gate).toEqual(gatePoint(f, 'bottom'));
    through(f, props, 'the whole fight, both gates shut');
  });
});

describe('runnerLeaves: where it passes the wall at a gate, told beforehand (asked by the boss agent for the ring\'s lock, Dec 4, 2026, 12:56 PM MT)', () => {
  it('the two gates\' points are the very places its own state holds as its gate', () => {
    for (const gate of ['bottom', 'top'] as Gate[]) {
      const f = leaving(gate);
      expect(runnerGatePoints(f.fight.ring!)[gate]).toEqual(own(f).gate);
      expect(runnerGatePoints(f.fight.ring!)[gate]).toEqual(gatePoint(f, gate));
    }
  });

  it('on a ground with no prop it is the gate\'s point drawn in by the body, and the ride ends on it', () => {
    for (const gate of ['bottom', 'top'] as Gate[]) {
      const f = leaving(gate);
      const told = runnerLeaves(footingOf(f.state), f.fight.ring!, f.body.radius, own(f).gate!, { ...f.body.pos });
      expect(told).toEqual(gatePlace(f, gate));
      through(f, [], `${gate} gate, no prop`);
      expect(far(f.body.pos, told)).toBeLessThanOrEqual(TOUCH);
    }
  });

  for (const gate of ['bottom', 'top'] as Gate[]) {
    it(`with the made case's prop before the ${gate} gate: told from where it stands on every tick of its ride it is one place, free, and the ride ends on it`, () => {
      const probe = leaving(gate);
      const ring = probe.fight.ring!;
      const prop = madeProp(probe, gate);
      const starts: [string, Vec][] = [
        ['the ring\'s middle', { x: ring.x, y: ring.y }],
        ['the far gate', gatePlace(probe, gate === 'top' ? 'bottom' : 'top')],
        ['a side of the ring', { x: ring.x + (ring.r - probe.body.radius) * (1 - TOUCH), y: ring.y }],
        ['the other side of the ring', { x: ring.x - (ring.r - probe.body.radius) * (1 - TOUCH), y: ring.y }],
      ];
      for (const [name, at] of starts) {
        const f = leaving(gate);
        f.state.field.solids = [prop];
        start(f, at);
        const first = runnerLeaves(footingOf(f.state), ring, f.body.radius, own(f).gate!, { ...f.body.pos });
        expect(free(f, [prop], first), name).toBe(true);
        const most = bound(f);
        let ticks = 0;
        while (!own(f).escaped) {
          ticks += 1;
          if (ticks > most) expect.fail(`${name}: not through its ${gate} gate in ${most} ticks`);
          // Told from where it stands now: the same place as at the ride's start.
          const told = runnerLeaves(footingOf(f.state), ring, f.body.radius, own(f).gate!, { ...f.body.pos });
          expect(far(told, first), `${name}, tick ${ticks}`).toBeLessThanOrEqual(TOUCH);
          tick(f);
        }
        expect(far(f.body.pos, first), name).toBeLessThanOrEqual(TOUCH);
        // Told with no place to stand on (the lock knows none yet): the same place here, where every free
        // place of the ring can be come to.
        expect(far(runnerLeaves(footingOf(f.state), ring, f.body.radius, own(f).gate!), first), name).toBeLessThanOrEqual(TOUCH);
      }
    });
  }
});

describe('room that is shut on both sides: a long prop along the ring\'s wall, each end nearer the wall than the body is wide, its middle not', () => {
  for (const gate of ['bottom', 'top'] as Gate[]) {
    it(`the ${gate} gate: the room over the prop's middle is free, nearer the gate than any place beside the prop, and no way leads into it; a Runner outside rides for the nearest place it can come to and is through there; one that stands in the room is through in it`, () => {
      const f = leaving(gate);
      const ring = f.fight.ring!;
      const [, prop] = propsAt(f, gate, n(f, 'way_out_clear_L'), 0)[1]!;
      f.state.field.solids = [prop];
      const to = gatePlace(f, gate);
      // The room: the gate's own place is free, and the grid joins it to no place of the ring's middle.
      const room = freeSpot(footingOf(f.state), ring, f.body.radius, to);
      expect(free(f, [prop], room)).toBe(true);
      const middle = { x: ring.x, y: ring.y };
      const step = f.body.radius / 8;
      const beside = nearestReached(f, [prop], middle, to, step);
      expect(beside).toBeGreaterThan(far(room, to) + f.body.radius);
      // From outside: the place found is one it can come to, no farther than the nearest the grid joins.
      const found = freeSpot(footingOf(f.state), ring, f.body.radius, to, middle);
      expect(free(f, [prop], found)).toBe(true);
      expect(far(found, to)).toBeLessThanOrEqual(beside + TOUCH);
      expect(far(found, to)).toBeGreaterThan(far(room, to) + f.body.radius);
      start(f, middle);
      through(f, [prop], 'from the ring\'s middle');
      expect(far(f.body.pos, found)).toBeLessThanOrEqual(TOUCH);
      // From within the room: the room's own place.
      const within = freeSpot(footingOf(f.state), ring, f.body.radius, to, room);
      expect(far(within, room)).toBeLessThanOrEqual(TOUCH);
      const g = leaving(gate);
      g.state.field.solids = [prop];
      start(g, room);
      expect(through(g, [prop], 'from within the room')).toBe(1);
    });
  }
});

/** The props of the sweep: the data's medium round one, and the long one (the largest a field lays) along the wall, across it and aslant. */
function propsAt(f: F, gate: Gate, roomL: number, alongL: number): [string, Solid][] {
  const ring = f.fight.ring!;
  const long = longSize();
  const out: [string, Solid][] = [];
  // A prop's middle, `alongL` along the wall from the gate, with its nearest edge `roomL` from the wall.
  const place = (reach: number): Vec => {
    const d = ring.r - roomL - reach;
    const turn = alongL / ring.r;
    return { x: ring.x + Math.sin(turn) * d, y: ring.y + sign(gate) * Math.cos(turn) * d };
  };
  const medium = place(n(f, 'prop_medium_radius_L'));
  out.push(['a medium prop', { id: 1, class: 'medium', shape: solidCircle(medium.x, medium.y, n(f, 'prop_medium_radius_L')) }]);
  const turns: [string, number, number][] = [
    ['a long prop along the wall', 0, long.depth / 2],
    ['a long prop across the wall', TAU / 4, long.length / 2],
    ['a long prop aslant', TAU / 8, long.length / 2],
  ];
  for (const [name, angle, reach] of turns) {
    // Its middle is put by its farthest reach, then drawn out until its nearest edge is `roomL` from the wall.
    let mid = place(reach);
    let shape: SolidShape = solidCapsule(mid.x, mid.y, long.length, long.depth, angle - (sign(gate) * alongL) / ring.r);
    for (let i = 0; i < 40; i += 1) {
      const room = roomOf(ring, shape);
      const d = far(mid, ring);
      if (Math.abs(room - roomL) < TOUCH || d === 0) break;
      const k = (d + room - roomL) / d;
      mid = { x: ring.x + (mid.x - ring.x) * k, y: ring.y + (mid.y - ring.y) * k };
      shape = solidCapsule(mid.x, mid.y, long.length, long.depth, angle - (sign(gate) * alongL) / ring.r);
    }
    out.push([name, { id: 1, class: 'long', shape }]);
  }
  return out;
}

/** The props of the sweep before a map's wall that runs across the ring `edge` L from its middle: each with its farthest reach `roomL` from that wall. */
function propsBefore(f: F, gate: Gate, edge: number, roomL: number, alongL: number): [string, Solid][] {
  const ring = f.fight.ring!;
  const long = longSize();
  const mid = (reach: number): Vec => ({ x: ring.x + alongL, y: ring.y + sign(gate) * (edge - roomL - reach) });
  const m = mid(n(f, 'prop_medium_radius_L'));
  const l = mid(long.length / 2);
  return [
    ['a medium prop', { id: 1, class: 'medium', shape: solidCircle(m.x, m.y, n(f, 'prop_medium_radius_L')) }],
    ['a long prop along the wall', { id: 1, class: 'long', shape: solidCapsule(l.x, l.y, long.length, long.depth, 0) }],
    ['a long prop across the wall', { id: 1, class: 'long', shape: solidCapsule(l.x, l.y, long.length, long.depth, TAU / 4) }],
  ];
}

/** How far a solid's nearest edge is inside the ring's wall: found on the wall, a turn at a time. */
function roomOf(ring: { x: number; y: number; r: number }, shape: SolidShape): number {
  let least = Infinity;
  const steps = 1440;
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * TAU;
    least = Math.min(least, solidGap(shape, ring.x + Math.cos(a) * ring.r, ring.y + Math.sin(a) * ring.r));
  }
  return least;
}

describe('THE SWEEP: a prop at every lawful place about the gate, both gates, every Runner body of the cards, with and without a map\'s wall behind the gate: the Runner is through within the bound; no case stands', () => {
  /** Every Runner body of the cards: one fixture's land for each radius the eight lands' cards hold, both forms. */
  function bodies(): { land: number; strong: boolean; radius: number }[] {
    const seen: { land: number; strong: boolean; radius: number }[] = [];
    for (const strong of [false, true]) {
      for (let land = fightOf('Runner', strong).land; ; land += 1) {
        let f: F;
        try {
          f = roleFixture(runner, 'Runner', strong, land);
        } catch {
          break;
        }
        if (!seen.some((s) => s.radius === f.body.radius)) seen.push({ land, strong, radius: f.body.radius });
      }
    }
    return seen;
  }

  it('the widest and the narrowest Runner body of the cards are read from the data: every one is wider than way_out_clear_L, the least room a ring\'s lock leaves at its wall', () => {
    const all = bodies();
    expect(all.length).toBeGreaterThan(0);
    const f = leaving('bottom');
    for (const b of all) expect(b.radius + b.radius).toBeGreaterThan(n(f, 'way_out_clear_L'));
  });

  for (const wall of ['no map\'s wall', 'a map\'s wall behind the gate', 'a map\'s wall across the ring, before the gate'] as const) {
    for (const gate of ['bottom', 'top'] as Gate[]) {
      it(`${wall}, the ${gate} gate`, () => {
        let cases = 0;
        let longest = 0;
        for (const b of bodies()) {
          const probe = leaving(gate, b.strong, b.land);
          const ring = probe.fight.ring!;
          const band = proseNumber('boss_arena_band_L');
          // The map's wall, written as the field writes it: behind the gate at the outer edge of the ring's
          // band (kit/addenda/007, rule 5: a ring whole inside the walls), or across the ring half its
          // radius from its middle (a ring locked across a wall: the gate lies beyond it).
          const edge = wall === 'no map\'s wall' ? null : wall === 'a map\'s wall behind the gate' ? ring.r + band : ring.r / 2;
          const bounds: Bounds | null = edge === null ? null : { x0: null, x1: null, y0: gate === 'top' ? ring.y - edge : null, y1: gate === 'bottom' ? ring.y + edge : null };
          const two = probe.body.radius + probe.body.radius;
          const clear = n(probe, 'way_out_clear_L');
          // The room between the prop's edge and the ring's wall: the plan's least (way_out_clear_L), the
          // body's own width to a hair on each side, between the two, and a body and a half.
          // With a map's wall behind the gate a prop keeps prop_min_gap_L from it (BALANCE-feel.md l.324):
          // the least room from the ring's wall is then that, less the band.
          // With it across the ring the room is measured from the map's wall itself.
          const least = wall === 'a map\'s wall behind the gate' ? n(probe, 'prop_min_gap_L') - band : wall === 'no map\'s wall' ? clear : n(probe, 'prop_min_gap_L');
          const rooms = wall === 'no map\'s wall' ? [clear, (clear + two) / 2, two - TOUCH, two + TOUCH, two + probe.body.radius] : [least, least + two];
          // Along the wall from the gate: across the whole of what a prop and the body cover, each way.
          const span = n(probe, 'prop_medium_radius_L') + longSize().length / 2 + two;
          const alongs: number[] = [];
          for (let k = -8; k <= 8; k += 1) alongs.push((span * k) / 8);
          const starts: Vec[] = [
            { x: ring.x, y: ring.y },
            { x: ring.x - ring.r / 2, y: ring.y + (sign(gate) * ring.r) / 3 },
            { x: ring.x + ring.r / 2, y: ring.y + (sign(gate) * ring.r) / 3 },
          ];
          for (const roomL of rooms) {
            for (const alongL of alongs) {
              // With the wall across the ring the gate lies beyond it: the props stand before the nearest
              // place inside the wall, prop_min_gap_L from the wall and more.
              const laid = wall === 'a map\'s wall across the ring, before the gate' ? propsBefore(probe, gate, edge!, roomL, alongL) : propsAt(probe, gate, roomL, alongL);
              for (const [name, prop] of laid) {
                // Lawful by the map's wall too: a prop keeps prop_min_gap_L from a map's wall (BALANCE-feel.md l.324).
                if (bounds !== null && wallGap(bounds, 0, prop.shape) - reachOf(prop.shape) < n(probe, 'prop_min_gap_L') - TOUCH) continue;
                for (const at of starts) {
                  const f = leaving(gate, b.strong, b.land);
                  if (bounds !== null) f.state.field.bounds = bounds;
                  f.state.field.solids = [prop];
                  const from = freeSpot(footingOf(f.state), ring, f.body.radius, at);
                  if (!free(f, [prop], from)) continue;
                  start(f, from);
                  const what = `${name}, its edge ${roomL} L from the ring's wall, ${alongL} L along it from the gate; a body of ${b.radius} L from (${at.x - ring.x}, ${at.y - ring.y}) off the middle`;
                  longest = Math.max(longest, through(f, [prop], what));
                  // It is through no farther from its gate than the nearest place it could come to.
                  const to = inWalls(bounds, f.body.radius, gatePlace(f, gate));
                  expect(far(f.body.pos, to), what).toBeLessThanOrEqual(nearestReached(f, [prop], from, to, f.body.radius / 4) + TOUCH);
                  cases += 1;
                }
              }
            }
          }
        }
        expect(cases).toBeGreaterThan(0);
        expect(longest).toBeGreaterThan(0);
      });
    }
  }
});

/** No measures of the game: how finely THE FINE SWEEP lays its props (places each way along the wall; angles of a long prop over half a turn). */
const FINE_PLACES = 60;
const FINE_ANGLES = 8;

/** A round prop of a class's radius, `alongL` along the wall from the gate, its edge `roomL` from the ring's wall. */
function roundAt(f: F, gate: Gate, cls: 'small' | 'medium', roomL: number, alongL: number): Solid {
  const ring = f.fight.ring!;
  const r = n(f, cls === 'small' ? 'prop_small_radius_L' : 'prop_medium_radius_L');
  const d = ring.r - roomL - r;
  const turn = alongL / ring.r;
  return { id: 1, class: cls, shape: solidCircle(ring.x + Math.sin(turn) * d, ring.y + sign(gate) * Math.cos(turn) * d, r) };
}

/** A long prop at `angle` to the wall's line at its place, `alongL` along the wall from the gate, its nearest edge `roomL` from the ring's wall. */
function longAt(f: F, gate: Gate, angle: number, roomL: number, alongL: number): Solid {
  const ring = f.fight.ring!;
  const long = longSize();
  const turn = alongL / ring.r;
  const lean = angle - sign(gate) * turn;
  let mid: Vec = { x: ring.x + Math.sin(turn) * (ring.r - roomL - long.length / 2), y: ring.y + sign(gate) * Math.cos(turn) * (ring.r - roomL - long.length / 2) };
  let shape: SolidShape = solidCapsule(mid.x, mid.y, long.length, long.depth, lean);
  for (let i = 0; i < 40; i += 1) {
    const room = roomOf(ring, shape);
    const d = far(mid, ring);
    if (Math.abs(room - roomL) < TOUCH || d === 0) break;
    const k = (d + room - roomL) / d;
    mid = { x: ring.x + (mid.x - ring.x) * k, y: ring.y + (mid.y - ring.y) * k };
    shape = solidCapsule(mid.x, mid.y, long.length, long.depth, lean);
  }
  return { id: 1, class: 'long', shape };
}

describe('THE FINE SWEEP at the gate (found after the first hand-in: a long prop aslant at an angle the sweep above does not hold left the Runner standing in the dead end on the far side of the pinch from its place): every class of prop, a long one at every sixteenth of a turn, the rooms narrower than the body and one a touch wider, the places a fraction of a body apart: no case stands', () => {
  for (const gate of ['bottom', 'top'] as Gate[]) {
    it(`the ${gate} gate`, () => {
      const probe = leaving(gate);
      const ring = probe.fight.ring!;
      const two = probe.body.radius + probe.body.radius;
      const clear = n(probe, 'way_out_clear_L');
      const rooms = [clear, (clear + two) / 2, two - TOUCH, two + TOUCH];
      const span = n(probe, 'prop_medium_radius_L') + longSize().length / 2 + two;
      const starts: Vec[] = [
        { x: ring.x, y: ring.y },
        { x: ring.x - ring.r / 2, y: ring.y + (sign(gate) * ring.r) / 3 },
        { x: ring.x + ring.r / 2, y: ring.y + (sign(gate) * ring.r) / 3 },
      ];
      let cases = 0;
      const stands: string[] = [];
      for (const roomL of rooms) {
        for (let k = -FINE_PLACES; k <= FINE_PLACES; k += 1) {
          const alongL = (span * k) / FINE_PLACES;
          const laid: [string, Solid][] = [
            ['a small prop', roundAt(probe, gate, 'small', roomL, alongL)],
            ['a medium prop', roundAt(probe, gate, 'medium', roomL, alongL)],
          ];
          for (let a = 0; a < FINE_ANGLES; a += 1) laid.push([`a long prop at ${a} of ${FINE_ANGLES} of half a turn to the wall`, longAt(probe, gate, (a * TAU) / (FINE_ANGLES + FINE_ANGLES), roomL, alongL)]);
          for (const [name, prop] of laid) {
            for (const at of starts) {
              const f = leaving(gate);
              f.state.field.solids = [prop];
              const from = freeSpot(footingOf(f.state), ring, f.body.radius, at);
              if (!free(f, [prop], from)) continue;
              start(f, from);
              cases += 1;
              const most = bound(f);
              let ticks = 0;
              while (!own(f).escaped && ticks <= most) {
                ticks += 1;
                tick(f);
                if (!free(f, [prop], f.body.pos)) expect.fail(`${name}: tick ${ticks}: the body lies over a prop or through a wall at (${f.body.pos.x}, ${f.body.pos.y})`);
              }
              if (!own(f).escaped) stands.push(`${name}, its edge ${roomL} L from the ring's wall, ${alongL} L along it from the gate; from (${at.x - ring.x}, ${at.y - ring.y}) off the middle it stands at (${f.body.pos.x.toFixed(3)}, ${f.body.pos.y.toFixed(3)}); the prop ${JSON.stringify(prop.shape)}`);
              // Through on the place found for it: the nearest free place to its gate that it can come to.
              else expect(far(f.body.pos, freeSpot(footingOf(f.state), ring, f.body.radius, gatePlace(f, gate), f.body.pos)), name).toBeLessThanOrEqual(TOUCH);
            }
          }
        }
      }
      expect(cases).toBeGreaterThan(0);
      expect(stands.slice(0, 4), `${stands.length} of ${cases} stand`).toEqual([]);
    });
  }
});

/** A place drawn inside a map's walls by a body's radius. */
function inWalls(b: Bounds | null, r: number, at: Vec): Vec {
  if (b === null) return at;
  let { x, y } = at;
  if (b.x0 !== null) x = Math.max(x, b.x0 + r);
  if (b.x1 !== null) x = Math.min(x, b.x1 - r);
  if (b.y0 !== null) y = Math.max(y, b.y0 + r);
  if (b.y1 !== null) y = Math.min(y, b.y1 - r);
  return { x, y };
}

/** A solid's farthest reach from its middle. */
function reachOf(shape: SolidShape): number {
  return shape.kind === 'circle' ? shape.r : Math.hypot(shape.hx, shape.hy) + shape.r;
}
