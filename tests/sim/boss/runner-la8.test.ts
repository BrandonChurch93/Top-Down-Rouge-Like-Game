// Rails, the signature of the Treasury Chariot (game-plan/boss-cards/LA8-dawnreach-terrace.md l.197 to
// l.202): one describe a line of its card, Sees, Happens, Can do, Never. Every expected number is read from
// the data by its name, never from the role's kit or the signature's file.
//
// The role asks at every seam of the signature (`begin`, `stride`, `pace`, `tips`, `holds`, `halt`), and the
// tests ride the role's own loop: the chariot rolls from the gate it came in at onto the rails and rides
// them, and the knight is put where a test herds it from. The stub of the rider moves nobody.
//
// Three numbers of l.198 had no name in the data until its DV16 (main 4d7e88cd). On a data set that names
// one, the test of its own value runs; on one that does not, the fixture stands another number of the data
// in for it (signs-b-helpers.ts), so the rule is proved, not the value.
import { describe, expect, it, vi } from 'vitest';
import { buildData } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { RAILS_KEY, rails, railsOwn } from '../../../src/sim/boss/runner-la8';
import type { Leg } from '../../../src/sim/boss/runner-la8';
import { NEAR, rideTo, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bareTells, cueAsks, landFixture, named, saidAt, turns, unnamed, withStandIns } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<RunnerKit>;
type P = { x: number; y: number };

const LAND = 8;
const OUTER = 'chariot.rail_outer_L';
const INNER = 'chariot.rail_inner_L';
const GLINT = 'chariot.glint_s';
const real = buildData();
/** The stand-ins (a stage of the test): the bosses' ring for the outer rail, the Hierarch's square for the inner, a burst's seconds for the glint's. */
const DATA = withStandIns({
  [OUTER]: real.number('boss_arena_radius_L'),
  [INNER]: real.number('hierarch.square_L'),
  [GLINT]: real.number('runner.burst_s'),
});
const S = rails().seams;

/** The compass points as the player sees them, the screen's y growing downward: north, east, south, west. */
const OUT: readonly P[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
const [N, E, SOUTH, W] = [0, 1, 2, 3] as const;
const wrap = (point: number) => ((point % 4) + 4) % 4;

/** The Chariot: the Runner's role with the Terrace's signature. */
const chariot = (strong = false, data = DATA): F => landFixture((frame) => runner(frame, [rails()]), LAND, 'Runner', strong, data);
/** The role with no signature handed in. */
const plain = (strong = false, data = DATA): F => landFixture(runner, LAND, 'Runner', strong, data);
const own = (f: F) => runnerOwn(f.fight);
const rl = (f: F) => railsOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const outer = (f: F) => n(f, OUTER);
const inner = (f: F) => n(f, INNER);
/** How far the chariot's middle is from the ring's. */
const out = (f: F) => far(f.body.pos, f.fight.ring!);
const walk = (f: F) => (n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s')) / f.ctx.ticks(1);
const run = (f: F) => (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.ctx.ticks(1);
const sprint = (f: F) => (n(f, 'speed_sprint') * n(f, 'knight_ride_speed_L_s')) / f.ctx.ticks(1);
const tiltTicks = (f: F) => f.ctx.ticks(n(f, 'chariot.tilt_open_s'));
const glintTicks = (f: F) => f.ctx.ticks(n(f, GLINT));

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
  return onAxis && out(f) > inner(f) && out(f) < outer(f) ? 'spoke' : null;
}

/** How far the chariot rode on a tick, along its rail: the arc on a circle, the length on a spoke. */
function rode(f: F, from: P, rail: 'outer' | 'inner' | 'spoke'): number {
  const c = f.fight.ring!;
  if (rail === 'spoke') return far(from, f.body.pos);
  const r = rail === 'outer' ? outer(f) : inner(f);
  let turn = Math.atan2(f.body.pos.y - c.y, f.body.pos.x - c.x) - Math.atan2(from.y - c.y, from.x - c.x);
  while (turn > Math.PI) turn -= Math.PI + Math.PI;
  while (turn < -Math.PI) turn += Math.PI + Math.PI;
  return Math.abs(turn) * r;
}

const sameLeg = (a: Leg | null, b: Leg | null) => JSON.stringify(a) === JSON.stringify(b);
const riding = (f: F, rail: Leg['rail'], at?: number, way?: number) => () => {
  const leg = rl(f).leg;
  return leg !== null && leg.rail === rail && (at === undefined || leg.at === at) && (way === undefined || leg.way === way);
};

/** Run to the tick the chariot stands on the rails, the knight in the ring's middle. */
function onRails(f: F): F {
  until(f, () => rl(f).on, 'the chariot is on the rails');
  return f;
}

/**
 * Herd it inward (l.200): the knight stands outside the outer rail by the junction the chariot rides to,
 * until it has turned down the spoke there. `lean` is how far round the circle from the junction he stands,
 * in shares of the default: one is ahead of the junction, below nought behind it. Gives the spoke's point.
 */
function herdIn(f: F, lean = 1): number {
  onRails(f);
  const leg = rl(f).leg!;
  const point = wrap(leg.at + leg.way);
  stand(f, by(f, point, outer(f) + inner(f) / 2, (lean * leg.way * inner(f)) / 2));
  until(f, riding(f, 'spoke', point, -1), 'it takes the spoke inward');
  return point;
}

/** By the ring wall across the ring from a compass point: farther from the inner rail's two quarters there than any of its attacks reaches. */
const across = (f: F, point: number): P => by(f, point + 2, f.fight.ring!.r - f.body.radius);

/**
 * Herd it inward and on to the tick it first stands on the inner rail. Once it is on the spoke the knight
 * is across the ring, out of the reach of its attacks, so that none of its loop is begun on him.
 */
function onInner(f: F): F {
  const point = herdIn(f);
  stand(f, across(f, point));
  until(f, riding(f, 'inner'), 'it reaches the inner rail');
  return f;
}

describe('Rails, the signature of land 8', () => {
  it('is the Runner\'s, of land 8, and keeps its state under its own key', () => {
    const sign = rails();
    expect(sign.land).toBe(LAND);
    expect(sign.role).toBe('Runner');
    expect(sign.key).toBe(RAILS_KEY);
    const f = chariot();
    expect(f.fight.own[RAILS_KEY]).toBe(rl(f));
    expect(rl(f)).toEqual({ on: false, leg: null, glint: null, visit: 0, up: false });
  });

  it('its state is plain data on every tick of a herded round: nothing a save cannot hold', () => {
    const f = chariot();
    let ticks = 0;
    const seen = new Set<string>();
    until(f, () => {
      expect(JSON.parse(JSON.stringify(rl(f)))).toStrictEqual(rl(f));
      const leg = rl(f).leg;
      if (leg) {
        seen.add(leg.rail);
        // Ahead of every junction of the outer rail, outside it: it is herded in at each.
        if (leg.rail === 'outer') stand(f, by(f, leg.at + leg.way, outer(f) + inner(f) / 2, (leg.way * inner(f)) / 2));
      }
      return ++ticks > f.ctx.ticks(n(f, 'runner.helpers_at_s')) && seen.size === 3;
    }, 'a round over all three rails');
  });

  it('the role with no signature keeps no rails', () => {
    expect(plain().fight.own[RAILS_KEY]).toBeUndefined();
  });
});

describe('Rails, Sees (LA8 l.198): the chariot drives only on the rails', () => {
  it('from the gate it came in at it rolls to the nearest rail at Walk, straight to it, and stands on the outer circle', () => {
    const f = chariot();
    const start = { ...f.body.pos };
    expect(out(f)).toBeGreaterThan(outer(f));
    const way = far(start, f.fight.ring!) - outer(f);
    until(f, () => {
      if (!rl(f).on) {
        expect(rl(f).leg).toBeNull();
        expect(rl(f).glint).toBeNull();
        // Straight to it: on the line from the ring's middle through where it stood.
        expect(f.body.pos.y).toBeCloseTo(start.y, 9);
      }
      return rl(f).on;
    }, 'it is on the rails');
    const ticks = f.state.clock.tick;
    // A stride of its Walk a tick from the first; the last one is the rest of the way to the rail and then on along it.
    expect(ticks).toBe(Math.ceil(way / walk(f) - NEAR));
    expect(railAt(f)).toBe('outer');
    expect(rl(f).leg!.rail).toBe('outer');
    expect(rode(f, { x: f.fight.ring!.x + outer(f), y: start.y }, 'outer')).toBeCloseTo(ticks * walk(f) - way, 9);
  });

  it('every stride of its way to the rail is a Walk\'s', () => {
    const f = chariot();
    tick(f);
    let before = { ...f.body.pos };
    tick(f);
    for (const go = turns(f); go() && !rl(f).on; ) {
      expect(far(before, f.body.pos)).toBeCloseTo(walk(f), 9);
      before = { ...f.body.pos };
      tick(f);
    }
  });

  it('once on them it is on a rail at every tick, and its leg names the rail it is on', () => {
    const f = onRails(chariot());
    const seen = new Set<string>();
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.helpers_at_s')); i++) {
      const leg = rl(f).leg!;
      if (leg.rail === 'outer') stand(f, by(f, leg.at + leg.way, outer(f) + inner(f) / 2, (leg.way * inner(f)) / 2));
      tick(f);
      expect(rl(f).on).toBe(true);
      // The rails hold it: it comes against no wall. Its visit is counted on the inner rail alone.
      expect(own(f).wall).toBe(false);
      if (rl(f).leg!.rail !== 'inner') expect(rl(f).visit).toBe(0);
      const at = railAt(f);
      // On a junction the floor names two rails; elsewhere the leg's own.
      if (at !== null && Math.abs(out(f) - outer(f)) > NEAR && Math.abs(out(f) - inner(f)) > NEAR) expect(rl(f).leg!.rail).toBe('spoke');
      else if (far(f.body.pos, by(f, rl(f).leg!.at, out(f))) > NEAR && rl(f).leg!.rail !== 'spoke') expect(at).toBe(rl(f).leg!.rail);
      expect(at).not.toBeNull();
      seen.add(rl(f).leg!.rail);
    }
    expect([...seen].sort()).toEqual(['inner', 'outer', 'spoke']);
  });

  it('on the outer circle and the spokes it rides at Run with its Sprint bursts', () => {
    const f = onRails(chariot());
    const paces = new Set<string>();
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.burst_every_s')) * 2; i++) {
      const before = { ...f.body.pos };
      const leg = { ...rl(f).leg! };
      tick(f);
      if (!sameLeg(leg, rl(f).leg)) continue;
      const length = rode(f, before, leg.rail);
      const burst = own(f).burstLeft > 0;
      expect(length).toBeCloseTo(burst ? sprint(f) : run(f), 9);
      paces.add(burst ? 'sprint' : 'run');
    }
    expect([...paces].sort()).toEqual(['run', 'sprint']);
  });

  it('it heads the way it rides: along its rail', () => {
    const f = onRails(chariot());
    const seen = new Set<string>();
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.helpers_at_s')); i++) {
      const before = { ...f.body.pos };
      const leg = { ...rl(f).leg! };
      // Herded inward at every junction of the outer circle: it rides all three rails.
      if (leg.rail === 'outer') stand(f, by(f, leg.at + leg.way, outer(f) + inner(f) / 2, (leg.way * inner(f)) / 2));
      tick(f);
      // At every tick, the one that takes it over a junction too, it heads along the leg it stands on.
      const now = rl(f).leg!;
      const c = f.fight.ring!;
      const o = now.rail === 'spoke' ? OUT[now.at]! : { x: -(f.body.pos.y - c.y) / out(f), y: (f.body.pos.x - c.x) / out(f) };
      expect((o.x * Math.cos(own(f).head) + o.y * Math.sin(own(f).head)) * now.way).toBeGreaterThan(1 - NEAR);
      if (!sameLeg(leg, rl(f).leg)) continue;
      const rodeBy = { x: f.body.pos.x - before.x, y: f.body.pos.y - before.y };
      const long = Math.hypot(rodeBy.x, rodeBy.y);
      if (!(long > 0)) continue;
      expect((rodeBy.x * Math.cos(own(f).head) + rodeBy.y * Math.sin(own(f).head)) / long).toBeGreaterThan(1 - NEAR);
      seen.add(leg.rail);
    }
    expect([...seen].sort()).toEqual(['inner', 'outer', 'spoke']);
  });
});

describe('Rails, Sees (LA8 l.198): at each junction the branch that leads away from the knight', () => {
  it('the knight in the ring\'s middle: it rides on round the outer circle, with the clock, past every spoke', () => {
    const f = onRails(chariot());
    expect(rl(f).leg).toEqual({ rail: 'outer', at: E, way: 1 });
    for (const point of [SOUTH, W, N, E]) {
      until(f, riding(f, 'outer', point, 1), 'the next quarter of the outer circle');
      expect(far(f.body.pos, by(f, point, outer(f)))).toBeLessThan(sprint(f));
    }
  });

  it('the knight outside the outer rail ahead of the junction: the spoke inward', () => {
    const f = onRails(chariot());
    const turn = own(f).turn;
    expect(turn).toBe(rl(f).leg!.way);
    const point = herdIn(f);
    expect(point).toBe(SOUTH);
    expect(rl(f).leg).toEqual({ rail: 'spoke', at: SOUTH, way: -1 });
    expect(railAt(f)).toBe('spoke');
    // A spoke turns it no way round: it keeps the way it rode the circle.
    expect(own(f).turn).toBe(turn);
  });

  it('the knight on the outer rail itself ahead of the junction: the spoke inward, never back the way it came', () => {
    const f = onRails(chariot());
    stand(f, by(f, SOUTH, outer(f), inner(f)));
    until(f, () => rl(f).glint !== null, 'the glint is lit');
    expect(rl(f).glint).toEqual({ rail: 'spoke', at: SOUTH, way: -1 });
    until(f, () => !riding(f, 'outer', E, 1)(), 'the junction');
    expect(rl(f).leg).toEqual({ rail: 'spoke', at: SOUTH, way: -1 });
  });

  it('of the outer circle and the spoke alike away from him, the first: the rail it rides before the spoke', () => {
    const f = onRails(chariot());
    // As far outside the rail as behind the junction: on round the circle and down the spoke lead away alike.
    stand(f, by(f, SOUTH, outer(f) + inner(f), -inner(f)));
    until(f, () => rl(f).glint !== null, 'the glint is lit');
    expect(rl(f).glint).toEqual({ rail: 'outer', at: SOUTH, way: 1 });
  });

  it('the knight outside the outer rail behind the junction: on round the outer circle', () => {
    const f = onRails(chariot());
    stand(f, by(f, SOUTH, outer(f) + inner(f) / 2, -inner(f)));
    until(f, riding(f, 'outer', SOUTH), 'the next quarter of the outer circle');
    expect(rl(f).leg).toEqual({ rail: 'outer', at: SOUTH, way: 1 });
  });

  it.each([[1, -1, 'ahead of the junction: against the clock'], [-1 / 3, 1, 'a little behind it: with the clock']] as const)('down a spoke to the inner circle: round it away from the knight (%s, %s: the knight %s)', (lean, way, _name) => {
    const f = chariot();
    // The knight a little to one side of the spoke as the chariot takes it: it turns to the other.
    const point = herdIn(f, lean);
    until(f, riding(f, 'inner'), 'it reaches the inner rail');
    expect(rl(f).leg).toEqual({ rail: 'inner', at: point, way });
    expect(railAt(f)).toBe('inner');
    // On a circle it turns the way it rides it.
    expect(own(f).turn).toBe(way);
  });

  it.each([[1, 'with the clock'], [-1, 'against the clock']] as const)('up a spoke to the outer circle: round it away from the knight (%s, %s)', (way, _name) => {
    const f = onInner(chariot());
    until(f, riding(f, 'spoke', undefined, 1), 'it takes a spoke out');
    const point = rl(f).leg!.at;
    stand(f, by(f, point, outer(f), (-way * inner(f)) / 2));
    until(f, riding(f, 'outer'), 'it reaches the outer rail');
    expect(rl(f).leg).toEqual({ rail: 'outer', at: point, way });
  });

  it('of two branches that lead away alike, the first: with the clock before against it', () => {
    const f = chariot();
    // Straight out from the junction on the spoke's own line: neither way round the inner circle leads more away.
    const point = herdIn(f, 0);
    until(f, riding(f, 'inner'), 'it reaches the inner rail');
    expect(rl(f).leg).toEqual({ rail: 'inner', at: point, way: 1 });
  });

  it('the seam leaves a chariot the role has carried off its leg to roll back to the nearest rail at Walk (R3, l.194)', () => {
    const f = onRails(chariot());
    until(f, () => far(f.body.pos, by(f, SOUTH, outer(f))) < inner(f) / 2 && rl(f).leg!.at === E, 'it nears the south point');
    // The end of a Leap the Rail: the role has carried it off the rail, inward.
    // Two strides and a half of its Walk from the rail.
    const share = 1 - (walk(f) * 5) / 2 / outer(f);
    const off = { x: f.body.pos.x * share, y: f.body.pos.y * share };
    const back = { x: f.body.pos.x, y: f.body.pos.y };
    const turn = own(f).turn;
    expect(S.pace!(f.state, f.ctx, f.fight, f.body)).toBeNull();
    f.body.pos = { ...off };
    expect(S.pace!(f.state, f.ctx, f.fight, f.body)).toBe(n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s'));
    tick(f);
    expect(rl(f)).toEqual({ on: false, leg: null, glint: null, visit: 0, up: false });
    expect(far(off, f.body.pos)).toBeCloseTo(walk(f), 9);
    expect(S.pace!(f.state, f.ctx, f.fight, f.body)).toBe(n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s'));
    // Straight back out to the outer circle, the nearest rail: it heads there, and turns no other way round.
    expect(out(f)).toBeCloseTo(far(off, f.fight.ring!) + walk(f), 9);
    expect((Math.cos(own(f).head) * back.x + Math.sin(own(f).head) * back.y) / outer(f)).toBeGreaterThan(1 - NEAR);
    expect(own(f).turn).toBe(turn);
    tick(f);
    expect(rl(f).on).toBe(false);
    expect(own(f).turn).toBe(turn);
    // The third stride reaches the rail in its first half and rides its second half along it.
    tick(f);
    expect(rl(f).on).toBe(true);
    expect(railAt(f)).toBe('outer');
    expect(rl(f).leg!.rail).toBe('outer');
    expect(rode(f, back, 'outer')).toBeCloseTo(walk(f) / 2, 9);
  });

  it.each([['a spoke', 'spoke'], ['the inner rail', 'inner']] as const)('carried off %s it is off the rails at once, its visit over', (_name, rail) => {
    const f = chariot();
    herdIn(f);
    if (rail === 'inner') {
      until(f, riding(f, 'inner'), 'it reaches the inner rail');
      tick(f);
      expect(rl(f).visit).toBeGreaterThan(0);
    }
    // Carried sideways off a spoke, inward off the inner rail.
    const leg = rl(f).leg!;
    f.body.pos = rail === 'spoke' ? by(f, leg.at, out(f), NEAR + NEAR) : { x: f.body.pos.x * (1 - NEAR), y: f.body.pos.y * (1 - NEAR) };
    S.halt!(f.state, f.ctx, f.fight);
    expect(rl(f)).toEqual({ on: false, leg: null, glint: null, visit: 0, up: false });
  });

  it.each([
    ['nearer the inner circle', (f: F) => inner(f) + (outer(f) - inner(f)) / 4, 'inner'],
    ['nearer the outer circle', (f: F) => outer(f) - (outer(f) - inner(f)) / 4, 'outer'],
  ] as const)('off the rails between the circles, %s: that circle is the nearest rail', (_name, away, rail) => {
    const f = onRails(chariot());
    const c = f.fight.ring!;
    // On the diagonal between two spokes, as far from both as the floor gives.
    f.body.pos = { x: c.x + away(f) * Math.SQRT1_2, y: c.y + away(f) * Math.SQRT1_2 };
    until(f, () => !rl(f).on, 'it is off the rails');
    until(f, () => rl(f).on, 'it is back on the rails');
    expect(railAt(f)).toBe(rail);
    expect(rl(f).leg!.rail).toBe(rail);
  });

  it('off the rails as near to both circles: the outer one before the inner', () => {
    // Half way between the circles, on many bearings between two spokes: whatever the rounding of the two lengths.
    const BEARINGS = 32;
    let tried = 0;
    for (let k = 1; k < BEARINGS; k++) {
      const f = onRails(chariot());
      const c = f.fight.ring!;
      const mid = (outer(f) + inner(f)) / 2;
      const bearing = ((Math.PI / 2) * k) / BEARINGS;
      // Only where both spokes lie farther off than the circles do.
      if (mid * Math.min(Math.cos(bearing), Math.sin(bearing)) <= (outer(f) - inner(f)) / 2 + NEAR) continue;
      tried += 1;
      f.body.pos = { x: c.x + mid * Math.cos(bearing), y: c.y + mid * Math.sin(bearing) };
      until(f, () => !rl(f).on, 'it is off the rails');
      tick(f);
      expect(out(f)).toBeGreaterThan(mid);
      until(f, () => rl(f).on, 'it is back on the rails');
      expect(rl(f).leg!.rail).toBe('outer');
    }
    expect(tried).toBeGreaterThan(BEARINGS / 4);
  });

  it('off the rails in the ring\'s middle, as near to the inner circle as to a spoke\'s end: a circle before a spoke', () => {
    const f = onRails(chariot());
    const c = f.fight.ring!;
    f.body.pos = { x: c.x, y: c.y };
    stand(f, by(f, SOUTH, outer(f)));
    until(f, () => !rl(f).on, 'it is off the rails');
    until(f, () => rl(f).on, 'it is back on the rails');
    expect(railAt(f)).toBe('inner');
    expect(rl(f).leg!.rail).toBe('inner');
    // Where no way out of the middle is nearer than another: to the north.
    expect(far(f.body.pos, by(f, N, inner(f)))).toBeLessThan(walk(f));
  });

  it('off the rails beside a spoke: the spoke is the nearest rail, ridden away from the knight', () => {
    for (const [knight, way] of [[0, 1], [1, -1]] as const) {
      const f = onRails(chariot());
      const mid = (outer(f) + inner(f)) / 2;
      f.body.pos = by(f, N, mid, walk(f) * 3);
      // The knight in the ring's middle: outward leads away. The knight beyond the outer rail there: inward.
      stand(f, by(f, N, knight * (outer(f) + inner(f) / 2)));
      until(f, () => !rl(f).on, 'it is off the rails');
      until(f, () => rl(f).on, 'it is back on the rails');
      expect(rl(f).leg).toEqual({ rail: 'spoke', at: N, way });
      expect(railAt(f)).toBe('spoke');
      expect(out(f)).toBeCloseTo(mid, 1);
    }
  });

  it('back on a circle it rides the way that leads away from the knight', () => {
    for (const way of [1, -1]) {
      const f = onRails(chariot());
      const c = f.fight.ring!;
      const away = outer(f) - walk(f) * 3;
      f.body.pos = { x: c.x + away * Math.SQRT1_2, y: c.y + away * Math.SQRT1_2 };
      // The knight on the outer rail a little round from it, against the way it then takes.
      stand(f, way > 0 ? by(f, E, outer(f)) : by(f, SOUTH, outer(f)));
      until(f, () => !rl(f).on, 'it is off the rails');
      until(f, () => rl(f).on, 'it is back on the rails');
      expect(rl(f).leg).toEqual({ rail: 'outer', at: way > 0 ? E : SOUTH, way });
    }
  });
});

describe('Rails, Sees (LA8 l.198): the glint', () => {
  it('no glint shows until the way left to the junction is what it rides in chariot.glint_s; then it shows the branch it will take', () => {
    const f = onRails(chariot());
    until(f, riding(f, 'outer', SOUTH, 1), 'a whole quarter of the outer circle ahead');
    expect(rl(f).glint).toBeNull();
    const c = f.fight.ring!;
    const left = () => {
      const to = by(f, W, outer(f));
      let turn = Math.atan2(to.y - c.y, to.x - c.x) - Math.atan2(f.body.pos.y - c.y, f.body.pos.x - c.x);
      while (turn < 0) turn += Math.PI + Math.PI;
      return turn * outer(f);
    };
    let before = left();
    until(f, () => {
      if (rl(f).glint === null) before = left();
      return rl(f).glint !== null;
    }, 'the glint is lit');
    const stride = own(f).burstLeft > 0 ? sprint(f) : run(f);
    expect(left()).toBeLessThanOrEqual(stride * glintTicks(f) + NEAR);
    // The tick before, at that tick's stride, the way left was longer than that.
    expect(before).toBeGreaterThan(Math.min(run(f), sprint(f)) * glintTicks(f));
    expect(rl(f).glint).toEqual({ rail: 'outer', at: W, way: 1 });
    // It is lit until the junction, and the chariot takes it there.
    const glint = structuredClone(rl(f).glint);
    until(f, () => {
      if (rl(f).leg!.at === SOUTH) expect(rl(f).glint).toEqual(glint);
      return rl(f).leg!.at !== SOUTH;
    }, 'the junction');
    expect(rl(f).leg).toEqual(glint);
  });

  it('at a steady Run the glint is lit chariot.glint_s before the junction, to the tick', () => {
    const f = onRails(chariot());
    // The first whole leg it rides with no burst from the glint to the junction.
    for (const go = turns(f); go(); ) {
      until(f, () => rl(f).glint === null && rl(f).leg!.rail === 'outer', 'a leg of the outer circle with no glint yet');
      until(f, () => rl(f).glint !== null, 'the glint is lit');
      const leg = structuredClone(rl(f).leg);
      const lit = f.state.clock.tick;
      let burst = own(f).burstLeft > 0;
      until(f, () => {
        burst = burst || own(f).burstLeft > 0;
        return !sameLeg(leg, rl(f).leg);
      }, 'the junction');
      if (burst) continue;
      // The junction is passed on the stride that reaches it: the glint's time after it was lit, to the tick.
      expect(f.state.clock.tick - lit).toBe(glintTicks(f));
      return;
    }
  });

  it('the glint never lies: the knight who rides on after it is lit changes nothing of the branch', () => {
    const f = onRails(chariot());
    until(f, () => rl(f).glint !== null, 'the glint is lit');
    const leg = structuredClone(rl(f).leg!);
    expect(rl(f).glint).toEqual({ rail: 'outer', at: wrap(leg.at + 1), way: 1 });
    // Now ahead of the junction, outside the rail, where the spoke inward would lead away from him.
    stand(f, by(f, leg.at + 1, outer(f) + inner(f) / 2, inner(f) / 2));
    until(f, () => !sameLeg(leg, rl(f).leg), 'the junction');
    expect(rl(f).leg).toEqual({ rail: 'outer', at: wrap(leg.at + 1), way: 1 });
    // The other way about: lit for the spoke, and the knight rides to the ring's middle.
    const g = onRails(chariot());
    const at = structuredClone(rl(g).leg!);
    stand(g, by(g, at.at + 1, outer(g) + inner(g) / 2, inner(g) / 2));
    until(g, () => rl(g).glint !== null, 'the glint is lit');
    expect(rl(g).glint).toEqual({ rail: 'spoke', at: wrap(at.at + 1), way: -1 });
    stand(g, g.fight.ring!);
    until(g, () => !sameLeg(at, rl(g).leg), 'the junction');
    expect(rl(g).leg).toEqual({ rail: 'spoke', at: wrap(at.at + 1), way: -1 });
  });

  it('the branch is chosen against where the knight is when the glint is lit, not before', () => {
    const f = onRails(chariot());
    const leg = structuredClone(rl(f).leg!);
    // Herded for the spoke until the tick before the glint; then he is gone to the ring's middle.
    stand(f, by(f, leg.at + 1, outer(f) + inner(f) / 2, inner(f) / 2));
    const c = f.fight.ring!;
    const to = by(f, leg.at + 1, outer(f));
    until(f, () => {
      let turn = Math.atan2(to.y - c.y, to.x - c.x) - Math.atan2(f.body.pos.y - c.y, f.body.pos.x - c.x);
      while (turn < 0) turn += Math.PI + Math.PI;
      return turn * outer(f) <= sprint(f) * (glintTicks(f) + 2);
    }, 'a little before the glint');
    expect(rl(f).glint).toBeNull();
    stand(f, c);
    until(f, () => rl(f).glint !== null, 'the glint is lit');
    expect(rl(f).glint).toEqual({ rail: 'outer', at: wrap(leg.at + 1), way: 1 });
  });

  it('a leg it rides in less than chariot.glint_s is lit as it is entered', () => {
    // A glint as long as the card's time of a visit (a stage of the test): longer than the spoke takes at a Run.
    const long = { ...DATA, number: ((name: string) => DATA.number((name === GLINT ? 'chariot.tilt_open_s' : name) as never)) as typeof DATA.number };
    const f = chariot(false, long);
    herdIn(f);
    // Down the spoke: its length at a Run is ridden in less than the glint's time.
    expect((outer(f) - inner(f)) / run(f)).toBeLessThan(glintTicks(f));
    expect(rl(f).glint).not.toBeNull();
    expect(rl(f).glint!.rail).toBe('inner');
  });

  it('on the inner rail the glint shows the next spoke out, wherever the knight is', () => {
    for (const knight of [(f: F) => f.fight.ring! as P, (f: F) => by(f, N, outer(f) + inner(f) / 2), (f: F) => by(f, SOUTH, outer(f) + inner(f) / 2), (f: F) => by(f, E, outer(f)), (f: F) => by(f, W, outer(f))]) {
      const f = onInner(chariot());
      const leg = structuredClone(rl(f).leg!);
      stand(f, knight(f));
      until(f, () => rl(f).glint !== null, 'the glint is lit');
      expect(rl(f).glint).toEqual({ rail: 'spoke', at: wrap(leg.at + leg.way), way: 1 });
      until(f, () => !sameLeg(leg, rl(f).leg), 'the junction');
      expect(rl(f).leg).toEqual({ rail: 'spoke', at: wrap(leg.at + leg.way), way: 1 });
    }
  });

  named(GLINT, 'the plan\'s own number stands by its name: the glint is lit chariot.glint_s before the junction', () => {
    const f = onRails(chariot(false, real));
    for (const go = turns(f); go(); ) {
      until(f, () => rl(f).glint === null && rl(f).leg!.rail === 'outer', 'a leg of the outer circle with no glint yet');
      until(f, () => rl(f).glint !== null, 'the glint is lit');
      const leg = structuredClone(rl(f).leg);
      const lit = f.state.clock.tick;
      let burst = own(f).burstLeft > 0;
      until(f, () => {
        burst = burst || own(f).burstLeft > 0;
        return !sameLeg(leg, rl(f).leg);
      }, 'the junction');
      if (burst) continue;
      const ticks = f.ctx.ticks(real.number(GLINT as never));
      expect(f.state.clock.tick - lit).toBeLessThanOrEqual(ticks);
      expect(f.state.clock.tick - lit).toBeGreaterThanOrEqual(ticks - 1);
      return;
    }
  });

  named(OUTER, 'the plan\'s own number stands by its name: the outer rail is chariot.rail_outer_L from the ring\'s middle', () => {
    const f = onRails(chariot(false, real));
    expect(out(f)).toBeCloseTo(real.number(OUTER as never), 9);
    until(f, riding(f, 'outer', SOUTH), 'a quarter on');
    expect(out(f)).toBeCloseTo(real.number(OUTER as never), 9);
  });

  named(INNER, 'the plan\'s own number stands by its name: the inner rail is chariot.rail_inner_L from the ring\'s middle', () => {
    const f = onInner(chariot(false, real));
    tick(f);
    expect(out(f)).toBeCloseTo(real.number(INNER as never), 9);
  });
});

describe('Rails, Happens (LA8 l.199): the inner rail', () => {
  it('on the inner rail it slows to Walk', () => {
    const f = onInner(chariot());
    let strides = 0;
    for (const go = turns(f); go() && rl(f).leg!.rail === 'inner'; ) {
      const before = { ...f.body.pos };
      expect(S.pace!(f.state, f.ctx, f.fight, f.body)).toBe(n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s'));
      tick(f);
      if (rl(f).leg!.rail !== 'inner') break;
      expect(rode(f, before, 'inner')).toBeCloseTo(walk(f), 9);
      strides += 1;
    }
    expect(strides).toBeGreaterThan(0);
    // Out on the spoke: its Run again.
    expect(S.pace!(f.state, f.ctx, f.fight, f.body)).toBeNull();
  });

  it('it is open for as long as it stays on the inner rail, and closed when it takes the spoke out', () => {
    const f = chariot();
    stand(f, across(f, herdIn(f)));
    until(f, () => {
      expect(f.fight.open).toBe(false);
      return rl(f).leg!.rail === 'inner';
    }, 'it reaches the inner rail');
    // The stride that brought it onto the inner rail is ridden; from the next tick it is tipped.
    let open = 0;
    let on = 0;
    for (const go = turns(f); go(); ) {
      const was = rl(f).leg!.rail === 'inner';
      tick(f);
      if (!was) break;
      expect(f.fight.open).toBe(true);
      expect(own(f).tipped).toBe(true);
      open += 1;
      if (rl(f).leg!.rail === 'inner') on += 1;
    }
    expect(open).toBeGreaterThan(0);
    expect(open).toBeLessThanOrEqual(tiltTicks(f));
    expect(open).toBe(on + 1);
    expect(rl(f).leg!.rail).toBe('spoke');
    expect(rl(f).leg!.way).toBe(1);
    expect(f.fight.open).toBe(false);
    expect(own(f).tipped).toBe(false);
  });

  it('a visit is one quarter of the inner rail: it takes the next spoke out', () => {
    const f = chariot();
    stand(f, across(f, herdIn(f)));
    let spoke = 0;
    until(f, () => {
      if (rl(f).leg!.rail === 'spoke') spoke = out(f) - inner(f);
      return rl(f).leg!.rail === 'inner';
    }, 'it reaches the inner rail');
    const leg = structuredClone(rl(f).leg!);
    // It came onto the inner rail on this tick, on a spoke's stride (l.198 "at Run with its Sprint bursts":
    // a Run's, or a Sprint's in a burst): what the stride had left at the junction it rode on along the rail.
    const stride = own(f).burstLeft > 0 ? sprint(f) : run(f);
    expect(spoke).toBeGreaterThan(0);
    expect(spoke).toBeLessThanOrEqual(stride);
    expect(rode(f, by(f, leg.at, inner(f)), 'inner')).toBeCloseTo(stride - spoke, 9);
    until(f, () => rl(f).leg!.rail !== 'inner', 'it leaves the inner rail');
    expect(rl(f).leg).toEqual({ rail: 'spoke', at: wrap(leg.at + leg.way), way: 1 });
    expect(far(f.body.pos, by(f, leg.at + leg.way, inner(f)))).toBeLessThan(run(f));
  });

  it('up to chariot.tilt_open_s a visit: a slowed chariot is open that long and no longer, and rides on to the next spoke at Walk', () => {
    const f = onInner(chariot());
    // A slow of the knight's weapons (LR67), by half.
    f.body.slowMult = 1 / 2;
    let open = 0;
    let closed = 0;
    until(f, () => {
      if (f.fight.open) {
        expect(closed).toBe(0);
        open += 1;
      } else if (open > 0 && rl(f).leg!.rail === 'inner') {
        closed += 1;
        expect(S.tips!(f.state, f.ctx, f.fight, f.body)).toBe(false);
        expect(S.pace!(f.state, f.ctx, f.fight, f.body)).toBe(n(f, 'speed_walk') * n(f, 'knight_ride_speed_L_s'));
      }
      return rl(f).leg!.rail !== 'inner';
    }, 'it leaves the inner rail');
    expect(open).toBe(tiltTicks(f));
    expect(closed).toBeGreaterThan(0);
    expect(rl(f).leg!.rail).toBe('spoke');
  });

  it('the knight who cuts across and meets it on the tight curve finds it open: while it tips it begins no attack on him', () => {
    const f = onInner(chariot());
    // Across the chord to the ring's middle (l.200): within the reach of every attack of its loop.
    stand(f, f.fight.ring!);
    tick(f);
    let open = 0;
    until(f, () => {
      if (rl(f).leg!.rail === 'inner') {
        expect(f.fight.open).toBe(true);
        expect(own(f).attack).toBe('');
        open += 1;
      }
      return rl(f).leg!.rail !== 'inner';
    }, 'it leaves the inner rail');
    expect(open).toBeGreaterThan(glintTicks(f));
    // The wheel is down: now its loop's attack is told.
    until(f, () => own(f).attack !== '', 'an attack of its loop is begun');
    expect(rl(f).leg!.rail).not.toBe('inner');
    expect(f.fight.open).toBe(false);
  });

  it('each visit has its own time: a second visit is open again', () => {
    const f = onInner(chariot());
    until(f, riding(f, 'outer'), 'it is out on the outer rail again');
    expect(f.fight.open).toBe(false);
    // The visit is over.
    expect(rl(f).visit).toBe(0);
    const leg = rl(f).leg!;
    stand(f, by(f, leg.at + leg.way, outer(f) + inner(f) / 2, (leg.way * inner(f)) / 2));
    until(f, riding(f, 'spoke', undefined, -1), 'it takes a spoke inward again');
    stand(f, across(f, rl(f).leg!.at));
    until(f, riding(f, 'inner'), 'it reaches the inner rail again');
    expect(rl(f).visit).toBe(1);
    tick(f);
    expect(f.fight.open).toBe(true);
  });

  it('its rest does not end while it rides tipped', () => {
    const f = onInner(chariot());
    expect(S.holds!(f.state, f.ctx, f.fight, f.body)).toBe(true);
    expect(S.tips!(f.state, f.ctx, f.fight, f.body)).toBe(true);
    until(f, () => rl(f).leg!.rail !== 'inner', 'it leaves the inner rail');
    expect(S.holds!(f.state, f.ctx, f.fight, f.body)).toBe(false);
    expect(S.tips!(f.state, f.ctx, f.fight, f.body)).toBe(false);
  });

  it('the escape bar keeps running while it is tipped', () => {
    const f = onInner(chariot());
    tick(f);
    const lived = own(f).lived;
    expect(f.fight.open).toBe(true);
    tick(f);
    expect(f.fight.open).toBe(true);
    expect(own(f).lived).toBe(lived + 1);
  });
});

describe('Rails, Can do (LA8 l.200): herd it', () => {
  it('he stands outside the outer rail ahead of a junction; it turns into the inner circle; he cuts across the chord and meets it on the tight curve, open', () => {
    const f = onRails(chariot());
    const leg = structuredClone(rl(f).leg!);
    const point = wrap(leg.at + leg.way);
    stand(f, by(f, point, outer(f) + inner(f) / 2, (leg.way * inner(f)) / 2));
    until(f, riding(f, 'spoke', point, -1), 'it takes the spoke inward');
    until(f, riding(f, 'inner'), 'it reaches the inner rail');
    const round = rl(f).leg!;
    // Across the chord to the inner rail, a little ahead of it.
    const ahead = by(f, round.at, inner(f) * Math.SQRT1_2, round.way * inner(f) * Math.SQRT1_2);
    stand(f, ahead);
    let met = false;
    until(f, () => {
      if (rl(f).leg!.rail === 'inner' && f.fight.open && far(f.body.pos, ahead) <= f.body.radius + n(f, 'rider_body_radius_L')) met = true;
      return rl(f).leg!.rail !== 'inner';
    }, 'it leaves the inner rail');
    expect(met).toBe(true);
  });
});

describe('Rails, Never (LA8 l.201)', () => {
  it('the rails and the glint are neutral: with no attack played the fight holds no mark of the chariot\'s', () => {
    const f = chariot();
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.helpers_at_s')); i++) {
      tick(f);
      expect(own(f).attack).toBe('');
      expect(f.state.hazards).toHaveLength(0);
    }
    expect(rl(f).on).toBe(true);
  });

  it('nothing of it moves, slows or holds the knight (ENEMIES-bosses.md l.674; addenda 007, 008)', () => {
    const f = onInner(chariot());
    stand(f, { ...f.body.pos });
    const rider = structuredClone(f.state.rider);
    tick(f);
    tick(f);
    expect(f.state.rider).toEqual(rider);
  });

  it('a chariot that stands on its rail on a tick it does not flee keeps its leg and its glint; one carried off it holds none', () => {
    const f = onRails(chariot());
    until(f, () => rl(f).glint !== null, 'the glint is lit');
    const before = structuredClone(rl(f));
    S.halt!(f.state, f.ctx, f.fight);
    expect(rl(f)).toEqual(before);
    f.body.pos = { x: f.body.pos.x * (1 - NEAR), y: f.body.pos.y * (1 - NEAR) };
    S.halt!(f.state, f.ctx, f.fight);
    expect(rl(f)).toEqual({ on: false, leg: null, glint: null, visit: 0, up: false });
  });

  it('at the escape it leaves the rails and rides for the gate (LR32): the rails hold it no longer', () => {
    const f = onRails(chariot());
    until(f, () => own(f).phase === 'gate', 'it runs for the gate');
    expect(own(f).lived).toBeGreaterThanOrEqual(f.ctx.ticks(n(f, 'runner.escape_s')));
    expect(rl(f)).toEqual({ on: false, leg: null, glint: null, visit: 0, up: false });
    // Leaving a rail for the gate is not a return to the rail after a leap.
    // Even at Run the unobstructed trip fits inside one diameter.
    const limit = Math.ceil(2 * f.fight.ring!.r / run(f));
    for (let i = 0; i < limit && own(f).phase === 'gate'; i++) {
      const before = { ...f.body.pos };
      tick(f);
      if (own(f).phase !== 'gone') {
        expect(rl(f).on).toBe(false);
        expect(far(before, f.body.pos)).toBeCloseTo(own(f).burstLeft > 0 ? sprint(f) : run(f), 9);
      }
    }
    expect(own(f).escaped).toBe(true);
    expect(out(f)).toBeGreaterThan(outer(f));
  });

  if (unnamed(OUTER) || unnamed(INNER) || unnamed(GLINT)) {
    it('while the data lacks a number of the rails there are none: the Runner rides the role\'s own flight, tick for tick', () => {
      const f = chariot(false, real);
      const p = plain(false, real);
      for (let i = 0; i < f.ctx.ticks(n(f, 'runner.helpers_at_s')); i++) {
        tick(f);
        tick(p);
        expect(f.body.pos).toEqual(p.body.pos);
        expect(own(f)).toEqual(own(p));
        expect(f.fight.open).toBe(p.fight.open);
        expect(rl(f)).toEqual({ on: false, leg: null, glint: null, visit: 0, up: false });
      }
      for (const seam of [S.pace!, S.stride!] as const) expect((seam as (...a: unknown[]) => unknown)(f.state, f.ctx, f.fight, f.body, { x: 0, y: 0, head: 0, turn: 1, wall: false }, 1)).toBeNull();
      expect(S.tips!(f.state, f.ctx, f.fight, f.body)).toBe(false);
      expect(S.holds!(f.state, f.ctx, f.fight, f.body)).toBe(false);
    });
  }

  it.each([[OUTER], [INNER], [GLINT]])('with every number but %s there are no rails', (name) => {
    const all = buildData();
    const standIns: Record<string, number> = { [OUTER]: real.number('boss_arena_radius_L'), [INNER]: real.number('hierarch.square_L'), [GLINT]: real.number('runner.burst_s') };
    const data = {
      ...all,
      number: ((asked: string) => {
        if (asked === name) throw new Error(`no number of the name ${asked}`);
        return asked in standIns && unnamed(asked) ? standIns[asked]! : all.number(asked as never);
      }) as typeof all.number,
    };
    const f = chariot(false, data);
    for (let i = 0; i < f.ctx.ticks(n(f, 'runner.burst_every_s')); i++) tick(f);
    expect(rl(f)).toEqual({ on: false, leg: null, glint: null, visit: 0, up: false });
    expect(S.tips!(f.state, f.ctx, f.fight, f.body)).toBe(false);
    expect(S.holds!(f.state, f.ctx, f.fight, f.body)).toBe(false);
    expect(S.pace!(f.state, f.ctx, f.fight, f.body)).toBeNull();
  });
});

describe('Rails, its sounds (game-plan/sound/cues.tsv, B404 and B406)', () => {
  const NAME = rails().name;

  it('the data asks for B404 by the tell of the signature\'s own name and for B406 by a moment, of the Chariot and of its stronger form', () => {
    for (const strong of [false, true]) {
      const f = chariot(strong);
      expect(cueAsks(f, 'B404', 'attackBeat', NAME, 'tell')).toBe(true);
      expect(cueAsks(f, 'B406', 'bossBeat', 'B406')).toBe(true);
    }
  });

  it('B404, the glint: one tell under the signature\'s name, with no hazard and no class, on the tick the glint is lit, at the junction the leg runs to', () => {
    const f = onRails(chariot());
    until(f, riding(f, 'outer', SOUTH, 1), 'a whole quarter of the outer circle ahead');
    const before = bareTells(f, NAME).length;
    until(f, () => {
      if (rl(f).glint === null) expect(bareTells(f, NAME)).toHaveLength(before);
      return rl(f).glint !== null;
    }, 'the glint is lit');
    const lit = f.state.clock.tick;
    const said = bareTells(f, NAME);
    expect(said).toHaveLength(before + 1);
    const tell = said.at(-1)!;
    expect(tell).toMatchObject({ type: 'attackBeat', tick: lit, id: f.body.id, body: f.body.body, hazard: -1, class: 'none', beat: 'tell' });
    if (tell.type !== 'attackBeat') throw new Error('no attackBeat');
    expect(far(tell.pos, by(f, W, outer(f)))).toBeLessThan(NEAR);
    expect(tell.liveAt).toBeUndefined();
    // Lit to the junction: it is said no second time on this leg.
    until(f, () => {
      if (rl(f).leg!.at === SOUTH) expect(bareTells(f, NAME)).toHaveLength(before + 1);
      return rl(f).leg!.at !== SOUTH;
    }, 'the junction');
  });

  it('B404 is said once for each glint, on every rail: through a herded round each tick the glint goes from none to lit holds one tell, and no other tick any', () => {
    const f = onRails(chariot());
    const lit: number[] = [];
    const seen = new Set<string>();
    const from = bareTells(f, NAME).length;
    // The leg whose glint is lit, null while none is: a glint is lit anew where this goes to a leg from
    // none or from another leg (a leg shorter than the glint's way is lit as it is entered).
    const shown = () => (rl(f).glint === null ? null : JSON.stringify(rl(f).leg));
    let had = shown();
    until(f, () => {
      const now = shown();
      if (now !== null && now !== had) {
        lit.push(f.state.clock.tick);
        seen.add(rl(f).leg!.rail);
      }
      had = now;
      const leg = rl(f).leg;
      if (leg !== null) {
        // Ahead of every junction of the outer rail, outside it: it is herded in at each.
        if (leg.rail === 'outer') stand(f, by(f, leg.at + leg.way, outer(f) + inner(f) / 2, (leg.way * inner(f)) / 2));
        else stand(f, across(f, leg.at));
      }
      return seen.has('outer') && seen.has('spoke') && seen.has('inner') && lit.length > OUT.length;
    }, 'a glint on each of the three rails');
    expect(bareTells(f, NAME).slice(from).map((e) => e.tick)).toEqual(lit);
  });

  it('B406, the screech: said on the first tick of a visit to the inner rail it is tipped, once; not on the spoke in, and not again while it rides the visit out', () => {
    const f = chariot();
    stand(f, across(f, herdIn(f)));
    until(f, () => {
      expect(saidAt(f, 'B406')).toEqual([]);
      return rl(f).leg!.rail === 'inner';
    }, 'it reaches the inner rail');
    // The stride that brought it onto the inner rail is ridden; from the next tick it is tipped.
    tick(f);
    expect(own(f).tipped).toBe(true);
    const up = f.state.clock.tick;
    expect(saidAt(f, 'B406')).toEqual([up]);
    expect(rl(f).up).toBe(true);
    until(f, riding(f, 'outer'), 'it is out on the outer rail again');
    expect(saidAt(f, 'B406')).toEqual([up]);
    expect(rl(f).up).toBe(false);
  });

  it('B406 is said again at the next visit, and once in a visit whose time runs out on the rail', () => {
    const f = onInner(chariot());
    until(f, riding(f, 'outer'), 'it is out on the outer rail again');
    const first = saidAt(f, 'B406');
    expect(first).toHaveLength(1);
    const leg = rl(f).leg!;
    stand(f, by(f, leg.at + leg.way, outer(f) + inner(f) / 2, (leg.way * inner(f)) / 2));
    until(f, riding(f, 'spoke', undefined, -1), 'it takes a spoke inward again');
    stand(f, across(f, rl(f).leg!.at));
    until(f, riding(f, 'inner'), 'it reaches the inner rail again');
    expect(saidAt(f, 'B406')).toEqual(first);
    tick(f);
    expect(saidAt(f, 'B406')).toEqual([...first, f.state.clock.tick]);

    // A slowed chariot (LR67) is on the rail longer than it is tipped: the wheel comes down and lifts no more.
    const g = onInner(chariot());
    g.body.slowMult = 1 / 2;
    let closed = 0;
    until(g, () => {
      if (!g.fight.open && rl(g).visit >= tiltTicks(g) && rl(g).leg!.rail === 'inner') closed += 1;
      return rl(g).leg!.rail !== 'inner';
    }, 'it leaves the inner rail');
    expect(closed).toBeGreaterThan(0);
    expect(saidAt(g, 'B406')).toHaveLength(1);
  });

  it('B406 is the seam\'s own word: asked twice on a tick of a visit it is said at the first answer of yes alone, and never at an answer of no', () => {
    const f = onInner(chariot());
    expect(saidAt(f, 'B406')).toEqual([]);
    expect(S.tips!(f.state, f.ctx, f.fight, f.body)).toBe(true);
    expect(saidAt(f, 'B406')).toEqual([f.state.clock.tick]);
    expect(S.tips!(f.state, f.ctx, f.fight, f.body)).toBe(true);
    expect(saidAt(f, 'B406')).toHaveLength(1);
    until(f, () => rl(f).leg!.rail !== 'inner', 'it leaves the inner rail');
    expect(S.tips!(f.state, f.ctx, f.fight, f.body)).toBe(false);
    expect(saidAt(f, 'B406')).toHaveLength(1);
  });

  it('the role with no signature tells no glint and screeches at nothing, the knight herding as before', () => {
    const f = plain();
    for (let i = 0; i < f.ctx.ticks(n(f, 'boss_opening_s')) * OUT.length; i++) {
      stand(f, by(f, i % OUT.length, outer(f) + inner(f) / 2));
      tick(f);
    }
    expect(bareTells(f, NAME)).toEqual([]);
    expect(saidAt(f, 'B406')).toEqual([]);
  });
});

// HELD BY THE LEAD'S sb36 (Dec 10, 2026, 10:13 PM MT): two places where the lifted wheel of the state stood
// against every test, each reached through the role as it is built. The state is what a save holds: a
// chariot off the inner rail whose state still says its wheel is up is a wrong save for that tick.
describe('Rails (LA8 l.199, l.201): the lifted wheel of its state comes down with the visit', () => {
  it('a chariot tipped on the inner rail and carried off it holds no lifted wheel: off the rails its state is the bare one', () => {
    const f = onInner(chariot());
    tick(f);
    // No empty proof: the knight is across the ring, no attack is begun on him, and the wheel is up.
    expect(own(f).tipped).toBe(true);
    expect(rl(f).up).toBe(true);
    expect(rl(f).visit).toBeGreaterThan(0);
    // Carried inward off the inner rail, as the end of a Leap the Rail leaves it.
    f.body.pos = { x: f.body.pos.x * (1 - NEAR), y: f.body.pos.y * (1 - NEAR) };
    S.halt!(f.state, f.ctx, f.fight);
    expect(rl(f)).toEqual({ on: false, leg: null, glint: null, visit: 0, up: false });
  });

  it('on the tick it takes the spoke out of a visit it rode tipped, its state holds no lifted wheel: not a tick later', () => {
    const f = onInner(chariot());
    let lifted = 0;
    until(f, () => {
      if (rl(f).leg!.rail === 'inner' && rl(f).up) lifted += 1;
      return rl(f).leg!.rail !== 'inner';
    }, 'it leaves the inner rail');
    // No empty proof: it rode the visit with its wheel up, and this is the first tick off the inner rail.
    expect(lifted).toBeGreaterThan(0);
    expect(rl(f).leg).toMatchObject({ rail: 'spoke', way: 1 });
    expect(rl(f).up).toBe(false);
    expect(rl(f).visit).toBe(0);
  });
});
