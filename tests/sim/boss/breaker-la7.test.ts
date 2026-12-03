// Standing Stone, the signature of the Briar Boggart, the Breaker of Gloaming Glade (land 7):
// game-plan/boss-cards/LA7-gloaming-glade.md l.52 to l.58 and the rows of its attacks, l.47 to l.50. The stone
// the Smash plants, where and how long it stands, the second Charge that plants it at its lane's end, and the
// Twin Charge its stone clips with no stun. Every expected number is read from the settings or off the kit's
// own marks.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { STANDING_STONE_KEY, standingStone, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { RIDER_PASSING, solidGap } from '../../../src/sim/contract/index';
import type { Barrier, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, hazard, hit, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

const SIGN = standingStone();
const LAND = SIGN.land;

/** The Briar Boggart in its ring, plain or stronger: the first such fight of the land. */
function boggart(strong = false, land = LAND): BossFixture {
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

function s(f: BossFixture) {
  return standingStoneOwn(f.state.boss!);
}

function barriers(f: BossFixture): Barrier[] {
  return f.state.field.barriers ?? [];
}

/** Half the stone's width on the floor. */
function half(f: BossFixture): number {
  return f.data.number('boggart.stone_across_L') / 2;
}

/** From the Boggart's middle to the middle of the Smash's ring (card B2). */
function reach(f: BossFixture): number {
  return f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
}

function put(f: BossFixture, at: Vec): void {
  const b = bossBody(f);
  b.pos = { ...at };
  b.prev = { ...at };
}

/**
 * The tick the rest before an attack ends, with the Boggart and the rider where the test puts them: the
 * attack locks on it, aimed from the one at the other.
 */
function lock(f: BossFixture, after: string, attack: string, boggartAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === after && own(f).until - f.state.clock.tick <= 1, `the last tick of the rest before the ${attack}`);
  put(f, boggartAt);
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe(attack);
}

/**
 * The Smash locked with the Boggart on the middle of the fight's ring and the rider on the middle of its
 * Landing ring, at a bearing from the Boggart. Gives the Landing ring.
 */
function smashLocked(f: BossFixture, bearing = 0): { x: number; y: number; r: number } {
  const ring = f.state.boss!.ring!;
  lock(f, 'charge', 'smash', { x: ring.x, y: ring.y }, { x: ring.x + Math.cos(bearing) * reach(f), y: ring.y + Math.sin(bearing) * reach(f) });
  const mark = hazard(f).shape;
  if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
  return { x: mark.x, y: mark.y, r: mark.r };
}

/** The one stone on the floor. */
function stone(f: BossFixture): Barrier {
  expect(barriers(f)).toHaveLength(1);
  const b = barriers(f)[0]!;
  expect(b.id).toBe(s(f).solid);
  return b;
}

describe('Standing Stone: wired (LA7-gloaming-glade.md l.52)', () => {
  it('the Breaker of land 7 carries it, and its fight begins with no stone on the floor', () => {
    const sign = breakerSigns().find((x) => x.land === LAND);
    expect(sign?.name).toBe('Standing Stone');
    expect(sign?.key).toBe(STANDING_STONE_KEY);
    const f = boggart();
    expect(s(f).solid).toBe(-1);
    expect(barriers(f)).toHaveLength(0);
  });

  it('the Breaker of another land plants no stone', () => {
    const f = boggart(false, LAND - 1);
    expect(f.state.boss!.own[STANDING_STONE_KEY]).toBeUndefined();
  });
});

describe('Standing Stone: the stone the Smash plants (l.48, l.53)', () => {
  it('as the ring\'s damage starts the stone stands on the middle of the Landing ring, round, boggart.stone_across_L across, a solid of the boss\'s that hurts nobody', () => {
    const f = boggart();
    const landing = smashLocked(f);
    // Through the whole tell no stone stands.
    until(f, () => {
      if (own(f).phase === 'tell') expect(barriers(f)).toHaveLength(0);
      return own(f).phase === 'strike';
    }, 'the Smash\'s strike');
    // The first tick of the strike: the ring hurts and the stone stands.
    expect(own(f).from).toBe(f.state.clock.tick);
    expect(hazard(f).phase).toBe('live');
    const b = stone(f);
    expect(b.shape).toEqual({ kind: 'circle', x: landing.x, y: landing.y, r: half(f) });
    expect(b.owner).toBe('boss');
    expect(b.ownerId).toBe(bossBody(f).id);
    expect(b.class).toBe('barrier');
    expect(b.stopsShots).toBeUndefined();
    // "it never hurts the rider" (l.56): the stone is no hazard; the Smash's ring is the one mark there is.
    expect(f.state.hazards.filter((h) => h.phase !== 'spent')).toHaveLength(1);
    // It stands clear of the Boggart that drove it in.
    expect(solidGap(b.shape, bossBody(f).pos.x, bossBody(f).pos.y, bossBody(f).radius)).toBeGreaterThanOrEqual(0);
  });

  it('it never falls or moves: it stands where it landed through the Smash\'s recovery, the rest, the Quake and the opening, and the Boggart hauls it out as the opening ends', () => {
    const f = boggart();
    const landing = smashLocked(f);
    untilPhase(f, 'strike', 'smash');
    const id = stone(f).id;
    const seen = new Set<string>();
    until(f, () => {
      if (own(f).loop === 0) {
        const b = stone(f);
        expect(b.id).toBe(id);
        expect(b.shape).toEqual({ kind: 'circle', x: landing.x, y: landing.y, r: half(f) });
        seen.add(`${own(f).phase}/${own(f).attack}`);
      }
      return own(f).loop === 1;
    }, 'the next loop');
    expect([...seen]).toEqual(['strike/smash', 'recovery/smash', 'rest/smash', 'tell/quake', 'strike/quake', 'recovery/quake', 'opening/quake']);
    // The new loop begins with the stone in its hand.
    expect(barriers(f)).toHaveLength(0);
    expect(s(f).solid).toBe(-1);
    // And the next Smash plants it anew.
    untilPhase(f, 'strike', 'smash');
    expect(barriers(f)).toHaveLength(1);
  });

  it('the Charge and the Quake Stomp plant none', () => {
    const f = boggart();
    until(f, () => {
      if (own(f).attack === 'charge') expect(barriers(f)).toHaveLength(0);
      return own(f).phase === 'tell' && own(f).attack === 'smash';
    }, 'the Smash\'s tell');
    // No Smash in the loop's second place (the test takes it off the floor): the Quake plants nothing.
    untilPhase(f, 'strike', 'smash');
    f.state.field.barriers = [];
    s(f).solid = -1;
    untilPhase(f, 'recovery', 'quake');
    expect(barriers(f)).toHaveLength(0);
  });

  it('a Smash that lands across the ring of light: the stone stands as near as it can whole inside it', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    // The Boggart near the east of the wall, the rider east of it: the Landing ring's middle is nearer the
    // wall than half the stone.
    const b = bossBody(f);
    const at = { x: ring.x + ring.r - b.radius - reach(f) + half(f) / 2, y: ring.y };
    lock(f, 'charge', 'smash', at, { x: at.x + b.radius + f.data.number('rider_body_radius_L'), y: ring.y });
    const mark = hazard(f).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    expect(Math.hypot(mark.x - ring.x, mark.y - ring.y) + half(f)).toBeGreaterThan(ring.r);
    untilPhase(f, 'strike', 'smash');
    const st = stone(f).shape;
    expect(Math.hypot(st.x - ring.x, st.y - ring.y) + half(f)).toBeCloseTo(ring.r, NEAR);
    expect(st.y).toBeCloseTo(ring.y, NEAR);
  });

  it('a knight who stands where it is driven in passes it until he is clear of it', () => {
    const f = boggart();
    const landing = smashLocked(f);
    until(f, () => own(f).phase === 'tell' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the Smash\'s tell');
    rideTo(f, { x: landing.x, y: landing.y });
    tick(f);
    expect(stone(f).passing).toEqual([RIDER_PASSING]);
    rideTo(f, { x: landing.x, y: landing.y + half(f) + f.data.number('rider_body_radius_L') + NEAR });
    tick(f);
    expect(stone(f).passing ?? []).toEqual([]);
  });

  it('it leaves the field with the Boggart when it dies', () => {
    const f = boggart();
    smashLocked(f);
    untilPhase(f, 'recovery', 'smash');
    expect(barriers(f)).toHaveLength(1);
    expect(hit(f, bossBody(f).hp * 2).killed).toBe(true);
    expect(barriers(f)).toHaveLength(0);
    expect(s(f).solid).toBe(-1);
  });
});

describe('Standing Stone: the second Charge that runs in the Smash\'s place (l.48)', () => {
  /** The second Charge locked from the west of the ring at a rider east of the Boggart, beyond the Smash's reach. */
  function secondCharge(f: BossFixture, away: number): { x1: number; y1: number } {
    const ring = f.state.boss!.ring!;
    expect(away).toBeGreaterThan(f.data.number('breaker.smash.range_L'));
    const west = ring.x - ring.r + bossBody(f).radius;
    lock(f, 'charge', 'charge', { x: west, y: ring.y }, { x: west + away, y: ring.y });
    expect(own(f).step).toBe(1);
    const mark = hazard(f).shape;
    if (mark.kind !== 'capsule') throw new Error('the Charge has no lane');
    return { x1: mark.x1, y1: mark.y1 };
  }

  it('a run that ends short of the wall: the stone is driven in at the lane\'s end as the run ends, and the Boggart that stands against it walks clear of it', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const end = secondCharge(f, f.data.number('breaker.smash.range_L') + NEAR);
    expect(own(f).toWall).toBe(false);
    // The lane's end is whole inside the ring by more than half the stone.
    expect(Math.hypot(end.x1 - ring.x, end.y1 - ring.y) + half(f)).toBeLessThan(ring.r);
    until(f, () => {
      if (own(f).phase === 'tell' || own(f).phase === 'strike') expect(barriers(f)).toHaveLength(0);
      return own(f).phase === 'recovery';
    }, 'the Charge\'s recovery');
    const b = stone(f);
    expect(b.shape.kind).toBe('circle');
    expect(b.shape.x).toBeCloseTo(end.x1, NEAR);
    expect(b.shape.y).toBeCloseTo(end.y1, NEAR);
    expect(b.shape.r).toBe(half(f));
    // The Boggart's front is at the lane's end: its body is in the stone, and it passes its own stone.
    const body = bossBody(f);
    expect(solidGap(b.shape, body.pos.x, body.pos.y, body.radius)).toBeLessThan(0);
    expect(b.passing).toContain(body.id);
    // The rider behind it: in its rest the Boggart walks at him, out of the stone, and then the stone stops it.
    rideTo(f, { x: ring.x - ring.r / 2, y: ring.y });
    untilPhase(f, 'rest', 'charge');
    const from = body.pos.x;
    until(f, () => solidGap(stone(f).shape, body.pos.x, body.pos.y, body.radius) >= 0 || own(f).phase !== 'rest', 'clear of the stone');
    expect(body.pos.x).toBeLessThan(from);
    expect(solidGap(stone(f).shape, body.pos.x, body.pos.y, body.radius)).toBeGreaterThanOrEqual(0);
    tick(f);
    expect(stone(f).passing ?? []).toEqual([]);
  });

  it('a run that ends in the ring wall takes the Wall Stun and plants no stone: none stands in that loop', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    lock(f, 'charge', 'charge', { x: ring.x, y: ring.y }, { x: ring.x + ring.r - f.data.number('rider_body_radius_L'), y: ring.y });
    expect(own(f).step).toBe(1);
    expect(own(f).toWall).toBe(true);
    untilPhase(f, 'wallStun');
    expect(barriers(f)).toHaveLength(0);
    until(f, () => {
      expect(barriers(f)).toHaveLength(0);
      return own(f).loop === 1;
    }, 'the next loop');
  });
});

describe('Standing Stone: the Twin Charge of the stronger form (l.50)', () => {
  /**
   * The stronger Boggart with its stone planted east of the ring's middle, at the last tick of the rest
   * before the Twin Charge; then the Boggart west of the stone and the rider east of it, on one line.
   */
  function twinAtStone(f: BossFixture, withStone: boolean): void {
    const ring = f.state.boss!.ring!;
    smashLocked(f);
    untilPhase(f, 'strike', 'smash');
    const st = stone(f).shape;
    if (!withStone) {
      f.state.field.barriers = [];
      s(f).solid = -1;
    }
    lock(f, 'quake', 'twin', { x: ring.x - ring.r / 2, y: st.y }, { x: st.x + half(f) + f.data.number('boss_safe_gap_L'), y: st.y });
  }

  it('a lane clipped by its own planted stone stops there with no stun; with no stone the same lane runs on', () => {
    const clear = boggart(true);
    twinAtStone(clear, false);
    const open = { lane: own(clear).lane, toWall: own(clear).toWall };

    const f = boggart(true);
    twinAtStone(f, true);
    const st = stone(f).shape;
    const body = bossBody(f);
    // The lane is told up to where the Boggart's body meets the stone.
    expect(own(f).lane).toBeLessThan(open.lane);
    expect(own(f).lane).toBeCloseTo(st.x - half(f) - body.radius - body.pos.x, NEAR);
    expect(own(f).toWall).toBe(false);
    until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike' || own(f).run === 1, 'the end of the first run');
    // No Wall Stun: the first run ended and the Twin goes on.
    expect(own(f).phase).not.toBe('wallStun');
    expect(f.state.boss!.open).toBe(false);
    expect(solidGap(st, body.pos.x, body.pos.y, body.radius)).toBeCloseTo(0, NEAR);
    expect(stone(f).shape).toEqual(st);
  });

  it('the second lane is drawn from that stop, at the rider of that moment', () => {
    const f = boggart(true);
    twinAtStone(f, true);
    const st = stone(f).shape;
    const body = bossBody(f);
    until(f, () => own(f).phase === 'strike' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the first run');
    // He rides to the Boggart's side, clear of the stone.
    rideTo(f, { x: st.x - half(f) - body.radius, y: st.y + f.state.boss!.ring!.r / 2 });
    tick(f);
    expect(own(f).run).toBe(1);
    expect(own(f).phase).toBe('tell');
    const stop = { ...body.pos };
    expect(solidGap(st, stop.x, stop.y, body.radius)).toBeCloseTo(0, NEAR);
    const mark = hazard(f).shape;
    if (mark.kind !== 'capsule') throw new Error('the second run has no lane');
    // From the Boggart's front where it stopped, along its aim at him.
    const aim = Math.atan2(f.state.rider.pos.y - stop.y, f.state.rider.pos.x - stop.x);
    expect(mark.x0).toBeCloseTo(stop.x + Math.cos(aim) * f.data.number('enemy_boss_hurt_radius_L'), NEAR);
    expect(mark.y0).toBeCloseTo(stop.y + Math.sin(aim) * f.data.number('enemy_boss_hurt_radius_L'), NEAR);
  });
});
