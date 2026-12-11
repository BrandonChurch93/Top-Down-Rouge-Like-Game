// The Treasury Chariot's rails (game-plan/boss-cards/LA8-dawnreach-terrace.md l.27, l.194, l.198, l.201):
// the places a sweep of mutants of src/sim/boss/runner-la8.ts found unheld by the two files beside this one
// (tests/sim/boss/runner-la8.test.ts, runner-la8-pillars.test.ts). No rule is new here: each test says of a
// place the fixtures never came to what the card and the file's own PICKs already say.
//
//   1. A ring that does not stand on the floor's origin (the fixtures' ring does): the rails are the same
//      rails, moved with it.
//   2. Which stretches are laid: a solid that only touches the chariot's path takes no stretch; a long solid
//      that lies along a quarter, its two ends far off it, takes it at the place nearest its spine.
//   3. Back to the nearest rail (l.194) from every side of the ring: the quarter it comes onto is named by
//      the compass point behind it; a spoke is the nearest rail beside a spoke; where the stretches it lies
//      by are not laid, the junction's other quarter is.
//   4. A stride that ends on a junction leaves the chariot on the leg it took there.
//   5. A solid on its way back to the rails is rounded, never entered.
//
// Every expected number is read from the data by its name or reckoned from the fixture; a pillar's place
// and size and the shares of a length are stages of the test.
import { describe, expect, it, vi } from 'vitest';
import { buildData, placeFree, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Solid } from '../../../src/sim/contract/index';
import { runner } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { laid, rails, railsOwn } from '../../../src/sim/boss/runner-la8';
import type { Leg } from '../../../src/sim/boss/runner-la8';
import { NEAR, rideTo, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture, withStandIns } from './signs-b-helpers';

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

/** The compass points as the player sees them, the screen's y growing downward: north, east, south, west. */
const OUT: readonly P[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
const POINTS = OUT.length;
const KS = OUT.map((_, k) => k);
const WAYS = [1, -1] as const;
const wrap = (point: number) => ((point % POINTS) + POINTS) % POINTS;
const RAILS = ['outer', 'inner', 'spoke'] as const;
const LEGS: readonly Leg[] = RAILS.flatMap((rail) => KS.flatMap((at) => WAYS.map((way) => ({ rail, at, way }))));

// Stages of the tests, no numbers of the game: shares of the chariot's radius and of a rail's length.
const HALF = 2;
const QUARTER = 4;
const THIRD = 3;

const chariot = (): F => landFixture((frame) => runner(frame, [rails()]), LAND, 'Runner', false, DATA);
const rl = (f: F) => railsOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const outer = (f: F) => n(f, OUTER);
const inner = (f: F) => n(f, INNER);
const lengths = (f: F) => ({ outer: outer(f), inner: inner(f) });
const middle = (f: F): P => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const out = (f: F) => far(f.body.pos, middle(f));

/** A place by a compass point: so far from the ring's middle, so far along the circle there with the clock. */
function by(f: F, point: number, away: number, along = 0): P {
  const o = OUT[wrap(point)]!;
  const t = OUT[wrap(point + 1)]!;
  return { x: f.fight.ring!.x + o.x * away + t.x * along, y: f.fight.ring!.y + o.y * away + t.y * along };
}

/** How far the chariot's middle lies from the ring's middle along a compass point, and across it with the clock. */
function from(f: F, point: number): { away: number; along: number } {
  const o = OUT[wrap(point)]!;
  const t = OUT[wrap(point + 1)]!;
  const d = { x: f.body.pos.x - f.fight.ring!.x, y: f.body.pos.y - f.fight.ring!.y };
  return { away: d.x * o.x + d.y * o.y, along: d.x * t.x + d.y * t.y };
}

/** The knight stands at a place and stood there the tick before. */
function stand(f: F, pos: P): void {
  rideTo(f, pos);
  rideTo(f, pos);
}

/** The chariot is set down at a place off its leg, as a Leap the Rail sets it down (the file's own word at the leg's test). */
function setDown(f: F, pos: P): void {
  f.body.pos = { x: pos.x, y: pos.y };
}

/** A round pillar at a place: as wide as the chariot, or a share of that. */
const pillar = (f: F, at: P, id = 1, share = 1): Solid => ({ id, class: 'pillar', shape: solidCircle(at.x, at.y, f.body.radius / share) });

const laidOf = (f: F, solids: readonly Solid[], leg: Leg): boolean => laid(f.fight.ring!, lengths(f), solids, f.body.radius, leg);
const name = (l: Leg | null) => (l === null ? 'none' : `${l.rail} ${l.at} ${l.way}`);

/** A chariot whose ring and whose own body are moved aside by one step of the floor (the knight is stood by the test). */
function aside(d: P): F {
  const f = chariot();
  f.fight.ring!.x += d.x;
  f.fight.ring!.y += d.y;
  setDown(f, { x: f.body.pos.x + d.x, y: f.body.pos.y + d.y });
  return f;
}

/** The step aside of the tests of a moved ring: neither of its two lengths is nought, and the two differ. */
const stepAside = (f: F): P => ({ x: outer(f), y: -inner(f) });

describe('The rails of a ring off the floor\'s origin are the same rails, moved with it', () => {
  it('which stretches are laid: every stretch says of a solid moved with the ring what it says of it on the fixture\'s ring', () => {
    const f = chariot();
    const d = stepAside(f);
    const g = aside(d);
    expect(far(middle(g), middle(f))).toBeGreaterThan(f.body.radius);
    // A pillar on the middle of each quarter of the two circles and on the middle of each spoke, one at a time.
    const places: P[] = KS.flatMap((k) => [
      by(f, k, outer(f) * Math.SQRT1_2, outer(f) * Math.SQRT1_2),
      by(f, k, inner(f) * Math.SQRT1_2, inner(f) * Math.SQRT1_2),
      by(f, k, (outer(f) + inner(f)) / HALF),
    ]);
    let taken = 0;
    for (const at of places) {
      const here = [pillar(f, at)];
      const there = [pillar(g, { x: at.x + d.x, y: at.y + d.y })];
      const said = LEGS.map((leg) => laidOf(f, here, leg));
      expect(LEGS.map((leg) => laidOf(g, there, leg)), `a pillar at ${at.x}, ${at.y}`).toEqual(said);
      // The pillar takes its own stretch both ways and leaves others: the list is neither all yes nor all no.
      expect(said).toContain(false);
      expect(said).toContain(true);
      taken += said.filter((yes) => !yes).length;
    }
    expect(taken).toBe(places.length * WAYS.length);
  });

  it('back to the nearest rail and along it: from beside each rail the chariot rides tick for tick the ride of the fixture\'s ring, moved with it', () => {
    const f0 = chariot();
    const spots: P[] = KS.flatMap((k) => [
      // Beside a spoke, between the two circles; outside the outer circle, past a point; inside the inner one.
      by(f0, k, (outer(f0) + inner(f0)) / HALF, f0.body.radius / QUARTER),
      by(f0, k, outer(f0) + f0.body.radius / QUARTER, outer(f0) / THIRD),
      by(f0, k, inner(f0) - f0.body.radius / QUARTER, -inner(f0) / THIRD),
    ]);
    const rode = new Set<string>();
    for (const spot of spots) {
      const f = chariot();
      const d = stepAside(f);
      const g = aside(d);
      setDown(f, spot);
      setDown(g, { x: spot.x + d.x, y: spot.y + d.y });
      stand(f, middle(f));
      stand(g, middle(g));
      // As long as the glint's warning: it comes onto the rail and rides on along it.
      for (let i = 0; i < f.ctx.ticks(n(f, GLINT)); i++) {
        tick(f);
        tick(g);
        expect(name(rl(g).leg), `from ${spot.x}, ${spot.y}, tick ${i}`).toBe(name(rl(f).leg));
        expect(far({ x: g.body.pos.x - d.x, y: g.body.pos.y - d.y }, f.body.pos), `from ${spot.x}, ${spot.y}, tick ${i}`).toBeLessThan(NEAR);
        if (rl(f).leg !== null) rode.add(rl(f).leg!.rail);
      }
      expect(rl(f).on).toBe(true);
    }
    expect([...rode].sort()).toEqual([...RAILS].sort());
  });
});

describe('Rails among pillars (LA8 l.27): which stretches are laid, at the edges of the reckoning', () => {
  it('a pillar that only touches the chariot at the end of a quarter takes no stretch that ends there, and takes the quarter it stands by', () => {
    for (const k of KS) {
      const f = chariot();
      const r = f.body.radius;
      for (const rail of ['outer', 'inner'] as const) {
        const length = rail === 'outer' ? outer(f) : inner(f);
        const junction = by(f, k, length);
        // Beside the junction with the clock, on the line that touches the circle there: two radii off.
        const post = pillar(f, by(f, k, length, r + r));
        // The stage is what it is said to be: the chariot on the junction touches the pillar and no more.
        expect(solidGap(post.shape, junction.x, junction.y, r), `${rail} ${k}`).toBe([].length);
        expect(placeFree([post], junction.x, junction.y, r)).toBe(true);
        // The quarter that ends at the junction, both ways: laid. The quarter that leaves it with the clock: not.
        expect(laidOf(f, [post], { rail, at: k - 1, way: 1 }), `${rail} ${k}: the quarter before it`).toBe(true);
        expect(laidOf(f, [post], { rail, at: k, way: -1 }), `${rail} ${k}: the quarter before it, the other way`).toBe(true);
        expect(laidOf(f, [post], { rail, at: k, way: 1 }), `${rail} ${k}: the quarter it stands by`).toBe(false);
      }
    }
  });

  it('a long solid that lies along the middle of a quarter, outside it, its two ends far off the rail: the quarter is not laid (the place nearest its spine)', () => {
    for (const k of KS) {
      for (const share of [HALF, THIRD]) {
        const f = chariot();
        const r = f.body.radius;
        const R = outer(f);
        // The spine: across the way out through the quarter's middle, so far out that the chariot on the
        // quarter's middle stands a share of its radius deep in the solid; half as long each way as it is far out.
        const o = OUT[k]!;
        const t = OUT[wrap(k + 1)]!;
        const m = { x: (o.x + t.x) * Math.SQRT1_2, y: (o.y + t.y) * Math.SQRT1_2 };
        const along = { x: (t.x - o.x) * Math.SQRT1_2, y: (t.y - o.y) * Math.SQRT1_2 };
        const off = R + r + r - r / (share * QUARTER);
        const reach = off / share;
        const c = middle(f);
        const wall: Solid = { id: 1, class: 'pillar', shape: { kind: 'capsule', x: c.x + m.x * off, y: c.y + m.y * off, hx: along.x * reach, hy: along.y * reach, r } };
        // The stage is what it is said to be: the chariot on the quarter's middle is in the solid; on the way
        // to either end of the spine, and on the quarter's two ends, it stands clear.
        const mid = { x: c.x + m.x * R, y: c.y + m.y * R };
        expect(placeFree([wall], mid.x, mid.y, r)).toBe(false);
        for (const side of WAYS) {
          const end = { x: m.x * off + along.x * reach * side, y: m.y * off + along.y * reach * side };
          const length = Math.hypot(end.x, end.y);
          expect(placeFree([wall], c.x + (end.x / length) * R, c.y + (end.y / length) * R, r), `${k} ${share} ${side}`).toBe(true);
        }
        for (const end of [by(f, k, R), by(f, k + 1, R)]) expect(placeFree([wall], end.x, end.y, r)).toBe(true);
        expect(laidOf(f, [wall], { rail: 'outer', at: k, way: 1 }), `quarter ${k}, share ${share}`).toBe(false);
        expect(laidOf(f, [wall], { rail: 'outer', at: k + 1, way: -1 }), `quarter ${k}, share ${share}, the other way`).toBe(false);
        // And no other stretch of the outer circle is taken by it.
        for (const other of KS) if (other !== k) expect(laidOf(f, [wall], { rail: 'outer', at: other, way: 1 }), `quarter ${other}`).toBe(true);
      }
    }
  });
});

describe('Back to the nearest rail (LA8 l.194), from every side of the ring', () => {
  it('outside the outer circle, past a compass point and short of it: the quarter it comes onto leaves the point behind it with the clock, or the point ahead of it against the clock, away from the knight', () => {
    const seen = new Set<string>();
    for (const k of KS) {
      for (const side of WAYS) {
        // The point behind the place, going round with the clock, and the point ahead of it.
        const behind = side > 0 ? k : wrap(k - 1);
        const ahead = wrap(behind + 1);
        for (const way of WAYS) {
          const f = chariot();
          const R = outer(f);
          setDown(f, by(f, k, R + f.body.radius / QUARTER, (side * R) / THIRD));
          // The knight on the junction it would ride to: it rides the other way.
          stand(f, by(f, way > 0 ? behind : ahead, R));
          until(f, () => rl(f).on, 'the chariot is on the rails');
          expect(name(rl(f).leg), `by point ${k}, side ${side}, way ${way}`).toBe(name({ rail: 'outer', at: way > 0 ? behind : ahead, way }));
          expect(Math.abs(out(f) - R)).toBeLessThan(NEAR);
          seen.add(name(rl(f).leg));
        }
      }
    }
    // Every quarter of the outer circle, both ways.
    expect(seen.size).toBe(POINTS * WAYS.length);
  });

  it('beside a spoke, between the two circles: the spoke is the nearest rail, each of the four, and the chariot stands on its line', () => {
    for (const k of KS) {
      for (const side of WAYS) {
        const f = chariot();
        const mid = (outer(f) + inner(f)) / HALF;
        const off = f.body.radius / QUARTER;
        setDown(f, by(f, k, mid, side * off));
        stand(f, middle(f));
        // The stage is what it is said to be: the spoke is nearer than either circle.
        expect(off).toBeLessThan(Math.min(outer(f) - far(f.body.pos, middle(f)), far(f.body.pos, middle(f)) - inner(f)));
        const before = { ...f.body.pos };
        until(f, () => rl(f).on, 'the chariot is on the rails');
        const leg = rl(f).leg!;
        expect(`${leg.rail} ${leg.at}`, `by spoke ${k}, side ${side}`).toBe(`spoke ${k}`);
        expect(Math.abs(from(f, k).along), `by spoke ${k}, side ${side}`).toBeLessThan(NEAR);
        expect(from(f, k).away).toBeGreaterThan(inner(f));
        expect(from(f, k).away).toBeLessThan(outer(f));
        // It went the short way: it stands within its own radius of where it was set down.
        expect(far(before, f.body.pos), `by spoke ${k}, side ${side}`).toBeLessThan(f.body.radius);
      }
    }
  });

  it('by a junction whose spoke and whose quarter with the clock are not laid: it comes onto the junction\'s other quarter, on the junction, and rides it against the clock', () => {
    for (const k of KS) {
      const f = chariot();
      const R = outer(f);
      const off = f.body.radius / QUARTER;
      f.state.field.solids = [
        pillar(f, by(f, k, R * Math.SQRT1_2, R * Math.SQRT1_2), 1),
        pillar(f, by(f, k, (R + inner(f)) / HALF), [1, 1].length),
      ];
      const solids = f.state.field.solids;
      // The stage is what it is said to be.
      expect(laidOf(f, solids, { rail: 'outer', at: k, way: 1 })).toBe(false);
      expect(laidOf(f, solids, { rail: 'spoke', at: k, way: -1 })).toBe(false);
      expect(laidOf(f, solids, { rail: 'outer', at: k, way: -1 })).toBe(true);
      setDown(f, by(f, k, R + off, off));
      expect(placeFree(solids, f.body.pos.x, f.body.pos.y, f.body.radius)).toBe(true);
      stand(f, middle(f));
      until(f, () => rl(f).on, 'the chariot is on the rails');
      expect(name(rl(f).leg), `by junction ${k}`).toBe(name({ rail: 'outer', at: k, way: -1 }));
      expect(Math.abs(out(f) - R), `by junction ${k}`).toBeLessThan(NEAR);
      // Near the junction it was set down by, on the side against the clock or on it.
      expect(far(f.body.pos, by(f, k, R)), `by junction ${k}`).toBeLessThan(f.body.radius);
      expect(from(f, k).along).toBeLessThan(NEAR);
    }
  });
});

describe('A stride that ends on a junction (LA8 l.198, l.201): the chariot is on the leg it took there', () => {
  it('on the outer end of a spoke, its leg the spoke inward: it rides the spoke inward', () => {
    for (const k of KS) {
      const f = chariot();
      stand(f, middle(f));
      until(f, () => rl(f).on, 'the chariot is on the rails');
      // HAND-SET: the state a stride leaves that ends on the junction to the rounding of a length.
      setDown(f, by(f, k, outer(f)));
      rl(f).leg = { rail: 'spoke', at: k, way: -1 };
      rl(f).glint = null;
      // The knight beyond the junction: no branch is asked of him on this tick, the leg is its own.
      stand(f, by(f, k, outer(f) + f.body.radius));
      tick(f);
      expect(rl(f).on, `spoke ${k}`).toBe(true);
      expect(name(rl(f).leg), `spoke ${k}`).toBe(name({ rail: 'spoke', at: k, way: -1 }));
      expect(Math.abs(from(f, k).along)).toBeLessThan(NEAR);
      expect(from(f, k).away).toBeLessThan(outer(f));
      expect(from(f, k).away).toBeGreaterThan(inner(f));
    }
  });

  it('on the inner end of a spoke, its leg the spoke outward: it rides the spoke outward', () => {
    for (const k of KS) {
      const f = chariot();
      stand(f, middle(f));
      until(f, () => rl(f).on, 'the chariot is on the rails');
      // HAND-SET: the state a stride leaves that ends on the junction to the rounding of a length.
      setDown(f, by(f, k, inner(f)));
      rl(f).leg = { rail: 'spoke', at: k, way: 1 };
      rl(f).glint = null;
      stand(f, middle(f));
      tick(f);
      expect(rl(f).on, `spoke ${k}`).toBe(true);
      expect(name(rl(f).leg), `spoke ${k}`).toBe(name({ rail: 'spoke', at: k, way: 1 }));
      expect(Math.abs(from(f, k).along)).toBeLessThan(NEAR);
      expect(from(f, k).away).toBeGreaterThan(inner(f));
      expect(from(f, k).away).toBeLessThan(outer(f));
    }
  });
});

describe('A solid on its way back to the rails (LA8 l.194; role.ts, roundSolids): rounded, never entered', () => {
  it('inside the inner circle, a small pillar between the chariot and the nearest rail: it comes onto the inner circle and is in the pillar on no tick', () => {
    for (const k of KS) {
      const f = chariot();
      const r = f.body.radius;
      setDown(f, by(f, k, r / QUARTER));
      const post = pillar(f, by(f, k, inner(f) / HALF), 1, HALF);
      f.state.field.solids = [post];
      // The stage is what it is said to be: it stands clear of the pillar, the pillar lies on its straight way
      // to the rail, and the pillar takes no stretch.
      expect(solidGap(post.shape, f.body.pos.x, f.body.pos.y, r)).toBeGreaterThan(0);
      expect(placeFree([post], by(f, k, inner(f) / HALF).x, by(f, k, inner(f) / HALF).y, r)).toBe(false);
      expect(LEGS.filter((leg) => !laidOf(f, [post], leg))).toEqual([]);
      // The knight far behind it.
      stand(f, by(f, k + POINTS / HALF, outer(f)));
      until(f, () => {
        expect(solidGap(post.shape, f.body.pos.x, f.body.pos.y, r), `in the pillar at tick ${f.state.clock.tick}`).toBeGreaterThan(-NEAR);
        return rl(f).on;
      }, 'the chariot is on the rails');
      expect(rl(f).leg!.rail, `from the middle toward ${k}`).toBe('inner');
      expect(Math.abs(out(f) - inner(f))).toBeLessThan(NEAR);
    }
  });
});
