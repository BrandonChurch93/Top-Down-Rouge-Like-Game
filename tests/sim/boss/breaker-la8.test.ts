// Loose Drum, the signature of the Gold-Seam Titan, the Breaker of Dawnreach Terrace (land 8):
// game-plan/boss-cards/LA8-dawnreach-terrace.md l.55 to l.60. The drum each Overhead Smash leaves, where and
// how it lies, its roll line, the knight's push, the roll and what breaks it, and the stagger of a Titan it
// strikes. Every expected number is read from the settings or off the kit's own marks.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { LOOSE_DRUM_KEY, drumShape, looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { solidGap } from '../../../src/sim/contract/index';
import type { Barrier, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, body, bossBody, bossFixture, enter, hazard, hit, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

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
    expect(dr.x).toBeCloseTo(landing.x + landing.r, NEAR);
    expect(dr.y).toBeCloseTo(landing.y, NEAR);
    expect(dr.rollsX).toBe(true);
    expect(dr.way).toBe(0);
    expect(dr.shown).toBe(false);
    expect(dr.until).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('titan.drum_life_s')));
    // It is the field's barrier: the boss's, solid, passed by who stands in it until he is clear.
    expect(barriers(f)).toHaveLength(1);
    const b = barriers(f)[0]!;
    expect(b.id).toBe(dr.solid);
    expect(b.owner).toBe('boss');
    expect(b.ownerId).toBe(bossBody(f).id);
    expect(b.passUntilClear).toBe(true);
    expect(b.until).toBe(dr.until);
    if (b.shape.kind !== 'capsule') throw new Error('the drum is no capsule');
    const long = f.data.number('titan.drum_long_L');
    const across = f.data.number('titan.drum_across_L');
    expect(b.shape.r).toBeCloseTo(across / 2, NEAR);
    expect(Math.hypot(b.shape.hx, b.shape.hy) * 2 + b.shape.r * 2).toBeCloseTo(long, NEAR);
    // Its long axis runs north and south: across the line of a Titan that looked east.
    expect(b.shape.hx).toBeCloseTo(0, NEAR);
    expect(Math.abs(b.shape.hy)).toBeCloseTo((long - across) / 2, NEAR);
    // And it hurts nobody: no hazard of the boss's but the Smash's own, which is spent.
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toHaveLength(0);
  });

  it('a Titan that looked south leaves a drum that rolls north and south, its long axis east and west', () => {
    const f = titan();
    const landing = smashed(f, QUARTER);
    const dr = drum(f);
    expect(dr.x).toBeCloseTo(landing.x, NEAR);
    expect(dr.y).toBeCloseTo(landing.y + landing.r, NEAR);
    expect(dr.rollsX).toBe(false);
    const shape = barriers(f)[0]!.shape;
    if (shape.kind !== 'capsule') throw new Error('the drum is no capsule');
    expect(shape.hy).toBeCloseTo(0, NEAR);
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
    expect(Math.hypot(dr.x - ring.x, dr.y - ring.y)).toBeCloseTo(ring.r - f.data.number('titan.drum_long_L') / 2, NEAR);
    expect(dr.y).toBeCloseTo(ring.y, NEAR);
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
    expect(dr.solid).toBe(-1);
    expect(dr.shown).toBe(true);
    expect(dr.x).toBeCloseTo(x0, NEAR);
    const n = 20;
    for (let i = 0; i < n; i++) {
      b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
      tick(f);
    }
    expect(dr.x).toBeCloseTo(x0 - stride(f) * n, NEAR);
    expect(dr.y).toBeCloseTo(y0, NEAR);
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
    expect(b.pos.x).toBeCloseTo(at.x, NEAR);
    expect(b.pos.y).toBeCloseTo(at.y, NEAR);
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
    expect(f.state.clock.tick).toBe(mark.endAt);
    until(f, () => !d(f).hit, 'the stagger is taken');
    expect(own(f).phase).toBe('earned');
    expect(own(f).until).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('titan.drum_stagger_open_s')));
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
