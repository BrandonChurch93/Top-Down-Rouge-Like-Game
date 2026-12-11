// Loose Drum, the signature of the Gold-Seam Titan (game-plan/boss-cards/LA8-dawnreach-terrace.md l.55 to
// l.60): the places a sweep of mutants of src/sim/boss/breaker-la8.ts found unheld by
// tests/sim/boss/breaker-la8.test.ts. No rule is new here: each test says of a place that file's fixtures
// never came to what the card and the source's own PICKs already say.
//
//   1. The fights of that file stand on the middle of a ring on the floor's origin, the Titan looking along
//      a compass axis. Here the ring stands off the origin, the Titan off its middle, and its line lies
//      between the compass points.
//   2. A drum that rolls north and south is pushed and rolls (there, only one that rolls east and west was).
//   3. What breaks a rolling drum is met by either of its ends, not by its middle alone.
//   4. The guards of the seams, asked by hand.
//
// Every expected number is read from the settings or reckoned from the kit's own marks; the places the Titan
// and the knight are put at, a pillar's size and the shares of a length are stages of the test.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import { solidGap } from '../../../src/sim/contract/index';
import type { LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, body, bossBody, bossFixture, enter, hazard, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule: a test's limit is a named number of
 * its own, and none stands on vitest's own). The tests play the boss's fixture, not the real loop. No number
 * of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const SIGN = looseDrum();
const LAND = SIGN.land;
const QUARTER = Math.PI / 2;
// Stages of the tests, no numbers of the game: shares of a length and of a quarter turn.
const HALF = 2;
const THIRD = 3;
const QUARTERS = 4;
const EIGHTH = 8;
const TENTH = 10;
const WAYS = [1, -1] as const;

/** Two lengths are one length: no farther apart than NEAR. */
function near(got: number, want: number, what = ''): void {
  expect(Math.abs(got - want), what).toBeLessThan(NEAR);
}

/**
 * The Gold-Seam Titan in its ring, the first plain such fight of the land; and the ring, the Titan and the
 * knight moved aside by one step of the floor, so that the ring's middle is not the floor's origin.
 */
function titan(): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    const ring = f.state.boss!.ring!;
    const step = { x: ring.r, y: -ring.r / HALF };
    ring.x += step.x;
    ring.y += step.y;
    const b = bossBody(f);
    b.pos = { x: b.pos.x + step.x, y: b.pos.y + step.y };
    b.prev = { ...b.pos };
    rideTo(f, { x: f.state.rider.pos.x + step.x, y: f.state.rider.pos.y + step.y });
    rideTo(f, f.state.rider.pos);
    expect(Math.abs(ring.x)).toBeGreaterThan(1);
    expect(Math.abs(ring.y)).toBeGreaterThan(1);
    return f;
  }
  throw new Error(`land ${LAND} has no plain Breaker`);
}

const d = (f: BossFixture) => looseDrumOwn(f.state.boss!);
const num = (f: BossFixture, name: string) => f.data.number(name as Parameters<BossFixture['data']['number']>[0]);
const long = (f: BossFixture) => num(f, 'titan.drum_long_L');
const across = (f: BossFixture) => num(f, 'titan.drum_across_L');
const half = (f: BossFixture) => across(f) / HALF;
const knight = (f: BossFixture) => num(f, 'rider_body_radius_L');
/** One tick's roll of the drum, and one tick's ride of the knight, in L. */
const stride = (f: BossFixture) => num(f, 'titan.drum_roll_speed_L_s') / f.data.stepHz;
const ride = (f: BossFixture) => num(f, 'knight_ride_speed_L_s') / f.data.stepHz;
/** From the Titan's middle to the middle of the Smash's ring (card B2). */
const reach = (f: BossFixture) => num(f, 'enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
const middle = (f: BossFixture): Vec => ({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y });

/** The tick the rest before the Smash ends, the Titan and the knight where the test puts them: the Smash locks on it. */
function lockSmash(f: BossFixture, titanAt: Vec, riderAt: Vec): { x: number; y: number; r: number } {
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Smash');
  const b = bossBody(f);
  b.pos = { ...titanAt };
  b.prev = { ...titanAt };
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
  const mark = hazard(f).shape;
  if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
  return { x: mark.x, y: mark.y, r: mark.r };
}

/**
 * A Smash from a place off the ring's middle, the knight at a bearing from the Titan, played to the first
 * tick of its recovery. Gives where the Titan stood, the Landing ring, and the Titan's line as a step of 1.
 */
function smashed(f: BossFixture, off: Vec, bearing: number): { titanAt: Vec; landing: { x: number; y: number; r: number }; line: Vec } {
  const c = middle(f);
  const titanAt = { x: c.x + off.x, y: c.y + off.y };
  const landing = lockSmash(f, titanAt, { x: titanAt.x + Math.cos(bearing) * reach(f), y: titanAt.y + Math.sin(bearing) * reach(f) });
  const far = Math.hypot(landing.x - titanAt.x, landing.y - titanAt.y);
  expect(d(f).drums).toHaveLength(0);
  untilPhase(f, 'recovery', 'smash');
  return { titanAt, landing, line: { x: (landing.x - titanAt.x) / far, y: (landing.y - titanAt.y) / far } };
}

/** The one drum on the floor. */
function drum(f: BossFixture): Drum {
  expect(d(f).drums).toHaveLength(1);
  return d(f).drums[0]!;
}

/** The middles of a drum's two round ends, by the settings alone: along its long axis, square to its roll. */
function ends(f: BossFixture, at: Vec, rollsX: boolean): [Vec, Vec] {
  const tip = (long(f) - across(f)) / HALF;
  return rollsX ? [{ x: at.x, y: at.y - tip }, { x: at.x, y: at.y + tip }] : [{ x: at.x - tip, y: at.y }, { x: at.x + tip, y: at.y }];
}

/**
 * The Titan out of a drum's way: by the wall, on the ring's diameter square to the drum's roll line, on the
 * side of the ring's middle the line does not lie on. Set anew on every tick of a roll (the Titan walks).
 */
function titanAway(f: BossFixture, dr: { x: number; y: number; rollsX: boolean }): void {
  const c = middle(f);
  const b = bossBody(f);
  const out = f.state.boss!.ring!.r - b.radius - across(f);
  b.pos = dr.rollsX ? { x: c.x, y: c.y + (dr.y > c.y ? -out : out) } : { x: c.x + (dr.x > c.x ? -out : out), y: c.y };
  b.prev = { ...b.pos };
}

/** Ride on to a tick, the Titan held out of the drum's way on each. */
function roll(f: BossFixture, dr: Drum, stop: () => boolean, what: string): void {
  const line = { x: dr.x, y: dr.y, rollsX: dr.rollsX };
  until(f, () => {
    titanAway(f, line);
    return stop();
  }, what);
}

/** The side of a drum to push it from so that it rolls toward the ring's middle: the side away from it. */
function outside(f: BossFixture, dr: Drum): 1 | -1 {
  const c = middle(f);
  return (dr.rollsX ? dr.x > c.x : dr.y > c.y) ? 1 : -1;
}

/** The knight against a side of the drum, steering into it: on the next tick it is pushed away from him. */
function push(f: BossFixture, dr: Drum, from: 1 | -1, lean = 1, gap = 0): void {
  const reachOf = half(f) + knight(f) + gap;
  if (dr.rollsX) {
    rideTo(f, { x: dr.x + from * reachOf, y: dr.y });
    f.state.rider.steer = { x: -from * lean, y: 0 };
  } else {
    rideTo(f, { x: dr.x, y: dr.y + from * reachOf });
    f.state.rider.steer = { x: 0, y: -from * lean };
  }
  tick(f);
}

/** The places and bearings of the tests: the Titan off the ring's middle both ways, its line between the compass points. */
const OFF = (f: BossFixture): Vec => ({ x: -f.state.boss!.ring!.r / EIGHTH, y: f.state.boss!.ring!.r / TENTH });
/** Nearer east than south, nearer south than east, nearer west than north, nearer north than west. */
const BEARINGS: readonly (readonly [number, boolean])[] = [[QUARTER / THIRD, true], [(QUARTER * 2) / THIRD, false], [-Math.PI + QUARTER / THIRD, true], [-QUARTER - QUARTER / THIRD, false]];

describe('Loose Drum, a ring off the floor\'s origin and a Titan off its middle: where the drum comes to lie (l.56)', () => {
  it('its middle lies on the Landing ring\'s edge, straight on from the Titan through the ring\'s middle, on every line between the compass points', () => {
    for (const [bearing, rollsX] of BEARINGS) {
      const f = titan();
      const { landing, line } = smashed(f, OFF(f), bearing);
      const dr = drum(f);
      const want = { x: landing.x + line.x * landing.r, y: landing.y + line.y * landing.r };
      // The stage is what it is said to be: the place is inside the ring of light by the drum's half length.
      const c = middle(f);
      expect(Math.hypot(want.x - c.x, want.y - c.y) + long(f) / HALF).toBeLessThan(f.state.boss!.ring!.r);
      near(dr.x, want.x, `bearing ${bearing}`);
      near(dr.y, want.y, `bearing ${bearing}`);
      expect(dr.rollsX, `bearing ${bearing}`).toBe(rollsX);
    }
  });

  it('a drum whose far edge lies past the ring of light is drawn straight toward the ring\'s middle until its whole length is inside', () => {
    for (const turn of [QUARTER / THIRD, QUARTER + QUARTER / THIRD, -QUARTER / THIRD, -QUARTER - QUARTER / THIRD]) {
      const f = titan();
      const ring = f.state.boss!.ring!;
      const b = bossBody(f);
      // The Titan by the wall, at a turn from east; the knight beyond it, a third of a quarter turn on.
      const out = ring.r - b.radius - reach(f) / HALF;
      const { landing, line } = smashed(f, { x: Math.cos(turn) * out, y: Math.sin(turn) * out }, turn + QUARTER / THIRD);
      const edge = { x: landing.x + line.x * landing.r, y: landing.y + line.y * landing.r };
      const away = Math.hypot(edge.x - ring.x, edge.y - ring.y);
      const inside = ring.r - long(f) / HALF;
      // The stage is what it is said to be: the far edge is past the place the drum may lie at.
      expect(away).toBeGreaterThan(inside + NEAR);
      const dr = drum(f);
      near(dr.x, ring.x + ((edge.x - ring.x) / away) * inside, `turn ${turn}`);
      near(dr.y, ring.y + ((edge.y - ring.y) / away) * inside, `turn ${turn}`);
    }
  });
});

describe('Loose Drum, off the ring\'s middle: the push and the roll, both axes (l.57, l.59)', () => {
  it('pushed from either side it rolls away from the knight along its own axis, one stride a tick, and keeps its place across it', () => {
    for (const [bearing, rollsX] of BEARINGS) {
      for (const from of WAYS) {
        const f = titan();
        smashed(f, OFF(f), bearing);
        const dr = drum(f);
        expect(dr.rollsX).toBe(rollsX);
        const at = { x: dr.x, y: dr.y };
        titanAway(f, dr);
        push(f, dr, from);
        expect(dr.way, `bearing ${bearing}, from ${from}`).toBe(-from);
        expect(dr.solid).toBeUndefined();
        near(dr.x, at.x);
        near(dr.y, at.y);
        const ticks = QUARTERS;
        for (let i = 0; i < ticks; i++) {
          titanAway(f, { x: at.x, y: at.y, rollsX });
          tick(f);
        }
        expect(d(f).drums, `bearing ${bearing}, from ${from}`).toHaveLength(1);
        near(dr.x, rollsX ? at.x - from * stride(f) * ticks : at.x, `bearing ${bearing}, from ${from}`);
        near(dr.y, rollsX ? at.y : at.y - from * stride(f) * ticks, `bearing ${bearing}, from ${from}`);
      }
    }
  });

  it('the measure of riding into it is the knight\'s ride speed, not how far the stick leans: a stick half over pushes it from half a tick\'s ride off, and no stick pushes it from a tick\'s ride and more', () => {
    for (const [bearing] of BEARINGS) {
      const f = titan();
      smashed(f, OFF(f), bearing);
      const dr = drum(f);
      titanAway(f, dr);
      // More than a tick's ride off, the stick full over: no push.
      push(f, dr, 1, 1, ride(f) + NEAR);
      expect(dr.way, `bearing ${bearing}`).toBe(0);
      // Half a tick's ride off, the stick half over: pushed.
      push(f, dr, 1, 1 / HALF, ride(f) / HALF);
      expect(dr.way, `bearing ${bearing}`).toBe(-1);
    }
  });
});

describe('Loose Drum, off the ring\'s middle: what breaks a rolling drum (l.57; the PICK of the source at l.194)', () => {
  /** How far the farther of a drum's two ends reaches from the ring's middle. */
  const farEnd = (f: BossFixture, at: Vec, rollsX: boolean): number => Math.max(...ends(f, at, rollsX).map((e) => Math.hypot(e.x - middle(f).x, e.y - middle(f).y))) + half(f);

  it('the ring of light: it breaks on the tick the farther of its two ends reaches the wall, and had not reached it the tick before', () => {
    let alone = 0;
    for (const [bearing, rollsX] of BEARINGS) {
      for (const from of WAYS) {
        const f = titan();
        smashed(f, OFF(f), bearing);
        const dr = drum(f);
        titanAway(f, dr);
        push(f, dr, from);
        expect(dr.way).toBe(-from);
        roll(f, dr, () => d(f).drums.length === 0, 'the drum breaks');
        const what = `bearing ${bearing}, from ${from}`;
        expect(d(f).brokeOn, what).toBe('ring');
        expect(d(f).brokeAt, what).toBe(f.state.clock.tick);
        const broke = { x: d(f).brokeX, y: d(f).brokeY };
        const before = rollsX ? { x: broke.x + from * stride(f), y: broke.y } : { x: broke.x, y: broke.y + from * stride(f) };
        expect(farEnd(f, broke, rollsX), what).toBeGreaterThanOrEqual(f.state.boss!.ring!.r);
        expect(farEnd(f, before, rollsX), what).toBeLessThan(f.state.boss!.ring!.r);
        // Where it broke, its nearer end was short of the wall by a stride and more: the farther end alone broke it.
        const nearEnd = Math.min(...ends(f, broke, rollsX).map((e) => Math.hypot(e.x - middle(f).x, e.y - middle(f).y))) + half(f);
        if (nearEnd + stride(f) < f.state.boss!.ring!.r) alone += 1;
        expect(d(f).hit).toBe(false);
      }
    }
    // The stage is what it is said to be: on some of these rolls the two ends are not level at the wall.
    expect(alone).toBeGreaterThan(BEARINGS.length);
  });

  it('a small pillar in the way of one of its two ends alone, either end: it breaks on it, on the tick it meets it', () => {
    for (const [bearing, rollsX] of BEARINGS) {
      for (const side of WAYS) {
        const f = titan();
        smashed(f, OFF(f), bearing);
        const dr = drum(f);
        titanAway(f, dr);
        const from = outside(f, dr);
        // Ahead of the drum by three of its widths, level with the tip of one end: half as wide as the drum's half width.
        const ahead = -from * across(f) * THIRD;
        const tip = side * (long(f) / HALF);
        const at = rollsX ? { x: dr.x + ahead, y: dr.y + tip } : { x: dr.x + tip, y: dr.y + ahead };
        const pillar: Solid = { id: 1, class: 'pillar', shape: { kind: 'circle', x: at.x, y: at.y, r: half(f) / HALF } };
        f.state.field.solids = [pillar];
        // The stage is what it is said to be: the pillar stands clear of the drum's other end's whole way.
        const other = ends(f, dr, rollsX)[side > 0 ? 0 : 1]!;
        expect(Math.abs(rollsX ? other.y - at.y : other.x - at.x)).toBeGreaterThan(half(f) + half(f) / HALF + NEAR);
        push(f, dr, from);
        expect(dr.way).toBe(-from);
        roll(f, dr, () => d(f).drums.length === 0, 'the drum breaks');
        const what = `bearing ${bearing}, end ${side}`;
        expect(d(f).brokeOn, what).toBe('solid');
        expect(d(f).brokeAt, what).toBe(f.state.clock.tick);
        // It met the pillar on this tick and had not the tick before: by its nearer end, a round body.
        const met = (x: number, y: number): number => Math.min(...ends(f, { x, y }, rollsX).map((e) => Math.hypot(e.x - at.x, e.y - at.y))) - half(f) - half(f) / HALF;
        expect(met(d(f).brokeX, d(f).brokeY), what).toBeLessThanOrEqual(0);
        expect(rollsX ? met(d(f).brokeX + from * stride(f), d(f).brokeY) : met(d(f).brokeX, d(f).brokeY + from * stride(f)), what).toBeGreaterThan(0);
        expect(f.state.field.solids).toEqual([pillar]);
        expect(d(f).hit).toBe(false);
      }
    }
  });

  it('a body that is gone lies in its way: the drum rolls on through it, to the ring of light', () => {
    for (const [bearing, rollsX] of BEARINGS) {
      const f = titan();
      smashed(f, OFF(f), bearing);
      const dr = drum(f);
      titanAway(f, dr);
      const from = outside(f, dr);
      const ahead = -from * across(f) * THIRD;
      const other = body(f, rollsX ? { x: dr.x + ahead, y: dr.y } : { x: dr.x, y: dr.y + ahead });
      other.gone = true;
      push(f, dr, from);
      let met = false;
      roll(f, dr, () => {
        if (d(f).drums.length > 0 && solidGap({ kind: 'circle', x: other.pos.x, y: other.pos.y, r: other.radius }, dr.x, dr.y, half(f)) < 0) met = true;
        return d(f).drums.length === 0;
      }, 'the drum breaks');
      // The stage is what it is said to be: the rolling drum lay over the body's place on some tick.
      expect(met, `bearing ${bearing}`).toBe(true);
      expect(d(f).brokeOn, `bearing ${bearing}`).toBe('ring');
    }
  });
});

describe('Loose Drum: the guards of its seams, asked by hand', () => {
  /** The Smash told, off the ring's middle; the seams are asked as the frame asks them. */
  function told(f: BossFixture): void {
    const c = middle(f);
    const off = OFF(f);
    const titanAt = { x: c.x + off.x, y: c.y + off.y };
    lockSmash(f, titanAt, { x: titanAt.x + reach(f), y: titanAt.y });
    expect(d(f).armed).toBe(true);
  }
  const relock = (f: BossFixture, shape: unknown): void => SIGN.seams.locked!(f.state, f.ctx, f.state.boss!, bossBody(f), own(f) as never, { ...hazard(f), shape } as never);

  it('a Landing ring that lies on the Titan\'s own middle has no line: no drum comes off the Smash', () => {
    const f = titan();
    told(f);
    const b = bossBody(f);
    // HAND-SET: the frame's own word of the lock, with a ring no Smash of the kit locks.
    relock(f, { kind: 'circle', x: b.pos.x, y: b.pos.y, r: hazard(f).shape.kind === 'circle' ? (hazard(f).shape as { r: number }).r : 0 });
    expect(d(f).armed).toBe(false);
    untilPhase(f, 'recovery', 'smash');
    expect(d(f).drums).toHaveLength(0);
    expect(f.state.field.barriers ?? []).toHaveLength(0);
  });

  it('a Smash whose mark is no ring arms no drum', () => {
    const f = titan();
    told(f);
    const b = bossBody(f);
    // HAND-SET: a mark of another shape, away from the Titan.
    relock(f, { kind: 'box', x: b.pos.x + reach(f), y: b.pos.y, hx: 1, hy: 0, w: 1 });
    expect(d(f).armed).toBe(false);
    untilPhase(f, 'recovery', 'smash');
    expect(d(f).drums).toHaveLength(0);
  });

  it('a field that lays no barrier holds no drum, on the tick the Smash ends and after', () => {
    const f = titan();
    told(f);
    // HAND-SET: a field that answers nothing to the raise.
    (f.ctx.modules.field as { raise?: unknown }).raise = () => undefined;
    untilPhase(f, 'recovery', 'smash');
    expect(d(f).drums).toHaveLength(0);
    tick(f);
    expect(d(f).drums).toHaveLength(0);
  });

  it('as the fight ends: a lying drum in its time is taken off the field by its number; one whose time ends on that tick and one that rolls are not asked for', () => {
    const lowered = (f: BossFixture): unknown[] => {
      const asked: unknown[] = [];
      (f.ctx.modules.field as { lower?: unknown }).lower = (_s: unknown, _c: unknown, id: unknown) => {
        asked.push(id);
      };
      SIGN.seams.over!(f.state, f.ctx, f.state.boss!);
      expect(d(f).drums).toHaveLength(0);
      return asked;
    };
    // Lying, in its time.
    const lying = titan();
    smashed(lying, OFF(lying), 0);
    const solid = drum(lying).solid;
    expect(solid).toBeDefined();
    expect(lowered(lying)).toEqual([solid]);
    // HAND-SET: lying, its time ending on this very tick (the field ends it itself).
    const ending = titan();
    smashed(ending, OFF(ending), 0);
    drum(ending).until = ending.state.clock.tick;
    expect(lowered(ending)).toEqual([]);
    // Rolling: it holds no barrier.
    const rolling = titan();
    smashed(rolling, OFF(rolling), 0);
    const dr = drum(rolling);
    titanAway(rolling, dr);
    push(rolling, dr, 1);
    expect(dr.way).toBe(-1);
    expect(lowered(rolling)).toEqual([]);
  });
});
