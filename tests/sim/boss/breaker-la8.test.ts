// Loose Drum, the signature of the Gold-Seam Titan, the Breaker of Dawnreach Terrace (land 8):
// game-plan/boss-cards/LA8-dawnreach-terrace.md l.55 to l.60. The drum each Overhead Smash leaves, where and
// how it lies, its roll line, the knight's push, the roll and what breaks it, and the stagger of a Titan it
// strikes. Every expected number is read from the settings or off the kit's own marks.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { LOOSE_DRUM_KEY, drumShape, looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { solidGap } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, body, bossBody, bossFixture, enter, events, hazard, hit, momentOf, moments, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/**
 * How near two lengths must lie to be one: toBeCloseTo's own count of digits after the point (the two differ
 * by less than half of the last of them), which keeps them within the helpers' NEAR of each other. This
 * file gave toBeCloseTo the length NEAR itself until the sweep of Dec 10, 2026 (the lead's sb33): read as a
 * count of digits, it let two lengths half a length apart pass for one. No number of the game.
 */
const CLOSE = 3;

const SIGN = looseDrum();
const LAND = SIGN.land;
const QUARTER = Math.PI / 2;

/** The Gold-Seam Titan in its ring, plain or stronger: the first such fight of the land. */
function titan(strong = false, land = LAND): BossFixture {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${land} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

function d(f: BossFixture) {
  return looseDrumOwn(f.state.boss!);
}

/** T49: the drum's word of the contract's closed list (types.ts, BARRIER_WHATS); tsc holds the name. */
const DRUM: BarrierWhat = 'drum';

function barriers(f: BossFixture): Barrier[] {
  return f.state.field.barriers ?? [];
}

/** From the Titan's middle to the middle of the Smash's ring (card B2). */
function reach(f: BossFixture): number {
  return f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
}

/**
 * The tick the rest before an attack ends, with the Titan and the rider where the test puts them: the
 * attack locks on it, aimed from the one at the other.
 */
function lock(f: BossFixture, after: string, attack: string, titanAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === after && own(f).until - f.state.clock.tick <= 1, `the last tick of the rest before the ${attack}`);
  const b = bossBody(f);
  b.pos = { ...titanAt };
  b.prev = { ...titanAt };
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe(attack);
}

/**
 * The Smash locked with the Titan on the middle of the fight's ring and the rider on the middle of its
 * Landing ring, at a bearing from the Titan; then played to the first tick of its recovery. Gives the
 * Landing ring.
 */
function smashed(f: BossFixture, bearing = 0): { x: number; y: number; r: number } {
  const ring = f.state.boss!.ring!;
  const mid = { x: ring.x, y: ring.y };
  lock(f, 'charge', 'smash', mid, { x: ring.x + Math.cos(bearing) * reach(f), y: ring.y + Math.sin(bearing) * reach(f) });
  const mark = hazard(f).shape;
  if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
  const landing = { x: mark.x, y: mark.y, r: mark.r };
  expect(d(f).drums).toHaveLength(0);
  untilPhase(f, 'recovery', 'smash');
  return landing;
}

/** The one drum on the floor. */
function drum(f: BossFixture): Drum {
  expect(d(f).drums).toHaveLength(1);
  return d(f).drums[0]!;
}

/** Half the drum's width across, and the knight's body: the two a push is measured with. */
function half(f: BossFixture): number {
  return f.data.number('titan.drum_across_L') / 2;
}

function knight(f: BossFixture): number {
  return f.data.number('rider_body_radius_L');
}

/** One tick's roll of the drum, in L. */
function stride(f: BossFixture): number {
  return f.data.number('titan.drum_roll_speed_L_s') / f.data.stepHz;
}

/**
 * The knight against the drum's side that looks away from the Titan (a drum that rolls east and west, the
 * Titan west of it), steering at the drum: the tick after, the drum is pushed west.
 */
function pushWest(f: BossFixture): void {
  const dr = drum(f);
  rideTo(f, { x: dr.x + half(f) + knight(f), y: dr.y });
  f.state.rider.steer = { x: -1, y: 0 };
  tick(f);
  expect(dr.way).toBe(-1);
}

/** The Titan put on the drum's roll line so that the drum, rolling west, strikes it on the next tick but `ticksAway`. */
function titanAhead(f: BossFixture, ticksAway: number): void {
  const dr = drum(f);
  const b = bossBody(f);
  b.pos = { x: dr.x - half(f) - b.radius - stride(f) * (ticksAway + 0.5), y: dr.y };
  b.prev = { ...b.pos };
}

/** The ticks of the stagger (l.57). */
function staggerTicks(f: BossFixture): number {
  return f.ctx.ticks(f.data.number('titan.drum_stagger_open_s'));
}

/** The knight pushes the one drum and it breaks on the Titan, put in its way, on the tick this ends on. */
function strikes(f: BossFixture): number {
  pushWest(f);
  titanAhead(f, 0);
  tick(f);
  expect(d(f).drums).toHaveLength(0);
  expect(d(f).brokeOn).toBe('titan');
  expect(d(f).brokeAt).toBe(f.state.clock.tick);
  return f.state.clock.tick;
}

/** The Titan stands staggered and open, the stagger begun on this tick. */
function staggered(f: BossFixture): void {
  expect(d(f).hit).toBe(false);
  expect(own(f).phase).toBe('earned');
  expect(own(f).sign).toBe('Loose Drum');
  expect(f.state.boss!.pose).toBe('drumStagger');
  expect(f.state.boss!.open).toBe(true);
  expect(own(f).until).toBe(f.state.clock.tick + staggerTicks(f));
}

/**
 * The opening is over on the next tick: the Titan put on the ring's middle and the rider east of it, the
 * loop's first Charge is told on it, and its lane goes live and is run. Gives the lane.
 */
function chargeTold(f: BossFixture, loop: number): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  b.pos = { x: ring.x, y: ring.y };
  b.prev = { ...b.pos };
  rideTo(f, { x: ring.x + ring.r / 2, y: ring.y });
  tick(f);
  expect(f.state.boss!.open).toBe(false);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('charge');
  expect(own(f).loop).toBe(loop);
  const lane = hazard(f);
  expect(lane.phase).toBe('tell');
  expect(lane.tellAt).toBe(f.state.clock.tick);
  untilPhase(f, 'strike', 'charge');
  expect(f.state.clock.tick).toBe(lane.liveAt);
  expect(lane.phase).toBe('live');
}

/** The freeze of the tests: the time a Freeze holds a boss, as the weapons would give it (LR67). */
function freezeTicks(f: BossFixture): number {
  return f.ctx.ticks(f.data.number('status_freeze_s') * f.data.number('boss_freeze_resistance'));
}

describe('Loose Drum: wired (LA8-dawnreach-terrace.md l.55)', () => {
  it('the Breaker of land 8 carries it, and its fight begins with no drum on the floor', () => {
    const sign = breakerSigns().find((s) => s.land === LAND);
    expect(sign?.name).toBe('Loose Drum');
    expect(sign?.key).toBe(LOOSE_DRUM_KEY);
    const f = titan();
    expect(d(f).drums).toHaveLength(0);
    expect(barriers(f)).toHaveLength(0);
  });

  it('the Breaker of another land leaves no drum', () => {
    const f = titan(false, LAND - 1);
    expect(f.state.boss!.own[LOOSE_DRUM_KEY]).toBeUndefined();
  });
});

describe('Loose Drum: the drum each Overhead Smash leaves (l.56)', () => {
  it('as the Smash ends a drum lies at the far edge of the Landing ring, titan.drum_long_L long and titan.drum_across_L across, its long axis across the Titan\'s line, for titan.drum_life_s', () => {
    const f = titan();
    const landing = smashed(f);
    const dr = drum(f);
    // The Titan looked east: the far edge is the ring's east point, and the drum rolls east and west.
    expect(dr.x).toBeCloseTo(landing.x + landing.r, CLOSE);
    expect(dr.y).toBeCloseTo(landing.y, CLOSE);
    expect(dr.rollsX).toBe(true);
    expect(dr.way).toBe(0);
    expect(dr.shown).toBe(false);
    expect(dr.until).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('titan.drum_life_s')));
    // It is the field's barrier: the boss's, solid, passed by who stands in it until he is clear.
    expect(barriers(f)).toHaveLength(1);
    const b = barriers(f)[0]!;
    expect(b.id).toBe(dr.solid);
    // T49: the maker says what it raises (the contract's BARRIER_WHATS), and the field copies the word.
    expect(b.what).toBe(DRUM);
    expect(b.owner).toBe('boss');
    expect(b.ownerId).toBe(bossBody(f).id);
    expect(b.passUntilClear).toBe(true);
    expect(b.until).toBe(dr.until);
    if (b.shape.kind !== 'capsule') throw new Error('the drum is no capsule');
    const long = f.data.number('titan.drum_long_L');
    const across = f.data.number('titan.drum_across_L');
    expect(b.shape.r).toBeCloseTo(across / 2, CLOSE);
    expect(Math.hypot(b.shape.hx, b.shape.hy) * 2 + b.shape.r * 2).toBeCloseTo(long, CLOSE);
    // Its long axis runs north and south: across the line of a Titan that looked east.
    expect(b.shape.hx).toBeCloseTo(0, CLOSE);
    expect(Math.abs(b.shape.hy)).toBeCloseTo((long - across) / 2, CLOSE);
    // And it hurts nobody: no hazard of the boss's but the Smash's own, which is spent.
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toHaveLength(0);
  });

  it('a Titan that looked south leaves a drum that rolls north and south, its long axis east and west', () => {
    const f = titan();
    const landing = smashed(f, QUARTER);
    const dr = drum(f);
    expect(dr.x).toBeCloseTo(landing.x, CLOSE);
    expect(dr.y).toBeCloseTo(landing.y + landing.r, CLOSE);
    expect(dr.rollsX).toBe(false);
    const shape = barriers(f)[0]!.shape;
    if (shape.kind !== 'capsule') throw new Error('the drum is no capsule');
    expect(shape.hy).toBeCloseTo(0, CLOSE);
  });

  it('the axis is the compass axis nearest the line: a line nearer east than south rolls east and west, one nearer south rolls north and south', () => {
    for (const [bearing, rollsX] of [[QUARTER / 3, true], [(QUARTER * 2) / 3, false], [Math.PI - QUARTER / 3, true], [-(QUARTER * 2) / 3, false]] as const) {
      const f = titan();
      smashed(f, bearing);
      expect(drum(f).rollsX).toBe(rollsX);
    }
  });

  it('a drum whose far edge lies past the ring of light comes to lie whole inside it', () => {
    const f = titan();
    const ring = f.state.boss!.ring!;
    // The Titan near the east of the wall, the rider east of it: the Landing ring's far edge is past the wall.
    const b = bossBody(f);
    const titanAt = { x: ring.x + ring.r - b.radius - reach(f), y: ring.y };
    lock(f, 'charge', 'smash', titanAt, { x: titanAt.x + reach(f), y: ring.y });
    const mark = hazard(f).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    expect(mark.x + mark.r).toBeGreaterThan(ring.x + ring.r);
    untilPhase(f, 'recovery', 'smash');
    const dr = drum(f);
    expect(Math.hypot(dr.x - ring.x, dr.y - ring.y)).toBeCloseTo(ring.r - f.data.number('titan.drum_long_L') / 2, CLOSE);
    expect(dr.y).toBeCloseTo(ring.y, CLOSE);
  });

  it('the Charge and the Quake Stomp leave none, and the drum is gone when its time is over, unrolled', () => {
    const f = titan();
    untilPhase(f, 'recovery', 'charge');
    expect(d(f).drums).toHaveLength(0);
    smashed(f);
    const dr = drum(f);
    untilPhase(f, 'recovery', 'quake');
    expect(d(f).drums).toHaveLength(1);
    until(f, () => f.state.clock.tick >= dr.until, 'the end of the drum\'s time');
    expect(d(f).drums).toHaveLength(0);
    expect(barriers(f)).toHaveLength(0);
    expect(d(f).brokeAt).toBe(-1);
  });

  it('a knight who stands where it comes to lie passes it and does not push it', () => {
    const f = titan();
    const ring = f.state.boss!.ring!;
    const mid = { x: ring.x, y: ring.y };
    lock(f, 'charge', 'smash', mid, { x: ring.x + reach(f), y: ring.y });
    const mark = hazard(f).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    until(f, () => own(f).phase === 'strike' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the Smash');
    rideTo(f, { x: mark.x + mark.r + half(f) / 2, y: mark.y });
    f.state.rider.steer = { x: -1, y: 0 };
    tick(f);
    tick(f);
    tick(f);
    expect(drum(f).way).toBe(0);
    expect(barriers(f)).toHaveLength(1);
  });

  it('it leaves the field with the Titan when it dies', () => {
    const f = titan();
    smashed(f);
    expect(barriers(f)).toHaveLength(1);
    expect(hit(f, bossBody(f).hp * 2).killed).toBe(true);
    expect(barriers(f)).toHaveLength(0);
    expect(d(f).drums).toHaveLength(0);
  });
});

describe('Loose Drum: the roll line (l.56, l.59)', () => {
  it('shows from the tick the knight\'s middle is within titan.drum_line_within_L of its side, not before, and stays', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    const within = f.data.number('titan.drum_line_within_L');
    const step = stride(f);
    rideTo(f, { x: dr.x + half(f) + within + step, y: dr.y });
    tick(f);
    expect(dr.shown).toBe(false);
    rideTo(f, { x: dr.x + half(f) + within - step, y: dr.y });
    tick(f);
    expect(dr.shown).toBe(true);
    rideTo(f, { x: dr.x + half(f) + within * 2, y: dr.y });
    tick(f);
    expect(dr.shown).toBe(true);
    expect(dr.way).toBe(0);
  });

  it('a knight as near to one of its ends shows none', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    const long = f.data.number('titan.drum_long_L');
    rideTo(f, { x: dr.x, y: dr.y + long / 2 + stride(f) });
    tick(f);
    expect(dr.shown).toBe(false);
    rideTo(f, { x: dr.x, y: dr.y + long / 2 - stride(f) });
    tick(f);
    expect(dr.shown).toBe(true);
  });
});

describe('Loose Drum: the push and the roll (l.57, l.59)', () => {
  it('the knight riding into its side pushes it away from him: the field takes the barrier off and the drum rolls its axis at titan.drum_roll_speed_L_s', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    const x0 = dr.x;
    const y0 = dr.y;
    // The Titan out of the drum's way: north of its line.
    const ring = f.state.boss!.ring!;
    const b = bossBody(f);
    b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
    pushWest(f);
    expect(barriers(f)).toHaveLength(0);
    expect(dr.solid).toBeUndefined();
    expect(dr.shown).toBe(true);
    expect(dr.x).toBeCloseTo(x0, CLOSE);
    const n = 20;
    for (let i = 0; i < n; i++) {
      b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
      tick(f);
    }
    expect(dr.x).toBeCloseTo(x0 - stride(f) * n, CLOSE);
    expect(dr.y).toBeCloseTo(y0, CLOSE);
    expect(dr.way).toBe(-1);
  });

  it('pushed from the other side it rolls the other way', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    rideTo(f, { x: dr.x - half(f) - knight(f), y: dr.y });
    f.state.rider.steer = { x: 1, y: 0 };
    tick(f);
    expect(dr.way).toBe(1);
  });

  it('a drum never rolls by itself: a knight who leans on it, rides along it, rides away from it or rides into its end does not push it', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    const side = { x: dr.x + half(f) + knight(f), y: dr.y };
    const long = f.data.number('titan.drum_long_L');
    for (const [place, steer] of [
      [side, { x: 0, y: 0 }],
      [side, { x: 0, y: 1 }],
      [side, { x: 1, y: 0 }],
      [{ x: dr.x, y: dr.y + long / 2 + knight(f) }, { x: 0, y: -1 }],
      [{ x: dr.x + stride(f), y: dr.y + long / 2 + knight(f) }, { x: 0, y: -1 }],
      [{ x: dr.x + stride(f), y: dr.y + long / 2 + knight(f) }, { x: -1, y: -1 }],
      [{ x: side.x + stride(f) * 2, y: side.y }, { x: -1, y: 0 }],
    ] as const) {
      rideTo(f, { ...place });
      f.state.rider.steer = { ...steer };
      tick(f);
      expect(dr.way).toBe(0);
      expect(barriers(f)).toHaveLength(1);
    }
    // And one tick's ride nearer, steering at it: pushed.
    rideTo(f, side);
    f.state.rider.steer = { x: -1, y: 0 };
    tick(f);
    expect(dr.way).toBe(-1);
  });

  it('it breaks on the ring of light: gone, staggering nobody', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    const ring = f.state.boss!.ring!;
    rideTo(f, { x: dr.x - half(f) - knight(f), y: dr.y });
    f.state.rider.steer = { x: 1, y: 0 };
    tick(f);
    expect(dr.way).toBe(1);
    const phase = own(f).phase;
    until(f, () => d(f).drums.length === 0, 'the drum breaks');
    expect(d(f).brokeOn).toBe('ring');
    expect(d(f).brokeAt).toBe(f.state.clock.tick);
    // Its far end reached the wall on this tick and had not the tick before.
    const shape = drumShape(f.ctx, { x: d(f).brokeX, y: d(f).brokeY, rollsX: true });
    if (shape.kind !== 'capsule') throw new Error('the drum is no capsule');
    const far = Math.hypot(shape.x - ring.x, Math.abs(shape.y - ring.y) + Math.hypot(shape.hx, shape.hy)) + shape.r;
    expect(far).toBeGreaterThanOrEqual(ring.r);
    expect(far - stride(f)).toBeLessThan(ring.r);
    expect(d(f).hit).toBe(false);
    expect(own(f).phase === 'earned').toBe(false);
    expect(phase === 'earned').toBe(false);
  });

  it('it breaks on a body in its way, which it does not hurt, and staggers nobody', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    const ring = f.state.boss!.ring!;
    const b = bossBody(f);
    b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
    const other = body(f, { x: dr.x - half(f) * 4, y: dr.y });
    const hp = other.hp;
    pushWest(f);
    until(f, () => {
      b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
      return d(f).drums.length === 0;
    }, 'the drum breaks');
    expect(d(f).brokeOn).toBe('body');
    expect(solidGap(drumShape(f.ctx, { x: d(f).brokeX, y: d(f).brokeY, rollsX: true }), other.pos.x, other.pos.y, other.radius)).toBeLessThanOrEqual(0);
    expect(other.hp).toBe(hp);
    expect(other.gone).toBe(false);
    expect(d(f).hit).toBe(false);
  });

  it('it breaks on a pillar in its way, as on the ring of light (l.27): gone on the tick it meets it, the pillar stays, nobody is staggered', () => {
    const run = (withPillar: boolean): { on: string; x: number } => {
      const f = titan();
      smashed(f);
      const dr = drum(f);
      const ring = f.state.boss!.ring!;
      const b = bossBody(f);
      b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
      // A round pillar on the drum's roll line, west of it: as wide as the drum is across.
      const pillar = { id: 1, class: 'pillar' as const, shape: { kind: 'circle' as const, x: dr.x - half(f) * 6, y: dr.y, r: half(f) } };
      if (withPillar) f.state.field.solids = [pillar];
      pushWest(f);
      until(f, () => {
        b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
        return d(f).drums.length === 0;
      }, 'the drum breaks');
      expect(d(f).brokeAt).toBe(f.state.clock.tick);
      expect(d(f).hit).toBe(false);
      expect(own(f).phase === 'earned').toBe(false);
      if (withPillar) {
        expect(f.state.field.solids).toEqual([pillar]);
        // It met the pillar on this tick and had not the tick before.
        const met = (x: number): number => solidGap(drumShape(f.ctx, { x, y: d(f).brokeY, rollsX: true }), pillar.shape.x, pillar.shape.y, pillar.shape.r);
        expect(met(d(f).brokeX)).toBeLessThanOrEqual(0);
        expect(met(d(f).brokeX + stride(f))).toBeGreaterThan(0);
      }
      return { on: d(f).brokeOn, x: d(f).brokeX };
    };
    const stopped = run(true);
    const free = run(false);
    expect(stopped.on).toBe('solid');
    // With no pillar the same drum rolls on past that place, to the ring of light.
    expect(free.on).toBe('ring');
    expect(free.x).toBeLessThan(stopped.x);
  });

  it('what it says (beats.ts, sayMoment): the roll on the tick the push starts it, once; the break on the tick it breaks on the ring of light or on a body, and the shins where it breaks on the Titan, one of the two and never both; a drum nobody pushes says nothing', () => {
    const ROLL = /drum_roll_rumble/;
    const SHINS = /drum_hit_shins/;
    const BREAK = /reaches the ring of light or a helper and breaks/;
    const names = (f: BossFixture): string[] => [momentOf(f, ROLL), momentOf(f, SHINS), momentOf(f, BREAK)];
    const aside = (f: BossFixture): void => {
      const ring = f.state.boss!.ring!;
      bossBody(f).pos = { x: ring.x, y: ring.y - ring.r / 2 };
    };
    {
      // On the ring of light.
      const f = titan();
      const [roll, , breaks] = names(f);
      smashed(f);
      expect(moments(f, ...names(f))).toEqual([]);
      aside(f);
      pushWest(f);
      const pushed = f.state.clock.tick;
      expect(moments(f, ...names(f))).toEqual([{ moment: roll, tick: pushed }]);
      until(f, () => {
        aside(f);
        return d(f).drums.length === 0;
      }, 'the drum breaks');
      expect(d(f).brokeOn).toBe('ring');
      expect(moments(f, ...names(f))).toEqual([{ moment: roll, tick: pushed }, { moment: breaks, tick: d(f).brokeAt }]);
      expect(d(f).brokeAt).toBe(f.state.clock.tick);
    }
    {
      // On a body in its way.
      const f = titan();
      const [roll, , breaks] = names(f);
      smashed(f);
      const dr = drum(f);
      aside(f);
      body(f, { x: dr.x - half(f) * 4, y: dr.y });
      pushWest(f);
      const pushed = f.state.clock.tick;
      until(f, () => {
        aside(f);
        return d(f).drums.length === 0;
      }, 'the drum breaks');
      expect(d(f).brokeOn).toBe('body');
      expect(moments(f, ...names(f))).toEqual([{ moment: roll, tick: pushed }, { moment: breaks, tick: f.state.clock.tick }]);
    }
    {
      // On the Titan.
      const f = titan();
      const [roll, shins] = names(f);
      smashed(f);
      untilPhase(f, 'rest', 'smash');
      const broke = strikes(f);
      expect(moments(f, ...names(f))).toEqual([{ moment: roll, tick: broke - 1 }, { moment: shins, tick: broke }]);
      until(f, () => own(f).loop === 1, 'the next loop');
      expect(moments(f, ...names(f))).toHaveLength(2);
    }
    {
      // A drum whose time runs out unrolled.
      const f = titan();
      smashed(f);
      until(f, () => d(f).drums.length > 0, 'the drum lies');
      until(f, () => d(f).drums.length === 0, 'the drum is gone');
      expect(d(f).brokeAt).toBe(-1);
      expect(moments(f, ...names(f))).toEqual([]);
    }
  });

  it('a rolling drum never hurts the knight: it is no hazard, and a knight in its way neither stops nor breaks it', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    const ring = f.state.boss!.ring!;
    const b = bossBody(f);
    b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
    pushWest(f);
    const before = f.state.hazards.length;
    rideTo(f, { x: dr.x - half(f), y: dr.y });
    f.state.rider.steer = { x: 0, y: 0 };
    const hp = f.state.rider.hp;
    for (let i = 0; i < 10; i++) {
      b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
      tick(f);
    }
    expect(d(f).drums).toHaveLength(1);
    expect(dr.way).toBe(-1);
    expect(f.state.hazards.length).toBe(before);
    expect(f.state.rider.hp).toBe(hp);
  });
});

describe('Loose Drum: the Titan it strikes (l.57; ENEMIES-bosses.md l.161)', () => {
  it('in a rest the Titan is knocked off balance for titan.drum_stagger_open_s, open with the opening bonus, and the next attack is told as the stagger ends', () => {
    const f = titan();
    smashed(f);
    untilPhase(f, 'rest', 'smash');
    pushWest(f);
    titanAhead(f, 0);
    tick(f);
    // The tick it broke on the Titan: the stagger begins on it.
    expect(d(f).drums).toHaveLength(0);
    expect(d(f).brokeOn).toBe('titan');
    expect(d(f).brokeAt).toBe(f.state.clock.tick);
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe('Loose Drum');
    expect(f.state.boss!.pose).toBe('drumStagger');
    expect(f.state.boss!.open).toBe(true);
    expect(own(f).until).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('titan.drum_stagger_open_s')));
    expect(d(f).hit).toBe(false);
    const amount = bossBody(f).hp / 4;
    expect(hit(f, amount).dealt).toBeCloseTo(amount * (1 + f.data.number('open_bonus_boss')));
    const end = own(f).until;
    until(f, () => own(f).phase !== 'earned', 'the stagger ends');
    expect(f.state.clock.tick).toBe(end);
    expect(f.state.boss!.open).toBe(false);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('quake');
  });

  it('in a tell its marks not yet live are cleared: the attack is not played, and the Titan stands open in its place', () => {
    const f = titan();
    smashed(f);
    untilPhase(f, 'tell', 'quake');
    const mark = hazard(f);
    expect(mark.phase).toBe('tell');
    pushWest(f);
    titanAhead(f, 0);
    tick(f);
    expect(d(f).brokeOn).toBe('titan');
    expect(mark.phase).toBe('spent');
    expect(f.state.clock.tick).toBeLessThan(mark.liveAt);
    expect(own(f).hazard).toBe(-1);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    expect(own(f).until).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('titan.drum_stagger_open_s')));
    // No mark of the Quake Stomp ever goes live.
    until(f, () => own(f).phase !== 'earned', 'the stagger ends');
    expect(f.state.hazards.some((h) => h.owner === 'boss' && h.phase === 'live')).toBe(false);
    expect(mark.phase).toBe('spent');
    // The Quake Stomp was the loop's last attack: the loop's own opening follows.
    expect(own(f).phase).toBe('opening');
  });

  it('pushed in the middle of a Charge tell it stops the Charge before its lane goes live (l.58), and the Smash is told as the stagger ends', () => {
    const f = titan();
    const ring = f.state.boss!.ring!;
    smashed(f);
    // The next loop's Charge, told from the ring's middle at a rider east of the drum: the drum still lies.
    until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the opening');
    const b = bossBody(f);
    b.pos = { x: ring.x, y: ring.y };
    b.prev = { ...b.pos };
    rideTo(f, { x: ring.x + ring.r / 2, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    const lane = hazard(f);
    const half = Math.floor((lane.liveAt - f.state.clock.tick) / 2);
    for (let i = 0; i < half; i++) tick(f);
    expect(own(f).phase).toBe('tell');
    pushWest(f);
    titanAhead(f, 0);
    tick(f);
    expect(d(f).brokeOn).toBe('titan');
    expect(lane.phase).toBe('spent');
    expect(f.state.clock.tick).toBeLessThan(lane.liveAt);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    const at = { ...b.pos };
    until(f, () => own(f).phase !== 'earned', 'the stagger ends');
    // The Titan never ran, and its loop goes on from the Charge's place.
    expect(b.pos.x).toBeCloseTo(at.x, CLOSE);
    expect(b.pos.y).toBeCloseTo(at.y, CLOSE);
    expect(lane.phase).toBe('spent');
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('smash');
  });

  it('marks already striking finish: a drum that strikes the Titan in a strike staggers it when the strike is over', () => {
    const f = titan();
    smashed(f);
    untilPhase(f, 'strike', 'quake');
    const mark = hazard(f);
    expect(mark.phase).toBe('live');
    pushWest(f);
    titanAhead(f, 0);
    tick(f);
    expect(d(f).brokeOn).toBe('titan');
    expect(d(f).hit).toBe(true);
    expect(own(f).phase).toBe('strike');
    expect(mark.phase).toBe('live');
    until(f, () => own(f).phase !== 'strike', 'the strike ends');
    // The tick after the strike's last: the mark is spent on it, and the stagger begins on it.
    expect(f.state.clock.tick).toBe(mark.endAt);
    expect(mark.phase).toBe('spent');
    staggered(f);
    // The Quake Stomp was played: its place is used up, and the loop's own opening follows the stagger.
    const end = own(f).until;
    until(f, () => own(f).phase !== 'earned', 'the stagger ends');
    expect(f.state.clock.tick).toBe(end);
    expect(own(f).phase).toBe('opening');
    // The stagger's opening runs into the loop's own: ONE stretch of open (the lead's en20 of Dec 9, 2026:
    // "one bossOpen true at the start of a stretch of open and one false at its end, none between while
    // state.boss.open stays true"): one true, on the stagger's first tick, and nothing on this tick.
    expect(f.state.boss!.open).toBe(true);
    expect(events(f, 'bossOpen').flatMap((e) => (e.type === 'bossOpen' && e.tick >= mark.endAt ? [[e.open, e.tick]] : []))).toEqual([[true, mark.endAt]]);
  });

  it('a mark that goes live on the hit\'s tick is live: its strike is played out, and the stagger begins on the tick after its last', () => {
    const f = titan();
    smashed(f);
    untilPhase(f, 'tell', 'quake');
    const mark = hazard(f);
    until(f, () => mark.liveAt - f.state.clock.tick <= 2, 'two ticks before the Quake Stomp goes live');
    pushWest(f);
    titanAhead(f, 0);
    tick(f);
    expect(f.state.clock.tick).toBe(mark.liveAt);
    expect(d(f).brokeOn).toBe('titan');
    expect(d(f).hit).toBe(true);
    expect(mark.phase).toBe('live');
    expect(own(f).phase).toBe('strike');
    until(f, () => own(f).phase !== 'strike', 'the strike ends');
    expect(f.state.clock.tick).toBe(mark.endAt);
    staggered(f);
  });

  it('an open Titan, early in the loop\'s opening: the stagger begins on the hit\'s tick, the Titan is open to the opening\'s own end, the later of the two, and the next loop\'s Charge is told then and played', () => {
    const f = titan();
    smashed(f);
    untilPhase(f, 'opening');
    const end = own(f).until;
    const loop = own(f).loop;
    const opens = events(f, 'bossOpen').length;
    const at = strikes(f);
    const stop = at + staggerTicks(f);
    // The premise, of the data: the opening is longer than the stagger by more than the two ticks of the push.
    expect(end).toBeGreaterThan(stop);
    staggered(f);
    expect(f.state.boss!.openUntil).toBe(end);
    const amount = bossBody(f).hp / 8;
    expect(hit(f, amount).dealt).toBeCloseTo(amount * (1 + f.data.number('open_bonus_boss')));
    until(f, () => own(f).phase !== 'earned', 'the stagger ends');
    expect(f.state.clock.tick).toBe(stop);
    // The rest of the opening: open, and no attack told.
    expect(own(f).phase).toBe('opening');
    expect(own(f).sign).toBe('');
    expect(f.state.boss!.pose).toBe('opening');
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(end);
    expect(hit(f, amount).dealt).toBeCloseTo(amount * (1 + f.data.number('open_bonus_boss')));
    until(f, () => f.state.clock.tick === end - 1, 'the last tick of the opening');
    expect(own(f).phase).toBe('opening');
    expect(f.state.boss!.open).toBe(true);
    expect(events(f, 'bossOpen')).toHaveLength(opens);
    chargeTold(f, loop + 1);
    expect(events(f, 'bossOpen')).toHaveLength(opens + 1);
  });

  it('an open Titan, late in the loop\'s opening: it is open to the stagger\'s end, the later of the two, the times not added, and the next loop\'s Charge is told then and played', () => {
    const f = titan();
    smashed(f);
    until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 3, 'three ticks before the opening ends');
    const end = own(f).until;
    const loop = own(f).loop;
    const opens = events(f, 'bossOpen').length;
    const at = strikes(f);
    expect(at).toBeLessThan(end);
    const stop = at + staggerTicks(f);
    expect(stop).toBeGreaterThan(end);
    staggered(f);
    expect(f.state.boss!.openUntil).toBe(stop);
    expect(stop).toBeLessThan(end + staggerTicks(f));
    // Through the opening's own end and on to the stagger's: open, staggered, nothing told.
    until(f, () => f.state.clock.tick === stop - 1, 'the last tick of the stagger');
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    expect(own(f).loop).toBe(loop);
    expect(f.state.hazards.some((h) => h.owner === 'boss' && h.phase !== 'spent')).toBe(false);
    expect(events(f, 'bossOpen')).toHaveLength(opens);
    chargeTold(f, loop + 1);
    expect(events(f, 'bossOpen')).toHaveLength(opens + 1);
  });

  it('a drum that strikes on the tick the loop\'s opening ends: the stagger begins on it and the Titan stands open on, ONE stretch of open, with no `bossOpen` on that tick and one false as the stagger ends', () => {
    const f = titan();
    smashed(f);
    until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 2, 'two ticks before the opening ends');
    const end = own(f).until;
    const opens = events(f, 'bossOpen').length;
    expect(f.state.boss!.open).toBe(true);
    // The push takes a tick; the drum breaks on the Titan on the tick after: the tick the opening is over.
    const at = strikes(f);
    expect(at).toBe(end);
    staggered(f);
    // The opening ended and the stagger began on one tick (the lead's en20 of Dec 9, 2026: "one bossOpen true
    // at the start of a stretch of open and one false at its end, none between while state.boss.open stays
    // true"): nothing was sent on it.
    expect(events(f, 'bossOpen')).toHaveLength(opens);
    const stop = at + staggerTicks(f);
    expect(f.state.boss!.openUntil).toBe(stop);
    until(f, () => f.state.clock.tick === stop - 1, 'the last tick of the stagger');
    expect(f.state.boss!.open).toBe(true);
    expect(events(f, 'bossOpen')).toHaveLength(opens);
    tick(f);
    expect(f.state.boss!.open).toBe(false);
    const sent = events(f, 'bossOpen').slice(opens);
    expect(sent.map((e) => (e.type === 'bossOpen' ? [e.open, e.tick] : []))).toEqual([[false, stop]]);
  });

  it('in the open recovery of the Overhead Smash: open to the later end, the times not added, and the rest and then the Quake Stomp follow, the Quake Stomp played', () => {
    const f = titan();
    smashed(f);
    expect(f.state.boss!.open).toBe(true);
    const end = own(f).until;
    const opens = events(f, 'bossOpen').length;
    const at = strikes(f);
    expect(at).toBeLessThan(end);
    const stop = at + staggerTicks(f);
    const later = Math.max(end, stop);
    staggered(f);
    expect(f.state.boss!.openUntil).toBe(later);
    expect(later).toBeLessThan(end + staggerTicks(f));
    until(f, () => !f.state.boss!.open, 'the Titan is open no more');
    expect(f.state.clock.tick).toBe(later);
    expect(events(f, 'bossOpen')).toHaveLength(opens + 1);
    // The rest after the Smash is taken whole, and the Quake Stomp is told after it and goes live.
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('smash');
    expect(own(f).until).toBe(later + f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[LAND - 1]!));
    const rest = own(f).until;
    untilPhase(f, 'tell', 'quake');
    expect(f.state.clock.tick).toBe(rest);
    const mark = hazard(f);
    untilPhase(f, 'strike', 'quake');
    expect(mark.phase).toBe('live');
  });

  it('in a Wall Stun: open to the later end, the times not added, and what follows a Wall Stun follows', () => {
    const f = titan(true);
    const ring = f.state.boss!.ring!;
    smashed(f);
    // The Twin Charge told from the ring's middle at a rider north of it: its first run ends in the wall.
    lock(f, 'quake', 'twin', { x: ring.x, y: ring.y }, { x: ring.x, y: ring.y - ring.r / 2 });
    expect(own(f).toWall).toBe(true);
    untilPhase(f, 'wallStun');
    expect(f.state.boss!.open).toBe(true);
    const end = own(f).until;
    expect(end).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('breaker.wall_stun_s')));
    const opens = events(f, 'bossOpen').length;
    const at = strikes(f);
    expect(at).toBeLessThan(end);
    const later = Math.max(end, at + staggerTicks(f));
    staggered(f);
    expect(f.state.boss!.openUntil).toBe(later);
    expect(later).toBeLessThan(end + staggerTicks(f));
    until(f, () => f.state.clock.tick === later - 1, 'the last tick it is open by the two');
    expect(f.state.boss!.open).toBe(true);
    expect(own(f).phase === 'earned' || own(f).phase === 'wallStun').toBe(true);
    expect(events(f, 'bossOpen')).toHaveLength(opens);
    tick(f);
    // A Wall Stun after the first run: the second is cancelled and the loop goes on to its opening (l.296).
    expect(own(f).phase).toBe('opening');
    expect(own(f).until).toBe(later + f.ctx.ticks(f.data.number('boss_opening_s')));
    expect(f.state.hazards.some((h) => h.owner === 'boss' && h.phase !== 'spent')).toBe(false);
  });

  it('in the first run of a Twin Charge: the run is played out, the stagger begins on the tick after its last, the second run is not told, and the loop\'s opening follows the stagger', () => {
    const f = titan(true);
    const ring = f.state.boss!.ring!;
    smashed(f);
    // Told from the ring's north edge at a rider south of it: the lane ends short of the far wall.
    const edge = ring.r - bossBody(f).radius - NEAR;
    lock(f, 'quake', 'twin', { x: ring.x, y: ring.y - edge }, { x: ring.x, y: ring.y });
    expect(own(f).toWall).toBe(false);
    untilPhase(f, 'strike', 'twin');
    expect(own(f).run).toBe(0);
    const lane = hazard(f);
    pushWest(f);
    titanAhead(f, 0);
    tick(f);
    expect(d(f).brokeOn).toBe('titan');
    expect(d(f).hit).toBe(true);
    expect(own(f).phase).toBe('strike');
    expect(lane.phase).toBe('live');
    const marks = f.state.hazards.length;
    until(f, () => own(f).phase !== 'strike', 'the first run ends');
    expect(f.state.clock.tick).toBe(lane.endAt);
    expect(lane.phase).toBe('spent');
    staggered(f);
    // No second lane was laid, on this tick or after.
    expect(own(f).run).toBe(0);
    expect(f.state.hazards.length).toBeLessThanOrEqual(marks);
    const end = own(f).until;
    until(f, () => own(f).phase !== 'earned', 'the stagger ends');
    expect(f.state.clock.tick).toBe(end);
    expect(own(f).phase).toBe('opening');
    expect(f.state.hazards.length).toBeLessThanOrEqual(marks);
  });

  it('a Titan held by a Freeze is staggered on the hit\'s tick all the same, and the Freeze holds the stagger and the opening under it from the next tick', () => {
    const f = titan();
    smashed(f);
    untilPhase(f, 'opening');
    const end = own(f).until;
    const loop = own(f).loop;
    pushWest(f);
    titanAhead(f, 0);
    // Held from the next tick on: the tick the drum breaks on it is a held one.
    bossBody(f).stunUntil = f.state.clock.tick + freezeTicks(f);
    const hold = freezeTicks(f) - 1;
    expect(hold).toBeGreaterThan(1);
    tick(f);
    const at = f.state.clock.tick;
    expect(d(f).brokeOn).toBe('titan');
    expect(d(f).brokeAt).toBe(at);
    staggered(f);
    // The opening under it was held on that tick, as a held opening is.
    expect(f.state.boss!.openUntil).toBe(end + 1);
    expect(end + 1).toBeGreaterThan(at + staggerTicks(f));
    until(f, () => own(f).phase !== 'earned', 'the stagger ends');
    // Each further held tick moved the stagger's end and the opening's on alike.
    expect(f.state.clock.tick).toBe(at + staggerTicks(f) + hold - 1);
    expect(own(f).phase).toBe('opening');
    expect(own(f).until).toBe(end + hold);
    expect(f.state.boss!.openUntil).toBe(end + hold);
    until(f, () => f.state.clock.tick === end + hold - 1, 'the last tick of the opening');
    expect(f.state.boss!.open).toBe(true);
    chargeTold(f, loop + 1);
  });

  it('each drum rolls once and staggers once: with no second drum the loop goes on untroubled', () => {
    const f = titan();
    smashed(f);
    untilPhase(f, 'rest', 'smash');
    pushWest(f);
    titanAhead(f, 0);
    tick(f);
    expect(own(f).phase).toBe('earned');
    let staggers = 1;
    let was = own(f).phase;
    until(f, () => {
      if (own(f).phase === 'earned' && was !== 'earned') staggers += 1;
      was = own(f).phase;
      return own(f).phase === 'opening';
    }, 'the loop\'s opening');
    expect(staggers).toBe(1);
    expect(d(f).drums).toHaveLength(0);
  });

  it('it is low: a Charge told across a lying drum has its whole lane, and ends in no Wall Stun on it', () => {
    const lane = (withDrum: boolean): { lane: number; toWall: boolean } => {
      const f = titan();
      const ring = f.state.boss!.ring!;
      smashed(f);
      if (!withDrum) {
        f.state.field.barriers = [];
        tick(f);
        expect(d(f).drums).toHaveLength(0);
      }
      until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the opening');
      const b = bossBody(f);
      b.pos = { x: ring.x, y: ring.y };
      b.prev = { ...b.pos };
      // The rider east, past the drum: the lane runs over where it lies.
      rideTo(f, { x: ring.x + ring.r / 2, y: ring.y });
      tick(f);
      expect(own(f).phase).toBe('tell');
      expect(own(f).attack).toBe('charge');
      if (withDrum) expect(d(f).drums).toHaveLength(1);
      return { lane: own(f).lane, toWall: own(f).toWall };
    };
    const clear = lane(false);
    const over = lane(true);
    expect(over.lane).toBe(clear.lane);
    expect(over.toWall).toBe(clear.toWall);
  });

  it('a Charge that runs over a lying drum leaves it lying: the Titan\'s body goes through it, and the drum neither rolls nor breaks nor staggers it', () => {
    const f = titan();
    smashed(f);
    const dr = drum(f);
    until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the opening');
    const b = bossBody(f);
    // The Titan west of the drum, its body a hair off the drum's side; the rider east, past the drum.
    b.pos = { x: dr.x - half(f) - b.radius - NEAR, y: dr.y };
    b.prev = { ...b.pos };
    rideTo(f, { x: dr.x + half(f) + knight(f) * 2, y: dr.y });
    tick(f);
    expect(own(f).attack).toBe('charge');
    expect(Math.cos(own(f).aim)).toBeGreaterThan(0);
    untilPhase(f, 'strike', 'charge');
    let through = 0;
    while (own(f).phase === 'strike' && d(f).drums.length === 1) {
      if (solidGap(drumShape(f.ctx, dr), b.pos.x, b.pos.y, b.radius) < 0) through += 1;
      expect(dr.way).toBe(0);
      expect(barriers(f).some((x) => x.id === dr.solid)).toBe(true);
      expect(d(f).hit).toBe(false);
      tick(f);
    }
    // The drum lay under the run to the end of its own time, and the run went on.
    expect(through).toBeGreaterThan(0);
    expect(d(f).brokeOn).toBe('');
    expect(own(f).phase).toBe('strike');
    expect(f.state.clock.tick).toBeGreaterThanOrEqual(dr.until);
  });

  it('a Charge whose run ends on a lying drum ends where its lane ends: the Titan is not set out of the drum, and stands to the bit where it stands with no drum there', () => {
    // The run's end on the rim of the solid that stopped it (index.ts, endOnRim) is over the solids the run
    // was asked by: the drum is low, the run goes over it, and it sets the Titan out of nothing.
    const end = (withDrum: boolean): { at: Vec; gap: number; lying: number } => {
      const f = titan();
      smashed(f);
      const dr = { ...drum(f) };
      if (withDrum) {
        // The drum's time is the test's own here, so that it still lies as the run ends: the bag's and the barrier's.
        const longer = f.ctx.ticks(f.data.number('level_length_s'));
        drum(f).until += longer;
        barriers(f).find((x) => x.id === dr.solid)!.until += longer;
      } else {
        f.state.field.barriers = [];
        tick(f);
        expect(d(f).drums).toHaveLength(0);
      }
      until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the opening');
      const b = bossBody(f);
      // The Titan west of the drum, its body a hair off the drum's side; the rider east, past the drum.
      b.pos = { x: dr.x - half(f) - b.radius - NEAR, y: dr.y };
      b.prev = { ...b.pos };
      rideTo(f, { x: dr.x + half(f) + knight(f) * 2, y: dr.y });
      tick(f);
      expect(own(f).attack).toBe('charge');
      untilPhase(f, 'strike', 'charge');
      until(f, () => own(f).phase !== 'strike', 'the run\'s end');
      return { at: { ...b.pos }, gap: solidGap(drumShape(f.ctx, dr), b.pos.x, b.pos.y, b.radius), lying: d(f).drums.filter((x) => x.way === 0).length };
    };
    const over = end(true);
    const clear = end(false);
    // The case meant: the drum still lies, and the Titan's body stands on it, deeper than a hair.
    expect(over.lying).toBe(1);
    expect(over.gap).toBeLessThan(-NEAR);
    expect(over.at.x).toBe(clear.at.x);
    expect(over.at.y).toBe(clear.at.y);
  });

  it('a second drum on a Titan already staggered: one stagger, open to the later end, the times not added, and the next attack is told as it ends', () => {
    const f = titan();
    smashed(f);
    untilPhase(f, 'rest', 'smash');
    const opens = events(f, 'bossOpen').length;
    const first = strikes(f);
    staggered(f);
    expect(events(f, 'bossOpen')).toHaveLength(opens + 1);
    // The second drum is the test's own, rolling west at the Titan from a few ticks east of it.
    const b = bossBody(f);
    const ticksAway = [f, b, d(f)].length;
    d(f).drums.push({ x: b.pos.x + b.radius + half(f) + stride(f) * (ticksAway + 0.5), y: b.pos.y, rollsX: true, until: f.state.clock.tick + staggerTicks(f), shown: true, way: -1 });
    until(f, () => d(f).drums.length === 0, 'the second drum breaks');
    const second = f.state.clock.tick;
    expect(d(f).brokeOn).toBe('titan');
    expect(second).toBeGreaterThan(first);
    expect(second).toBeLessThan(first + staggerTicks(f));
    // Taken on its own tick, and no second stagger laid beside the first: the one is open to the later end.
    expect(d(f).hit).toBe(false);
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe('Loose Drum');
    expect(own(f).under).toBeNull();
    const later = second + staggerTicks(f);
    expect(own(f).until).toBe(later);
    expect(f.state.boss!.openUntil).toBe(later);
    expect(later).toBeLessThan(first + staggerTicks(f) + staggerTicks(f));
    expect(events(f, 'bossOpen')).toHaveLength(opens + 1);
    until(f, () => f.state.clock.tick === later - 1, 'the last tick it is open');
    expect(f.state.boss!.open).toBe(true);
    expect(own(f).phase).toBe('earned');
    tick(f);
    // The rest was used up by the stagger: the Quake Stomp is told as it ends.
    expect(f.state.boss!.open).toBe(false);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('quake');
  });

  it('a drum that strikes the Titan in the Smash\'s own strike: the Smash is played out and leaves its drum, and the stagger begins on the tick after its last, over the open recovery', () => {
    const f = titan();
    const ring = f.state.boss!.ring!;
    lock(f, 'charge', 'smash', { x: ring.x, y: ring.y }, { x: ring.x + reach(f), y: ring.y });
    untilPhase(f, 'strike', 'smash');
    const mark = hazard(f);
    expect(mark.phase).toBe('live');
    expect(d(f).drums).toHaveLength(0);
    // The drum is the test's own (a Smash's own drum lies only from its end), rolling west at the Titan.
    const b = bossBody(f);
    d(f).drums.push({ x: b.pos.x + b.radius + half(f) + stride(f) / 2, y: b.pos.y, rollsX: true, until: mark.endAt, shown: true, way: -1 });
    tick(f);
    expect(d(f).brokeOn).toBe('titan');
    expect(d(f).hit).toBe(true);
    expect(own(f).phase).toBe('strike');
    expect(mark.phase).toBe('live');
    const opens = events(f, 'bossOpen').length;
    until(f, () => own(f).phase !== 'strike', 'the strike ends');
    expect(f.state.clock.tick).toBe(mark.endAt);
    expect(mark.phase).toBe('spent');
    // The Smash's own drum lies, as after any Smash.
    expect(drum(f).solid).toBeDefined();
    expect(drum(f).way).toBe(0);
    // The stagger, on the tick after the strike's last, over the Smash's open recovery.
    staggered(f);
    expect(own(f).under?.phase).toBe('recovery');
    const end = own(f).under!.until;
    const later = Math.max(end, f.state.clock.tick + staggerTicks(f));
    expect(f.state.boss!.openUntil).toBe(later);
    expect(later).toBeLessThan(end + staggerTicks(f));
    expect(events(f, 'bossOpen')).toHaveLength(opens + 1);
    until(f, () => !f.state.boss!.open, 'the Titan is open no more');
    expect(f.state.clock.tick).toBe(later);
    // The rest after the Smash, and the Quake Stomp after it.
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('smash');
    untilPhase(f, 'tell', 'quake');
  });

  it('in the Wall Stun of the plain Titan\'s Charge, a drum of the loop before still lying: open to the later end, the times not added, and the Overhead Smash is told as it ends', () => {
    const f = titan();
    const ring = f.state.boss!.ring!;
    smashed(f);
    const lying = drum(f);
    // The next loop's Charge, told at a knight who leans on the ring's east side, the Titan's front against
    // him: the shortest run the knight's body leaves, into the wall, while the drum of the Smash before lies.
    until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the loop\'s opening');
    const b = bossBody(f);
    b.pos = { x: ring.x + ring.r - knight(f) - knight(f) - b.radius, y: ring.y };
    b.prev = { ...b.pos };
    rideTo(f, { x: ring.x + ring.r - knight(f), y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).toWall).toBe(true);
    untilPhase(f, 'strike', 'charge');
    const liveAt = f.state.clock.tick;
    untilPhase(f, 'wallStun');
    // The premise, of the data: the drum outlasts that run by more than the two ticks of the push.
    console.log(`READING LA8 plain, a Charge of ${f.state.clock.tick - liveAt} ticks into the wall: the Wall Stun begins ${lying.until - f.state.clock.tick} ticks before the drum of the Smash before is gone`);
    expect(d(f).drums).toEqual([lying]);
    expect(lying.until - f.state.clock.tick).toBeGreaterThan([f, b].length);
    expect(f.state.boss!.open).toBe(true);
    const end = own(f).until;
    expect(end).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('breaker.wall_stun_s')));
    const opens = events(f, 'bossOpen').length;
    const at = strikes(f);
    expect(at).toBeLessThan(end);
    const later = Math.max(end, at + staggerTicks(f));
    staggered(f);
    expect(own(f).under?.phase).toBe('wallStun');
    expect(f.state.boss!.openUntil).toBe(later);
    expect(later).toBeLessThan(end + staggerTicks(f));
    until(f, () => f.state.clock.tick === later - 1, 'the last tick it is open by the two');
    expect(f.state.boss!.open).toBe(true);
    expect(events(f, 'bossOpen')).toHaveLength(opens);
    tick(f);
    // What follows a plain Charge's Wall Stun follows: the Overhead Smash is told as it ends, with no rest.
    expect(f.state.boss!.open).toBe(false);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('smash');
  });

  it('READING: how long after a Smash ends the next Charge is told, against the drum\'s time on the floor', () => {
    for (const strong of [false, true]) {
      const f = titan(strong);
      smashed(f);
      const from = f.state.clock.tick;
      const life = drum(f).until - from;
      until(f, () => own(f).phase === 'tell' && (own(f).attack === 'charge' || own(f).attack === 'twin'), 'the next Charge is told');
      const tellAt = f.state.clock.tick - from;
      const liveAt = hazard(f).liveAt - from;
      console.log(`READING LA8 ${strong ? 'stronger' : 'plain'}: the drum lies ${life} ticks; the next ${own(f).attack} is told ${tellAt} ticks after the Smash ends and goes live ${liveAt} ticks after it; a drum of that Smash ${life > tellAt ? 'still lies' : 'is gone'} as it is told`);
      expect(life).toBeGreaterThan(0);
    }
  });
});
