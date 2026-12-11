// Rails, the signature of the Treasury Chariot (game-plan/boss-cards/LA8-dawnreach-terrace.md l.27, l.194,
// l.198 to l.201): the places of its rule no test of tests/sim/boss/runner-la8.test.ts and
// runner-la8-pillars.test.ts stood on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/runner-la8.ts was changed at a time and its two test files ridden; where both stayed green the
// place was read, and each that a rule of the card or a PICK of the file names is held here:
// - the rails of a ring that does not lie on the map's middle (every test before stood on a ring at nought,
//   nought, where a ring's place taken off and one put on are the same);
// - back to the nearest rail on each of the four spokes, and in the quarter against the clock from north
//   (every test before rolled back to the north spoke or in the quarter between east and south);
// - a solid on the way back to a rail is rounded and never ridden through;
// - where the quarter and the spoke it lies by are not laid, the junction of the next laid stretch;
// - a wall beside a quarter that only its middle reaches, and a great solid by the ring's middle;
// - a stride that passes a junction is as long as any other.
//
// Every expected number is read from the data by its name or reckoned from the fixture; a pillar's place and
// size, a ring's place and the knight's are stages of the test.
import { describe, expect, it, vi } from 'vitest';
import { buildData, placeFree, solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Solid } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { laid, rails, railsOwn } from '../../../src/sim/boss/runner-la8';
import type { Leg } from '../../../src/sim/boss/runner-la8';
import { NEAR, rideTo, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bareTells, landFixture, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1: no test
// stands on vitest's own 5,000). These tests ride a fixture on the built data. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<RunnerKit>;
type P = { x: number; y: number };

const LAND = 8;
const OUTER = 'chariot.rail_outer_L';
const INNER = 'chariot.rail_inner_L';
const GLINT = 'chariot.glint_s';
const real = buildData();
/** The stand-ins of tests/sim/boss/runner-la8.test.ts, for a data set that does not name the three. */
const DATA = withStandIns({
  [OUTER]: real.number('boss_arena_radius_L'),
  [INNER]: real.number('hierarch.square_L'),
  [GLINT]: real.number('runner.burst_s'),
});

const NAME = rails().name;

/**
 * How many places after the point two lengths agree to (vitest's toBeCloseTo counts digits): far under any
 * size of the game, far over the rounding of a stride. No number of the game.
 */
const CLOSE = 7;

/** The compass points as the player sees them, the screen's y growing downward: north, east, south, west. */
const OUT: readonly P[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
const POINTS = OUT.length;
const wrap = (point: number) => ((point % POINTS) + POINTS) % POINTS;
const RAILS = ['outer', 'inner', 'spoke'] as const;
/** Every leg there is: each quarter of the two circles both ways, each spoke both ways. */
const LEGS: readonly Leg[] = RAILS.flatMap((rail) => OUT.flatMap((_, at) => [{ rail, at, way: 1 }, { rail, at, way: -1 }]));

const chariot = (): F => landFixture((frame) => runner(frame, [rails()]), LAND, 'Runner', false, DATA);
const rl = (f: F) => railsOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const outer = (f: F) => n(f, OUTER);
const inner = (f: F) => n(f, INNER);
const out = (f: F) => far(f.body.pos, f.fight.ring!);
const lengths = (f: F) => ({ outer: outer(f), inner: inner(f) });
const walk = (f: F) => (n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s')) / f.ctx.ticks(1);
const middle = (f: F): P => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

/** A place by a compass point: so far from the ring's middle, so far along the circle there with the clock. */
function by(f: F, point: number, away: number, along = 0): P {
  const o = OUT[wrap(point)]!;
  const t = OUT[wrap(point + 1)]!;
  return { x: f.fight.ring!.x + o.x * away + t.x * along, y: f.fight.ring!.y + o.y * away + t.y * along };
}

/** The knight stands at a place and stood there the tick before. */
function stand(f: F, pos: P): void {
  rideTo(f, pos);
  rideTo(f, pos);
}

/** The rail the chariot's middle lies on, by the floor alone; null off them all. */
function railAt(f: F): 'outer' | 'inner' | 'spoke' | null {
  const p = f.body.pos;
  const c = f.fight.ring!;
  if (Math.abs(out(f) - outer(f)) < NEAR) return 'outer';
  if (Math.abs(out(f) - inner(f)) < NEAR) return 'inner';
  const onAxis = Math.abs(p.x - c.x) < NEAR || Math.abs(p.y - c.y) < NEAR;
  return onAxis && out(f) > inner(f) - NEAR && out(f) < outer(f) + NEAR ? 'spoke' : null;
}

/** Run to the tick the chariot stands on the rails, the knight in the ring's middle. */
function onRails(f: F): F {
  stand(f, middle(f));
  until(f, () => rl(f).on, 'the chariot is on the rails');
  return f;
}

/** The places of a leg, a twentieth of the chariot's radius apart or nearer, its two ends among them. */
function placesOf(c: P, f: F, leg: Leg): P[] {
  const a = OUT[wrap(leg.at)]!;
  if (leg.rail === 'spoke') {
    const steps = Math.ceil(((outer(f) - inner(f)) / f.body.radius) * 20);
    return Array.from({ length: steps + 1 }, (_, i) => {
      const away = inner(f) + ((outer(f) - inner(f)) * i) / steps;
      return { x: c.x + a.x * away, y: c.y + a.y * away };
    });
  }
  const r = leg.rail === 'outer' ? outer(f) : inner(f);
  const b = OUT[wrap(leg.at + leg.way)]!;
  const steps = Math.ceil(((r * Math.PI) / 2 / f.body.radius) * 20);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const turn = ((Math.PI / 2) * i) / steps;
    return { x: c.x + (a.x * Math.cos(turn) + b.x * Math.sin(turn)) * r, y: c.y + (a.y * Math.cos(turn) + b.y * Math.sin(turn)) * r };
  });
}

/** A leg by the floor alone, about a ring's middle: the least room the chariot's body has from a solid over its places. */
const roomBySteps = (c: P, f: F, solid: Solid, leg: Leg): number =>
  Math.min(...placesOf(c, f, leg).map((p) => solidGap(solid.shape, p.x, p.y, f.body.radius)));

const names = (legs: readonly Leg[]) => legs.map((l) => `${l.rail} ${l.at} ${l.way}`).sort();

/** The fixture with its ring, its chariot and its knight moved as one (a stage of the test: a ring off the map's middle). */
function moved(by_: P): F {
  const f = chariot();
  f.fight.ring!.x += by_.x;
  f.fight.ring!.y += by_.y;
  f.body.pos = { x: f.body.pos.x + by_.x, y: f.body.pos.y + by_.y };
  f.body.prev = { x: f.body.prev.x + by_.x, y: f.body.prev.y + by_.y };
  f.state.rider.pos = { x: f.state.rider.pos.x + by_.x, y: f.state.rider.pos.y + by_.y };
  f.state.rider.prev = { x: f.state.rider.prev.x + by_.x, y: f.state.rider.prev.y + by_.y };
  return f;
}

/** A ring off the map's middle, with the fixture's own size (a stage of the test: no place of the game). */
const SHIFT: P = { x: 37, y: -23 };

/** A fixture and its twin moved by SHIFT. */
function twins(): [F, F] {
  return [chariot(), moved(SHIFT)];
}

describe('Rails (LA8 l.27): which stretches are laid, the places the first tests stood off', () => {
  it('about a ring off the map\'s middle it is the floor\'s own word still: over a close grid of small pillars, of short walls and of long ones', () => {
    const f = chariot();
    const r = f.body.radius;
    const c = { x: f.fight.ring!.x + SHIFT.x, y: f.fight.ring!.y + SHIFT.y, r: f.fight.ring!.r };
    // A grid over the ring and a little past it, three quarters of the chariot's radius apart, set off its
    // lines by a seventh of the step.
    const step = (r * 3) / 4;
    const span = Math.ceil((outer(f) + r * 2) / step);
    let read = 0;
    let taken = 0;
    for (let i = -span; i <= span; i++) {
      for (let j = -span; j <= span; j++) {
        const x = c.x + (i + 1 / 7) * step;
        const y = c.y + (j + 2 / 7) * step;
        const turn = ((i * 3 + j) * Math.PI) / 7;
        const shapes: Solid[] = [
          { id: 1, class: 'pillar', shape: solidCircle(x, y, r / 10) },
          { id: 1, class: 'long', shape: solidCapsule(x, y, r, r / 3, turn) },
          { id: 1, class: 'long', shape: solidCapsule(x, y, r * 5, r / 5, turn) },
        ];
        for (const solid of shapes) {
          for (const leg of LEGS) {
            const room = roomBySteps(c, f, solid, leg);
            // Nearer the edge than the places are read: the places' own rounding, no word either way.
            if (Math.abs(room) < NEAR) continue;
            const says = laid(c, lengths(f), [solid], r, leg);
            expect(says, `${solid.shape.kind} at ${i}, ${j}: ${leg.rail} ${leg.at} ${leg.way}`).toBe(room > 0);
            read += 1;
            if (!says) taken += 1;
          }
        }
      }
    }
    // Both words were said many times: the grid is no empty proof.
    expect(taken).toBeGreaterThan(LEGS.length);
    expect(read - taken).toBeGreaterThan(LEGS.length);
  });

  it('a long wall beside a quarter, outside it, that only its middle reaches takes that quarter and no other stretch', () => {
    const f = chariot();
    const r = f.body.radius;
    const depth = r / 5;
    const reach = r + depth / 2;
    for (let point = 0; point < POINTS; point++) {
      // Its spine lies along the circle's own way at the quarter's middle, half the body's reach outside the line.
      const o = OUT[point]!;
      const t = OUT[wrap(point + 1)]!;
      const u = { x: (o.x + t.x) * Math.SQRT1_2, y: (o.y + t.y) * Math.SQRT1_2 };
      const v = { x: (t.x - o.x) * Math.SQRT1_2, y: (t.y - o.y) * Math.SQRT1_2 };
      const away = outer(f) + reach / 2;
      const mid = { x: f.fight.ring!.x + u.x * away, y: f.fight.ring!.y + u.y * away };
      // Half its length: where its ends stand twice the body's reach outside the circle.
      const half = Math.sqrt((outer(f) + reach * 2) ** 2 - away ** 2);
      const wall: Solid = { id: 1, class: 'long', shape: solidCapsule(mid.x, mid.y, half * 2 + depth, depth, Math.atan2(v.y, v.x)) };
      // The stage holds: its two ends lie within the quarter and are clear of the circle for the body.
      for (const side of [-1, 1]) {
        const end = { x: mid.x + v.x * half * side, y: mid.y + v.y * half * side };
        expect(far(end, f.fight.ring!) - outer(f)).toBeGreaterThan(reach);
        expect((end.x - f.fight.ring!.x) * o.x + (end.y - f.fight.ring!.y) * o.y).toBeGreaterThan(0);
        expect((end.x - f.fight.ring!.x) * t.x + (end.y - f.fight.ring!.y) * t.y).toBeGreaterThan(0);
      }
      const gone = LEGS.filter((leg) => !laid(f.fight.ring!, lengths(f), [wall], r, leg));
      expect(names(gone)).toEqual(names([{ rail: 'outer', at: point, way: 1 }, { rail: 'outer', at: wrap(point + 1), way: -1 }]));
    }
  });

  it('a great round solid by the ring\'s middle that reaches a quarter of the inner circle by that quarter\'s middle alone takes it and no other stretch', () => {
    const f = chariot();
    const r = f.body.radius;
    // Half a length from the ring's middle, toward the middle of the quarter from north to east (a stage of the test).
    const off = 1 / 2;
    const at = by(f, 0, off * Math.SQRT1_2, off * Math.SQRT1_2);
    const toLine = inner(f) - off;
    const toJunction = far(at, by(f, 0, inner(f)));
    // It reaches the body on the quarter's middle and not on its two ends.
    const reach = (toLine + toJunction) / 2;
    expect(toJunction).toBeGreaterThan(toLine);
    const great: Solid = { id: 1, class: 'pillar', shape: solidCircle(at.x, at.y, reach - r) };
    expect(placeFree([great], by(f, 0, inner(f)).x, by(f, 0, inner(f)).y, r)).toBe(true);
    expect(placeFree([great], by(f, 1, inner(f)).x, by(f, 1, inner(f)).y, r)).toBe(true);
    const gone = LEGS.filter((leg) => !laid(f.fight.ring!, lengths(f), [great], r, leg));
    expect(names(gone)).toEqual(names([{ rail: 'inner', at: 0, way: 1 }, { rail: 'inner', at: 1, way: -1 }]));
  });
});

describe('Rails (LA8 l.194): back to the nearest rail, the places the first tests stood off', () => {
  it('beside each of the four spokes, on either side of it: that spoke is the nearest rail, and the stride that reaches it rides its rest along it', () => {
    for (let point = 0; point < POINTS; point++) {
      for (const side of [-1, 1]) {
        const f = onRails(chariot());
        const mid = (outer(f) + inner(f)) / 2;
        // Half a stride of its Walk off the spoke: this stride reaches it.
        f.body.pos = by(f, point, mid, (side * walk(f)) / 2);
        tick(f);
        expect(rl(f).on, `spoke ${point}, side ${side}`).toBe(true);
        // The knight in the ring's middle: outward leads away.
        expect(rl(f).leg).toEqual({ rail: 'spoke', at: point, way: 1 });
        const want = by(f, point, mid + walk(f) / 2);
        expect(f.body.pos.x).toBeCloseTo(want.x, CLOSE);
        expect(f.body.pos.y).toBeCloseTo(want.y, CLOSE);
      }
    }
  });

  it('in the quarter against the clock from north the leg it takes names a compass point of the four', () => {
    for (const way of [1, -1]) {
      const f = onRails(chariot());
      const c = f.fight.ring!;
      const away = outer(f) - walk(f) * 3;
      // On the diagonal between the west spoke and the north one.
      f.body.pos = { x: c.x - away * Math.SQRT1_2, y: c.y - away * Math.SQRT1_2 };
      // The knight on the outer rail at the junction behind the way it then takes.
      stand(f, way > 0 ? by(f, 3, outer(f)) : by(f, 0, outer(f)));
      until(f, () => !rl(f).on, 'it is off the rails');
      until(f, () => rl(f).on, 'it is back on the rails');
      expect(rl(f).leg).toEqual({ rail: 'outer', at: way > 0 ? 3 : 0, way });
    }
  });

  it('a small pillar on its way back to the rail is rounded: it touches the pillar on no tick, rides no faster than its Walk, heads the way it rides and says no wall', () => {
    const f = onRails(chariot());
    const c = f.fight.ring!;
    const r = f.body.radius;
    const small = r / 6;
    const reach = r + small;
    // On the diagonal between east and south: the pillar clear of the outer rail for the body by a tenth of
    // its radius, the chariot as clear of the pillar on its inner side, and the pillar a tenth off the
    // straight way so that one side of it is the nearer.
    const u = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
    const v = { x: -Math.SQRT1_2, y: Math.SQRT1_2 };
    const pillarAway = outer(f) - reach - r / 10;
    const from = pillarAway - reach - r / 10;
    const post: Solid = { id: 1, class: 'pillar', shape: solidCircle(c.x + u.x * pillarAway + (v.x * r) / 10, c.y + u.y * pillarAway + (v.y * r) / 10, small) };
    f.state.field.solids = [post];
    // The stage holds: every stretch is laid, and the outer circle is the nearer rail.
    expect(LEGS.filter((leg) => !laid(c, lengths(f), [post], r, leg))).toEqual([]);
    expect(outer(f) - from).toBeLessThan(from - inner(f));
    f.body.pos = { x: c.x + u.x * from, y: c.y + u.y * from };
    let before = { ...f.body.pos };
    let turned = false;
    until(f, () => {
      if (far(before, f.body.pos) > 0) {
        const rode = { x: f.body.pos.x - before.x, y: f.body.pos.y - before.y };
        const length = far(before, f.body.pos);
        expect(length).toBeLessThan(walk(f) + NEAR * NEAR);
        expect(solidGap(post.shape, f.body.pos.x, f.body.pos.y, r)).toBeGreaterThan(-NEAR * NEAR);
        if (!rl(f).on) {
          const head = runnerOwn(f.fight).head;
          expect((Math.cos(head) * rode.x + Math.sin(head) * rode.y) / length).toBeGreaterThan(1 - NEAR * NEAR);
          // Off the straight way out from the ring's middle: it rounds the pillar.
          if (Math.abs(rode.x * v.x + rode.y * v.y) / length > NEAR) turned = true;
        }
        expect(runnerOwn(f.fight).wall).toBe(false);
        before = { ...f.body.pos };
      }
      return rl(f).on && far(before, f.body.pos) === 0 && f.state.clock.tick > 0 && railAt(f) !== null;
    }, 'it is back on the rails');
    expect(turned).toBe(true);
    expect(railAt(f)).toBe('outer');
  });

  it('where the quarter it lies by and the spoke there are not laid: the junction, and the quarter on its other side', () => {
    for (let point = 0; point < POINTS; point++) {
      const f = onRails(chariot());
      const r = f.body.radius;
      const quarterMid = by(f, point, outer(f) * Math.SQRT1_2, outer(f) * Math.SQRT1_2);
      f.state.field.solids = [
        { id: 1, class: 'pillar', shape: solidCircle(quarterMid.x, quarterMid.y, r) },
        { id: 2, class: 'pillar', shape: solidCircle(by(f, point, (outer(f) + inner(f)) / 2).x, by(f, point, (outer(f) + inner(f)) / 2).y, r) },
      ];
      // The stage holds: the quarter with the clock from the point and the point's spoke are gone, both ways, and no other stretch.
      const gone = LEGS.filter((leg) => !laid(f.fight.ring!, lengths(f), f.state.field.solids!, r, leg));
      expect(names(gone)).toEqual(names([
        { rail: 'outer', at: point, way: 1 }, { rail: 'outer', at: wrap(point + 1), way: -1 },
        { rail: 'spoke', at: point, way: 1 }, { rail: 'spoke', at: point, way: -1 },
      ]));
      // Carried off the rail: outside the outer circle, a little with the clock from the point.
      const junction = by(f, point, outer(f));
      f.body.pos = by(f, point, outer(f) + walk(f) * 3, r / 2);
      until(f, () => !rl(f).on, 'it is off the rails');
      until(f, () => rl(f).on, 'it is back on the rails');
      expect(rl(f).leg, `point ${point}`).toEqual({ rail: 'outer', at: point, way: -1 });
      expect(far(f.body.pos, junction)).toBeLessThan(walk(f) + NEAR);
      expect(railAt(f)).toBe('outer');
    }
  });
});

describe('Rails (LA8 l.198, l.201): along the rails, the places the first tests stood off', () => {
  it('a stride that passes a junction of the outer circle is as long as the stride before it or the one after', () => {
    const f = onRails(chariot());
    until(f, () => rl(f).leg!.rail === 'outer' && railAt(f) === 'outer', 'it rides the outer circle');
    const c = f.fight.ring!;
    const arc = (a: P, b: P): number => {
      let turn = Math.atan2(b.y - c.y, b.x - c.x) - Math.atan2(a.y - c.y, a.x - c.x);
      while (turn > Math.PI) turn -= Math.PI + Math.PI;
      while (turn < -Math.PI) turn += Math.PI + Math.PI;
      return Math.abs(turn) * outer(f);
    };
    const rides: { arc: number; passed: boolean }[] = [];
    let passes = 0;
    while (passes <= POINTS) {
      const before = { ...f.body.pos };
      const leg = rl(f).leg!;
      tick(f);
      const now = rl(f).leg;
      // The knight stands in the ring's middle: on round the outer circle leads away at every junction.
      expect(now === null ? null : now.rail).toBe('outer');
      const passed = now!.at !== leg.at;
      if (passed) passes += 1;
      rides.push({ arc: arc(before, f.body.pos), passed });
    }
    for (let i = 1; i < rides.length - 1; i++) {
      if (!rides[i]!.passed) continue;
      const near = Math.min(Math.abs(rides[i]!.arc - rides[i - 1]!.arc), Math.abs(rides[i]!.arc - rides[i + 1]!.arc));
      expect(near, `the stride at ${i}`).toBeLessThan(NEAR * NEAR);
    }
  });

  it('on a spoke outward the glint is said at the junction of the outer circle the spoke ends at', () => {
    for (let point = 0; point < POINTS; point++) {
      const f = onRails(chariot());
      const mid = (outer(f) + inner(f)) / 2;
      const said = bareTells(f, NAME).length;
      f.body.pos = by(f, point, mid, walk(f) / 2);
      // The rest of the spoke is shorter than the way the glint is lit before: it is lit as the spoke is entered.
      until(f, () => rl(f).glint !== null && rl(f).leg!.rail === 'spoke', 'the glint is lit on the spoke');
      expect(rl(f).leg).toEqual({ rail: 'spoke', at: point, way: 1 });
      const tells = bareTells(f, NAME);
      expect(tells.length).toBe(said + 1);
      const last = tells[tells.length - 1]! as { pos: P };
      const junction = by(f, point, outer(f));
      expect(last.pos.x).toBeCloseTo(junction.x, CLOSE);
      expect(last.pos.y).toBeCloseTo(junction.y, CLOSE);
    }
  });
});

describe('Rails (LA8 l.198 to l.201): on a ring that does not lie on the map\'s middle the ride is the same ride, moved', () => {
  it('through a long ride, herded and carried off the rails by turns, the chariot of the moved ring is where its twin is, on the same leg, with the same glint', () => {
    const [a, b] = twins();
    const both = (fn: (f: F) => void): void => {
      fn(a);
      fn(b);
    };
    both((f) => stand(f, middle(f)));
    const seen = { on: 0, off: 0, rails: new Set<string>(), glints: 0 };
    const ride = (ticks: number, what: string): void => {
      for (let i = 0; i < ticks; i++) {
        both(tick);
        const at = `${what}, tick ${a.state.clock.tick}`;
        expect(b.body.pos.x - SHIFT.x, at).toBeCloseTo(a.body.pos.x, CLOSE);
        expect(b.body.pos.y - SHIFT.y, at).toBeCloseTo(a.body.pos.y, CLOSE);
        expect(rl(b), at).toEqual(rl(a));
        const leg = rl(a).leg;
        if (rl(a).on) seen.on += 1;
        else seen.off += 1;
        if (leg !== null) seen.rails.add(leg.rail);
        if (rl(a).glint !== null) seen.glints += 1;
      }
    };
    const second = a.ctx.ticks(1);
    ride(second * 4, 'onto the rails');
    expect(rl(a).on).toBe(true);
    // Herded from outside each junction in turn, then from within.
    for (let k = 0; k < POINTS * 2; k++) {
      both((f) => stand(f, by(f, k, k % 3 === 0 ? inner(f) / 2 : outer(f) + inner(f) / 2, (inner(f) * (k % 2 === 0 ? 1 : -1)) / 2)));
      ride(second * 3, `herded ${k}`);
    }
    // Carried off the rails: beside each spoke, between the circles on each diagonal, outside the outer circle.
    for (let k = 0; k < POINTS; k++) {
      both((f) => { f.body.pos = by(f, k, (outer(f) + inner(f)) / 2, walk(f) * 3); });
      ride(second, `beside spoke ${k}`);
      both((f) => { f.body.pos = by(f, k, (outer(f) - walk(f) * 5) * Math.SQRT1_2, (outer(f) - walk(f) * 5) * Math.SQRT1_2); });
      ride(second, `on diagonal ${k}`);
      both((f) => { f.body.pos = by(f, k, outer(f) + walk(f) * 4, walk(f) * 9); });
      ride(second, `outside junction ${k}`);
    }
    // The ride was on the rails and off them, on every rail and with a glint lit: no empty proof.
    expect(seen.on).toBeGreaterThan(second * POINTS);
    expect(seen.off).toBeGreaterThan(second);
    expect([...seen.rails].sort()).toEqual([...RAILS].sort());
    expect(seen.glints).toBeGreaterThan(POINTS);
  });
});

/** A lean off the junction's line that is no diagonal of the ring: a unit way, three parts along to four aside over five. */
const LEAN = { along: 3 / 5, side: 4 / 5 };

/** What a ride of twins stood on: ticks on the rails and off them, the rails ridden, the ticks a glint was lit. */
type Seen = { on: number; off: number; rails: Set<string>; glints: number };
const nothingSeen = (): Seen => ({ on: 0, off: 0, rails: new Set<string>(), glints: 0 });

/**
 * Twins ridden tick for tick: the chariot of the moved ring is where its twin is, on the same leg, with the
 * same glint. The stage holds on every tick: neither has begun its ride for the gate, where the role rides
 * it off the rails itself and the signature is asked nothing (l.201).
 */
function rideTwins(a: F, b: F, seen: Seen, ticks: number, what: string): void {
  for (let i = 0; i < ticks; i++) {
    tick(a);
    tick(b);
    const at = `${what}, tick ${a.state.clock.tick}`;
    expect(runnerOwn(a.fight).leaving, at).toBe(false);
    expect(runnerOwn(b.fight).leaving, at).toBe(false);
    expect(b.body.pos.x - SHIFT.x, at).toBeCloseTo(a.body.pos.x, CLOSE);
    expect(b.body.pos.y - SHIFT.y, at).toBeCloseTo(a.body.pos.y, CLOSE);
    expect(rl(b), at).toEqual(rl(a));
    const leg = rl(a).leg;
    if (rl(a).on) seen.on += 1;
    else seen.off += 1;
    if (leg !== null) seen.rails.add(leg.rail);
    if (rl(a).glint !== null) seen.glints += 1;
  }
}

describe('Rails (LA8 l.198 to l.201): carried off the rails of a ring that does not lie on the map\'s middle, the chariot comes back as its twin does', () => {
  // HELD BY THE LEAD'S sb36 (Dec 10, 2026, 10:13 PM MT). The test before this one carries its chariots off
  // the rails at twelve places after its herded ride, and ten of the twelve prove nothing there (MEASURED:
  // from its third place on both chariots ride for the gate, off the rails by the role's own hand, and the
  // signature is asked for no way back; only the north spoke and the first diagonal are truly asked). So a
  // ring's place put on where it is taken off, in the foot of a place on the east spoke or the west, stood
  // against it. Each place is asked here on a fresh pair, long before the ride for the gate, and the stage
  // is held on every tick (`rideTwins`). That test is left as it was.
  it('carried off the rails beside each spoke, between the circles and outside the outer circle by each junction, the chariot of the moved ring rolls back as its twin does, to the same rail', () => {
    const places: { what: string; at: (f: F, k: number) => P; rail: Leg['rail'] }[] = [
      { what: 'beside spoke', at: (f, k) => by(f, k, (outer(f) + inner(f)) / 2, walk(f) * 3), rail: 'spoke' },
      { what: 'between the circles', at: (f, k) => by(f, k, (outer(f) - walk(f) * 5) * LEAN.along, (outer(f) - walk(f) * 5) * LEAN.side), rail: 'outer' },
      { what: 'outside junction', at: (f, k) => by(f, k, outer(f) + walk(f) * 4, walk(f) * 9), rail: 'outer' },
    ];
    for (let k = 0; k < POINTS; k++) {
      for (const place of places) {
        const [a, b] = twins();
        const both = (fn: (f: F) => void): void => {
          fn(a);
          fn(b);
        };
        both((f) => stand(f, middle(f)));
        const second = a.ctx.ticks(1);
        const what = `${place.what} ${k}`;
        rideTwins(a, b, nothingSeen(), second * 4, `onto the rails, ${what}`);
        expect(rl(a).on, what).toBe(true);
        // The knight stands off every line of the ring's own evenness, so that no two ways along a rail lead
        // as far from it: on such a tie the last digit of a sum would choose, and the twins could part there.
        both((f) => stand(f, by(f, k, inner(f) / 2, inner(f) / 3)));
        both((f) => { f.body.pos = place.at(f, k); });
        const carried = nothingSeen();
        rideTwins(a, b, carried, second, what);
        // No empty proof: it was off the rails, and it came back onto them, on the rail that lay nearest.
        expect(carried.off, what).toBeGreaterThan(0);
        expect(carried.on, what).toBeGreaterThan(0);
        expect([...carried.rails], what).toContain(place.rail);
        expect(rl(b).on, what).toBe(true);
        expect(railAt(b), what).not.toBeNull();
      }
    }
  });
});
