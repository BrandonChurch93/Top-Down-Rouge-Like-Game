// THE LORDS OF LANDS 5 TO 8. This file is the second lords' agent's copy of the first agent's over-ride.test.ts
// (agent/lords 36d8642b; its rewrite of rule 8 (b): the knight's health made whole by the test's hand, his
// entries over the body counted by his own step, a hit's grace, the ring's wall and the lord's step), word for
// word but for the lands it names: that file loops lands 1 to 4 and offered the copy (its mails of Dec 3, 2026,
// 3:38 AM and 6:29 AM MT). Phase I of each lord only, as there. Where that file moves, this one is to be copied
// again.
//
// The knight over a lord's body, on the game's own movement (kit/addenda/008-a-boss-over-the-knight.md, rules
// 3, 4, 6 and 7; after the boss agent's tests/sim/boss/over-ride.test.ts on agent/boss). The rider here is the
// real one, with its shove and its shoveWay (B SHOVE, on main since trial t22, fa0ae7a1): the lords' way-out
// check reads that one function and copies nothing. way-out.test.ts proves what the check does with a way
// handed to it; this file proves the check against the knight as he really moves.
//
// Rule 6: "From every lock that passed the check with the knight over the body, a rider who rides the check's
// way reaches the counted place before the strike, and is not hit."
// Rule 3: the check "never counts him clear sooner than the game's own movement brings him clear at the
// no-upgrades riding speed".
//
// Every number of the game is read from the data by its name. Places, offsets and the lengths of a test's run
// are the tests' own.
import { describe, expect, it, vi } from 'vitest';
import { STEER_GRID } from '../../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../../src/sim/contract/index';
import * as riderModule from '../../../../src/sim/rider/index';
import { phasing, rider } from '../../../../src/sim/rider/index';
import type { LordWay } from '../../../../src/sim/boss/lords/frame';
import { NEAR, enter, hazards, inside, kit, lordBody, lordFixture, own, tick, until } from './helpers';
import type { LordFixture } from './helpers';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 1,066 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/**
 * B INSIDE's switch (src/sim/rider/index.ts SOLID_INSIDE; the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT),
 * read by its name where the tree has it: a tree before B INSIDE has no such name, and reads as off.
 */
const SOLID_INSIDE = (riderModule as unknown as { SOLID_INSIDE?: boolean }).SOLID_INSIDE === true;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The thumb: full tilt at a place, or none. */
function steerAt(f: LordFixture, to: Vec | null): void {
  const p = f.state.rider.pos;
  const d = to === null ? 0 : away(to, p);
  const x = to === null || d === 0 ? 0 : ((to.x - p.x) / d) * STEER_GRID;
  const y = to === null || d === 0 ? 0 : ((to.y - p.y) / d) * STEER_GRID;
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}

/** The rider's step 5 (his ride, the shove, the ring's wall), then the lord's tick. */
function tickRidden(f: LordFixture): void {
  rider.move(f.state, f.ctx);
  tick(f);
}

function reachOf(f: LordFixture, b: Enemy): number {
  return b.radius + f.data.number('rider_body_radius_L');
}

function over(f: LordFixture, b: Enemy): boolean {
  return away(f.state.rider.pos, b.pos) < reachOf(f, b) - NEAR * NEAR;
}

/** The farthest the game moves him in a tick: his no-upgrades stride and the soft shove's two parts (after the boss agent's mostStep). */
function mostStep(f: LordFixture): number {
  return (kit(f).rideLs + Math.SQRT2 * f.data.number('enemy_sep_push_L_s')) / f.data.stepHz;
}

interface Ridden { clearIn: number; onPlaceIn: number; hits: number; strikes: number; longest: number }

/**
 * From a lock that passed with the knight over the body: he rides the check's way, out of the body at the place
 * where his circle is first clear, then at the counted place, and stands on it; to the end of the strike.
 * A hit is the rider's own (his health; the real takeHits) and the mark's (his place inside a live mark).
 */
function rideTheWay(f: LordFixture, way: LordWay): Ridden {
  const b = lordBody(f);
  const half = kit(f).wayOutClearL / 2;
  const stride = kit(f).rideLs / f.data.stepHz;
  const out: Ridden = { clearIn: -1, onPlaceIn: -1, hits: 0, strikes: 0, longest: 0 };
  const hp = f.state.rider.hp;
  const card = own(f).card;
  for (let i = 1; own(f).card === card && (own(f).step === 'tell' || own(f).step === 'strike'); i++) {
    const was = { ...f.state.rider.pos };
    const far = away(was, way.place);
    steerAt(f, out.clearIn < 0 && over(f, b) ? way.clear!.at : far > stride ? way.place : null);
    tickRidden(f);
    const now = f.state.rider.pos;
    out.longest = Math.max(out.longest, away(now, was));
    if (out.clearIn < 0 && !over(f, b)) out.clearIn = i;
    if (own(f).step === 'tell' && out.onPlaceIn < 0 && away(now, way.place) <= half) out.onPlaceIn = i;
    if (own(f).step === 'strike') {
      out.strikes += 1;
      if (hazards(f).some((h) => h.phase === 'live' && inside(h.shape, now))) out.hits += 1;
    }
  }
  if (f.state.rider.hp < hp) out.hits += 1;
  return out;
}

/** A lord's fight on the last tick of a rest in a loop with plain tells: the next tick begins the next slot. */
function lastOfRest(land: number, rests: number): LordFixture {
  const f = lordFixture({ land, rider: true });
  enter(f);
  for (let n = 0; n <= rests; n++) {
    until(f, () => own(f).loop >= 1 && own(f).step === 'rest' && own(f).until - f.state.clock.tick > 1, 'a rest of a loop with plain tells');
    until(f, () => own(f).step === 'rest' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
  }
  return f;
}

function put(f: LordFixture, lordAt: Vec, knightAt: Vec): void {
  const b = lordBody(f);
  b.pos = { ...lordAt };
  b.prev = { ...lordAt };
  f.state.rider.pos = { ...knightAt };
  f.state.rider.prev = { ...knightAt };
  steerAt(f, null);
}

/**
 * The limit of one test of this file, in the machine's milliseconds: the rides' own (ride-suite.ts RIDE_MS).
 * A test here rides as many ticks as a lord's level is long on the real rider, and the time is the rider's
 * step with the knight pressed at the body. MEASURED Dec 3, 2026, 5:19 AM MT, one test alone: 0.2 s to 0.5 s
 * on this head; on trial/t27's tree (B INSIDE in it) land 2's test of rule 8 (b) took 3.3 s, against vitest's
 * 5 s for a test with no limit named, which a whole run on two cores crosses (J2 saw it fail once in a run of
 * tests/sim/boss and pass alone). It is a limit of the clock only: no rule of the game reads it.
 * Dec 4, 2026: the file's own named limit (the lead's rule of 1:22 AM MT; it was 60,000, the first agent's
 * file's, which this one copied).
 */
const OVER_RIDE_MS = FILE_LIMIT_MS;

describe('the knight over a lord\'s body on the real rider (addendum 008, rules 3, 6 and 7)', () => {
  for (const land of [5, 6, 7, 8]) {
    it(`land ${land}: the lord over a knight at eight places of the wall, beside his middle and under it, at the wall and off it, before each of three slots: where a card is told, the check started where his circle is first clear, a rider who rides its way is clear of the body no later than counted, is on the counted place before the strike and is not hit`, () => {
      let locks = 0;
      let told = 0;
      let hits = 0;
      let harmless = 0;
      let unmarked = 0;
      let slowest = 0;
      const cards = new Set<string>();
      for (const rests of [0, 1, 2]) {
        for (let k = 0; k < 8; k++) {
          for (const off of [-3 / 4, 0, 3 / 8]) {
            for (const inward of [0, 1 / 2]) {
              const f = lastOfRest(land, rests);
              const ring = f.state.boss!.ring!;
              const b = lordBody(f);
              const body = f.data.number('rider_body_radius_L');
              const a = (k * Math.PI) / 4;
              const inL = inward * b.radius;
              const turn = (off * reachOf(f, b)) / (ring.r - body);
              put(f,
                { x: ring.x + Math.cos(a) * (ring.r - b.radius - inL), y: ring.y + Math.sin(a) * (ring.r - b.radius - inL) },
                { x: ring.x + Math.cos(a + turn) * (ring.r - body - inL), y: ring.y + Math.sin(a + turn) * (ring.r - body - inL) });
              const what = `land ${land}, slot after ${rests} rests, place ${k}, off ${off}, inward ${inward}`;
              expect(over(f, b), what).toBe(true);
              tickRidden(f);
              locks += 1;
              if (own(f).step !== 'tell') {
                // No card and no fallback had a way out: the harmless recovery of l.30. No mark stands.
                expect(own(f).step, what).toBe('recovery');
                expect(hazards(f).length, what).toBe(0);
                harmless += 1;
                continue;
              }
              if (!over(f, b)) continue;
              if (hazards(f).length === 0) {
                // A card that lays no mark in its tell: nothing to answer, and no way was asked.
                expect(own(f).way, what).toBe(null);
                unmarked += 1;
                cards.add(own(f).card);
                continue;
              }
              const way = own(f).way!;
              expect(way, what).not.toBe(null);
              expect(way.clear, what).not.toBe(null);
              expect(way.clear!.ticks, what).toBeGreaterThanOrEqual(1);
              // The counted place is no place inside the body (addendum 007, rule 1).
              expect(away(way.place, b.pos), what).toBeGreaterThanOrEqual(b.radius + kit(f).wayOutClearL / 2 - NEAR);
              told += 1;
              cards.add(own(f).card);
              const ridden = rideTheWay(f, way);
              hits += ridden.hits;
              slowest = Math.max(slowest, ridden.clearIn / way.clear!.ticks);
              expect(ridden.clearIn, what).toBeGreaterThan(0);
              expect(ridden.clearIn, what).toBeLessThanOrEqual(way.clear!.ticks);
              expect(ridden.onPlaceIn, what).toBeGreaterThan(0);
              expect(ridden.strikes, what).toBeGreaterThan(0);
              expect(ridden.hits, what).toBe(0);
              expect(ridden.longest, what).toBeLessThanOrEqual(mostStep(f) + NEAR);
            }
          }
        }
      }
      console.log(`LORD OVER, land ${land}: ${locks} locks with the knight over the lord's body; ${told} told a card with a mark and ${unmarked} a card with none in its tell (${[...cards].sort().join(', ')}), ${harmless} took the harmless recovery; ${hits} hits on the rider who rode the check's way; he was clear of the body in at most ${(slowest * 100).toFixed(0)}% of the ticks counted`);
      expect(told).toBeGreaterThan(0);
    }, OVER_RIDE_MS);
  }
  for (const land of [5, 6, 7, 8]) {
    it(`land ${land}, addendum 008 rule 8 (b), measured on the fixture: a rider who steers at the lord's middle for the whole fight does not put him to rest; ${SOLID_INSIDE ? 'with B INSIDE on, his own step never takes him into the body outside the grace of a hit and off the ring\'s wall: he stands at the rim, and only the lord\'s step or a hit\'s grace puts him over it' : 'B INSIDE not in this tree or off: he steps under the body, and locks are ridden'}; at each lock that passed with him over the body he rides the check's way, is on the counted place before the strike and is not hit, and steers at the middle again`, () => {
      const f = lordFixture({ land, rider: true });
      const b = enter(f);
      const ring = f.state.boss!.ring!;
      const body = f.data.number('rider_body_radius_L');
      const stride = kit(f).rideLs / f.data.stepHz;
      const m = {
        ticks: 0, locks: 0, tells: 0, over: 0, told: 0, harmless: 0, longest: 0, ridden: 0, hits: 0,
        // How he came over the body, a count an entry: by his own step (plain; in the grace of a hit; at the
        // ring's wall, where a side of the shove may be shut) or by the lord's step.
        byStep: 0, byGrace: 0, byWall: 0, byLord: 0,
        // The ticks on which his step at the middle was cut short at the rim, the ticks over the body, the
        // longest run of those, the hits he took steering so, and the tick at which they would have felled him.
        held: 0, overTicks: 0, overRun: 0, struck: 0, fell: -1,
      };
      let run = 0;
      let overRun = 0;
      // A span of the test: as many ticks as the lord's level is long.
      const span = f.ctx.ticks(f.data.number('lord_level_length_s'));
      // The test's hand: his health is made whole after every tick outside a ride of the way, so that the
      // measure spans the fight and a hit can land at every lock (a knight at no health takes none, and the
      // rule's "is not hit" would be asked of the marks alone). The hits and the tick of his fall are counted.
      const whole = f.state.rider.hp;
      let lost = 0;
      let last = { step: own(f).step, from: own(f).from };
      while (m.ticks < span) {
        steerAt(f, b.pos);
        const was = { ...f.state.rider.pos };
        const clear = !over(f, b);
        const grace = phasing(f.state);
        const atWall = away(was, ring) >= ring.r - body - stride;
        rider.move(f.state, f.ctx);
        const stepped = { ...f.state.rider.pos };
        const cameIn = clear && over(f, b);
        if (cameIn) {
          if (grace) m.byGrace += 1;
          else if (atWall) m.byWall += 1;
          else m.byStep += 1;
        }
        if (clear && !cameIn && !grace && away(stepped, was) < stride - NEAR && away(stepped, b.pos) - reachOf(f, b) < stride) m.held += 1;
        tick(f);
        if (clear && !cameIn && over(f, b)) m.byLord += 1;
        m.ticks += 1;
        if (over(f, b)) {
          m.overTicks += 1;
          overRun += 1;
          m.overRun = Math.max(m.overRun, overRun);
        } else overRun = 0;
        if (f.state.rider.hp < whole) {
          m.struck += 1;
          lost += whole - f.state.rider.hp;
          if (lost >= whole && m.fell < 0) m.fell = m.ticks;
          f.state.rider.hp = whole;
        }
        const o = own(f);
        const began = o.step !== last.step || o.from !== last.from;
        const told = began && o.step === 'tell';
        // The harmless recovery of l.30: a recovery that follows no strike.
        const harmless = began && o.step === 'recovery' && last.step !== 'strike';
        last = { step: o.step, from: o.from };
        if (!told && !harmless) continue;
        m.locks += 1;
        if (told) {
          m.tells += 1;
          run = 0;
        }
        if (!over(f, b)) continue;
        m.over += 1;
        if (harmless) {
          m.harmless += 1;
          run += 1;
          m.longest = Math.max(m.longest, run);
          continue;
        }
        m.told += 1;
        if (o.way === null) continue;
        expect(o.way.clear, `tick ${f.state.clock.tick}`).not.toBe(null);
        expect(o.way.clear!.ticks, `tick ${f.state.clock.tick}`).toBeGreaterThanOrEqual(1);
        const before = f.state.clock.tick;
        const ridden = rideTheWay(f, o.way);
        m.ticks += f.state.clock.tick - before;
        m.ridden += 1;
        m.hits += ridden.hits;
        expect(ridden.onPlaceIn, `the lock of tick ${before}, ${o.card}`).toBeGreaterThan(0);
        expect(ridden.hits, `the lock of tick ${before}, ${o.card}`).toBe(0);
        overRun = 0;
        last = { step: own(f).step, from: own(f).from };
      }
      console.log(`LORD OVER, rule 8 (b), the fixture, land ${land}, B INSIDE ${SOLID_INSIDE ? 'on' : 'not in this tree or off'}, a rider who steers at the lord's middle for ${m.ticks} ticks (phase I, no weapon, his health made whole by the test's hand: ${m.struck} hits taken steering so, ${m.fell < 0 ? 'not felled' : `felled at tick ${m.fell}`} without it): ${m.locks} locks (${m.tells} told a card), ${m.over} with the knight over the body; of those ${m.told} told a card and ${m.harmless} took the harmless recovery, the longest run of those ${m.longest}; ${m.ridden} locks ridden by the check's way, ${m.hits} hits; he came over the body ${m.byStep} times by his own step, ${m.byGrace} in the grace of a hit, ${m.byWall} at the ring's wall, ${m.byLord} by the lord's step; ${m.overTicks} ticks over it, the longest run ${m.overRun}; his step cut at the rim on ${m.held} ticks`);
      // Whichever way the counts speak, the lord is not silenced: cards are told, and where he was over the
      // body at a lock, at him there too.
      expect(m.tells).toBeGreaterThan(0);
      if (m.over > 0) expect(m.told).toBeGreaterThan(0);
      if (SOLID_INSIDE) {
        // What B INSIDE gives a lord's fight (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT): he cannot
        // ride into the body. The grace of a landed hit (BALANCE-feel.md l.251) and the ring's wall, where the
        // shove's side may be shut (addendum 008, rule 2, fifth bound), are the rider's own lines and counted.
        expect(m.byStep).toBe(0);
        expect(m.held).toBeGreaterThan(0);
      } else {
        // Without it he steps under the body, and the half above is asked of real locks.
        expect(m.byStep).toBeGreaterThan(0);
        expect(m.ridden).toBeGreaterThan(0);
      }
    }, OVER_RIDE_MS);
  }
});
