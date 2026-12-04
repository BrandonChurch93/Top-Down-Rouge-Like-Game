// J OVER (kit/addenda/008-a-boss-over-the-knight.md, rules 3, 4 and 6; the lead's order of Dec 3, 2026,
// 1:36 AM MT): the way-out check with the knight's circle over the boss's body as a tell locks. Rule 3 mends
// rule 1 of addendum 007 for this one case, and with it the test of ENEMIES-bosses.md l.145 that J T21 held
// ("a knight pinned against the wall by the boss's body is told no attack and the boss rests"): that test is
// rewritten here into the two cases. He can ride out of the body: an attack is told and can be escaped. He
// cannot: the rest (rule 4).
//
// The way out of the body is one function of the rider's module, shoveWay, read by the check and copied
// nowhere. In this file the rider is the stub, which has none, so the test hands the check a way of its own
// making (a ride along the ring's wall, or none): what is proved here is what the check does with a way.
// The proof on the game's own movement (rule 6 on the real shove) is in over-ride.test.ts once B SHOVE is in.
//
// Every number is read from the data by its name. A place of the Ogre or the knight is a place of the test.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, bossBody, bossFixture, enter, hazard, inside, own, rideTo, tick, until } from './helpers';
import { moveRound, solidCircle } from '../../../src/sim/contract/index';
import type { BossFixture } from './helpers';
import type { Enemy, Solid, Vec } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

interface Way { x: number; y: number; at: Vec; far: number }
type WayOf = (() => Way | null) | undefined;

/** Hand the check a way out of the body, or take the method away (a rider's module of before CONTRACT 3). */
function shoveWayIs(f: BossFixture, way: WayOf): void {
  const riderModule = f.ctx.modules.rider as { shoveWay?: () => Way | null };
  if (way === undefined) delete riderModule.shoveWay;
  else riderModule.shoveWay = way;
}

interface Pin { ring: { x: number; y: number; r: number }; b: Enemy; ogre: Vec; pinned: Vec; a: number; body: number; stride: number }

/** The Ogre's edge on the wall at one of eight places, the knight's edge on the wall beside its middle: he stands in its body. */
function pin(f: BossFixture, k: number): Pin {
  enter(f, 1);
  until(f, () => own(f).loop >= 1 && own(f).phase === 'rest', 'a rest of a loop with plain tells');
  until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  const body = f.data.number('rider_body_radius_L');
  const a = (k * Math.PI) / 4;
  const ogre = { x: ring.x + Math.cos(a) * (ring.r - b.radius), y: ring.y + Math.sin(a) * (ring.r - b.radius) };
  const pinned = { x: ring.x + Math.cos(a) * (ring.r - body), y: ring.y + Math.sin(a) * (ring.r - body) };
  expect(Math.hypot(ogre.x - pinned.x, ogre.y - pinned.y)).toBeLessThan(b.radius + body);
  return { ring, b, ogre, pinned, a, body, stride: f.data.number('knight_ride_speed_L_s') / f.data.stepHz };
}

/** The knight's place on the wall a turn round it from where he is pinned. */
function along(p: Pin, turn: number): Vec {
  return { x: p.ring.x + Math.cos(p.a + turn) * (p.ring.r - p.body), y: p.ring.y + Math.sin(p.a + turn) * (p.ring.r - p.body) };
}

/** The ride along the wall, to the one side, to where his circle is first clear of the Ogre's body: the place, the length, the strides. */
function alongTheWall(p: Pin, side: 1 | -1): Way & { strides: Vec[] } {
  const clearOf = p.b.radius + p.body;
  const per = p.stride / (p.ring.r - p.body);
  const strides: Vec[] = [];
  let turn = 0;
  while (Math.hypot(along(p, turn).x - p.ogre.x, along(p, turn).y - p.ogre.y) < clearOf) {
    turn += side * per;
    strides.push(along(p, turn));
  }
  return { x: -Math.sin(p.a) * side, y: Math.cos(p.a) * side, at: along(p, turn), far: strides.length * p.stride, strides };
}

/** One tick with the Ogre and the knight held where the test put them. */
function held(f: BossFixture, p: Pin): void {
  p.b.pos = { ...p.ogre };
  p.b.prev = { ...p.ogre };
  rideTo(f, p.pinned);
  rideTo(f, p.pinned);
  tick(f);
}

const told = (f: BossFixture): number => f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length;
const restTicks = (f: BossFixture): number => f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
const openingTicks = (f: BossFixture): number => f.ctx.ticks(f.data.number('boss_opening_s'));

/** Held under the body for four rests and an opening: no tell is laid, and the rests taken in an attack's place are counted. */
function restsWhileHeld(f: BossFixture, p: Pin): number {
  const rest = restTicks(f);
  let rests = 0;
  let endsAt = own(f).until;
  for (let i = 0; i < rest * 4 + openingTicks(f); i++) {
    held(f, p);
    expect(['rest', 'opening']).toContain(own(f).phase);
    expect(told(f)).toBe(0);
    if (own(f).phase === 'rest' && own(f).until !== endsAt) {
      expect(own(f).until - f.state.clock.tick).toBe(rest);
      if (own(f).attack === '') rests += 1;
    }
    endsAt = own(f).until;
  }
  return rests;
}

describe('the way-out check with the knight over the boss\'s body (addendum 008, rules 3 and 4)', () => {
  it('he can ride out of the body: an attack is told, the check starts where his circle is first clear with the reach less the ride there, the place it counts is clear of the body, and a rider who rides that way is on it before the strike and is never in the mark', () => {
    for (let k = 0; k < 8; k++) {
      for (const side of [1, -1] as const) {
        const f = bossFixture();
        const p = pin(f, k);
        const way = alongTheWall(p, side);
        shoveWayIs(f, () => way);
        let waited = 0;
        while (own(f).phase !== 'tell') {
          held(f, p);
          waited += 1;
          expect(waited).toBeLessThanOrEqual(restTicks(f) + openingTicks(f));
        }
        expect(told(f)).toBe(1);
        const found = own(f).way!;
        expect(found.clear).toEqual({ at: way.at, ticks: way.strides.length });
        // The place that counts: no place inside the body, nor nearer its edge than half the clear disk.
        const clear = f.data.number('way_out_clear_L');
        expect(Math.hypot(found.place.x - p.ogre.x, found.place.y - p.ogre.y)).toBeGreaterThanOrEqual(p.b.radius + clear / 2 - NEAR);
        // The ride: the way out of the body stride by stride, then steered straight at the place, the body
        // sliding him round it as a solid does and the wall holding him.
        const solids: Solid[] = [{ id: 1, class: 'small', shape: solidCircle(p.ogre.x, p.ogre.y, p.b.radius) }];
        let at = { ...p.pinned };
        let stridesDone = 0;
        let onPlaceAt = -1;
        let strikes = 0;
        for (let i = 0; own(f).phase === 'tell' || own(f).phase === 'strike'; i++) {
          if (stridesDone < way.strides.length) {
            at = way.strides[stridesDone]!;
            stridesDone += 1;
          } else {
            const dx = found.place.x - at.x;
            const dy = found.place.y - at.y;
            const d = Math.hypot(dx, dy);
            if (d > 0) {
              const step = Math.min(p.stride, d);
              const next = moveRound(solids, at.x, at.y, p.body, (dx / d) * step, (dy / d) * step);
              const out = Math.hypot(next.x - p.ring.x, next.y - p.ring.y);
              const most = p.ring.r - p.body;
              at = out > most ? { x: p.ring.x + ((next.x - p.ring.x) / out) * most, y: p.ring.y + ((next.y - p.ring.y) / out) * most } : { x: next.x, y: next.y };
            }
          }
          rideTo(f, at);
          p.b.pos = { ...p.ogre };
          p.b.prev = { ...p.ogre };
          tick(f);
          const now = own(f).phase;
          if (now === 'tell' && onPlaceAt < 0 && Math.hypot(at.x - found.place.x, at.y - found.place.y) <= clear / 2) onPlaceAt = i;
          if (now === 'strike') {
            strikes += 1;
            expect(onPlaceAt).toBeGreaterThanOrEqual(0);
            expect(inside(hazard(f).shape, at)).toBe(false);
          }
        }
        expect(strikes).toBeGreaterThan(0);
      }
    }
  });

  it('he cannot ride out, neither side free: no attack is told and the boss rests (rule 4; ENEMIES-bosses.md l.145); once a way is free the next attack is told', () => {
    for (let k = 0; k < 8; k++) {
      const f = bossFixture();
      const p = pin(f, k);
      shoveWayIs(f, () => null);
      expect(restsWhileHeld(f, p)).toBeGreaterThanOrEqual(2);
      expect(own(f).way).toBe(null);
      const way = alongTheWall(p, 1);
      shoveWayIs(f, () => way);
      let waited = 0;
      while (own(f).phase !== 'tell') {
        held(f, p);
        waited += 1;
        expect(waited).toBeLessThanOrEqual(restTicks(f) + openingTicks(f));
      }
      expect(told(f)).toBe(1);
    }
  });

  it('the ride out of the body leaves no reach: no attack is told and the boss rests (rule 4), however free the way', () => {
    const f = bossFixture();
    const p = pin(f, 0);
    const way = alongTheWall(p, 1);
    // A way as long as the knight rides in the longest tell of the fight: more than any tell's reach.
    const tells = (['breaker.smash.tell_s', 'breaker.quake.tell_s', 'breaker.charge.tell_s'] as const).map((name) => f.data.number(name));
    const far = Math.max(...tells) * f.data.number('knight_ride_speed_L_s');
    shoveWayIs(f, () => ({ ...way, far }));
    expect(restsWhileHeld(f, p)).toBeGreaterThanOrEqual(2);
  });

  it('with a rider\'s module that has no shoveWay (the contract before CONTRACT 3) no way out of the body is known: at the wall and on open ground alike no attack is told and the boss rests; the check never runs from a place over the body, where its slide would count him clear in one step (rule 3; the lords\' finding of Dec 3, 2026)', () => {
    // At the wall, the body between him and the ring.
    const f = bossFixture();
    const p = pin(f, 0);
    shoveWayIs(f, undefined);
    expect(restsWhileHeld(f, p)).toBeGreaterThanOrEqual(2);
    // On open ground: the Ogre at the ring's middle, he half the two bodies' reach from it, each way round.
    for (let k = 0; k < 8; k++) {
      const g = bossFixture();
      const q = pin(g, k);
      const far = (q.b.radius + q.body) / 2;
      const open: Pin = { ...q, ogre: { x: q.ring.x, y: q.ring.y }, pinned: { x: q.ring.x + Math.cos(q.a) * far, y: q.ring.y + Math.sin(q.a) * far } };
      shoveWayIs(g, undefined);
      expect(restsWhileHeld(g, open), `place ${k}`).toBeGreaterThanOrEqual(2);
      // The same place with the rider's own way out of the body: an attack is told.
      const h = bossFixture();
      held(h, { ...open, b: pin(h, k).b });
      expect(own(h).phase, `place ${k}`).toBe('tell');
      expect(own(h).way!.clear!.ticks, `place ${k}`).toBe(Math.ceil((q.b.radius + q.body - far) / q.stride));
    }
  });
});
