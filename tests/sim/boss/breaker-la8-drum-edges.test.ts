// Loose Drum (game-plan/boss-cards/LA8-dawnreach-terrace.md l.55 to l.60): the edges of its rule that
// tests/sim/boss/breaker-la8.test.ts did not hold. A sweep of single changed lines (the lead's sb33 of
// Dec 10, 2026) left changes of src/sim/boss/breaker-la8.ts with no test red:
//   - every drum ridden lay on one of the floor's two axes through the ring's middle, the Titan on that
//     middle: a drum off both, a Titan off the middle, and a drum that rolls north and south pushed, asked
//     nothing (the offsets of a point from the drum, the roll along y, the line of the Titan, the drum drawn
//     in from the ring of light on both axes, the drum's two ends at the ring of light);
//   - what the state holds at the fight's start, and what the last break wrote of its place;
//   - the lock of an attack that is no Smash, of a Smash with no line, of a Smash a second time;
//   - a Titan far ahead of a rolling drum, a body already gone in its way;
//   - a knight who steers by half, one whose middle lies on the drum's own long axis, one pressed into its
//     side who rides along it;
//   - what a Rise again and the fight's end leave of the state.
// The helpers are the ways of tests/sim/boss/breaker-la8.test.ts. Every number of the game is read from the
// data by its name; the shares of the ring a test puts a body at are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { drumShape, looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import type { BreakerNow } from '../../../src/sim/boss/breaker';
import { solidGap } from '../../../src/sim/contract/index';
import type { Barrier, Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, body, bossBody, bossFixture, enter, hazard, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). Its ground: these tests ride a fixture, a second or two the file on a quiet machine,
// and a whole run on two cores has made such files many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const SIGN = looseDrum();
const LAND = SIGN.land;
const QUARTER = Math.PI / 2;
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding. */
const CLOSE = 9;
/** Shares and counts of the test's own: nothing, one, a half, a quarter, a third. */
const NONE = 0;
const ONE = 1;
const HALF = 1 / 2;
const FOURTH = 1 / 4;
const THIRD = 1 / 3;
/** The frame's code names of the Titan's attacks, as it tells a signature of them (breaker.ts, BreakerNow.attack). */
const SMASH = { attack: 'smash' } as BreakerNow;
const CHARGE = { attack: 'charge' } as BreakerNow;

/** The Gold-Seam Titan in its ring, the plain one: the first such fight of the land. */
function titan(): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < NONE) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no plain Breaker`);
}

const d = (f: BossFixture) => looseDrumOwn(f.state.boss!);
const barriers = (f: BossFixture): Barrier[] => f.state.field.barriers ?? [];
const ringOf = (f: BossFixture) => f.state.boss!.ring!;
const unit = (bearing: number): Vec => ({ x: Math.cos(bearing), y: Math.sin(bearing) });
/** From the Titan's middle to the middle of the Smash's ring (card B2). */
const reach = (f: BossFixture): number => f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
const long = (f: BossFixture): number => f.data.number('titan.drum_long_L');
const across = (f: BossFixture): number => f.data.number('titan.drum_across_L');
const half = (f: BossFixture): number => across(f) / 2;
const knight = (f: BossFixture): number => f.data.number('rider_body_radius_L');
/** One tick's roll of the drum, and one tick's ride of the knight, in L. */
const stride = (f: BossFixture): number => f.data.number('titan.drum_roll_speed_L_s') / f.data.stepHz;
const ride = (f: BossFixture): number => f.data.number('knight_ride_speed_L_s') / f.data.stepHz;

/** The Smash's tell begun with the Titan at a place and the rider on the middle of its Landing ring, at a bearing from the Titan. Gives the mark. */
function locked(f: BossFixture, titanAt: Vec, bearing: number): Hazard {
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= ONE, 'the last tick of the rest before the Smash');
  const b = bossBody(f);
  b.pos = { ...titanAt };
  b.prev = { ...titanAt };
  const u = unit(bearing);
  rideTo(f, { x: titanAt.x + u.x * reach(f), y: titanAt.y + u.y * reach(f) });
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
  const mark = hazard(f);
  if (mark.shape.kind !== 'circle') throw new Error('the Smash has no ring');
  return mark;
}
/** That Smash played to the first tick of its recovery. Gives its Landing ring and the one drum it left. */
function smashed(f: BossFixture, titanAt: Vec = { x: ringOf(f).x, y: ringOf(f).y }, bearing = NONE): { landing: { x: number; y: number; r: number }; dr: Drum } {
  const shape = locked(f, titanAt, bearing).shape;
  if (shape.kind !== 'circle') throw new Error('the Smash has no ring');
  const landing = { x: shape.x, y: shape.y, r: shape.r };
  untilPhase(f, 'recovery', 'smash');
  expect(d(f).drums).toHaveLength(ONE);
  return { landing, dr: d(f).drums[NONE]! };
}
/** The drum's two ends and its roundness, by the card's two measures: the test's own reading of its body. */
function ends(f: BossFixture, at: Vec, rollsX: boolean): { a: Vec; b: Vec; r: number } {
  const spine = (long(f) - across(f)) / 2;
  return rollsX
    ? { a: { x: at.x, y: at.y - spine }, b: { x: at.x, y: at.y + spine }, r: half(f) }
    : { a: { x: at.x - spine, y: at.y }, b: { x: at.x + spine, y: at.y }, r: half(f) };
}
/** How far the drum's farthest point lies from the middle of the ring of light. */
function farOf(f: BossFixture, at: Vec, rollsX: boolean): number {
  const ring = ringOf(f);
  const e = ends(f, at, rollsX);
  return Math.max(Math.hypot(e.a.x - ring.x, e.a.y - ring.y), Math.hypot(e.b.x - ring.x, e.b.y - ring.y)) + e.r;
}
/** The Titan held where it stands, out of every drum's way, while a drum rolls: to the tick no drum is left. */
function rolled(f: BossFixture, hold: Vec): void {
  const b = bossBody(f);
  until(f, () => {
    b.pos = { ...hold };
    b.prev = { ...hold };
    return d(f).drums.length === NONE;
  }, 'the drum breaks');
}

describe('Loose Drum: a drum off the floor\'s axes through the ring\'s middle (LA8 l.56, l.57)', () => {
  it.each([[ONE], [-ONE]] as const)('a Titan a quarter of the ring off its middle (%d) that looked east: its drum lies off the axis, shows its line to a knight at its side, is pushed east by him, and breaks on the ring of light as its farther end reaches it', (side) => {
    const f = titan();
    const ring = ringOf(f);
    const titanAt = { x: ring.x, y: ring.y + side * ring.r * FOURTH };
    const { landing, dr } = smashed(f, titanAt);
    expect(dr.x).toBeCloseTo(landing.x + landing.r, CLOSE);
    expect(dr.y).toBeCloseTo(titanAt.y, CLOSE);
    expect(dr.rollsX).toBe(true);
    const shape = barriers(f)[NONE]!.shape;
    if (shape.kind !== 'capsule') throw new Error('the drum is no capsule');
    expect(shape.hx).toBeCloseTo(NONE, CLOSE);
    expect(Math.abs(shape.hy)).toBeCloseTo((long(f) - across(f)) / 2, CLOSE);
    // The line: a knight within the card's distance of its west side.
    const within = f.data.number('titan.drum_line_within_L');
    rideTo(f, { x: dr.x - half(f) - within + stride(f), y: dr.y });
    tick(f);
    expect(dr.shown).toBe(true);
    expect(dr.way).toBe(NONE);
    // The push, from the Titan's side of it: it rolls east, away from him.
    const from = dr.x;
    rideTo(f, { x: dr.x - half(f) - knight(f), y: dr.y });
    f.state.rider.steer = { x: ONE, y: NONE };
    tick(f);
    expect(dr.way).toBe(ONE);
    expect(dr.x).toBe(from);
    tick(f);
    expect(dr.x).toBeCloseTo(from + stride(f), CLOSE);
    expect(dr.y).toBeCloseTo(titanAt.y, CLOSE);
    rolled(f, titanAt);
    expect(d(f).brokeOn).toBe('ring');
    expect(d(f).brokeAt).toBe(f.state.clock.tick);
    // Where it broke: the drum's own last place, both ways.
    expect(d(f).brokeX).toBe(dr.x);
    expect(d(f).brokeY).toBe(dr.y);
    // Its farther end (the one on the Titan's side of the axis) reached the ring of light on this tick and
    // had not the tick before; its nearer end has not reached it yet.
    expect(farOf(f, { x: dr.x, y: dr.y }, true)).toBeGreaterThanOrEqual(ring.r);
    expect(farOf(f, { x: dr.x - stride(f), y: dr.y }, true)).toBeLessThan(ring.r);
    const e = ends(f, dr, true);
    const near = Math.min(Math.hypot(e.a.x - ring.x, e.a.y - ring.y), Math.hypot(e.b.x - ring.x, e.b.y - ring.y)) + e.r;
    expect(near).toBeLessThan(ring.r);
  });

  it.each([[ONE], [-ONE]] as const)('a Titan a quarter of the ring off its middle (%d) that looked south: its drum lies with its long axis east and west, is pushed south by a knight north of it, rolls down y, and breaks on the ring of light as its farther end reaches it', (side) => {
    const f = titan();
    const ring = ringOf(f);
    const titanAt = { x: ring.x + side * ring.r * FOURTH, y: ring.y };
    const { landing, dr } = smashed(f, titanAt, QUARTER);
    expect(dr.x).toBeCloseTo(titanAt.x, CLOSE);
    expect(dr.y).toBeCloseTo(landing.y + landing.r, CLOSE);
    expect(dr.rollsX).toBe(false);
    const shape = barriers(f)[NONE]!.shape;
    if (shape.kind !== 'capsule') throw new Error('the drum is no capsule');
    expect(shape.hy).toBeCloseTo(NONE, CLOSE);
    expect(Math.abs(shape.hx)).toBeCloseTo((long(f) - across(f)) / 2, CLOSE);
    // A knight north of it, a tick's roll short of touching, who steers at it: not yet. Touching: pushed.
    const from = dr.y;
    rideTo(f, { x: dr.x, y: dr.y - half(f) - knight(f) - ride(f) - stride(f) });
    f.state.rider.steer = { x: NONE, y: ONE };
    tick(f);
    expect(dr.way).toBe(NONE);
    expect(dr.shown).toBe(true);
    rideTo(f, { x: dr.x, y: dr.y - half(f) - knight(f) });
    tick(f);
    expect(dr.way).toBe(ONE);
    expect(barriers(f)).toHaveLength(NONE);
    tick(f);
    expect(dr.y).toBeCloseTo(from + stride(f), CLOSE);
    expect(dr.x).toBeCloseTo(titanAt.x, CLOSE);
    rolled(f, titanAt);
    expect(d(f).brokeOn).toBe('ring');
    expect(d(f).brokeX).toBe(dr.x);
    expect(d(f).brokeY).toBe(dr.y);
    expect(farOf(f, { x: dr.x, y: dr.y }, false)).toBeGreaterThanOrEqual(ring.r);
    expect(farOf(f, { x: dr.x, y: dr.y - stride(f) }, false)).toBeLessThan(ring.r);
    const e = ends(f, dr, false);
    const near = Math.min(Math.hypot(e.a.x - ring.x, e.a.y - ring.y), Math.hypot(e.b.x - ring.x, e.b.y - ring.y)) + e.r;
    expect(near).toBeLessThan(ring.r);
  });

  it('a drum that rolls north and south, pushed from the south, rolls north: up y', () => {
    const f = titan();
    const ring = ringOf(f);
    const titanAt = { x: ring.x + ring.r * FOURTH, y: ring.y };
    const { dr } = smashed(f, titanAt, QUARTER);
    const from = dr.y;
    rideTo(f, { x: dr.x, y: dr.y + half(f) + knight(f) });
    f.state.rider.steer = { x: NONE, y: -ONE };
    tick(f);
    expect(dr.way).toBe(-ONE);
    // The Titan held out of its way for the one tick.
    const b = bossBody(f);
    b.pos = { x: ring.x - ring.r * FOURTH, y: ring.y };
    b.prev = { ...b.pos };
    tick(f);
    expect(dr.y).toBeCloseTo(from - stride(f), CLOSE);
  });

  it('the Titan\'s line is from the Titan to the Landing ring, wherever the Titan stands: a Titan off the ring\'s middle on both axes that looked a third of a quarter turn off east leaves its drum on that line, at the Landing ring\'s far edge', () => {
    const f = titan();
    const ring = ringOf(f);
    const bearing = QUARTER * THIRD;
    const titanAt = { x: ring.x - ring.r * FOURTH, y: ring.y + ring.r * FOURTH };
    const { landing, dr } = smashed(f, titanAt, bearing);
    const u = unit(bearing);
    expect(landing.x).toBeCloseTo(titanAt.x + u.x * reach(f), CLOSE);
    expect(landing.y).toBeCloseTo(titanAt.y + u.y * reach(f), CLOSE);
    expect(dr.x).toBeCloseTo(landing.x + u.x * landing.r, CLOSE);
    expect(dr.y).toBeCloseTo(landing.y + u.y * landing.r, CLOSE);
    expect(dr.rollsX).toBe(true);
  });

  it('a drum whose far edge lies past the ring of light, on a line askew of both axes, is drawn straight toward the ring\'s middle on both', () => {
    const f = titan();
    const ring = ringOf(f);
    const bearing = QUARTER * THIRD;
    const u = unit(bearing);
    const away = ring.r - bossBody(f).radius - reach(f);
    const mark = locked(f, { x: ring.x + u.x * away, y: ring.y + u.y * away }, bearing).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    expect(Math.hypot(mark.x + u.x * mark.r - ring.x, mark.y + u.y * mark.r - ring.y)).toBeGreaterThan(ring.r);
    untilPhase(f, 'recovery', 'smash');
    expect(d(f).drums).toHaveLength(ONE);
    const dr = d(f).drums[NONE]!;
    const inside = ring.r - long(f) / 2;
    expect(dr.x).toBeCloseTo(ring.x + u.x * inside, CLOSE);
    expect(dr.y).toBeCloseTo(ring.y + u.y * inside, CLOSE);
  });
});

describe('Loose Drum: what its state holds', () => {
  it('at the fight\'s start: not armed, no ring, no line, no drum, no stagger owed, and no break yet', () => {
    const f = titan();
    SIGN.seams.begin!(f.state, f.ctx, f.state.boss!, bossBody(f));
    const { brokeAt, ...rest } = d(f);
    expect(rest).toEqual({ armed: false, x: NONE, y: NONE, r: NONE, line: NONE, drums: [], hit: false, brokeX: NONE, brokeY: NONE, brokeOn: '' });
    // No tick of the clock: before the first break.
    expect(brokeAt).toBeLessThan(NONE);
  });

  it('the lock of a Smash arms it with that Smash\'s ring and line; the lock of another attack, of a Smash whose mark is no ring, or of a Smash whose ring lies on the Titan\'s own middle (stages of the test) disarms it, and its end then leaves no drum', () => {
    const f = titan();
    // The Charge's own mark, kept: a lane, no ring.
    until(f, () => own(f).phase === 'tell' && own(f).attack === 'charge', 'the first Charge is told');
    const lane = hazard(f);
    expect(lane.shape.kind).not.toBe('circle');
    const ring = ringOf(f);
    const titanAt = { x: ring.x + ring.r * FOURTH, y: ring.y - ring.r * FOURTH };
    const mark = locked(f, titanAt, NONE);
    const smash = mark.shape;
    if (smash.kind !== 'circle') throw new Error('the Smash has no ring');
    const b = bossBody(f);
    const fight = f.state.boss!;
    const armed = () => {
      SIGN.seams.locked!(f.state, f.ctx, fight, b, SMASH, mark);
      expect(d(f)).toMatchObject({ armed: true, x: smash.x, y: smash.y, r: smash.r });
      expect(d(f).line).toBeCloseTo(NONE, CLOSE);
    };
    expect(d(f).armed).toBe(true);
    armed();
    SIGN.seams.locked!(f.state, f.ctx, fight, b, CHARGE, mark);
    expect(d(f).armed).toBe(false);
    armed();
    SIGN.seams.locked!(f.state, f.ctx, fight, b, SMASH, { ...mark, shape: lane.shape });
    expect(d(f).armed).toBe(false);
    armed();
    SIGN.seams.locked!(f.state, f.ctx, fight, b, SMASH, { ...mark, shape: { ...smash, x: b.pos.x, y: b.pos.y } });
    expect(d(f).armed).toBe(false);
    // Not armed: the end of a Smash leaves no drum.
    SIGN.seams.struck!(f.state, f.ctx, fight, b, SMASH, 'recovery');
    expect(d(f).drums).toHaveLength(NONE);
    expect(barriers(f)).toHaveLength(NONE);
    // A ring half a length from the Titan's middle has its line: armed.
    SIGN.seams.locked!(f.state, f.ctx, fight, b, SMASH, { ...mark, shape: { ...smash, x: b.pos.x + HALF, y: b.pos.y } });
    expect(d(f)).toMatchObject({ armed: true, x: b.pos.x + HALF, y: b.pos.y });
    expect(d(f).line).toBeCloseTo(NONE, CLOSE);
  });

  it('the end of a Smash disarms it: asked a second time (a stage of the test) it leaves no second drum', () => {
    const f = titan();
    smashed(f);
    expect(d(f).armed).toBe(false);
    SIGN.seams.struck!(f.state, f.ctx, f.state.boss!, bossBody(f), SMASH, 'recovery');
    expect(d(f).drums).toHaveLength(ONE);
    expect(barriers(f)).toHaveLength(ONE);
  });

  it('a Rise again leaves the drums and drops what was armed and a stagger not yet taken; the fight\'s end takes the drums too (the armed Smash and the stagger owed are stages of the test)', () => {
    const f = titan();
    smashed(f);
    const fight = f.state.boss!;
    d(f).armed = true;
    d(f).hit = true;
    SIGN.seams.rose!(f.state, f.ctx, fight, bossBody(f));
    expect(d(f)).toMatchObject({ armed: false, hit: false });
    expect(d(f).drums).toHaveLength(ONE);
    expect(barriers(f)).toHaveLength(ONE);
    d(f).armed = true;
    d(f).hit = true;
    SIGN.seams.over!(f.state, f.ctx, fight);
    expect(d(f)).toMatchObject({ armed: false, hit: false, drums: [] });
    expect(barriers(f)).toHaveLength(NONE);
  });
});

describe('Loose Drum: what a rolling drum breaks on (LA8 l.57)', () => {
  /** The drum of a Titan on the ring's middle that looked east, pushed west by a knight east of it. */
  function west(f: BossFixture): Drum {
    const { dr } = smashed(f);
    rideTo(f, { x: dr.x + half(f) + knight(f), y: dr.y });
    f.state.rider.steer = { x: -ONE, y: NONE };
    tick(f);
    expect(dr.way).toBe(-ONE);
    return dr;
  }

  it('a Titan a drum\'s length ahead of it: the drum rolls on until it touches the Titan, and breaks on that tick, not before', () => {
    const f = titan();
    const dr = west(f);
    const b = bossBody(f);
    const hold = { x: dr.x - half(f) - b.radius - long(f), y: dr.y };
    expect(long(f)).toBeGreaterThan(stride(f) + stride(f));
    rolled(f, hold);
    expect(d(f).brokeOn).toBe('titan');
    const gap = (x: number) => solidGap(drumShape(f.ctx, { x, y: dr.y, rollsX: true }), hold.x, hold.y, b.radius);
    expect(gap(d(f).brokeX)).toBeLessThanOrEqual(NONE);
    expect(gap(d(f).brokeX + stride(f))).toBeGreaterThan(NONE);
  });

  it('a body already gone that lies in its way (a stage of the test) does not break it: it rolls on to the next', () => {
    const f = titan();
    const ring = ringOf(f);
    const dr = west(f);
    const gone = body(f, { x: dr.x - across(f) - across(f), y: dr.y });
    gone.gone = true;
    const live = body(f, { x: gone.pos.x - across(f) - across(f), y: dr.y });
    rolled(f, { x: ring.x, y: ring.y - ring.r * HALF });
    expect(d(f).brokeOn).toBe('body');
    expect(solidGap(drumShape(f.ctx, { x: d(f).brokeX, y: d(f).brokeY, rollsX: true }), live.pos.x, live.pos.y, live.radius)).toBeLessThanOrEqual(NONE);
    // It went over the place of the one that was gone.
    expect(d(f).brokeX).toBeLessThan(gone.pos.x);
    expect(live.gone).toBe(false);
  });
});

describe('Loose Drum: the push (LA8 l.57, l.59)', () => {
  it('a knight who steers by half: the look ahead is one tick\'s ride at his full speed along his steering, so half a tick\'s ride from its side he pushes it', () => {
    const f = titan();
    const { dr } = smashed(f);
    rideTo(f, { x: dr.x + half(f) + knight(f) + ride(f) * HALF, y: dr.y });
    f.state.rider.steer = { x: -HALF, y: NONE };
    tick(f);
    expect(dr.way).toBe(-ONE);
  });

  it('a knight whose middle lies on the drum\'s own long axis (a stage of the test) is at neither side of it: he pushes nothing', () => {
    const f = titan();
    const { dr } = smashed(f);
    for (const way of [ONE, -ONE]) {
      rideTo(f, { x: dr.x, y: dr.y });
      f.state.rider.steer = { x: way, y: NONE };
      tick(f);
      expect(dr.way).toBe(NONE);
      expect(barriers(f)).toHaveLength(ONE);
    }
  });

  it('a knight pressed a hair into its side (a stage of the test) who rides along it pushes nothing', () => {
    const f = titan();
    const { dr } = smashed(f);
    for (const way of [ONE, -ONE]) {
      rideTo(f, { x: dr.x + half(f) + knight(f) - NEAR, y: dr.y });
      f.state.rider.steer = { x: NONE, y: way };
      tick(f);
      expect(dr.way).toBe(NONE);
      expect(barriers(f)).toHaveLength(ONE);
    }
  });
});

/** A ring of light off the map's middle, of the fixture's own size (a stage of the test: no place of the game). */
const SHIFT: Vec = { x: 41, y: -27 };
/** toBeCloseTo's count of digits for two places a ring's own place apart: the rounding of that far a place. */
const MOVED_CLOSE = 7;

/** The Titan's fight with its ring of light, the Titan and the knight moved as one. */
function moved(by: Vec): BossFixture {
  const f = titan();
  const ring = ringOf(f);
  ring.x += by.x;
  ring.y += by.y;
  const b = bossBody(f);
  b.pos = { x: b.pos.x + by.x, y: b.pos.y + by.y };
  b.prev = { x: b.prev.x + by.x, y: b.prev.y + by.y };
  f.state.rider.pos = { x: f.state.rider.pos.x + by.x, y: f.state.rider.pos.y + by.y };
  f.state.rider.prev = { x: f.state.rider.prev.x + by.x, y: f.state.rider.prev.y + by.y };
  return f;
}

describe('Loose Drum: on a ring of light that does not lie on the map\'s middle (LA8 l.56, l.57)', () => {
  it('a drum whose far edge lies past the ring of light is drawn straight toward that ring\'s own middle', () => {
    const f = moved(SHIFT);
    const ring = ringOf(f);
    const bearing = QUARTER * THIRD;
    const u = unit(bearing);
    const away = ring.r - bossBody(f).radius - reach(f);
    const mark = locked(f, { x: ring.x + u.x * away, y: ring.y + u.y * away }, bearing).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    expect(Math.hypot(mark.x + u.x * mark.r - ring.x, mark.y + u.y * mark.r - ring.y)).toBeGreaterThan(ring.r);
    untilPhase(f, 'recovery', 'smash');
    expect(d(f).drums).toHaveLength(ONE);
    const dr = d(f).drums[NONE]!;
    const inside = ring.r - long(f) / 2;
    expect(dr.x).toBeCloseTo(ring.x + u.x * inside, MOVED_CLOSE);
    expect(dr.y).toBeCloseTo(ring.y + u.y * inside, MOVED_CLOSE);
  });

  it('a drum pushed east breaks on that ring of light on the tick its twin on a ring at the map\'s middle does, as far from its own ring\'s middle', () => {
    const broke = [titan(), moved(SHIFT)].map((f) => {
      const ring = ringOf(f);
      const at = { x: ring.x, y: ring.y + ring.r * FOURTH };
      const { dr } = smashed(f, at);
      rideTo(f, { x: dr.x - half(f) - knight(f), y: dr.y });
      f.state.rider.steer = { x: ONE, y: NONE };
      tick(f);
      expect(dr.way).toBe(ONE);
      const from = f.state.clock.tick;
      rolled(f, at);
      expect(d(f).brokeOn).toBe('ring');
      return { ticks: d(f).brokeAt - from, x: d(f).brokeX - ring.x, y: d(f).brokeY - ring.y };
    });
    expect(broke[ONE]!.ticks).toBe(broke[NONE]!.ticks);
    expect(broke[NONE]!.ticks).toBeGreaterThan(ONE);
    expect(broke[ONE]!.x).toBeCloseTo(broke[NONE]!.x, MOVED_CLOSE);
    expect(broke[ONE]!.y).toBeCloseTo(broke[NONE]!.y, MOVED_CLOSE);
  });
});
