// Standing Stone, the signature of the Briar Boggart, the Breaker of Gloaming Glade (land 7):
// game-plan/boss-cards/LA7-gloaming-glade.md l.52 to l.58 and the rows of its attacks, l.47 to l.50. The stone
// the Smash plants, where and how long it stands, the second Charge that plants it at its lane's end, and the
// Twin Charge its stone clips with no stun; the strip behind the stone that the Quake's band is left unfilled
// in, when it is shown and when not, and the tantrum a knight in the strip earns. Every expected number is
// read from the settings, the kit's cards or off the kit's own marks.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, kitCardNumber, levels, soundTriggers } from '../../../src/data/index';
import { STANDING_STONE_KEY, standingStone, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { boss } from '../../../src/sim/boss/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { RIDER_PASSING, shapeBox, solidCircle, solidGap, wholeOf } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, Hazard, HazardShape, LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, events, hazard, held, hit, laneOf, momentOf, moments, own, planNumber, radians, rideTo, tick, tickWithHits, until, untilPhase, untold } from './helpers';
import type { BossFixture } from './helpers';

const SIGN = standingStone();
const LAND = SIGN.land;

/** The Briar Boggart in its ring, plain or stronger: the first such fight of the land. */
function boggart(strong = false, land = LAND, rider = false): BossFixture {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${land}.${lv.level}`;
    // With `rider` the rider's module is the real one, so the band can land on him (helpers.ts, tickWithHits).
    const f = bossFixture(rider ? { level, rider } : { level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${land} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

/**
 * Two lengths are one length: no farther apart than NEAR. (Not `toBeCloseTo(want, NEAR)`: its second word is a
 * count of digits, and NEAR, a length, read as one let two lengths half an L apart pass. Row O2712: found by
 * the Land 8 builder, Dec 10, 2026, who mended the like in tests/sim/boss/breaker-la8.test.ts.)
 */
function sameLength(got: number, want: number): void {
  expect(Math.abs(got - want), `the length ${got} against ${want}: how far apart`).toBeLessThanOrEqual(NEAR);
}

function s(f: BossFixture) {
  return standingStoneOwn(f.state.boss!);
}

/** T49: the standing stone's word of the contract's closed list (types.ts, BARRIER_WHATS); tsc holds the name. */
const STONE: BarrierWhat = 'stone';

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

/** The beats said under the signature's own name (beats.ts, sayBeat): the stone's glint. */
function glints(f: BossFixture): SimEvent[] {
  return events(f, 'attackBeat').filter((e) => e.type === 'attackBeat' && e.attack === SIGN.name);
}

/** The glint of the stone that stands, as it is said: a tell of no hazard and no class, at the stone, with no tick of a strike. */
function glintOf(f: BossFixture, tick: number): SimEvent {
  const b = bossBody(f);
  const st = stone(f).shape;
  return { type: 'attackBeat', id: b.id, hazard: -1, body: b.body, attack: SIGN.name, class: 'none', beat: 'tell', pos: { x: st.x, y: st.y }, tick } as SimEvent;
}

describe('Standing Stone: wired (LA7-gloaming-glade.md l.52)', () => {
  it('the Breaker of land 7 carries it, and its fight begins with no stone on the floor', () => {
    const sign = breakerSigns().find((x) => x.land === LAND);
    expect(sign?.name).toBe('Standing Stone');
    expect(sign?.key).toBe(STANDING_STONE_KEY);
    const f = boggart();
    expect(s(f).solid).toBeUndefined();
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
    // T49: the maker says what it raises (the contract's BARRIER_WHATS), and the field copies the word.
    expect(b.what).toBe(STONE);
    expect(b.owner).toBe('boss');
    expect(b.ownerId).toBe(bossBody(f).id);
    expect(b.class).toBe('barrier');
    expect(b.stopsShots).toBeUndefined();
    // "it never hurts the rider" (l.56): the stone is no hazard; the Smash's ring is the one mark there is.
    expect(f.state.hazards.filter((h) => h.phase !== 'spent')).toHaveLength(1);
    // It stands clear of the Boggart that drove it in.
    expect(solidGap(b.shape, bossBody(f).pos.x, bossBody(f).pos.y, bossBody(f).radius)).toBeGreaterThanOrEqual(0);
  });

  it('what it says (beats.ts, sayBeat): the stone\'s glint, a tell under the signature\'s name, on the tick it is driven in, once a stone; the data keys a cue to it', () => {
    const f = boggart();
    smashLocked(f);
    until(f, () => {
      if (own(f).phase === 'tell') expect(glints(f)).toEqual([]);
      return own(f).phase === 'strike';
    }, 'the Smash\'s strike');
    const planted = f.state.clock.tick;
    expect(glints(f)).toEqual([glintOf(f, planted)]);
    // The plan's sound list keys a cue to this very beat of this body.
    const key = [bossBody(f).body, SIGN.name, 'tell'].join(SOUND_KEY_JOIN);
    expect(Object.values(soundTriggers.cues).flat().filter((l) => l.trigger === 'attackBeat' && l.key === key)).toHaveLength(1);
    // The stone stands to the loop's end and glints no second time; the next loop's stone glints anew.
    until(f, () => own(f).loop === 1, 'the next loop');
    expect(glints(f)).toHaveLength(1);
    until(f, () => barriers(f).length > 0, 'the next loop\'s stone');
    expect(glints(f)).toHaveLength(2);
    expect(glints(f)[0]!.tick).toBe(planted);
    expect(glints(f)[1]).toEqual(glintOf(f, f.state.clock.tick));
  });

  it('a field that raises no stone: nothing stands, and no glint is said', () => {
    const f = boggart();
    (f.ctx.modules.field as { raise?: unknown }).raise = undefined;
    smashLocked(f);
    untilPhase(f, 'strike', 'smash');
    expect(barriers(f)).toHaveLength(0);
    expect(s(f).solid).toBeUndefined();
    expect(glints(f)).toEqual([]);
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
    expect(s(f).solid).toBeUndefined();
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
    delete s(f).solid;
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
    sameLength(Math.hypot(st.x - ring.x, st.y - ring.y) + half(f), ring.r);
    sameLength(st.y, ring.y);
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
    expect(s(f).solid).toBeUndefined();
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
    const mark = laneOf(hazard(f));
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
    sameLength(b.shape.x, end.x1);
    sameLength(b.shape.y, end.y1);
    expect(b.shape.r).toBe(half(f));
    // The Boggart's front is at the lane's end: its body is in the stone, and it passes its own stone.
    const body = bossBody(f);
    expect(solidGap(b.shape, body.pos.x, body.pos.y, body.radius)).toBeLessThan(0);
    expect(b.passing).toContain(body.id);
    // The rider behind it: in its rest the Boggart walks at him, out of the stone, and then the stone stops it.
    rideTo(f, { x: ring.x - ring.r / 2, y: ring.y });
    untilPhase(f, 'rest', 'charge');
    const from = body.pos.x;
    // It walks out, a step of its walk a tick: the stone it passes does not throw it out.
    const stride = Math.hypot(body.vel.x, body.vel.y) / f.data.stepHz;
    expect(stride).toBeGreaterThan(0);
    expect(stride).toBeLessThan(-solidGap(b.shape, body.pos.x, body.pos.y, body.radius));
    let last = body.pos.x;
    until(f, () => {
      expect(Math.abs(body.pos.x - last)).toBeLessThanOrEqual(stride + NEAR * NEAR);
      last = body.pos.x;
      return solidGap(stone(f).shape, body.pos.x, body.pos.y, body.radius) >= 0 || own(f).phase !== 'rest';
    }, 'clear of the stone');
    expect(body.pos.x).toBeLessThan(from);
    expect(solidGap(stone(f).shape, body.pos.x, body.pos.y, body.radius)).toBeGreaterThanOrEqual(0);
    tick(f);
    expect(stone(f).passing ?? []).toEqual([]);
  });

  it('what it says: the glint on the tick the run ends and the stone is driven in at the lane\'s end; a run into the ring wall says none', () => {
    const f = boggart();
    secondCharge(f, f.data.number('breaker.smash.range_L') + NEAR);
    until(f, () => {
      if (own(f).phase !== 'recovery') expect(glints(f)).toEqual([]);
      return own(f).phase === 'recovery';
    }, 'the Charge\'s recovery');
    expect(glints(f)).toEqual([glintOf(f, f.state.clock.tick)]);
    const g = boggart();
    const ring = g.state.boss!.ring!;
    lock(g, 'charge', 'charge', { x: ring.x, y: ring.y }, { x: ring.x + ring.r - g.data.number('rider_body_radius_L'), y: ring.y });
    untilPhase(g, 'wallStun');
    until(g, () => own(g).loop === 1, 'the next loop');
    expect(glints(g)).toEqual([]);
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
      delete s(f).solid;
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
    sameLength(own(f).lane, st.x - half(f) - body.radius - body.pos.x);
    expect(own(f).toWall).toBe(false);
    until(f, () => own(f).phase !== 'tell' && own(f).phase !== 'strike' || own(f).run === 1, 'the end of the first run');
    // No Wall Stun: the first run ended and the Twin goes on.
    expect(own(f).phase).not.toBe('wallStun');
    expect(f.state.boss!.open).toBe(false);
    sameLength(solidGap(st, body.pos.x, body.pos.y, body.radius), 0);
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
    sameLength(solidGap(st, stop.x, stop.y, body.radius), 0);
    const mark = laneOf(hazard(f));
    // From the Boggart's front where it stopped, along its aim at him.
    const aim = Math.atan2(f.state.rider.pos.y - stop.y, f.state.rider.pos.x - stop.x);
    sameLength(mark.x0, stop.x + Math.cos(aim) * f.data.number('enemy_boss_hurt_radius_L'));
    sameLength(mark.y0, stop.y + Math.sin(aim) * f.data.number('enemy_boss_hurt_radius_L'));
  });
});

// ---------------------------------------------------------------------------------------------------
// The strip behind the stone and the tantrum (l.53 to l.58)

/** The Quake's band on its card (ENEMIES-bosses.md, card B3). */
const BAND = { fromL: kitCardNumber('B3', 'Strike', 'from_L'), toL: kitCardNumber('B3', 'Strike', 'to_L'), thickL: kitCardNumber('B3', 'Strike', 'thick_L') };

/** The grain of the grids the tests below look at the floor by: limits of the test, no numbers of the game. */
const GRAIN_L = BAND.thickL / 8;
const GRAIN_TURNS = 360;
/** The grain of the lines the clear floor seen is measured on: finer, so a ring's narrowest place is met. */
const FINE_L = GRAIN_L / 2;
/** The time a test that measures the floor place by place may take: a test's own clock, no number of the game. */
const FLOOR_MS = 60_000;
// Every test of this file has it: the tests of the band beside the stone ride whole tells place by place too.
vi.setConfig({ testTimeout: FLOOR_MS });

function halfL(f: BossFixture): number {
  return f.data.number('boggart.lee_width_L') / 2;
}

/** The Smash on the ring's middle plants the stone east of it; gives the stone on the floor. */
function planted(f: BossFixture): { x: number; y: number; r: number } {
  smashLocked(f);
  untilPhase(f, 'strike', 'smash');
  const st = stone(f).shape;
  if (st.kind !== 'circle') throw new Error('the stone is not round');
  return { x: st.x, y: st.y, r: st.r };
}

/** The Quake locked with the Boggart and the rider where the test puts them. */
function quake(f: BossFixture, boggartAt: Vec, riderAt: Vec): void {
  lock(f, 'smash', 'quake', boggartAt, riderAt);
}

/** A place behind the stone on the line from the Boggart through it, so far beyond the stone's far side. */
function behind(st: { x: number; y: number; r: number }, from: Vec, beyond: number): Vec {
  const away = Math.hypot(st.x - from.x, st.y - from.y);
  return { x: st.x + ((st.x - from.x) / away) * (st.r + beyond), y: st.y + ((st.y - from.y) / away) * (st.r + beyond) };
}

/**
 * The Quake locked with the Boggart on the ring's middle, where it struck the Smash, and the rider behind
 * the stone, in the middle of the strip: the strip is shown. Gives the stone.
 */
function sheltered(f: BossFixture): { x: number; y: number; r: number } {
  const ring = f.state.boss!.ring!;
  const st = planted(f);
  quake(f, { x: ring.x, y: ring.y }, behind(st, ring, halfL(f)));
  expect(s(f).lee).not.toBeNull();
  return st;
}

/** The boss's marks in a phase. */
function marks(f: BossFixture, phase: Hazard['phase']): Hazard[] {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase === phase);
}

/** A place by the strip's own measures: so far along its middle line from the Boggart, so far across it. */
function inStrip(f: BossFixture, along: number, across: number): Vec {
  const lee = s(f).lee!;
  return { x: lee.x + Math.cos(lee.dir) * along - Math.sin(lee.dir) * across, y: lee.y + Math.sin(lee.dir) * along + Math.cos(lee.dir) * across };
}

/** Where a place stands by the strip's measures. */
function byStrip(lee: { x: number; y: number; dir: number }, p: Vec): { along: number; across: number } {
  const dx = p.x - lee.x;
  const dy = p.y - lee.y;
  return { along: dx * Math.cos(lee.dir) + dy * Math.sin(lee.dir), across: dy * Math.cos(lee.dir) - dx * Math.sin(lee.dir) };
}

/**
 * How far a place lies from a shape of a tell, nothing inside it: a circle, a ring, or a piece of a ring
 * between two straight sides (the sector of the contract), each by its own lines and arcs, with no sampling.
 */
function fromShape(shape: HazardShape, p: Vec): number {
  if (shape.kind === 'circle') return Math.max(0, Math.hypot(p.x - shape.x, p.y - shape.y) - shape.r);
  if (shape.kind !== 'sector' && shape.kind !== 'ring') throw new Error(`a band of the Quake is no ${shape.kind}`);
  const d = Math.hypot(p.x - shape.x, p.y - shape.y);
  const radial = Math.max(shape.rInner - d, d - shape.rOuter, 0);
  if (shape.kind === 'ring') return radial;
  const off = Math.atan2(Math.sin(Math.atan2(p.y - shape.y, p.x - shape.x) - shape.dir), Math.cos(Math.atan2(p.y - shape.y, p.x - shape.x) - shape.dir));
  if (Math.abs(off) <= shape.halfAngle) return radial;
  // Outside its two sides: the nearer of the two straight sides, each from the inner arc to the outer.
  let least = Infinity;
  for (const side of [-1, 1]) {
    const a = shape.dir + side * shape.halfAngle;
    const t = Math.max(shape.rInner, Math.min(shape.rOuter, (p.x - shape.x) * Math.cos(a) + (p.y - shape.y) * Math.sin(a)));
    least = Math.min(least, Math.hypot(p.x - (shape.x + Math.cos(a) * t), p.y - (shape.y + Math.sin(a) * t)));
  }
  return least;
}

/** True where a place lies in the kit's gap, by an angle's slack inside its edges or outside them. */
function inGap(f: BossFixture, p: Vec, slack: number): boolean {
  const b = bossBody(f).pos;
  const off = Math.atan2(Math.sin(Math.atan2(p.y - b.y, p.x - b.x) - own(f).gapMid), Math.cos(Math.atan2(p.y - b.y, p.x - b.x) - own(f).gapMid));
  return Math.abs(off) <= radians(f.data.number('breaker.quake.gap_deg')) / 2 + slack;
}

/** The floor the band crosses, as a grid round the Boggart. */
function floor(f: BossFixture): Vec[] {
  const out: Vec[] = [];
  for (let r = BAND.fromL + NEAR; r < BAND.toL; r += GRAIN_L) {
    for (let i = 0; i < GRAIN_TURNS; i++) out.push(at(bossBody(f).pos, (i / GRAIN_TURNS) * Math.PI * 2, r));
  }
  return out;
}

/** The kit's band, whole, as a tell shows it: the one mark of a Quake with no strip. */
function wholeBand(f: BossFixture): void {
  expect(s(f).lee).toBeNull();
  expect(own(f).lee).toBeNull();
  expect(own(f)).not.toHaveProperty('pieces');
  const tells = marks(f, 'tell');
  expect(tells).toHaveLength(1);
  const shape = tells[0]!.shape;
  if (shape.kind !== 'sector') throw new Error('the Quake has no band');
  expect(shape.rInner).toBe(BAND.fromL);
  expect(shape.rOuter).toBe(BAND.toL);
  expect(shape.halfAngle).toBeCloseTo(Math.PI - radians(f.data.number('breaker.quake.gap_deg')) / 2, 9);
  const told = { dir: shape.dir, halfAngle: shape.halfAngle };
  let struck = 0;
  until(f, () => {
    if (own(f).phase === 'strike') {
      const live = marks(f, 'live');
      expect(live).toHaveLength(1);
      // The band of a Quake with no strip has no hole, and its two sides are the tell's own, to the bit: the
      // kit's edge in both (index.ts, quakeBand: only the strike of a Quake with a strip ends a rounding short).
      const band = live[0]!.shape;
      if (band.kind !== 'sector') throw new Error(`the band of a Quake with no strip is a ${band.kind} in its strike`);
      expect({ dir: band.dir, halfAngle: band.halfAngle }).toEqual(told);
      struck += 1;
    }
    return own(f).phase === 'recovery';
  }, 'the Quake\'s recovery');
  expect(struck).toBeGreaterThan(0);
  expect(s(f).tantrum).toBe(false);
}

describe('Standing Stone: the strip behind the stone (l.53, l.56)', () => {
  it('is shown from the first tick of the Quake\'s tell: on the line from the Boggart through the stone, boggart.lee_width_L wide, from the stone\'s far side to the ring wall', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const st = sheltered(f);
    // The first tick of the tell.
    expect(own(f).phase).toBe('tell');
    expect(hazard(f).liveAt - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('breaker.quake.tell_s') + f.data.number('boss_first_loop_extra_tell_s')));
    const lee = s(f).lee!;
    expect({ x: lee.x, y: lee.y }).toEqual({ x: ring.x, y: ring.y });
    expect(lee.dir).toBeCloseTo(Math.atan2(st.y - ring.y, st.x - ring.x), 9);
    expect(lee.halfL).toBe(f.data.number('boggart.lee_width_L') / 2);
    expect(lee.fromL).toBeCloseTo(Math.hypot(st.x - ring.x, st.y - ring.y) + st.r, 9);
    expect(lee.toL).toBeCloseTo(ring.r, 9);
    // "0.3 L wider than the stone on each side" (l.53).
    expect(lee.halfL - st.r).toBeCloseTo((f.data.number('boggart.lee_width_L') - f.data.number('boggart.stone_across_L')) / 2, 9);
    // "never narrower than boss_safe_gap_L" (l.53).
    expect(lee.halfL * 2).toBeGreaterThanOrEqual(f.data.number('boss_safe_gap_L'));
    // The frame holds the same strip.
    expect(own(f).lee).toEqual({ dir: lee.dir, halfL: lee.halfL, fromL: lee.fromL, toL: lee.toL });
    // The tell's mark is ONE hazard, the Quake's own, and no further piece: the kit's whole band with the
    // strip cut out of it as a hole (the contract's 3C, HoledShape).
    const tells = marks(f, 'tell');
    expect(tells).toHaveLength(1);
    expect(tells[0]!.id).toBe(own(f).hazard);
    expect(tells[0]!.group).toBeUndefined();
    expect(own(f)).not.toHaveProperty('pieces');
    const shape = tells[0]!.shape;
    if (shape.kind !== 'holed') throw new Error(`the mark of a Quake with a strip is a ${shape.kind}, no shape with a hole`);
    // The whole: the kit's band, as a Quake with no strip lays it (wholeBand).
    const band = shape.of;
    if (band.kind !== 'sector') throw new Error('the Quake has no band');
    expect({ x: band.x, y: band.y }).toEqual({ x: ring.x, y: ring.y });
    expect(band.rInner).toBe(BAND.fromL);
    expect(band.rOuter).toBe(BAND.toL);
    expect(band.halfAngle).toBeCloseTo(Math.PI - radians(f.data.number('breaker.quake.gap_deg')) / 2, 9);
    // The hole: the strip itself, a box from the stone's far side to the ring's wall on the line from the
    // Boggart through the stone, the strip's half width to each side.
    const near = inStrip(f, lee.fromL, 0);
    const far = inStrip(f, lee.toL, 0);
    const box = shapeBox(near.x, near.y, far.x, far.y, lee.halfL);
    for (const k of ['x', 'y', 'hx', 'hy', 'w'] as const) expect(shape.hole[k], `the hole's ${k}`).toBeCloseTo(box[k], 9);
    // The printed footprint (quake-ticks.test.ts; index.ts, quakePrint): the band WHOLE under the word of the
    // plan's way A, from this first tick; the strip is the hole of the hazard's shape alone.
    expect(tells[0]!.mark).toEqual({ kind: 'ticks', shape: band, from: f.state.clock.tick });
    expect(tells[0]!.tellAt).toBe(f.state.clock.tick);
    let clearInStrip = 0;
    let markedBeside = 0;
    for (const p of floor(f)) {
      const { along, across } = byStrip(lee, p);
      // The strip as the card has it, straight: a hair inside its edges and its near end, and a hair outside them.
      const inside = along >= lee.fromL + NEAR && Math.abs(across) <= lee.halfL - NEAR;
      const outside = along < lee.fromL - NEAR || Math.abs(across) > lee.halfL + NEAR;
      // "The kit's own gap is always drawn too" (l.53): the mark does not lie in it.
      if (inGap(f, p, -NEAR)) expect(held(tells, p)).toBe(false);
      // The strip is unfilled, the whole of it.
      else if (inside) {
        expect(held(tells, p)).toBe(false);
        clearInStrip += 1;
      // Outside the gap, the floor the tell leaves unfilled is the strip and nothing beside it.
      } else if (!inGap(f, p, NEAR) && outside) {
        expect(held(tells, p)).toBe(true);
        markedBeside += 1;
      }
    }
    expect(clearInStrip).toBeGreaterThan(0);
    expect(markedBeside).toBeGreaterThan(0);
    // "never narrower" (l.53): the strip's whole width is unfilled on every line across it, beside the stone
    // as at the band's end, and a hair outside its two edges the band is marked.
    let beside = 0;
    for (let along = lee.fromL + NEAR; along < Math.min(BAND.toL, lee.toL) - NEAR; along += GRAIN_L) {
      for (const across of [0, lee.halfL - NEAR, NEAR - lee.halfL]) expect(held(tells, inStrip(f, along, across))).toBe(false);
      for (const side of [-1, 1]) {
        const p = inStrip(f, along, side * (lee.halfL + NEAR));
        const r = Math.hypot(p.x - lee.x, p.y - lee.y);
        if (r <= BAND.fromL + NEAR || r >= BAND.toL - NEAR || inGap(f, p, NEAR)) continue;
        expect(held(tells, p)).toBe(true);
        beside += 1;
      }
    }
    expect(beside).toBeGreaterThan(0);
  });

  /** The two stones the strip is measured behind: where the Smash laid it, and as near the Boggart as a strip is shown for. */
  const STONES: [string, (f: BossFixture) => void][] = [
    ['the stone where the Smash laid it, the Boggart where it struck', (f) => { sheltered(f); }],
    ['the nearest stone a strip is shown for', (f) => {
      const st = planted(f);
      const from = { x: st.x - f.data.number('boggart.stone_min_from_L') - NEAR, y: st.y };
      quake(f, from, behind(st, from, halfL(f)));
      expect(s(f).lee).not.toBeNull();
    }],
  ];

  for (const [what, lay] of STONES) it(`the band passes on both sides of the stone and nothing hurts inside the strip on any tick of the strike; no floor the tell showed clear is hurt; the band hurts right up to the strip's two edges, with no overrun (${what})`, () => {
    const f = boggart();
    lay(f);
    const lee = { ...s(f).lee! };
    const tells = marks(f, 'tell').map((h) => ({ ...h, shape: structuredClone(h.shape) }));
    // The band's own hazard, and how many ends were said before this Quake's.
    const first = hazard(f);
    const endsBefore = events(f, 'hazardEnded').length;
    // One mark: the band with the strip as its hole.
    expect(tells.map((h) => h.id)).toEqual([first.id]);
    const told = tells[0]!.shape;
    if (told.kind !== 'holed') throw new Error(`the mark of a Quake with a strip is a ${told.kind}, no shape with a hole`);
    const toldBand = told.of;
    if (toldBand.kind !== 'sector') throw new Error('the Quake has no band');
    // THE CLEAR FLOOR, BY THE RULE AND AS SEEN (the manager's BUILD-33, point 11 (a); BALANCE-feel.md l.189: a
    // mark that can hurt is painted as its shape grown outward by mark_paint_outset_L on every side, a true
    // offset, and a safe wedge shrinks by the same). The rules hold no outset: the paint is the picture's.
    // Measured here on the tell's own shape. A place of the strip is seen clear where it lies farther than
    // the outset from the mark: from the strip's two long edges and its near end, each where the band lies
    // on that edge at the foot of the place (the test's own reading of the offset; outside the strip, by the
    // band's own lines and arcs).
    const outset = f.data.number('mark_paint_outset_L');
    const onBand = (p: Vec): boolean => fromShape(toldBand, p) === 0;
    const painted = (p: Vec): boolean => {
      const { along, across } = byStrip(lee, p);
      if (along < lee.fromL || Math.abs(across) > lee.halfL) return fromShape(toldBand, p) <= outset;
      const feet = [
        { away: lee.halfL - across, foot: inStrip(f, along, lee.halfL) },
        { away: lee.halfL + across, foot: inStrip(f, along, -lee.halfL) },
        { away: along - lee.fromL, foot: inStrip(f, lee.fromL, across) },
      ];
      return feet.some((e) => e.away <= outset && onBand(e.foot));
    };
    // Across the strip, on straight lines a fine grain apart from the stone's far side to the band's end or
    // the ring's wall, whichever is nearer ("to the toadstool ring", l.53: the strip ends there, and no
    // knight stands beyond it): the width the rule leaves unhurt and the width seen clear.
    let leastRule = Infinity;
    let leastSeen = Infinity;
    let firstSeen = -1;
    let lines = 0;
    for (let along = lee.fromL + NEAR; along < Math.min(BAND.toL, lee.toL) - NEAR; along += FINE_L) {
      let rule = 0;
      let seen = 0;
      for (const side of [-1, 1]) {
        let across = 0;
        while (across < lee.halfL * 2 && !held(tells, inStrip(f, along, side * across))) across += NEAR;
        rule += across;
        across = 0;
        while (across < lee.halfL * 2 && !painted(inStrip(f, along, side * across))) across += NEAR;
        seen += across;
      }
      // "never narrower" (l.53, l.56): the rule leaves the strip's whole width unhurt on every line, beside
      // the stone as at the band's end.
      expect(rule).toBeGreaterThanOrEqual(lee.halfL * 2);
      leastRule = Math.min(leastRule, rule);
      // The paint takes its outset or more from each side of what the rule leaves.
      expect(seen).toBeLessThanOrEqual(Math.max(0, rule - 2 * outset) + 2 * NEAR);
      // The strip's near end: the band in front of the stone's far side is painted an outset into the strip,
      // right across it. The first line that is seen clear at all is kept, and the width is read past it.
      if (seen > 0 && firstSeen < 0) firstSeen = along - lee.fromL;
      // Where the band lies on both edges of the strip on this line, the mark stands right up to them: the
      // rule leaves the strip's width and a hair of the measure, the paint takes its outset from each side.
      if (![-1, 1].every((side) => onBand(inStrip(f, along, side * (lee.halfL + NEAR))))) continue;
      expect(rule).toBeLessThanOrEqual(lee.halfL * 2 + 2 * NEAR);
      lines += 1;
      if (along < lee.fromL + outset + NEAR) continue;
      expect(seen).toBeGreaterThanOrEqual(lee.halfL * 2 - 2 * outset - 2 * NEAR);
      leastSeen = Math.min(leastSeen, seen);
    }
    expect(lines).toBeGreaterThan(0);
    expect(firstSeen).toBeGreaterThan(0);
    expect(firstSeen).toBeLessThanOrEqual(outset + GRAIN_L);
    console.log(`READING LA7 strip, the clear floor (${what}): the strip ${(lee.halfL * 2).toFixed(2)} L wide; the rule leaves ${leastRule.toFixed(3)} L unhurt at the least on ${lines} lines across it with the band on both sides; the paint's outset ${outset.toFixed(2)} L a side; the strip's near end is painted across by the band in front of the stone, the first line seen clear ${firstSeen.toFixed(3)} L behind the stone's far side; past it ${leastSeen.toFixed(3)} L is seen clear at the least`);
    const grid = floor(f);
    const shownClear = grid.filter((p) => !held(tells, p));
    const strip: Vec[] = [];
    // The strip, to a hair inside its edges.
    for (let along = lee.fromL + NEAR; along <= lee.toL; along += GRAIN_L) {
      for (let across = NEAR - lee.halfL; across < lee.halfL - NEAR; across += GRAIN_L) strip.push(inStrip(f, along, across));
      strip.push(inStrip(f, along, lee.halfL - NEAR));
    }
    untilPhase(f, 'strike', 'quake');
    let bothSides = 0;
    let inside = 0;
    const hurt = new Set<number>();
    until(f, () => {
      if (own(f).phase !== 'strike') return true;
      const live = marks(f, 'live');
      // One mark through the whole strike, the Quake's own: no further piece.
      expect(live.map((h) => h.id)).toEqual([first.id]);
      expect(first.group).toBeUndefined();
      const shape = live[0]!.shape;
      if (shape.kind !== 'holed') throw new Error(`the band of a Quake with a strip is a ${shape.kind} in its strike, no shape with a hole`);
      const band = shape.of;
      if (band.kind !== 'sector') throw new Error('the Quake has no band');
      // The hole is the tell's own, to the bit: one made box, in the tell and on every tick of the strike.
      expect(shape.hole).toEqual(told.hole);
      // The printed footprint of the tick: the band where it is, whole, under the tell's word (quakePrint).
      expect(live[0]!.mark).toEqual({ kind: 'ticks', shape: band, from: live[0]!.tellAt });
      // And the band is the tell's own, about its middle and its gap's middle to the bit; its sides lie
      // inside the tell's by less than the test's hair (index.ts, quakeBand: a rounding short).
      expect({ x: band.x, y: band.y, dir: band.dir }).toEqual({ x: toldBand.x, y: toldBand.y, dir: toldBand.dir });
      expect(band.halfAngle).toBeLessThanOrEqual(toldBand.halfAngle);
      expect(toldBand.halfAngle - band.halfAngle).toBeLessThan(NEAR);
      // The floor's proof M9 (helpers.ts, untold): the band hurts told ground alone.
      expect(untold([told], shape, GRAIN_L)).toHaveLength(0);
      for (const p of strip) expect(held(live, p)).toBe(false);
      for (const p of shownClear) expect(held(live, p)).toBe(false);
      grid.forEach((p, i) => {
        if (held(live, p)) hurt.add(i);
      });
      // The band of this tick, whole behind the stone's far side: at its inner edge and at its outer it hurts
      // right up to the strip on both sides, a hair outside the strip's edge, and nothing a hair inside it.
      if (band.rInner >= lee.fromL) {
        for (const side of [-1, 1]) for (const r of [band.rInner + NEAR, band.rOuter - NEAR]) {
          const out = lee.halfL + NEAR;
          const place = inStrip(f, Math.sqrt(r * r - out * out), side * out);
          // Not where the kit's own gap begins beside the strip.
          if (inGap(f, place, NEAR)) continue;
          bothSides += 1;
          expect(held(live, place)).toBe(true);
          // A hair inside the edge the band hurts nothing, where that place is of the strip: behind its
          // near end, which is straight across at the stone's far side, and short of the ring's wall.
          const within = lee.halfL - NEAR;
          const along = Math.sqrt(r * r - within * within);
          if (along < lee.fromL + NEAR || along > lee.toL - NEAR) continue;
          inside += 1;
          expect(held(live, inStrip(f, along, side * within))).toBe(false);
        }
      }
      return false;
    }, 'the end of the Quake\'s strike');
    expect(bothSides).toBeGreaterThan(0);
    expect(inside).toBeGreaterThan(0);
    // Over the strike the band hurt all the floor it crosses but the gap and the strip: the straight strip,
    // from the stone's far side on, and no floor beside it or before its near end.
    grid.forEach((p, i) => {
      const { along, across } = byStrip(lee, p);
      const r = Math.hypot(p.x - lee.x, p.y - lee.y);
      const clearOfStrip = along < lee.fromL - GRAIN_L || Math.abs(across) > lee.halfL + GRAIN_L;
      if (!inGap(f, p, NEAR) && clearOfStrip && r < BAND.toL - GRAIN_L) expect(hurt.has(i)).toBe(true);
    });
    // The strike over, the mark is spent.
    expect(own(f).phase).toBe('recovery');
    expect(marks(f, 'live')).toHaveLength(0);
    expect(marks(f, 'tell')).toHaveLength(0);
    expect(own(f)).not.toHaveProperty('pieces');
    // The band is one mark and one hazard (beats.ts): one tell and one strike, and one end; no other hazard
    // was ever of its cast.
    const beats = events(f, 'attackBeat').flatMap((e) => (e.type === 'attackBeat' ? [e] : []));
    expect(beats.filter((e) => e.hazard === first.id).map((e) => e.beat)).toEqual(['tell', 'strike']);
    expect(f.state.hazards.filter((h) => h.group === first.id && h.id !== first.id)).toEqual([]);
    const ends = events(f, 'hazardEnded').slice(endsBefore).flatMap((e) => (e.type === 'hazardEnded' ? [e] : []));
    expect(ends.map((e) => e.attack)).toEqual([first.attack]);
    // And the strip is shown no longer.
    expect(s(f).lee).toBeNull();
    expect(own(f).lee).toBeNull();
  }, FLOOR_MS);

  it('a strip that lies on the edge of the kit\'s gap: the band is one mark with one made pair of sides for the whole strike, no piece new on a tick; no floor the tell shows clear at the gap\'s edge is hurt, to the last bit', () => {
    // The gap's middle sits breaker.quake.gap_offset_deg round from the line to the rider, on one side or the
    // other by the loop. The Boggart stands as near the stone as a strip is shown for, the rider against it,
    // and the rider is turned from where an edge of the gap would lie on the strip's line, a twelfth of the
    // gap at a time, to the first place where the strip is shown (he reaches it in the tell) and that edge
    // crosses the strip at the stone's far side.
    const data = boggart().data;
    const gap = radians(data.number('breaker.quake.gap_deg'));
    const turn = radians(data.number('breaker.quake.gap_offset_deg')) + gap / 2;
    const STEPS = 12;
    const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
    let found: { f: BossFixture; edge: number } | null = null;
    for (const side of [1, -1]) for (let k = 0; k <= STEPS && found === null; k++) {
      const f = boggart();
      const st = planted(f);
      const from = { x: st.x - f.data.number('boggart.stone_min_from_L') - NEAR, y: st.y };
      const line = Math.atan2(st.y - from.y, st.x - from.x);
      quake(f, from, at(from, line + side * (turn - (k * gap) / STEPS), bossBody(f).radius + f.data.number('rider_body_radius_L') + NEAR));
      const lee = s(f).lee;
      if (lee === null) continue;
      for (const end of [1, -1]) {
        const edge = own(f).gapMid + (end * gap) / 2;
        if (Math.abs(wrap(edge - lee.dir)) < Math.asin(lee.halfL / lee.fromL)) found = { f, edge };
      }
    }
    expect(found, 'a Quake with a strip that an edge of the kit\'s gap crosses').not.toBeNull();
    const { f, edge } = found!;
    const lee = { ...s(f).lee! };
    const b = { ...bossBody(f).pos };
    // The strip's line lies so near that edge of the gap that the edge crosses the strip: within the strip's
    // width near the stone and out of it further out.
    expect(Math.abs(wrap(edge - lee.dir))).toBeLessThan(Math.asin(lee.halfL / lee.fromL));
    expect(Math.abs(wrap(edge - lee.dir))).toBeGreaterThan(Math.asin(lee.halfL / BAND.toL));
    const tells = marks(f, 'tell').map((h) => ({ ...h, shape: structuredClone(h.shape) }));
    expect(tells).toHaveLength(1);
    const told = tells[0]!.shape;
    if (told.kind !== 'holed' || told.of.kind !== 'sector') throw new Error(`the mark of a Quake with a strip is a ${told.kind}, no band with a hole`);
    const toldBand = told.of;
    const grid = floor(f);
    const shownClear = grid.filter((p) => !held(tells, p));
    // The floor on the gap's very edge, by the last bits of its angle: no measure of the game.
    const BITS = 16;
    const hair: Vec[] = [];
    const edges = [edge, wrap(2 * own(f).gapMid - edge)];
    for (const e of edges) for (let r = lee.fromL + NEAR; r < BAND.toL; r += GRAIN_L) {
      for (let bit = -BITS; bit <= BITS; bit++) hair.push(at(b, e * (1 + bit * Number.EPSILON), r));
    }
    const hairClear = hair.filter((p) => !held(tells, p));
    expect(hairClear.length).toBeGreaterThan(0);
    expect(hairClear.length).toBeLessThan(hair.length);
    untilPhase(f, 'strike', 'quake');
    const sides = new Set<string>();
    let ticks = 0;
    until(f, () => {
      if (own(f).phase !== 'strike') return true;
      const live = marks(f, 'live');
      ticks += 1;
      expect(live).toHaveLength(1);
      for (const h of live) {
        expect(untold([told], h.shape, GRAIN_L)).toHaveLength(0);
        if (h.shape.kind !== 'holed' || h.shape.of.kind !== 'sector') throw new Error(`the band of a Quake with a strip is a ${h.shape.kind} in its strike, no band with a hole`);
        expect(h.shape.hole).toEqual(told.hole);
        // About the tell's own middle, to the bit, and inside the tell's sides by less than the test's hair.
        expect(h.shape.of.dir).toBe(toldBand.dir);
        expect(h.shape.of.halfAngle).toBeLessThanOrEqual(toldBand.halfAngle);
        expect(toldBand.halfAngle - h.shape.of.halfAngle).toBeLessThan(NEAR);
        sides.add(`${h.shape.of.dir} ${h.shape.of.halfAngle}`);
      }
      for (const p of shownClear) expect(held(live, p)).toBe(false);
      for (const p of hairClear) expect(held(live, p)).toBe(false);
      return false;
    }, 'the end of the Quake\'s strike');
    // The band's sides are one made pair of numbers for the whole strike: no side is made anew on a tick.
    expect(sides.size).toBe(1);
    console.log(`READING LA7 strip on the gap's edge: the edge ${Math.abs(wrap(edge - lee.dir)).toExponential(2)} rad off the strip's line; ${hair.length} places within ${BITS} last bits of the angles of the gap's two edges, ${hairClear.length} of them shown clear by the tell and hurt on no tick; ${ticks} ticks of the strike, one mark with one pair of sides on all of them, ${(toldBand.halfAngle - [...sides].map((x) => Number(x.split(' ')[1]))[0]!).toExponential(2)} rad inside the tell's`);
  });

  it('no stone on the floor: no strip, and the Quake is the kit\'s whole band', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const st = planted(f);
    f.state.field.barriers = [];
    delete s(f).solid;
    quake(f, { x: ring.x, y: ring.y }, behind(st, ring, halfL(f)));
    wholeBand(f);
  });

  it('a stone within boggart.stone_min_from_L of the Boggart as the Quake starts: no strip; a hair further: the strip', () => {
    for (const [more, shown] of [[0, false], [NEAR, true]] as const) {
      const f = boggart();
      const st = planted(f);
      const from = { x: st.x - f.data.number('boggart.stone_min_from_L') - more, y: st.y };
      quake(f, from, behind(st, from, halfL(f)));
      expect(s(f).lee !== null).toBe(shown);
      if (!shown) wholeBand(f);
    }
  });

  it('a strip the ring wall would cut: no strip, though its middle line has room for the knight', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    // The stone against the east of the wall (the Smash that lands across the ring of light).
    const b = bossBody(f);
    const smashAt = { x: ring.x + ring.r - b.radius - reach(f) + half(f) / 2, y: ring.y };
    lock(f, 'charge', 'smash', smashAt, { x: smashAt.x + b.radius + f.data.number('rider_body_radius_L'), y: ring.y });
    untilPhase(f, 'strike', 'smash');
    const st = stone(f).shape;
    if (st.kind !== 'circle') throw new Error('the stone is not round');
    // The Boggart south of the stone and a little west: the strip would run north along the wall.
    const bearing = radians(360 / 4 - 360 / 30);
    const away = f.data.number('boggart.stone_min_from_L') * 2;
    const from = { x: st.x - Math.cos(bearing) * away, y: st.y - Math.sin(bearing) * away };
    expect(Math.hypot(from.x - ring.x, from.y - ring.y) + b.radius).toBeLessThan(ring.r);
    const knight = behind(st, from, f.data.number('rider_body_radius_L') + NEAR);
    expect(Math.hypot(knight.x - ring.x, knight.y - ring.y) + f.data.number('rider_body_radius_L')).toBeLessThan(ring.r);
    // The east corner of the strip's near end lies outside the ring.
    const far = behind(st, from, 0);
    const corner = { x: far.x + Math.sin(bearing) * halfL(f), y: far.y - Math.cos(bearing) * halfL(f) };
    expect(Math.hypot(corner.x - ring.x, corner.y - ring.y)).toBeGreaterThan(ring.r);
    quake(f, from, knight);
    wholeBand(f);
  });

  it('a prop that stands in the strip\'s width: no strip; the same prop a hair clear of it: the strip', () => {
    for (const [into, shown] of [[NEAR, false], [-NEAR, true]] as const) {
      const f = boggart();
      const ring = f.state.boss!.ring!;
      const st = planted(f);
      const r = f.data.number('rider_body_radius_L');
      const along = Math.hypot(st.x - ring.x, st.y - ring.y) + st.r + halfL(f) * 2;
      f.state.field.solids = [{ id: stone(f).id + 1, class: 'small', shape: solidCircle(ring.x + along, ring.y + halfL(f) + r - into, r) }];
      quake(f, { x: ring.x, y: ring.y }, behind(st, ring, halfL(f)));
      expect(s(f).lee !== null).toBe(shown);
      if (!shown) wholeBand(f);
    }
  });

  it('a stone whose far side the band never reaches: no strip', () => {
    const f = boggart();
    const ring = f.state.boss!.ring!;
    const st = planted(f);
    // The Boggart west of the ring's middle, so that the stone's far side is as far from it as the band reaches.
    const from = { x: st.x + st.r - BAND.toL, y: st.y };
    expect(Math.hypot(from.x - ring.x, from.y - ring.y) + bossBody(f).radius).toBeLessThan(ring.r);
    quake(f, from, behind(st, from, f.data.number('rider_body_radius_L') + NEAR));
    wholeBand(f);
  });

  it('the knight reaches it in the tell less boss_reach_margin_s or there is no strip: to the tick', () => {
    for (const [more, shown] of [[-NEAR, true], [NEAR, false]] as const) {
      const f = boggart();
      const ring = f.state.boss!.ring!;
      const st = planted(f);
      // The place of the strip's middle line he is to reach: where his body stands clear of the stone.
      const place = behind(st, ring, f.data.number('rider_body_radius_L'));
      const near = halfL(f) - f.data.number('rider_hurt_radius_L');
      const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
      const tellS = f.data.number('breaker.quake.tell_s') + f.data.number('boss_first_loop_extra_tell_s');
      const rides = Math.floor(((tellS - f.data.number('boss_reach_margin_s')) * f.data.number('knight_ride_speed_L_s')) / stride);
      // He stands south of it and a little west, a straight ride from it with no solid in his way.
      const knight = at(place, radians(-(360 / 4) - 360 / 72), near + rides * stride + more);
      expect(Math.hypot(knight.x - ring.x, knight.y - ring.y) + f.data.number('rider_body_radius_L')).toBeLessThan(ring.r);
      quake(f, { x: ring.x, y: ring.y }, knight);
      expect(s(f).lee !== null).toBe(shown);
      if (!shown) wholeBand(f);
    }
  });
});

describe('Standing Stone: the tantrum (l.54, l.55, l.57)', () => {
  /** Rides the Quake's strike through, the knight where `rides` puts him on each tick; the tick the band passed the stone on. */
  function strike(f: BossFixture, rides: (passed: boolean, passing: boolean) => Vec): number {
    untilPhase(f, 'strike', 'quake');
    let passedAt = -1;
    until(f, () => {
      if (own(f).phase !== 'strike') return true;
      // The band's outer edge is beyond the stone's far side as this tick begins: the first such tick is the pass.
      const lee = s(f).lee!;
      const beyond = marks(f, 'live').map((h) => wholeOf(h.shape)).some((band) => band.kind === 'sector' && band.rOuter > lee.fromL);
      const passing = beyond && passedAt < 0;
      rideTo(f, rides(passedAt >= 0, passing));
      if (passing) passedAt = f.state.clock.tick + 1;
      return false;
    }, 'the end of the Quake\'s strike');
    expect(passedAt).toBeGreaterThan(0);
    return passedAt;
  }

  /** A place outside the strip: in the kit's gap, beyond the band's start. */
  function outside(f: BossFixture): Vec {
    return at(bossBody(f).pos, own(f).gapMid, f.state.boss!.ring!.r / 2);
  }

  it('a knight inside the strip as the band passes the stone: the Boggart stands open for boggart.tantrum_open_s as the Quake\'s recovery ends, then its normal opening, and the stone stands through both', () => {
    const f = boggart();
    sheltered(f);
    const lee = { ...s(f).lee! };
    const inStripNow = inStrip(f, lee.fromL + lee.halfL, 0);
    const strikeFrom = hazard(f).liveAt;
    strike(f, () => inStripNow);
    // The Quake's own strike and recovery are the kit's.
    expect(f.state.clock.tick - strikeFrom).toBe(f.ctx.ticks(planNumber('breaker.quake.strike_s')));
    expect(own(f).phase).toBe('recovery');
    expect(s(f).tantrum).toBe(true);
    const recoveryFrom = f.state.clock.tick;
    until(f, () => {
      if (own(f).phase === 'recovery') expect(f.state.boss!.open).toBe(false);
      return own(f).phase !== 'recovery';
    }, 'the end of the Quake\'s recovery');
    expect(f.state.clock.tick - recoveryFrom).toBe(f.ctx.ticks(planNumber('breaker.quake.recovery_s')));
    // The tantrum, on the tick the recovery ends: open, with the opening bonus, in its own pose.
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe('Standing Stone');
    expect(f.state.boss!.pose).toBe('tantrum');
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('boggart.tantrum_open_s')));
    expect(s(f).tantrum).toBe(false);
    const tantrumFrom = f.state.clock.tick;
    until(f, () => {
      if (own(f).phase === 'earned') {
        expect(f.state.boss!.open).toBe(true);
        expect(barriers(f)).toHaveLength(1);
      }
      return own(f).phase !== 'earned';
    }, 'the end of the tantrum');
    expect(f.state.clock.tick - tantrumFrom).toBe(f.ctx.ticks(f.data.number('boggart.tantrum_open_s')));
    // "Then it goes to haul out the stone, which is its normal opening" (l.54).
    expect(own(f).phase).toBe('opening');
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('boss_opening_s')));
    expect(barriers(f)).toHaveLength(1);
    until(f, () => own(f).loop === 1, 'the next loop');
    expect(barriers(f)).toHaveLength(0);
    expect(s(f)).toEqual({ armed: false, x: s(f).x, y: s(f).y, lee: null, mark: -1, passed: false, tantrum: false });
  });

  it('a knight outside the strip as the band passes: no tantrum, and the opening follows the recovery', () => {
    const f = boggart();
    sheltered(f);
    const out = outside(f);
    strike(f, () => out);
    expect(s(f).passed).toBe(true);
    expect(s(f).tantrum).toBe(false);
    const seen: string[] = [];
    until(f, () => {
      if (seen.at(-1) !== own(f).phase) seen.push(own(f).phase);
      return own(f).loop === 1;
    }, 'the next loop');
    expect(seen).toEqual(['recovery', 'opening', 'tell']);
  });

  it('what it says (beats.ts, sayMoment): the tantrum\'s pound on the tick the tantrum begins, once; with the knight outside the strip none', () => {
    const f = boggart();
    const pound = momentOf(f, /boggart_tantrum_pound/);
    sheltered(f);
    const lee = { ...s(f).lee! };
    const inStripNow = inStrip(f, lee.fromL + lee.halfL, 0);
    strike(f, () => inStripNow);
    until(f, () => {
      if (own(f).phase === 'recovery') expect(moments(f, pound)).toEqual([]);
      return own(f).phase !== 'recovery';
    }, 'the end of the Quake\'s recovery');
    expect(own(f).phase).toBe('earned');
    const from = f.state.clock.tick;
    expect(moments(f, pound)).toEqual([{ moment: pound, tick: from }]);
    until(f, () => own(f).loop === 1, 'the next loop');
    expect(moments(f, pound)).toEqual([{ moment: pound, tick: from }]);
    const g = boggart();
    sheltered(g);
    const out = outside(g);
    strike(g, () => out);
    until(g, () => own(g).loop === 1, 'the next loop');
    expect(moments(g, pound)).toEqual([]);
  });

  it('the tick the band passes the stone decides: inside on that tick alone earns it, inside on every tick but that one does not', () => {
    for (const earns of [true, false]) {
      const f = boggart();
      sheltered(f);
      const lee = { ...s(f).lee! };
      const inNow = inStrip(f, lee.fromL + lee.halfL, 0);
      const out = outside(f);
      const passedAt = strike(f, (_passed, passing) => (passing === earns ? inNow : out));
      expect(s(f).passed).toBe(true);
      expect(s(f).tantrum).toBe(earns);
      // The pass: the first tick of the strike that began with the band's outer edge beyond the stone's far side.
      const strikeFrom = passedAt - f.ctx.ticks(planNumber('breaker.quake.strike_s'));
      expect(strikeFrom).toBeLessThan(0 + passedAt);
    }
  });

  it('inside is his middle in the strip: a hair inside its edge or its near end earns it, a hair outside does not', () => {
    for (const [dAlong, dAcross, earns] of [[NEAR, -NEAR, true], [NEAR, NEAR, false], [-NEAR, -NEAR, false]] as const) {
      const f = boggart();
      sheltered(f);
      const lee = { ...s(f).lee! };
      const place = inStrip(f, lee.fromL + dAlong, lee.halfL + dAcross);
      strike(f, () => place);
      expect(s(f).tantrum).toBe(earns);
    }
  });

  it('the stronger form: the Twin Charge\'s tell starts as the tantrum ends, with no rest, and the opening follows the Twin Charge', () => {
    const f = boggart(true);
    sheltered(f);
    const lee = { ...s(f).lee! };
    const inNow = inStrip(f, lee.fromL + lee.halfL, 0);
    strike(f, () => inNow);
    untilPhase(f, 'earned');
    expect(own(f).attack).toBe('quake');
    expect(f.state.boss!.pose).toBe('tantrum');
    const from = f.state.clock.tick;
    until(f, () => own(f).phase !== 'earned', 'the end of the tantrum');
    expect(f.state.clock.tick - from).toBe(f.ctx.ticks(f.data.number('boggart.tantrum_open_s')));
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('twin');
    expect(f.state.boss!.open).toBe(false);
    expect(barriers(f)).toHaveLength(1);
    const seen: string[] = [];
    until(f, () => {
      const now = `${own(f).phase}/${own(f).attack}`;
      if (seen.at(-1) !== now) seen.push(now);
      return own(f).phase === 'opening';
    }, 'the opening');
    expect(seen.every((x) => x.endsWith('/twin'))).toBe(true);
    expect(seen).not.toContain('rest/twin');
    expect(barriers(f)).toHaveLength(1);
  });

  it('no strip, no tantrum: a knight behind a stone that shelters nothing earns none', () => {
    const f = boggart();
    const st = planted(f);
    const from = { x: st.x - f.data.number('boggart.stone_min_from_L'), y: st.y };
    const knight = behind(st, from, halfL(f));
    quake(f, from, knight);
    expect(s(f).lee).toBeNull();
    until(f, () => own(f).phase === 'opening' || own(f).phase === 'earned', 'what follows the Quake');
    expect(own(f).phase).toBe('opening');
  });
});

// O532 (J LA7, NOT TESTED until now): a Rise again while a strip is shown or a tantrum is owed. "The boss keeps
// its health; every tell and strike of its own is spent, an opening closes" and it "starts its loop again from
// the first attack" (ENEMIES-bosses.md l.196; LR34): the strip goes with the Quake it belonged to, a tantrum
// the cut Quake had earned is owed no longer, and the stone is taken up (breaker-la7.ts, the PICK of `rose`).
describe('Standing Stone: a Rise again in a Quake with a strip (ENEMIES-bosses.md l.196; l.53, l.54)', () => {
  /** The knight's Rise again, as the rider's module calls it (the contract's revision 1: BossModule.rest). */
  function rise(f: BossFixture): void {
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
  }

  /** What the signature holds with no stone, no strip and no tantrum owed: the place of the last stone is kept, read by nothing. */
  function bare(f: BossFixture) {
    return { armed: false, x: s(f).x, y: s(f).y, lee: null, mark: -1, passed: false, tantrum: false };
  }

  /**
   * Rides from a Rise again to the loop's opening, the knight in no strip: where the Quake of the loop that
   * began again shows one, he stands on its line on the Boggart's other side, away from the stone. Gives
   * every phase with its attack that was met, in order, each once as it began.
   */
  function toOpening(f: BossFixture): string[] {
    const seen: string[] = [];
    until(f, () => {
      const now = `${own(f).phase}/${own(f).attack}`;
      if (seen.at(-1) !== now) seen.push(now);
      if (own(f).phase === 'tell' && own(f).attack === 'quake' && s(f).lee !== null) rideTo(f, inStrip(f, -s(f).lee!.fromL, 0));
      return own(f).phase === 'opening';
    }, 'the opening of the loop that began again');
    return seen;
  }

  it('in the tell, the strip shown: the band\'s mark is spent, no strip is held by the signature or the frame, the stone is taken up, and the loop begins again at the Charge', () => {
    const f = boggart();
    const pound = momentOf(f, /boggart_tantrum_pound/);
    sheltered(f);
    expect(own(f).phase).toBe('tell');
    expect(marks(f, 'tell').map((h) => h.shape.kind)).toEqual(['holed']);
    expect(own(f).lee).not.toBeNull();
    expect(barriers(f)).toHaveLength(1);
    rise(f);
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
    expect(s(f)).toEqual(bare(f));
    expect(own(f).lee).toBeNull();
    expect(own(f)).not.toHaveProperty('pieces');
    expect(barriers(f)).toHaveLength(0);
    expect(own(f).phase).toBe('rest');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('revive_boss_rest_s')));
    const seen = toOpening(f);
    expect(seen[0]).toBe('rest/');
    expect(seen[1]).toBe('tell/charge');
    expect(seen.some((x) => x.startsWith('earned/'))).toBe(false);
    expect(moments(f, pound)).toEqual([]);
  });

  it('in the strike, after the band passed the stone with the knight in the strip: the tantrum it had earned is owed no longer, and none is played in the loop that begins again', () => {
    const f = boggart();
    const pound = momentOf(f, /boggart_tantrum_pound/);
    sheltered(f);
    const lee = { ...s(f).lee! };
    rideTo(f, inStrip(f, lee.fromL + lee.halfL, 0));
    untilPhase(f, 'strike', 'quake');
    until(f, () => s(f).passed, 'the band passes the stone');
    expect(own(f).phase).toBe('strike');
    expect(s(f).tantrum).toBe(true);
    expect(marks(f, 'live').length).toBeGreaterThan(0);
    rise(f);
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
    expect(s(f)).toEqual(bare(f));
    expect(own(f).lee).toBeNull();
    expect(own(f)).not.toHaveProperty('pieces');
    expect(barriers(f)).toHaveLength(0);
    expect(f.state.boss!.open).toBe(false);
    const seen = toOpening(f);
    expect(seen.slice(0, 2)).toEqual(['rest/', 'tell/charge']);
    expect(seen.some((x) => x.startsWith('earned/'))).toBe(false);
    expect(moments(f, pound)).toEqual([]);
  });

  it('in the recovery, the tantrum owed and not yet begun: it is owed no longer; in the tantrum itself: the opening closes and the loop begins again', () => {
    const f = boggart();
    const pound = momentOf(f, /boggart_tantrum_pound/);
    sheltered(f);
    const lee = { ...s(f).lee! };
    rideTo(f, inStrip(f, lee.fromL + lee.halfL, 0));
    untilPhase(f, 'recovery', 'quake');
    expect(s(f).tantrum).toBe(true);
    rise(f);
    expect(s(f)).toEqual(bare(f));
    expect(barriers(f)).toHaveLength(0);
    const seen = toOpening(f);
    expect(seen.slice(0, 2)).toEqual(['rest/', 'tell/charge']);
    expect(seen.some((x) => x.startsWith('earned/'))).toBe(false);
    expect(moments(f, pound)).toEqual([]);

    const g = boggart();
    sheltered(g);
    const leeG = { ...s(g).lee! };
    rideTo(g, inStrip(g, leeG.fromL + leeG.halfL, 0));
    until(g, () => own(g).phase === 'earned', 'the tantrum');
    expect(g.state.boss!.open).toBe(true);
    expect(moments(g, pound)).toHaveLength(1);
    tick(g);
    rise(g);
    expect(g.state.boss!.open).toBe(false);
    expect(s(g)).toEqual(bare(g));
    expect(barriers(g)).toHaveLength(0);
    const after = toOpening(g);
    expect(after.slice(0, 2)).toEqual(['rest/', 'tell/charge']);
    expect(after.some((x) => x.startsWith('earned/'))).toBe(false);
    // The one pound of the tantrum that was cut, and no second.
    expect(moments(g, pound)).toHaveLength(1);
  });
});

// O532 (J LA7, NOT TESTED until now): the strip against the real rider's hit. The tests above judge places of
// the floor; here the rider's own module takes the band's hits (its step 10, takeHits) on a knight who stands
// through the Quake's whole tell and strike. "The band passes on both sides of the stone and the strip behind
// it stays safe" (LA7-gloaming-glade.md l.54).
describe('Standing Stone: the strip against the real rider (l.53, l.54)', () => {
  type Lee = NonNullable<ReturnType<typeof s>['lee']>;

  /**
   * The Quake with its strip shown, ridden from its tell to its recovery with the real rider held at a place
   * given by the strip's own measures. Gives the hits that landed on him, and whether he stood in the kit's gap.
   */
  function stood(place: (lee: Lee, f: BossFixture) => { along: number; across: number }): { hits: SimEvent[]; gap: boolean; from: number; told: string; moved: number } {
    const f = boggart(false, LAND, true);
    sheltered(f);
    const lee = { ...s(f).lee! };
    const where = place(lee, f);
    const p = inStrip(f, where.along, where.across);
    const before = events(f, 'riderHit').length;
    // The name the Quake's marks carry, as its tell shows it.
    const told = marks(f, 'tell')[0]!.attack;
    // Long enough for the tell and the strike: a limit of the test, no number of the game.
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    let ticks = 0;
    // How far the rider's own step carried him from the place he was put at, at most: he stands.
    let moved = 0;
    while (!(own(f).phase === 'recovery' && own(f).attack === 'quake')) {
      rideTo(f, p);
      f.state.rider.prev = { ...p };
      tickWithHits(f);
      moved = Math.max(moved, Math.hypot(f.state.rider.pos.x - p.x, f.state.rider.pos.y - p.y));
      ticks += 1;
      if (ticks > limit) throw new Error('never reached: the Quake\'s recovery');
    }
    return { hits: events(f, 'riderHit').slice(before), gap: inGap(f, p, 0), from: bossBody(f).id, told, moved };
  }

  /** So many places along the strip, evenly from its near end to its far end: a count of the test. */
  const ALONG = 8;
  const alongs = (from: number, to: number): number[] => Array.from({ length: ALONG + 1 }, (_, i) => from + ((to - from) * i) / ALONG);

  it('a knight on the strip\'s middle line, from the stone\'s far side to the ring wall, is hit by nothing through the whole Quake', () => {
    let places = 0;
    for (let i = 0; i <= ALONG; i++) {
      const got = stood((lee, f) => {
        // His body clear of the stone at the near end and of the ring wall at the far end, so that the
        // rider's own step moves him nowhere; the band's hit is asked with his hurt radius, which is less.
        const body = f.data.number('rider_body_radius_L');
        expect(f.data.number('rider_hurt_radius_L')).toBeLessThanOrEqual(body);
        return { along: alongs(lee.fromL + body + NEAR, lee.toL - body - NEAR)[i]!, across: 0 };
      });
      expect(got.moved, `place ${i}: he stands where he was put`).toBeLessThan(NEAR);
      expect(got.gap, `place ${i}: not in the kit's gap, so the strip alone keeps him`).toBe(false);
      expect(got.hits, `place ${i} of the middle line`).toEqual([]);
      places += 1;
    }
    expect(places).toBe(ALONG + 1);
  });

  it('the card\'s whole width beside the stone (l.53 "never narrower"): a knight whose hurt circle lies inside the strip against its edge, his body just past the stone\'s far side, is hit by nothing; his hurt circle a hair over the edge, he is hit', () => {
    for (const side of [1, -1]) {
      const safe = stood((lee, f) => ({ along: lee.fromL + f.data.number('rider_body_radius_L') + NEAR, across: side * (lee.halfL - f.data.number('rider_hurt_radius_L') - NEAR) }));
      expect(safe.gap).toBe(false);
      expect(safe.moved).toBeLessThan(NEAR);
      expect(safe.hits, `side ${side}: inside the strip against its edge`).toEqual([]);
      const over = stood((lee, f) => ({ along: lee.fromL + f.data.number('rider_body_radius_L') + NEAR, across: side * (lee.halfL - f.data.number('rider_hurt_radius_L') + NEAR) }));
      expect(over.gap).toBe(false);
      expect(over.moved).toBeLessThan(NEAR);
      expect(over.hits.length, `side ${side}: his hurt circle a hair over the strip's edge`).toBeGreaterThan(0);
      for (const h of over.hits) expect(h.type === 'riderHit' && h.from === over.from && h.attack).toBe(over.told);
    }
  });

  it('the same knight beside the strip, a body\'s width past its edge and out of the kit\'s gap, is hit by the Quake', () => {
    for (const side of [1, -1]) {
      const got = stood((lee, f) => ({ along: lee.fromL + lee.halfL, across: side * (lee.halfL + 2 * f.data.number('rider_hurt_radius_L')) }));
      expect(got.gap).toBe(false);
      expect(got.hits.length, `side ${side}`).toBeGreaterThan(0);
      expect(got.moved).toBeLessThan(NEAR);
      for (const h of got.hits) expect(h.type === 'riderHit' && h.from === got.from && h.attack).toBe(got.told);
    }
  });
});

// O1062 (J LA7 EDGE, NOT TESTED until now): the kit's gap against the real rider's hit, at the gap's very
// edge. The tests of the edge above judge places of no width by the contract's shapes; here the rider's own
// module takes the band's hits (step 10, takeHits) on a knight who stands, and where his hurt circle lies is
// judged by the rider's own reading of a shape (src/sim/rider/geometry.ts, shapeTouchesRider). "A gap of 50
// degrees is cut out of it, with its middle 110 degrees round from the line to the knight" (the kit's B3):
// a knight the tell shows clear at the gap's edge is hit by nothing, and one a little over the edge is hit.
describe('the Quake\'s gap against the real rider, at the gap\'s edge (O1062)', () => {
  /** How many halvings find the last place the tell shows clear: more than a double has bits. No number of the game. */
  const HALVINGS = 80;

  /** The Quake with its strip shown and the real rider; the fight stands in the Quake's tell. */
  function told(): { f: BossFixture; b: Vec; r: number; hurt: number; tells: Hazard['shape'][]; gap: number } {
    const f = boggart(false, LAND, true);
    sheltered(f);
    const b = { ...bossBody(f).pos };
    return {
      f, b,
      // The middle of the band's way: the floor the band crosses whole.
      r: (BAND.fromL + BAND.toL) / 2,
      hurt: f.data.number('rider_hurt_radius_L'),
      tells: marks(f, 'tell').map((h) => h.shape),
      gap: radians(f.data.number('breaker.quake.gap_deg')),
    };
  }

  /** The knight of the real rider held at a place from the tell to the Quake's recovery: the hits that landed on him. */
  function stoodAt(q: ReturnType<typeof told>, angle: number): { hits: SimEvent[]; moved: number; from: number; attack: string } {
    const { f } = q;
    const p = at(q.b, angle, q.r);
    const before = events(f, 'riderHit').length;
    const attack = marks(f, 'tell')[0]!.attack;
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    let ticks = 0;
    let moved = 0;
    while (!(own(f).phase === 'recovery' && own(f).attack === 'quake')) {
      rideTo(f, p);
      f.state.rider.prev = { ...p };
      tickWithHits(f);
      moved = Math.max(moved, Math.hypot(f.state.rider.pos.x - p.x, f.state.rider.pos.y - p.y));
      ticks += 1;
      if (ticks > limit) throw new Error('never reached: the Quake\'s recovery');
    }
    return { hits: events(f, 'riderHit').slice(before), moved, from: bossBody(f).id, attack };
  }

  /** Does the tell show the knight clear at this angle: no piece of it touches his hurt circle, by the rider's own reading. */
  const shownClear = (q: ReturnType<typeof told>, angle: number): boolean => {
    const p = at(q.b, angle, q.r);
    return !q.tells.some((shape) => shapeTouchesRider(shape, p, p, q.hurt));
  };

  /**
   * On one side of the gap, the last angle from the gap's middle at which the tell shows the knight clear and
   * the first at which it does not: two doubles with none between them, or as near as HALVINGS bring them.
   */
  function edgeOf(q: ReturnType<typeof told>, side: number): { clear: number; marked: number } {
    const mid = own(q.f).gapMid;
    let clear = mid;
    let marked = mid + (side * q.gap) / 2;
    expect(shownClear(q, clear), 'the gap\'s middle is shown clear').toBe(true);
    expect(shownClear(q, marked), 'a knight on the gap\'s edge line is not').toBe(false);
    for (let i = 0; i < HALVINGS; i++) {
      const half = (clear + marked) / 2;
      if (half === clear || half === marked) break;
      if (shownClear(q, half)) clear = half; else marked = half;
    }
    return { clear, marked };
  }

  for (const side of [1, -1]) {
    it(`${side > 0 ? 'the edge the gap ends at' : 'the edge the gap begins at'}: the knight at the last place the tell shows him clear is hit by nothing through the whole Quake, and half his hurt circle over the edge he is hit`, () => {
      const q = told();
      const { clear, marked } = edgeOf(q, side);
      // The two places are one hair of the angle apart, and both in the gap by his centre: his circle reaches the edge.
      expect(Math.abs(marked - clear)).toBeLessThan(NEAR);
      expect(inGap(q.f, at(q.b, clear, q.r), 0)).toBe(true);
      // The control of the place: it is not behind the stone, where the strip would keep him anyway.
      const lee = s(q.f).lee!;
      expect(Math.abs(byStrip(lee, at(q.b, clear, q.r)).across)).toBeGreaterThan(lee.halfL + q.hurt);

      const safe = stoodAt(q, clear);
      expect(safe.moved, 'he stands where he was put').toBeLessThan(NEAR);
      expect(safe.hits, 'shown clear by the tell, at the gap\'s very edge').toEqual([]);

      // The same Quake anew, the knight half his hurt circle further round, over the edge: the band lands on him.
      const q2 = told();
      const over = stoodAt(q2, marked + (side * q2.hurt) / 2 / q2.r);
      expect(over.moved).toBeLessThan(NEAR);
      expect(over.hits.length, 'half a hurt circle over the edge').toBeGreaterThan(0);
      for (const h of over.hits) expect(h.type === 'riderHit' && h.from === over.from && h.attack).toBe(over.attack);

      // The reading: how far over the edge the first hit lies, by rides of the real rider, each a Quake anew.
      // The frame ends the strike's band a rounding short of the gap (index.ts, quakeBand), so the first
      // place the tell marks is not hurt; the floor between is narrower than the test's hair.
      let unhurt = marked;
      let hurt = marked + (side * q.hurt) / 2 / q.r;
      for (let i = 0; i < HALVINGS; i++) {
        const half = (unhurt + hurt) / 2;
        if (half === unhurt || half === hurt) break;
        if (stoodAt(told(), half).hits.length > 0) hurt = half; else unhurt = half;
      }
      expect(Math.abs(hurt - marked)).toBeLessThan(NEAR);
      console.log(`READING LA7 gap's edge against the real rider, side ${side}: the knight ${q.r} L out, hurt radius ${q.hurt} L; the last angle shown clear and the first marked ${Math.abs(marked - clear).toExponential(2)} rad apart; the first hit ${Math.abs(hurt - marked).toExponential(2)} rad beyond the first marked place (${(Math.abs(hurt - marked) * q.r).toExponential(2)} L of floor the tell marks and no strike hurts)`);
    });
  }
});
