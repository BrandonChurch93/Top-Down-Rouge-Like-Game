// Bellside Sinkhole, the signature of the Bell-Diver Colossus, the Breaker of Blighted Mire (land 3):
// game-plan/boss-cards/LA3-blighted-mire.md l.31 to l.36. The rim and its lip at the Overhead Smash's lock, the
// solid disk the field lays as the strike ends, the longer open recovery the lip earns, and the plain Smash
// where the lip cannot fit. Every expected number is read from the settings or off card B2.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { BELLSIDE_SINKHOLE_KEY, bellsideSinkhole, sinkholeOwn } from '../../../src/sim/boss/breaker-la3';
import { RIDER_PASSING, pushOut, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, hazard, hit, own, phaseLog, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const LAND = bellsideSinkhole().land;
const QUARTER = Math.PI / 2;

/** The Bell-Diver Colossus in its ring, plain or stronger: the first such fight of the land. */
function colossus(strong = false): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

/** T49: the sinkhole's word of the contract's closed list (types.ts, BARRIER_WHATS); tsc holds the name. */
const DISK: BarrierWhat = 'disk';

function barriers(f: BossFixture): Barrier[] {
  return f.state.field.barriers ?? [];
}

/** From the Colossus's middle to the middle of the Smash's ring (card B2: centred its offset in front of the front edge). */
function reach(f: BossFixture): number {
  return f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
}

/**
 * The tick the rest before the Smash ends, with the Colossus and the rider where the test puts them: the
 * Smash locks on it, aimed from the one at the other.
 */
function lockSmash(f: BossFixture, colossusAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Smash');
  const b = bossBody(f);
  b.pos = { ...colossusAt };
  b.prev = { ...colossusAt };
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
}

/**
 * The Smash locked with its ring on the middle of the fight's ring, the Colossus west of it and facing east:
 * the lip fits, and its middle is south of the disk (the Colossus's right on a ground whose y grows down).
 */
function offered(f: BossFixture): { disk: Vec; r: number; lip: number; half: number } {
  const ring = ringOf(f);
  const disk = { x: ring.x, y: ring.y };
  lockSmash(f, { x: ring.x - reach(f), y: ring.y }, disk);
  const r = planNumber('breaker.smash.radius_L');
  return { disk, r, lip: QUARTER, half: f.data.number('colossus.sinkhole.lip_width_L') / 2 / r };
}

/** A place on the lip: against the rim from outside, at a bearing round the disk. */
function onRim(f: BossFixture, o: { disk: Vec; r: number }, bearing: number): Vec {
  return at(o.disk, bearing, o.r + f.data.number('rider_body_radius_L') / 2);
}

describe('Bellside Sinkhole: the rim and the lip at the lock (LA3-blighted-mire.md l.32)', () => {
  it('the rim is the Smash\'s own ring and the lip is an arc colossus.sinkhole.lip_width_L wide on the bell-arm side; nothing stands on the field yet', () => {
    const f = colossus();
    const o = offered(f);
    const g = sinkholeOwn(f.state.boss!);
    const mark = hazard(f).shape as { kind: 'circle'; x: number; y: number; r: number };
    expect(g.shown).toBe(true);
    expect({ x: g.x, y: g.y, r: g.r }).toEqual({ x: mark.x, y: mark.y, r: mark.r });
    expect(g.x).toBeCloseTo(o.disk.x);
    expect(g.y).toBeCloseTo(o.disk.y);
    expect(g.r).toBe(o.r);
    expect(g.lip).toBeCloseTo(o.lip);
    // The arc's length along the rim is the setting.
    expect(2 * g.half * g.r).toBeCloseTo(f.data.number('colossus.sinkhole.lip_width_L'));
    expect(g.reached).toBe(false);
    expect(barriers(f)).toEqual([]);
  });

  it('the Smash is the kit\'s own: its tell, its Heavy ring and its strike are those of card B2 with the first loop\'s extra', () => {
    const f = colossus();
    offered(f);
    const h = hazard(f);
    const n = f.data.number;
    expect(h.class).toBe('Heavy');
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n('breaker.smash.tell_s') + n('boss_first_loop_extra_tell_s')));
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(planNumber('breaker.smash.strike_s')));
  });

  it('the Charge and the Quake Stomp show no rim', () => {
    const f = colossus();
    untilPhase(f, 'tell', 'charge');
    expect(sinkholeOwn(f.state.boss!).shown).toBe(false);
    offered(f);
    untilPhase(f, 'tell', 'quake');
    expect(sinkholeOwn(f.state.boss!).shown).toBe(false);
    const laid = sinkholeOwn(f.state.boss!).solid;
    expect(barriers(f).map((b) => b.id)).toEqual([laid]);
    untilPhase(f, 'opening');
    // One disk, the Smash's: the Quake laid none.
    expect(sinkholeOwn(f.state.boss!).solid).toBe(laid);
    expect(barriers(f).every((b) => b.id === laid)).toBe(true);
  });
});

describe('Bellside Sinkhole: the disk (l.33)', () => {
  it('as the strike ends the field lays a solid disk on the ring\'s place for colossus.sinkhole.life_s: the boss\'s, passed by who stands in it until he is clear, and no hazard', () => {
    const f = colossus();
    const o = offered(f);
    untilPhase(f, 'strike', 'smash');
    expect(barriers(f)).toEqual([]);
    untilPhase(f, 'recovery', 'smash');
    const laid = barriers(f);
    expect(laid.length).toBe(1);
    const b = laid[0]!;
    expect(b.class).toBe('barrier');
    // T49: the maker says what it raises (the contract's BARRIER_WHATS), and the field copies the word.
    expect(b.what).toBe(DISK);
    expect(b.shape).toEqual(solidCircle(sinkholeOwn(f.state.boss!).x, sinkholeOwn(f.state.boss!).y, o.r));
    expect(b.until - f.state.clock.tick).toBe(f.ctx.ticks(f.data.number('colossus.sinkhole.life_s')));
    expect(b.owner).toBe('boss');
    expect(b.ownerId).toBe(bossBody(f).id);
    expect(b.passUntilClear).toBe(true);
    expect(b.stopsShots).toBeUndefined();
    // "no contact damage after B2" (l.35): the ring is spent and the disk is no mark of the fight.
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
    expect(sinkholeOwn(f.state.boss!).solid).toBe(b.id);
  });

  // The way-out check (ENEMIES-bosses.md l.145) rides him out of a solid he stands in from its rim (the
  // contract's moveRound), and counts no place farther than his straight reach: the disk shuts no attack out.
  it('a knight who stands in the disk as it is laid passes it, and the disk does not shut the next attack out: the Quake Stomp is told while it stands', () => {
    const f = colossus();
    offered(f);
    untilPhase(f, 'recovery', 'smash');
    expect(barriers(f)[0]!.passing).toEqual([RIDER_PASSING]);
    const end = barriers(f)[0]!.until;
    untilPhase(f, 'tell', 'quake');
    // The disk still stands, with him in it.
    expect(f.state.clock.tick).toBeLessThan(end);
    expect(barriers(f).length).toBe(1);
  });

  it('the disk leaves the field with the Colossus when it dies', () => {
    const f = colossus();
    offered(f);
    untilPhase(f, 'recovery', 'smash');
    expect(barriers(f).length).toBe(1);
    expect(hit(f, bossBody(f).hp * 2).killed).toBe(true);
    expect(barriers(f)).toEqual([]);
  });

  it('a Rise again takes the lip off and leaves the disk to its time', () => {
    const f = colossus();
    offered(f);
    untilPhase(f, 'recovery', 'smash');
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(sinkholeOwn(f.state.boss!).shown).toBe(false);
    expect(barriers(f).length).toBe(1);
  });
});

describe('Bellside Sinkhole: the lip (l.34)', () => {
  it('with the rider nowhere near the lip the recovery is card B2\'s, open, and the lip is unmarked when it ends', () => {
    const f = colossus();
    offered(f);
    untilPhase(f, 'recovery', 'smash');
    const plain = f.ctx.ticks(planNumber('breaker.smash.recovery_s'));
    expect(own(f).until - f.state.clock.tick).toBe(plain);
    expect(f.state.boss!.open).toBe(true);
    const log = phaseLog(f, () => own(f).phase !== 'recovery');
    expect(log.map((p) => p.ticks)).toEqual([plain]);
    expect(sinkholeOwn(f.state.boss!).reached).toBe(false);
    expect(sinkholeOwn(f.state.boss!).shown).toBe(false);
    expect(f.state.boss!.open).toBe(false);
  });

  it('the rider on the lip in the open recovery makes it colossus.sinkhole.open_s long from its first tick, open to its end, once', () => {
    const f = colossus();
    const o = offered(f);
    untilPhase(f, 'recovery', 'smash');
    const from = f.state.clock.tick;
    const plain = from + f.ctx.ticks(planNumber('breaker.smash.recovery_s'));
    const long = from + f.ctx.ticks(f.data.number('colossus.sinkhole.open_s'));
    expect(long).toBeGreaterThan(plain);
    tick(f);
    rideTo(f, onRim(f, o, o.lip));
    tick(f);
    expect(sinkholeOwn(f.state.boss!).reached).toBe(true);
    expect(own(f).until).toBe(long);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(long);
    // He rides off and on again: the recovery is no longer for it.
    rideTo(f, o.disk);
    tick(f);
    rideTo(f, onRim(f, o, o.lip));
    tick(f);
    expect(own(f).until).toBe(long);
    until(f, () => own(f).phase !== 'recovery', 'the end of the recovery');
    expect(f.state.clock.tick).toBe(long);
    expect(f.state.boss!.open).toBe(false);
    expect(own(f).phase).toBe('rest');
  });

  it('the Colossus takes the opening bonus through the longer recovery', () => {
    const f = colossus();
    const o = offered(f);
    untilPhase(f, 'recovery', 'smash');
    const plain = f.state.clock.tick + f.ctx.ticks(planNumber('breaker.smash.recovery_s'));
    rideTo(f, onRim(f, o, o.lip));
    until(f, () => f.state.clock.tick === plain, 'the tick card B2\'s recovery would end');
    expect(own(f).phase).toBe('recovery');
    const amount = bossBody(f).hp / 4;
    expect(hit(f, amount).dealt).toBeCloseTo(amount * (1 + f.data.number('open_bonus_boss')));
  });

  it('the arc\'s two ends count and a place past either does not; nor does a place off the rim or inside the disk', () => {
    const body = (f: BossFixture): number => f.data.number('rider_body_radius_L');
    const cases: { name: string; place: (f: BossFixture, o: ReturnType<typeof offered>) => Vec; reached: boolean }[] = [
      { name: 'one end', place: (f, o) => onRim(f, o, o.lip - o.half + NEAR), reached: true },
      { name: 'the other end', place: (f, o) => onRim(f, o, o.lip + o.half - NEAR), reached: true },
      { name: 'past one end', place: (f, o) => onRim(f, o, o.lip - o.half - NEAR), reached: false },
      { name: 'past the other end', place: (f, o) => onRim(f, o, o.lip + o.half + NEAR), reached: false },
      { name: 'the far side of the disk', place: (f, o) => onRim(f, o, o.lip + Math.PI), reached: false },
      { name: 'a body clear of the rim', place: (f, o) => at(o.disk, o.lip, o.r + body(f) + NEAR), reached: false },
      { name: 'inside the disk', place: (_f, o) => at(o.disk, o.lip, o.r - NEAR), reached: false },
    ];
    for (const c of cases) {
      const f = colossus();
      const o = offered(f);
      untilPhase(f, 'recovery', 'smash');
      rideTo(f, c.place(f, o));
      tick(f);
      expect(sinkholeOwn(f.state.boss!).reached, c.name).toBe(c.reached);
    }
  });

  // The real field lets no body stand half in the disk, as onRim puts him: it holds him AT its edge (the
  // contract's pushOut, the push the field's solids give), to the last digit on either side of it
  // (solids.ts, liesInSolid). A knight who closes on the disk from outside stands there and nowhere nearer.
  it('a rider the solid disk holds at its edge, at each of many places across the arc, has reached the lip', () => {
    /** How many places across the arc are tried: a limit of the test. */
    const PLACES = 48;
    const missed: string[] = [];
    for (let n = 0; n < PLACES; n++) {
      const f = colossus();
      const o = offered(f);
      const body = f.data.number('rider_body_radius_L');
      untilPhase(f, 'recovery', 'smash');
      const bearing = o.lip - o.half + NEAR + ((2 * (o.half - NEAR)) * n) / (PLACES - 1);
      // From a place where his body is half in the disk, pushed straight out of it.
      const half = at(o.disk, bearing, o.r + body / 2);
      const held = pushOut(solidCircle(o.disk.x, o.disk.y, o.r), half.x, half.y, body);
      expect(solidGap(solidCircle(o.disk.x, o.disk.y, o.r), held.x, held.y, body)).toBeCloseTo(0);
      rideTo(f, held);
      tick(f);
      if (!sinkholeOwn(f.state.boss!).reached) missed.push(`place ${n}: ${Math.hypot(held.x - o.disk.x, held.y - o.disk.y) - (o.r + body)} L beyond the rim and his body`);
    }
    expect(missed).toEqual([]);
  });

  it('the lip counts only in the recovery: a rider on it through the tell and the strike earns nothing', () => {
    const f = colossus();
    const o = offered(f);
    rideTo(f, onRim(f, o, o.lip));
    until(f, () => own(f).phase === 'strike' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the strike');
    expect(sinkholeOwn(f.state.boss!).reached).toBe(false);
    rideTo(f, o.disk);
    untilPhase(f, 'recovery', 'smash');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
  });
});

describe('Bellside Sinkhole: the lip that cannot fit (l.35)', () => {
  it('against the ring wall on the bell-arm side the Smash is the plain one: no rim, no lip, no disk', () => {
    const f = colossus();
    const ring = ringOf(f);
    // The Colossus by the south wall, facing east: its right is the wall.
    const south = ring.y + ring.r - bossBody(f).radius;
    lockSmash(f, { x: ring.x - reach(f), y: south }, { x: ring.x - reach(f) + bossBody(f).radius + f.data.number('rider_body_radius_L'), y: south });
    expect(sinkholeOwn(f.state.boss!).shown).toBe(false);
    expect(hazard(f).class).toBe('Heavy');
    expect(hazard(f).shape.kind).toBe('circle');
    untilPhase(f, 'recovery', 'smash');
    expect(barriers(f)).toEqual([]);
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    const log = phaseLog(f, () => own(f).phase !== 'recovery');
    expect(log.map((p) => p.ticks)).toEqual([f.ctx.ticks(planNumber('breaker.smash.recovery_s'))]);
  });

  // THE KEEPER'S ROW O2624 (rev 239; the lead's bb25 of Dec 10, 2026, 3:22 AM MT: "the middle of the lip
  // sought along the bell-arm half of the rim"): the lip was tried at one place, straight to the bell-arm
  // side, so a wall or a prop at that one place left the Smash plain where a lip could lie beside it.
  it('a solid on the place straight to the bell-arm side: the lip is offered turned off it, its whole arc on the bell-arm half of the rim, clear of the solid and inside the wall, and the rider on it earns the longer recovery', () => {
    const f = colossus();
    const ring = ringOf(f);
    const r = planNumber('breaker.smash.radius_L');
    const body = f.data.number('rider_body_radius_L');
    // A solid of the test's own where the rider would stand on the middle of the lip as it was first sought.
    const prop: Solid = { id: 1, class: 'small', shape: solidCircle(ring.x, ring.y + r + body, body) };
    f.state.field.solids = [prop];
    lockSmash(f, { x: ring.x - reach(f), y: ring.y }, { x: ring.x, y: ring.y });
    const g = sinkholeOwn(f.state.boss!);
    expect(g.shown).toBe(true);
    // The Colossus faces east: the bell-arm half of the rim is its south half, and the whole arc lies on it.
    expect(Math.abs(g.lip - QUARTER)).toBeGreaterThan(0);
    expect(Math.abs(g.lip - QUARTER)).toBeLessThanOrEqual(QUARTER - g.half + NEAR);
    expect(2 * g.half * g.r).toBeCloseTo(f.data.number('colossus.sinkhole.lip_width_L'));
    // A rider's body against the rim, at the arc's two ends and its middle: clear of the solid, inside the wall.
    for (const bearing of [g.lip - g.half, g.lip, g.lip + g.half]) {
      const p = at({ x: g.x, y: g.y }, bearing, g.r + body);
      expect(solidGap(prop.shape, p.x, p.y, body)).toBeGreaterThanOrEqual(0);
      expect(Math.hypot(p.x - ring.x, p.y - ring.y)).toBeLessThanOrEqual(ring.r - body);
    }
    untilPhase(f, 'recovery', 'smash');
    expect(barriers(f).map((x) => x.what)).toEqual([DISK]);
    const long = f.state.clock.tick + f.ctx.ticks(f.data.number('colossus.sinkhole.open_s'));
    tick(f);
    rideTo(f, onRim(f, { disk: { x: g.x, y: g.y }, r: g.r }, g.lip));
    tick(f);
    expect(g.reached).toBe(true);
    expect(own(f).until).toBe(long);
  });

  it('the ring wall across the place straight to the bell-arm side, and floor beside it: the lip is offered turned off the wall', () => {
    const f = colossus();
    const ring = ringOf(f);
    const r = planNumber('breaker.smash.radius_L');
    const body = f.data.number('rider_body_radius_L');
    // The Smash's ring so near the south wall that a rider against the rim's south point would stand a body beyond it.
    const disk = { x: ring.x, y: ring.y + ring.r - r - body };
    lockSmash(f, { x: disk.x - reach(f), y: disk.y }, disk);
    const g = sinkholeOwn(f.state.boss!);
    expect(g.shown).toBe(true);
    expect(Math.abs(g.lip - QUARTER)).toBeGreaterThan(0);
    expect(Math.abs(g.lip - QUARTER)).toBeLessThanOrEqual(QUARTER - g.half + NEAR);
    for (const bearing of [g.lip - g.half, g.lip, g.lip + g.half]) {
      const p = at({ x: g.x, y: g.y }, bearing, g.r + body);
      expect(Math.hypot(p.x - ring.x, p.y - ring.y)).toBeLessThanOrEqual(ring.r - body);
    }
  });

  it('solids all along the bell-arm half of the rim: the Smash is the plain one; the other half is never tried', () => {
    const f = colossus();
    const ring = ringOf(f);
    const r = planNumber('breaker.smash.radius_L');
    const body = f.data.number('rider_body_radius_L');
    const half = f.data.number('colossus.sinkhole.lip_width_L') / 2 / r;
    // Solids of the test's own where a rider would stand against the south half of the rim, half a lip apart:
    // every arc as wide as the lip holds one. The north half of the rim is clear floor.
    const solids: Solid[] = [];
    for (let bearing = 0; bearing <= Math.PI; bearing += half) {
      const p = at({ x: ring.x, y: ring.y }, bearing, r + body);
      solids.push({ id: solids.length + 1, class: 'small', shape: solidCircle(p.x, p.y, body) });
    }
    f.state.field.solids = solids;
    lockSmash(f, { x: ring.x - reach(f), y: ring.y }, { x: ring.x, y: ring.y });
    expect(sinkholeOwn(f.state.boss!).shown).toBe(false);
    untilPhase(f, 'recovery', 'smash');
    expect(barriers(f)).toEqual([]);
  });

  it('the one clear arc of the bell-arm half lies under the Colossus\'s own body: the Smash is the plain one', () => {
    const f = colossus();
    const ring = ringOf(f);
    const r = planNumber('breaker.smash.radius_L');
    const body = f.data.number('rider_body_radius_L');
    const half = f.data.number('colossus.sinkhole.lip_width_L') / 2 / r;
    // The Colossus stands west of the disk and faces east. How far round the rim from the bearing of the
    // Colossus a rider's body against the rim first stands clear of the Colossus's: by the three sides.
    const far = reach(f);
    const touch = bossBody(f).radius + body;
    const clearFrom = Math.acos((far * far + (r + body) * (r + body) - touch * touch) / (2 * far * (r + body)));
    expect(clearFrom).toBeGreaterThan(0);
    // Solids of the test's own against the south half of the rim, half a lip apart, from its east end to the
    // last place an arc that begins after it must still reach into the Colossus's body.
    const solids: Solid[] = [];
    for (let bearing = Math.PI - clearFrom - 2 * half; bearing > -half; bearing -= half) {
      const p = at({ x: ring.x, y: ring.y }, bearing, r + body);
      solids.push({ id: solids.length + 1, class: 'small', shape: solidCircle(p.x, p.y, body) });
    }
    f.state.field.solids = solids;
    // The arc that ends at the bearing of the Colossus is clear of every solid of these: its body alone is in the way.
    for (const bearing of [Math.PI - 2 * half, Math.PI - half, Math.PI]) {
      const p = at({ x: ring.x, y: ring.y }, bearing, r + body);
      for (const solid of solids) expect(solidGap(solid.shape, p.x, p.y, body)).toBeGreaterThan(0);
    }
    lockSmash(f, { x: ring.x - far, y: ring.y }, { x: ring.x, y: ring.y });
    expect(sinkholeOwn(f.state.boss!).shown).toBe(false);
    untilPhase(f, 'recovery', 'smash');
    expect(barriers(f)).toEqual([]);
  });

  it('the Breaker of another land lays no sinkhole', () => {
    const f = bossFixture();
    enter(f, 1);
    expect(f.state.boss!.own[BELLSIDE_SINKHOLE_KEY]).toBeUndefined();
    untilPhase(f, 'recovery', 'smash');
    expect(barriers(f)).toEqual([]);
  });
});
