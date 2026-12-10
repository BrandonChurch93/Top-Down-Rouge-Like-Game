// Rails among pillars, the signature of the Treasury Chariot (game-plan/boss-cards/LA8-dawnreach-terrace.md
// l.27): "On a field with pillars, the Treasury Chariot's rails are laid only where no pillar stands: a rail
// stretch that would cross a pillar is not drawn, and the chariot takes the other branch at the junction
// before it." With l.198 ("a single small glint") and l.201 ("the chariot never leaves the rails").
//
// FOUND BY A RIDE (Land 8's difference D3, the keeper's row O2388; tests/lands/la8/chariot-rails-ride.test.ts):
// on the land's Level 7 a standing solid lay across the outer rail by its east junction, and the chariot
// stood against it for 200 steps running, its glint said anew on each: the role lifted its body off the
// solid, the signature put it back on its leg. The cure is the line above, which was not built.
//
// Every expected number is read from the data by its name or reckoned from the fixture; a pillar's place
// and size are stages of the test, set from the rails' own lengths and the chariot's own radius.
import { describe, expect, it, vi } from 'vitest';
import { buildData, placeFree, solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Solid } from '../../../src/sim/contract/index';
import { runner } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { laid, rails, railsOwn } from '../../../src/sim/boss/runner-la8';
import type { Leg } from '../../../src/sim/boss/runner-la8';
import { NEAR, rideTo, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bareTells, landFixture, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1: no test
// stands on vitest's own 5,000; at least 60,000 for a test that reads a pack or a carried file). These tests
// ride a fixture on the built data. No number of the game.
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

/** A place by a compass point: so far from the ring's middle, so far along the circle there with the clock. */
function by(f: F, point: number, away: number, along = 0): P {
  const o = OUT[wrap(point)]!;
  const t = OUT[wrap(point + 1)]!;
  return { x: f.fight.ring!.x + o.x * away + t.x * along, y: f.fight.ring!.y + o.y * away + t.y * along };
}

/** The middle of the quarter of a circle that leaves a compass point one way round: on its line. */
const midQuarter = (f: F, r: number, point: number, way: number): P => by(f, point, r * Math.SQRT1_2, way * r * Math.SQRT1_2);

/** The knight stands at a place and stood there the tick before. */
function stand(f: F, pos: P): void {
  rideTo(f, pos);
  rideTo(f, pos);
}

/** A round pillar as wide as the chariot, at a place. */
const pillar = (f: F, at: P, id = 1): Solid => ({ id, class: 'pillar', shape: solidCircle(at.x, at.y, f.body.radius) });

/** The rail the chariot's middle lies on, by the floor alone; null off them all. */
function railAt(f: F): 'outer' | 'inner' | 'spoke' | null {
  const p = f.body.pos;
  const c = f.fight.ring!;
  if (Math.abs(out(f) - outer(f)) < NEAR) return 'outer';
  if (Math.abs(out(f) - inner(f)) < NEAR) return 'inner';
  const onAxis = Math.abs(p.x - c.x) < NEAR || Math.abs(p.y - c.y) < NEAR;
  return onAxis && out(f) > inner(f) - NEAR && out(f) < outer(f) + NEAR ? 'spoke' : null;
}

const riding = (f: F, rail: Leg['rail'], at?: number, way?: number) => () => {
  const leg = rl(f).leg;
  return leg !== null && leg.rail === rail && (at === undefined || leg.at === at) && (way === undefined || leg.way === way);
};

/** Run to the tick the chariot stands on the rails, the knight in the ring's middle. */
function onRails(f: F): F {
  stand(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
  until(f, () => rl(f).on, 'the chariot is on the rails');
  return f;
}

/** The places of a leg, a twentieth of the chariot's radius apart or nearer, its two ends among them. */
function placesOf(f: F, leg: Leg): P[] {
  const c = f.fight.ring!;
  const a = OUT[wrap(leg.at)]!;
  if (leg.rail === 'spoke') {
    const steps = Math.ceil(((outer(f) - inner(f)) / f.body.radius) * 20);
    return Array.from({ length: steps + 1 }, (_, i) => by(f, leg.at, inner(f) + ((outer(f) - inner(f)) * i) / steps));
  }
  const r = leg.rail === 'outer' ? outer(f) : inner(f);
  const b = OUT[wrap(leg.at + leg.way)]!;
  const steps = Math.ceil(((r * Math.PI) / 2 / f.body.radius) * 20);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const turn = ((Math.PI / 2) * i) / steps;
    return { x: c.x + (a.x * Math.cos(turn) + b.x * Math.sin(turn)) * r, y: c.y + (a.y * Math.cos(turn) + b.y * Math.sin(turn)) * r };
  });
}

/** A leg by the floor alone: the chariot's body stands clear of every solid at each of its places. */
const clearBySteps = (f: F, solids: readonly Solid[], leg: Leg): boolean => placesOf(f, leg).every((p) => placeFree(solids, p.x, p.y, f.body.radius));

const laidOf = (f: F, solids: readonly Solid[], leg: Leg): boolean => laid(f.fight.ring!, lengths(f), solids, f.body.radius, leg);
const names = (legs: readonly Leg[]) => legs.map((l) => `${l.rail} ${l.at} ${l.way}`).sort();

/**
 * Ride on, and on every tick: the chariot is on a rail, it is not where it stood the tick before, it touches
 * no solid, and no tell of Rails follows a tell of Rails on the next tick (l.198, "a single small glint").
 */
function rideClean(f: F, stop: () => boolean, what: string): void {
  let before = { ...f.body.pos };
  let at = f.state.clock.tick;
  let saidLast = false;
  let said = bareTells(f, NAME).length;
  until(f, () => {
    // The tick ridden since this was last asked (none on the first asking).
    if (f.state.clock.tick > at) {
      const now = bareTells(f, NAME).length;
      expect(saidLast && now > said, `a tell of Rails on two ticks running, at tick ${f.state.clock.tick}`).toBe(false);
      saidLast = now > said;
      said = now;
      expect(railAt(f), `off the rails at tick ${f.state.clock.tick}`).not.toBeNull();
      expect(far(before, f.body.pos), `it stood still at tick ${f.state.clock.tick}`).toBeGreaterThan(0);
      for (const s of f.state.field.solids ?? []) expect(solidGap(s.shape, f.body.pos.x, f.body.pos.y, f.body.radius)).toBeGreaterThan(-NEAR);
      before = { ...f.body.pos };
      at = f.state.clock.tick;
    }
    return stop();
  }, what);
}

describe('Rails among pillars (LA8 l.27): which stretches are laid', () => {
  it('with no solid every stretch is laid', () => {
    const f = chariot();
    expect(LEGS.filter((leg) => !laidOf(f, [], leg))).toEqual([]);
  });

  it('a pillar on the middle of a quarter of the outer circle takes that quarter, both ways, and no other stretch', () => {
    const f = chariot();
    for (let point = 0; point < POINTS; point++) {
      const solids = [pillar(f, midQuarter(f, outer(f), point, 1))];
      const gone = LEGS.filter((leg) => !laidOf(f, solids, leg));
      expect(names(gone)).toEqual(names([{ rail: 'outer', at: point, way: 1 }, { rail: 'outer', at: wrap(point + 1), way: -1 }]));
    }
  });

  it('a pillar on the middle of a spoke takes that spoke, both ways, and no other stretch', () => {
    const f = chariot();
    // The stage holds: the pillar on the spoke's middle is clear of both circles for the chariot.
    expect((outer(f) - inner(f)) / 2).toBeGreaterThan(f.body.radius * 2);
    for (let point = 0; point < POINTS; point++) {
      const solids = [pillar(f, by(f, point, (outer(f) + inner(f)) / 2))];
      const gone = LEGS.filter((leg) => !laidOf(f, solids, leg));
      expect(names(gone)).toEqual(names([{ rail: 'spoke', at: point, way: 1 }, { rail: 'spoke', at: point, way: -1 }]));
    }
  });

  it('a pillar on a junction takes every stretch that ends there: the two quarters of its circle and the spoke', () => {
    const f = chariot();
    for (let point = 0; point < POINTS; point++) {
      const gone = LEGS.filter((leg) => !laidOf(f, [pillar(f, by(f, point, outer(f)))], leg));
      expect(names(gone)).toEqual(names([
        { rail: 'outer', at: point, way: 1 }, { rail: 'outer', at: point, way: -1 },
        { rail: 'outer', at: wrap(point - 1), way: 1 }, { rail: 'outer', at: wrap(point + 1), way: -1 },
        { rail: 'spoke', at: point, way: 1 }, { rail: 'spoke', at: point, way: -1 },
      ]));
    }
  });

  it('a pillar beside the line takes the stretch where the chariot\'s body would not pass it, and leaves it where it would (the PICK of the file)', () => {
    const f = chariot();
    const r = f.body.radius;
    for (const rail of ['outer', 'inner'] as const) {
      const line = rail === 'outer' ? outer(f) : inner(f);
      const mid = midQuarter(f, 1, 0, 1);
      const o = { x: mid.x - f.fight.ring!.x, y: mid.y - f.fight.ring!.y };
      const at = (away: number): P => ({ x: f.fight.ring!.x + o.x * away, y: f.fight.ring!.y + o.y * away });
      const leg: Leg = { rail, at: 0, way: 1 };
      // The pillar's edge half the chariot's radius from the line: the body does not pass.
      expect(laidOf(f, [pillar(f, at(line + r + r / 2))], leg)).toBe(false);
      // Its edge twice the chariot's radius from the line: the body passes.
      expect(laidOf(f, [pillar(f, at(line + r + r + r))], leg)).toBe(true);
    }
  });

  it('a long solid that crosses a quarter far from its own ends and middle takes it (a chord across the outer circle)', () => {
    const f = chariot();
    const c = f.fight.ring!;
    // A thin wall from a place outside the north junction to a place outside the east one: it cuts the
    // north-to-east quarter of the outer circle twice, and its two ends and its middle are all farther from
    // the circle than the chariot's body reaches.
    const depth = f.body.radius / 10;
    const reach = f.body.radius + depth;
    const away = outer(f) + reach + reach / 2;
    const a = by(f, 0, away);
    const b = by(f, 1, away);
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const wall: Solid = { id: 1, class: 'long', shape: solidCapsule(mid.x, mid.y, far(a, b) + depth, depth, Math.atan2(b.y - a.y, b.x - a.x)) };
    // The stage holds: ends and middle are clear of the circle for the body, and the middle is inside it.
    expect(away - outer(f)).toBeGreaterThan(reach);
    expect(outer(f) - far(mid, c)).toBeGreaterThan(reach);
    expect(laidOf(f, [wall], { rail: 'outer', at: 0, way: 1 })).toBe(false);
    expect(laidOf(f, [wall], { rail: 'outer', at: 1, way: -1 })).toBe(false);
    for (const leg of LEGS) expect(laidOf(f, [wall], leg), `${leg.rail} ${leg.at} ${leg.way}`).toBe(clearBySteps(f, [wall], leg));
  });

  it('is the floor\'s own word: over a grid of pillars and of walls it says of every stretch what its places say, a twentieth of the chariot\'s radius apart', () => {
    const f = chariot();
    const c = f.fight.ring!;
    const r = f.body.radius;
    // A grid over the ring and a little past it, three of the chariot's radius apart, set off its lines by a
    // seventh of the step so that no pillar is laid to touch a rail exactly.
    const step = r * 3;
    const span = Math.ceil((outer(f) + r * 2) / step);
    let read = 0;
    let taken = 0;
    for (let i = -span; i <= span; i++) {
      for (let j = -span; j <= span; j++) {
        const x = c.x + (i + 1 / 7) * step;
        const y = c.y + (j + 2 / 7) * step;
        const shapes: Solid[] = [
          { id: 1, class: 'pillar', shape: solidCircle(x, y, r) },
          { id: 1, class: 'long', shape: solidCapsule(x, y, r * 5, r, ((i * 3 + j) * Math.PI) / 7) },
        ];
        for (const solid of shapes) {
          for (const leg of LEGS) {
            const says = laidOf(f, [solid], leg);
            expect(says, `${solid.shape.kind} at ${i}, ${j}: ${leg.rail} ${leg.at} ${leg.way}`).toBe(clearBySteps(f, [solid], leg));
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
});

describe('Rails among pillars (LA8 l.27): the chariot takes the other branch at the junction before it', () => {
  it('a pillar on the quarter of the outer circle ahead: at the junction before it the chariot takes the spoke inward, though the knight stands in the ring\'s middle', () => {
    const f = onRails(chariot());
    const leg = { ...rl(f).leg! };
    expect(leg.rail).toBe('outer');
    const point = wrap(leg.at + leg.way);
    // With no pillar it rides on round the outer circle there, away from the knight in the middle.
    const bare = onRails(chariot());
    until(bare, () => !riding(bare, 'outer', leg.at, leg.way)(), 'the junction, on bare ground');
    expect(rl(bare).leg).toEqual({ rail: 'outer', at: point, way: leg.way });

    f.state.field.solids = [pillar(f, midQuarter(f, outer(f), point, leg.way))];
    const from = bareTells(f, NAME).length;
    rideClean(f, () => !riding(f, 'outer', leg.at, leg.way)(), 'the junction before the pillar');
    expect(rl(f).leg).toEqual({ rail: 'spoke', at: point, way: -1 });
    // One glint for the junction, said at it (l.198).
    const said = bareTells(f, NAME).slice(from);
    expect(said).toHaveLength(1);
    const tell = said[0]!;
    if (tell.type !== 'attackBeat') throw new Error('no attackBeat');
    expect(far(tell.pos, by(f, point, outer(f)))).toBeLessThan(NEAR);
    // And it rides the spoke in to the inner circle.
    rideClean(f, riding(f, 'inner'), 'the inner circle');
  });

  it('a pillar on the spoke at the junction ahead: herded inward there, the chariot rides on round the outer circle', () => {
    const f = onRails(chariot());
    const leg = { ...rl(f).leg! };
    const point = wrap(leg.at + leg.way);
    const herd = by(f, point, outer(f) + inner(f) / 2, (leg.way * inner(f)) / 2);
    // On bare ground the knight there herds it down the spoke.
    const bare = onRails(chariot());
    stand(bare, herd);
    until(bare, () => !riding(bare, 'outer', leg.at, leg.way)(), 'the junction, on bare ground');
    expect(rl(bare).leg).toEqual({ rail: 'spoke', at: point, way: -1 });

    f.state.field.solids = [pillar(f, by(f, point, (outer(f) + inner(f)) / 2))];
    stand(f, herd);
    rideClean(f, () => !riding(f, 'outer', leg.at, leg.way)(), 'the junction before the pillar');
    expect(rl(f).leg).toEqual({ rail: 'outer', at: point, way: leg.way });
  });

  it('a solid across the rail at a junction (the ride\'s own case): the chariot never comes to it, and through a long ride says no glint twice running and never stands', () => {
    const f = onRails(chariot());
    const leg = { ...rl(f).leg! };
    // Two junctions on: the one it rides to is free, the one after it is held.
    const held = wrap(leg.at + leg.way + leg.way);
    const at = by(f, held, outer(f), leg.way * f.body.radius);
    const wall: Solid = { id: 1, class: 'long', shape: solidCapsule(at.x, at.y, f.body.radius * 4, f.body.radius, Math.PI / 7) };
    f.state.field.solids = [wall];
    const junction = by(f, held, outer(f));
    let ticks = 0;
    let nearest = Infinity;
    rideClean(f, () => {
      nearest = Math.min(nearest, far(f.body.pos, junction));
      return ++ticks > f.ctx.ticks(n(f, 'runner.helpers_at_s'));
    }, 'a long ride');
    // It never came nearer the held junction than the junctions before it on either side are.
    expect(nearest).toBeGreaterThan(inner(f));
    for (const l of LEGS) if (!laidOf(f, [wall], l)) expect(rl(f).leg).not.toEqual(l);
  });

  it('where no branch at the junction is laid it turns back on its own stretch: still on the rails, never standing', () => {
    const f = onRails(chariot());
    const leg = { ...rl(f).leg! };
    const point = wrap(leg.at + leg.way);
    f.state.field.solids = [
      pillar(f, midQuarter(f, outer(f), point, leg.way), 1),
      pillar(f, by(f, point, (outer(f) + inner(f)) / 2), 2),
    ];
    rideClean(f, () => !riding(f, 'outer', leg.at, leg.way)(), 'the junction with no branch laid');
    expect(rl(f).leg).toEqual({ rail: 'outer', at: point, way: -leg.way });
    rideClean(f, () => !riding(f, 'outer', point, -leg.way)(), 'back to the junction it came from');
  });

  it('on the inner circle, where the spoke out is not laid it rides on round the inner circle to the next, and its visit is not begun anew', () => {
    const f = onRails(chariot());
    const first = { ...rl(f).leg! };
    const point = wrap(first.at + first.way);
    // Herd it inward at the first junction, then stand across the ring from it.
    stand(f, by(f, point, outer(f) + inner(f) / 2, (first.way * inner(f)) / 2));
    until(f, riding(f, 'spoke', point, -1), 'it takes the spoke inward');
    stand(f, by(f, point + 2, f.fight.ring!.r - f.body.radius));
    until(f, riding(f, 'inner'), 'it reaches the inner circle');
    const on = { ...rl(f).leg! };
    const next = wrap(on.at + on.way);
    f.state.field.solids = [pillar(f, by(f, next, (outer(f) + inner(f)) / 2))];
    let visit = rl(f).visit;
    rideClean(f, () => {
      if (riding(f, 'inner')()) {
        expect(rl(f).visit).toBeGreaterThanOrEqual(visit);
        visit = rl(f).visit;
      }
      return !riding(f, 'inner', on.at, on.way)();
    }, 'the junction whose spoke is not laid');
    expect(rl(f).leg).toEqual({ rail: 'inner', at: next, way: on.way });
    expect(rl(f).visit).toBeGreaterThan(0);
    rideClean(f, () => !riding(f, 'inner')(), 'the next spoke');
    expect(rl(f).leg).toEqual({ rail: 'spoke', at: wrap(next + on.way), way: 1 });
  });
});

describe('Rails among pillars (LA8 l.27, l.194): back to the nearest rail that is laid', () => {
  it('a pillar on the junction it would roll to: it rolls round the pillar to another stretch, one that is laid, and touches the pillar on no tick', () => {
    const bare = onRails(chariot());
    const came = { ...bare.body.pos };
    const f = chariot();
    f.state.field.solids = [pillar(f, came)];
    stand(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
    until(f, () => {
      for (const s of f.state.field.solids ?? []) expect(solidGap(s.shape, f.body.pos.x, f.body.pos.y, f.body.radius)).toBeGreaterThan(-NEAR);
      return rl(f).on;
    }, 'it is on the rails');
    expect(railAt(f)).not.toBeNull();
    expect(laidOf(f, f.state.field.solids!, rl(f).leg!)).toBe(true);
    expect(far(f.body.pos, came)).toBeGreaterThan(f.body.radius * 2);
  });

  it('with no stretch laid at all it keeps no leg and lights no glint: the role\'s own flight moves it', () => {
    const f = chariot();
    f.state.field.solids = RAILS.slice(0, 2).flatMap((rail, k) => OUT.map((_, point) => pillar(f, by(f, point, rail === 'outer' ? outer(f) : inner(f)), k * POINTS + point + 1)));
    expect(LEGS.filter((leg) => laidOf(f, f.state.field.solids!, leg))).toEqual([]);
    stand(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.burst_every_s')); i++) {
      tick(f);
      expect(rl(f).on).toBe(false);
      expect(rl(f).leg).toBeNull();
      expect(rl(f).glint).toBeNull();
    }
    expect(bareTells(f, NAME)).toHaveLength(0);
  });
});
