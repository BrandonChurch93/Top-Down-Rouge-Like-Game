// J OVER on the game's own movement (kit/addenda/008-a-boss-over-the-knight.md, rules 3, 4 and 6; the lead's
// order of Dec 3, 2026, 1:36 AM MT). The rider here is the real one, with its shove and its shoveWay (B SHOVE):
// the check reads that one function and copies nothing. over.test.ts proves what the check does with a way
// handed to it; this file proves the check against the knight as he really moves.
//
// Rule 6: "From every lock that passed the check with the knight over the body, a rider who rides the check's
// way reaches the counted place before the strike, and is not hit."
// Rule 3: the check "never counts him clear sooner than the game's own movement brings him clear at the
// no-upgrades riding speed".
// Rule 4: "Where both sides are shut ... the check fails ... The knight is moved through nothing, and nothing
// teleports."
//
// Every number of the game is read from the data by its name. Places, offsets and the lengths of a test's
// run are the tests' own.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, bossBody, bossFixture, enter, hazard, inside, own, tickWithWall, until } from './helpers';
import { STEER_GRID, solidCircle, solidGap } from '../../../src/sim/contract/index';
import * as riderModule from '../../../src/sim/rider/index';
import type { BossFixture } from './helpers';
import type { WayOut } from '../../../src/sim/boss/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

const rider = riderModule.rider;

/**
 * The rider's switch of the solid body, inside as at its rim (src/sim/rider/index.ts, SOLID_INSIDE; the
 * manager's mail BUILD-22 of Dec 3, 2026, point 1: after a grace "a giant's, a boss's or a lord's body is
 * solid again ... inside as at its rim"). Read off the module whole: a rider with no such switch is a rider
 * with it off.
 */
const SOLID_INSIDE = (riderModule as unknown as { SOLID_INSIDE?: boolean }).SOLID_INSIDE === true;

/** The thumb: full tilt at a place, or none. */
function steerAt(f: BossFixture, to: Vec | null): void {
  const p = f.state.rider.pos;
  const d = to === null ? 0 : away(to, p);
  const x = to === null || d === 0 ? 0 : ((to.x - p.x) / d) * STEER_GRID;
  const y = to === null || d === 0 ? 0 : ((to.y - p.y) / d) * STEER_GRID;
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}

/** The two bodies' reach: nearer than this his circle lies over the boss's body. */
function reachOf(f: BossFixture, b: Enemy): number {
  return b.radius + f.data.number('rider_body_radius_L');
}

function over(f: BossFixture, b: Enemy): boolean {
  return away(f.state.rider.pos, b.pos) < reachOf(f, b) - NEAR * NEAR;
}

/**
 * Inside the body, and not at its rim: his circle lies over it by more than the soft shove takes him out in
 * one tick (enemy_sep_push_L_s, BALANCE-feel.md l.248; the shove's pace, src/sim/rider/index.ts shoveOff). A
 * knight a body has just walked onto lies over it by less, and the shove of his next move sets him on the rim.
 */
function insideBody(f: BossFixture, b: Enemy): boolean {
  return reachOf(f, b) - away(f.state.rider.pos, b.pos) > f.data.number('enemy_sep_push_L_s') / f.data.stepHz;
}

/**
 * The farthest the game moves him in a tick: his no-upgrades stride, and the soft shove's two parts (straight
 * out of the body, and sideways where a wall stops it), each at the soft pace at most (B SHOVE's grid: a
 * shove's step is no longer than the pace by the root of two).
 */
function mostStep(f: BossFixture): number {
  return (f.data.number('knight_ride_speed_L_s') + Math.SQRT2 * f.data.number('enemy_sep_push_L_s')) / f.data.stepHz;
}

interface Ridden {
  /** The ticks until his circle was clear of the body. */
  clearIn: number;
  /** The tick of the tell on which he came on the counted place; -1 if he did not before the strike. */
  onPlaceIn: number;
  /** The ticks of the strike on which he was inside its mark. */
  hits: number;
  strikes: number;
  /** His longest step of a tick. */
  longest: number;
}

/**
 * From a lock that passed with the knight over the body: he rides the check's way, out of the body at the place
 * where his circle is first clear, then at the counted place, and stands on it; to the end of the strike.
 */
function rideTheWay(f: BossFixture, way: WayOut): Ridden {
  const b = bossBody(f);
  const half = f.data.number('way_out_clear_L') / 2;
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const out: Ridden = { clearIn: -1, onPlaceIn: -1, hits: 0, strikes: 0, longest: 0 };
  for (let i = 1; own(f).phase === 'tell' || own(f).phase === 'strike'; i++) {
    const was = { ...f.state.rider.pos };
    const far = away(was, way.place);
    // Out of the body first; then at the place, and no thumb once he is nearer it than one stride.
    steerAt(f, out.clearIn < 0 && over(f, b) ? way.clear!.at : far > stride ? way.place : null);
    tickWithWall(f);
    const now = f.state.rider.pos;
    out.longest = Math.max(out.longest, away(now, was));
    if (out.clearIn < 0 && !over(f, b)) out.clearIn = i;
    if (own(f).phase === 'tell' && out.onPlaceIn < 0 && away(now, way.place) <= half) out.onPlaceIn = i;
    if (own(f).phase === 'strike') {
      out.strikes += 1;
      if (inside(hazard(f).shape, now)) out.hits += 1;
    }
  }
  return out;
}

/** A fight on the last tick of a rest of a loop with plain tells: the next tick tries the loop's next place. */
function lastOfRest(fight: number): BossFixture {
  const f = bossFixture({ rider: true });
  enter(f, fight);
  until(f, () => own(f).loop >= 1 && own(f).phase === 'rest', 'a rest of a loop with plain tells');
  until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
  return f;
}

function put(f: BossFixture, bossAt: Vec, knightAt: Vec): void {
  const b = bossBody(f);
  b.pos = { ...bossAt };
  b.prev = { ...bossAt };
  f.state.rider.pos = { ...knightAt };
  f.state.rider.prev = { ...knightAt };
  steerAt(f, null);
}

const restTicks = (f: BossFixture): number => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);

describe('J OVER on the real rider: the way-out check with the knight over the boss\'s body (addendum 008)', () => {
  it('rule 6 and rule 3: the giant and the Ogre over a knight at eight places of the wall, beside its middle and under it, at the wall and off it: every lock tells an attack; a rider who rides the check\'s way is clear of the body no later than counted, on the counted place before the strike, and never in the strike\'s mark', () => {
    let locks = 0;
    let hits = 0;
    let slowest = 0;
    for (const fight of [0, 1]) {
      for (let k = 0; k < 8; k++) {
        // How far along the wall he stands from the body's middle, in parts of the two bodies' reach.
        for (const off of [-3 / 4, -3 / 8, 0, 3 / 8, 3 / 4]) {
          // The body's edge on the wall, and half its radius off it.
          for (const inward of [0, 1 / 2]) {
            const f = lastOfRest(fight);
            const ring = f.state.boss!.ring!;
            const b = bossBody(f);
            const body = f.data.number('rider_body_radius_L');
            const a = (k * Math.PI) / 4;
            const inL = inward * b.radius;
            const turn = (off * reachOf(f, b)) / (ring.r - body);
            put(f,
              { x: ring.x + Math.cos(a) * (ring.r - b.radius - inL), y: ring.y + Math.sin(a) * (ring.r - b.radius - inL) },
              { x: ring.x + Math.cos(a + turn) * (ring.r - body - inL), y: ring.y + Math.sin(a + turn) * (ring.r - body - inL) });
            const what = `fight ${fight}, place ${k}, off ${off}, inward ${inward}`;
            expect(over(f, b), what).toBe(true);
            tickWithWall(f);
            // The lock: his circle still over the body, and an attack is told.
            expect(over(f, b), what).toBe(true);
            expect(own(f).phase, what).toBe('tell');
            const way = own(f).way!;
            expect(way, what).not.toBe(null);
            expect(way.clear, what).not.toBe(null);
            // The counted place is no place inside the body (addendum 007, rule 1).
            expect(away(way.place, b.pos), what).toBeGreaterThanOrEqual(b.radius + f.data.number('way_out_clear_L') / 2 - NEAR);
            const ridden = rideTheWay(f, way);
            locks += 1;
            hits += ridden.hits;
            slowest = Math.max(slowest, ridden.clearIn / way.clear!.ticks);
            expect(ridden.clearIn, what).toBeGreaterThan(0);
            // Rule 3: never counted clear sooner than the game's own movement brings him clear.
            expect(ridden.clearIn, what).toBeLessThanOrEqual(way.clear!.ticks);
            expect(ridden.onPlaceIn, what).toBeGreaterThan(0);
            expect(ridden.strikes, what).toBeGreaterThan(0);
            expect(ridden.hits, what).toBe(0);
            // Rule 4: nothing teleports.
            expect(ridden.longest, what).toBeLessThanOrEqual(mostStep(f) + NEAR);
          }
        }
      }
    }
    console.log(`J OVER: rule 6: ${locks} locks passed with the knight over the body; ${hits} hits on the rider who rode the check's way; he was clear of the body in at most ${(slowest * 100).toFixed(0)}% of the ticks counted`);
    expect(locks).toBeGreaterThan(0);
  });

  it('rule 4 on the real shove: in a nook of the ring\'s wall and a prop on each side, the body over him, neither side is free: no attack is told, the boss rests, and nothing moves him; with one prop gone the next attack is told', () => {
    for (const fight of [0, 1]) {
      for (let k = 0; k < 8; k++) {
        const f = lastOfRest(fight);
        const ring = f.state.boss!.ring!;
        const b = bossBody(f);
        const body = f.data.number('rider_body_radius_L');
        const prop = f.data.number('prop_small_radius_L');
        const a = (k * Math.PI) / 4;
        const knightAt = { x: ring.x + Math.cos(a) * (ring.r - body), y: ring.y + Math.sin(a) * (ring.r - body) };
        // The body's middle half the two bodies' reach inward of him.
        const bossAt = { x: knightAt.x - Math.cos(a) * (reachOf(f, b) / 2), y: knightAt.y - Math.sin(a) * (reachOf(f, b) / 2) };
        // A prop against him on each side, along the wall.
        const beside = (side: number): Vec => ({ x: knightAt.x - Math.sin(a) * side * (prop + body), y: knightAt.y + Math.cos(a) * side * (prop + body) });
        f.state.field.solids = [1, -1].map((side, id) => ({ id, class: 'small' as const, shape: solidCircle(beside(side).x, beside(side).y, prop) }));
        const what = `fight ${fight}, place ${k}`;
        put(f, bossAt, knightAt);
        expect(over(f, b), what).toBe(true);
        expect(rider.shoveWay(f.state, f.ctx, b), what).toBeNull();
        let rests = 0;
        let endsAt = own(f).until;
        // Two rests of the land: the rest in the attack's place, and the loop's own after it.
        put(f, bossAt, knightAt);
        for (let i = 0; i < restTicks(f) * 2; i++) {
          // The body is held over him; he is set down once and never again.
          put(f, bossAt, f.state.rider.pos);
          tickWithWall(f);
          // The Ogre rests in the attack's place (l.145); the giant's inherited slot holds its approach (hookHolds).
          expect(fight === 0 ? ['rest', 'approach', 'opening'] : ['rest', 'opening'], what).toContain(own(f).phase);
          expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length, what).toBe(0);
          // Nothing moves him: he is where he stood, to the bit.
          // Nothing moves him: over all the ticks he is where he stood, to the arithmetic's own width (the
          // wall's clamp may set him a bit of a float off the place the test worked out).
          expect(away(f.state.rider.pos, knightAt), what).toBeLessThanOrEqual(NEAR * NEAR);
          if (own(f).phase === 'rest' && own(f).until !== endsAt && own(f).attack === '') rests += 1;
          endsAt = own(f).until;
        }
        if (fight === 1) expect(rests, what).toBeGreaterThanOrEqual(1);
        expect(own(f).way, what).toBe(null);
        // One side opens: the body lets him go by it, and an attack is told.
        f.state.field.solids = f.state.field.solids.slice(1);
        let waited = 0;
        while (own(f).phase !== 'tell') {
          const at = { ...f.state.rider.pos };
          put(f, bossAt, at);
          tickWithWall(f);
          for (const s of f.state.field.solids) expect(solidGap(s.shape, f.state.rider.pos.x, f.state.rider.pos.y, body), what).toBeGreaterThan(-NEAR);
          waited += 1;
          expect(waited, what).toBeLessThanOrEqual(restTicks(f) * 2 + f.ctx.ticks(f.data.number('boss_opening_s')));
        }
      }
    }
  });

  /** A fight with a rider who steers at the boss's middle on every tick; where `rides`, he rides the check's way from each lock that passed with him over the body. */
  function atTheMiddle(fight: number, rides: boolean): { ticks: number; locks: number; over: number; inside: number; told: number; rested: number; longestRests: number; ridden: number; hits: number; tells: number } {
    const f = bossFixture({ rider: true });
    const b = enter(f, fight);
    const out = { ticks: 0, locks: 0, over: 0, inside: 0, told: 0, rested: 0, longestRests: 0, ridden: 0, hits: 0, tells: 0 };
    let run = 0;
    // A span of the test: as many ticks as the level is long.
    const span = f.ctx.ticks(f.data.number('level_length_s'));
    let last = { phase: own(f).phase, until: own(f).until };
    while (out.ticks < span) {
      steerAt(f, b.pos);
      tickWithWall(f);
      out.ticks += 1;
      const o = own(f);
      const told = o.phase === 'tell' && last.phase !== 'tell';
      const rested = o.phase === 'rest' && o.attack === '' && (last.phase !== 'rest' || last.until !== o.until);
      last = { phase: o.phase, until: o.until };
      if (!told && !rested) continue;
      out.locks += 1;
      if (told) {
        run = 0;
        out.tells += 1;
      }
      if (!over(f, b)) continue;
      out.over += 1;
      if (insideBody(f, b)) out.inside += 1;
      if (told) {
        out.told += 1;
        // The lords' finding: he is never counted clear of the body with no time taken.
        expect(o.way!.clear, `fight ${fight}, tick ${f.state.clock.tick}`).not.toBe(null);
        expect(o.way!.clear!.ticks, `fight ${fight}, tick ${f.state.clock.tick}`).toBeGreaterThanOrEqual(1);
      } else {
        out.rested += 1;
        run += 1;
        out.longestRests = Math.max(out.longestRests, run);
      }
      if (told && rides && o.way !== null && o.way.clear !== null) {
        const before = f.state.clock.tick;
        const ridden = rideTheWay(f, o.way);
        out.ticks += f.state.clock.tick - before;
        out.ridden += 1;
        out.hits += ridden.hits;
        expect(ridden.onPlaceIn, `fight ${fight}, the lock of tick ${before}`).toBeGreaterThan(0);
        expect(ridden.hits, `fight ${fight}, the lock of tick ${before}`).toBe(0);
        last = { phase: own(f).phase, until: own(f).until };
      }
    }
    return out;
  }

  it('rule 8 (b), measured on the fixture: a rider who steers at the boss\'s middle for the whole fight does not put it to rest: attacks are told at him over the body', () => {
    for (const fight of [0, 1]) {
      const m = atTheMiddle(fight, false);
      console.log(`J OVER: rule 8 (b), the fixture, fight ${fight}, a rider who steers at the boss's middle for ${m.ticks} ticks: ${m.locks} locks (${m.tells} told an attack), ${m.over} with the knight over the body; of those ${m.told} told an attack and ${m.rested} ended in a rest; the longest run of rests one after another ${m.longestRests}`);
      // Whichever way the counts speak, the boss is not silenced: attacks are told, and where he was over the
      // body at a lock, at him there too.
      expect(m.tells).toBeGreaterThan(0);
      if (m.over > 0) expect(m.told).toBeGreaterThan(0);
    }
  });

  it('the steerer and the solid body: the rider\'s switch SOLID_INSIDE is on and no lock finds him inside the boss\'s body; a lock that finds his circle over it is ridden by the check\'s way and he is not hit (rule 6)', () => {
    // What a lock over the body does (rule 6) is asked above with the knight put over the body itself, at 160
    // locks, whatever the rider's switch. Here the steerer's own fights are counted.
    let ridden = 0;
    let hits = 0;
    let over = 0;
    let inside = 0;
    for (const fight of [0, 1]) {
      const m = atTheMiddle(fight, true);
      ridden += m.ridden;
      hits += m.hits;
      over += m.over;
      inside += m.inside;
    }
    console.log(`J OVER: the steerer at the boss's middle, the rider's SOLID_INSIDE ${SOLID_INSIDE ? 'on' : 'off'}: ${over} locks with his circle over the body, ${inside} of them inside it by more than a tick of the shove; ${ridden} locks ridden by the check's way, ${hits} hits`);
    // Every lock that did pass with his circle over the body was ridden by the check's way (atTheMiddle), not hit.
    expect(hits).toBe(0);
    // The ruling's thing: the body is solid inside as at its rim, so steering at its middle never lays him in it.
    expect(SOLID_INSIDE).toBe(true);
    expect(inside).toBe(0);
  });
});
