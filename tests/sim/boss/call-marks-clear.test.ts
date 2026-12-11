// O2935 (the keeper's row; found by the giants' painter; the lead's bb52 and bb53 of Dec 10, 2026): IN THE TELL OF
// THE CALL TO ARMS NO ENTRY MARK LIES UNDER THE WARLORD OR UNDER THE FOOT OF HIS PLANTED STANDARD.
//
// The plan, game-plan/ENEMIES-bosses.md: l.490 "dashed entry marks appear at four points of the ring, at least
// 2 L from the rider"; l.491 "it plants the standard's foot in the ground"; l.492 "the guards step in at the
// marks"; l.495 "their entry marks give 1.0 s of warning"; l.108 "Helpers enter ... on an entry mark";
// game-plan/boss-cards/LA1-borderland-keep.md l.134, l.142 (the Warchief stands at the stakes of the ring).
//
// THE FAULT (measured on the first plain and the first stronger Warchief of the data, 8 starting numbers
// each, 72 calls): the role laid its four marks evenly round the wall from the rider's bearing alone, so in 13
// calls a mark lay nearer the Warchief's feet than his body and a guard's side by side, under him and his
// standard where no player reads it, and in 5 of the 16 rides a guard was born inside his body.
//
// THE CURE, THE BOSSES' BUILDER'S PICK, YES BY THE LEAD (bb53) AS A WORKING PICK: "the four marks stay even
// and are turned together round the wall by the least turn that clears him and the foot of his planted
// standard by the card's own 2 L; a mark nearer the rider than 2 L is left out as today."
//
// What is held, in both forms on the role's fixture, and in one real ride of each form:
//   1. the knight so placed that a mark of the old laying lies near the Warlord's point of the wall: the marks
//      are told in their count, on the wall, even (each a share round from the one before), each at least the
//      card's length from his feet, from the standard's foot and from the knight; and the turn is the least:
//      one mark stands at just that length, and no lesser turn, to either side, clears the two;
//   2. the knight so placed that the old laying is clear of the two: the marks stand on the old points, not
//      turned;
//   3. the real rides of the first fight of the data of that form, from the starting numbers at which the
//      faults showed: on every call each told mark is at least the card's length from his feet and from the
//      standard's foot, and no guard is born inside his body.
//
// THE SECOND CAUSE OF A GUARD BORN INSIDE HIM (found by the measure of the cure, Dec 10, 2026, 9:28 PM MT; the
// bosses' builder's working pick in his own file): where the knight has come within the helpers' clearance of
// a mark by the time the tell ends, the frame moves that guard along the wall to a point at the clearance
// from him (src/sim/boss/index.ts, entryOf; l.108 "Helpers enter at least 2 L from the rider through the ring
// wall or on an entry mark"), and of the two such points it took the nearer to the mark though it lay in the
// Warlord's body. The pick: the nearer of the two at which the helper's body does not overlap the boss's.
//
// THE ROLE'S MARKS WHERE NO CALL HAS LAID THEM (the boss roles' builder's word of Dec 10, 2026, 10:09 PM MT:
// "it takes the same two kept places where the body is in hand"): a beat of a land's signature that calls
// helpers at the role's own marks before the first Call to Arms has them laid by the same hand (warlord.ts,
// the seam `helpers`), and that laying named no place to keep clear of. No land's signature of today calls
// so: the test's own signature does. Held in clause 4.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { warlord, warlordKit, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit, WarlordSeams } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { at as placeAt, fightOf, rideTo, roleFixture, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** A test of this file rides the real loop: its own limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 ms). A limit of the test, not a number of the game. */
vi.setConfig({ testTimeout: 240_000 });

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
/** A length under which two places are one to this file's reading: a limit of the test, no number of the game. */
const HAIR = 1e-6;
const NONE = 0;
const ONE = 1;
const TWICE = 2;
const TURN = TWICE * Math.PI;
/** How many lesser turns to each side are tried to hold that the turn is the least: a limit of the test. */
const TRIED = 200;
/** The share of the reach of the Warlord's keep-clear, along the wall, that the old mark is laid off his point by: a part of the test, to the one side and to the other; no number of the game. */
const OFF_SHARE = 1 / 4;
/**
 * Which of the bed's starting numbers the real rides take, counted on from its first (the measure of Dec 10,
 * 2026, over the first eight): the first at which the fault of the marks showed in both forms, where in the
 * stronger form, the marks cured, a guard moved off its mark for the knight's sake was still born inside the
 * Warlord; and the one at which the same showed in the plain form. A choice of the test.
 */
const SHOWS = [2, 3];

type F = RoleFixture<WarlordKit>;
const own = (f: F) => warlordOwn(f.fight);
const telling = (f: F): boolean => own(f).phase === 'tell' && own(f).attack === 'call' && own(f).marks.length > NONE;
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));
const bearingOf = (ring: Vec, p: Vec): number => Math.atan2(p.y - ring.y, p.x - ring.x);
/** The turn from one bearing to another, the short way round. */
const turned = (from: number, to: number): number => {
  let d = (to - from) % TURN;
  if (d > TURN / TWICE) d -= TURN;
  if (d < -TURN / TWICE) d += TURN;
  return d;
};

/** The Warlord on the role's fixture, every place free, ridden to the first tick of its first call's tell, the knight where `ride` puts him before the first tick. */
function called(strong: boolean, ride?: (f: F) => Vec): F {
  const f = roleFixture((frame) => warlord(frame, []), 'Warlord', strong) as F;
  f.answer = () => true;
  if (ride) rideTo(f, ride(f));
  until(f, () => telling(f), 'the tell of the first Call to Arms');
  return f;
}

/** The points of the old laying: evenly round the wall, the first half a share round from the knight's bearing. */
function oldPoints(f: F): Vec[] {
  const ring = f.fight.ring!;
  const count = f.kit.call.marks;
  const from = bearingOf(ring, f.state.rider.pos);
  return Array.from({ length: count }, (_, k) => placeAt(ring, from + ((k + ONE / TWICE) * TURN) / count, ring.r));
}
/** The least a list of points stands from a place. */
const least = (points: readonly Vec[], p: Vec): number => Math.min(...points.map((m) => far(m, p)));

/**
 * Where the knight is put so that a mark of the old laying lies `off` of a turn round the wall from the
 * Warlord's own bearing: half a share back from that bearing, half way from the middle to where a mark could
 * come as near him as the card's length, so that every mark stays told wherever the four are turned to.
 */
function knightFor(f: F, feet: Vec, off: number): Vec {
  const ring = f.fight.ring!;
  expect(ring.r, 'the ring is wider than the card\'s length').toBeGreaterThan(f.kit.call.clearL);
  return placeAt(ring, bearingOf(ring, feet) + off - TURN / f.kit.call.marks / TWICE, (ring.r - f.kit.call.clearL) / TWICE);
}

describe('O2935: no entry mark of the Warlord\'s Call to Arms lies under him or under his standard\'s foot (ENEMIES-bosses.md l.490, l.491, l.492, l.495, l.108; the pick the lead said yes to, bb53)', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';

    for (const side of [ONE, -ONE]) {
      it(`1. ${form}, a mark of the old laying near his point of the wall, to the ${side > NONE ? 'side the bearing grows to' : 'other side'}: the marks are told even on the wall, each at least the card's length from his feet, from the standard's foot and from the knight, by the least turn`, () => {
        // Where he stands at his first call with the knight at the middle; then the knight is put for it and the stand is read anew.
        const bare = called(strong);
        const clear = bare.kit.call.clearL;
        const ring = bare.fight.ring!;
        const feet0 = { x: bare.body.pos.x, y: bare.body.pos.y };
        // How far round the wall his keep-clear reaches from his own bearing: the wall's points nearer him than the card's length.
        const out = far(feet0, ring);
        expect(out, 'he stands off the ring\'s middle').toBeGreaterThan(NONE);
        const reach = Math.acos((ring.r * ring.r + out * out - clear * clear) / (TWICE * ring.r * out));
        expect(reach, 'a part of the wall is nearer him than the card\'s length').toBeGreaterThan(NONE);
        const f = called(strong, (x) => knightFor(x, feet0, side * OFF_SHARE * reach));
        const feet = { x: f.body.pos.x, y: f.body.pos.y };
        const foot = { x: own(f).banner.x, y: own(f).banner.y };
        const rider = f.state.rider.pos;
        const old = oldPoints(f);
        // The premise: the old laying puts a mark nearer his feet than the card's length.
        expect(least(old, feet), 'the old laying has a mark nearer his feet than the card\'s length').toBeLessThan(clear - HAIR);

        const told = copyOf(own(f).marks);
        const count = f.kit.call.marks;
        const share = TURN / count;
        expect(told.length, 'the card\'s count of marks is told').toBe(count);
        for (let k = NONE; k < count; k += ONE) {
          expect(Math.abs(far(told[k]!, ring) - ring.r), `mark ${k} stands on the wall`).toBeLessThan(HAIR);
          expect(far(told[k]!, feet), `mark ${k} is at least the card's length from his feet`).toBeGreaterThanOrEqual(clear - HAIR);
          expect(far(told[k]!, foot), `mark ${k} is at least the card's length from the standard's foot`).toBeGreaterThanOrEqual(clear - HAIR);
          expect(far(told[k]!, rider), `mark ${k} is at least the card's length from the knight`).toBeGreaterThanOrEqual(clear);
          const next = told[(k + ONE) % count]!;
          expect(Math.abs(turned(bearingOf(ring, told[k]!), bearingOf(ring, next)) - share) * ring.r, `mark ${k} and the next stand a share apart: the four stay even`).toBeLessThan(HAIR);
        }
        // One turn for the four, from the old points, in their order.
        const turn = turned(bearingOf(ring, old[NONE]!), bearingOf(ring, told[NONE]!));
        for (let k = NONE; k < count; k += ONE) {
          expect(Math.abs(turned(bearingOf(ring, old[k]!), bearingOf(ring, told[k]!)) - turn) * ring.r, `mark ${k} is turned as the first is`).toBeLessThan(HAIR);
        }
        expect(Math.abs(turn), 'the four are turned').toBeGreaterThan(NONE);
        // The least turn: a mark stands at just the card's length from him or from the foot, toward the side the old mark lay off to ...
        expect(Math.min(least(told, feet), least(told, foot)), 'a mark stands at just the card\'s length').toBeLessThan(clear + HAIR);
        expect(Math.sign(turn), 'the turn goes to the side the old mark lay off his point to, the nearer way out').toBe(side);
        // ... and no lesser turn, to either side, clears the two.
        const from = bearingOf(ring, rider);
        for (let n = NONE; n < TRIED; n += ONE) {
          for (const way of [ONE, -ONE]) {
            const lesser = (way * Math.abs(turn) * n) / TRIED;
            const points = Array.from({ length: count }, (_, k) => placeAt(ring, from + (k + ONE / TWICE) * share + lesser, ring.r));
            expect(Math.min(least(points, feet), least(points, foot)), `a turn of ${lesser} leaves a mark nearer him or the foot than the card's length`).toBeLessThan(clear);
          }
        }
      });
    }

    it(`2. ${form}, the old laying clear of him and of the standard's foot: the marks stand on the old points, not turned`, () => {
      const bare = called(strong);
      const ring = bare.fight.ring!;
      const feet0 = { x: bare.body.pos.x, y: bare.body.pos.y };
      // The knight on the Warlord's own bearing: the two nearest marks of the old laying stand half a share to each side of it.
      const f = called(strong, (x) => placeAt(ring, bearingOf(ring, feet0), (ring.r - x.kit.call.clearL) / TWICE));
      const clear = f.kit.call.clearL;
      const old = oldPoints(f);
      expect(least(old, f.body.pos), 'the old laying is clear of his feet').toBeGreaterThanOrEqual(clear);
      expect(least(old, own(f).banner), 'the old laying is clear of the standard\'s foot').toBeGreaterThanOrEqual(clear);
      const told = copyOf(own(f).marks);
      expect(told.length, 'the card\'s count of marks is told').toBe(f.kit.call.marks);
      for (let k = NONE; k < told.length; k += ONE) expect(far(told[k]!, old[k]!), `mark ${k} stands on its old point`).toBeLessThan(HAIR);
    });

    for (const shows of SHOWS) it(`3. ${form}, the real ride of the first fight of the data of that form, the bed's first starting number counted on by ${shows}: on every call each told mark is at least the card's length from his feet and from the standard's foot, and no guard is born inside his body`, () => {
      const where = fightOf('Warlord', strong);
      const row = data.level(where.level);
      const who = where.fight;
      const clear = warlordKit(data, where.land).call.clearL;
      const seed = BED_SEEDS[NONE]! + shows;
      const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
      sim.state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
      sim.state.clock.wave = ticksOf(row.fights[who]!.atS) - ONE;
      const rider = new EveryTickRider(seed);
      const state = sim.state;
      // The test's own patience: twice the level's length.
      const cap = TWICE * ticksOf(row.lengthS);
      let last = -ONE;
      let liveAt = -ONE;
      let known = new Set<number>();
      let calls = NONE;
      let born = NONE;
      const under: string[] = [];
      const inside: string[] = [];
      for (let steps = NONE; steps < cap && state.run.end === null; steps += ONE) {
        sim.step(rider.inputs(state));
        const fight = state.boss;
        if (fight === null) {
          if (calls > NONE) break;
          continue;
        }
        if (fight.fight !== who) break;
        const body = state.enemies.find((e) => e.id === fight.enemyId);
        if (!body) continue;
        const told = fight.entryMarks;
        if (told && told.from !== last) {
          last = told.from;
          liveAt = told.liveAt;
          calls += ONE;
          const foot = warlordOwn(fight).banner;
          told.marks.forEach((m, k) => {
            if (far(m, body.pos) < clear - HAIR) under.push(`call ${calls}, tick ${state.clock.tick}, mark ${k}: ${far(m, body.pos).toFixed(TWICE)} L from his feet`);
            if (far(m, foot) < clear - HAIR) under.push(`call ${calls}, tick ${state.clock.tick}, mark ${k}: ${far(m, foot).toFixed(TWICE)} L from the standard's foot`);
          });
          known = new Set(state.enemies.map((e) => e.id));
        }
        if (state.clock.tick === liveAt) {
          for (const e of state.enemies) {
            if (known.has(e.id) || e.form !== 'helper') continue;
            born += ONE;
            if (far(e.pos, body.pos) < e.radius + body.radius) inside.push(`call ${calls}, tick ${state.clock.tick}: a guard born ${far(e.pos, body.pos).toFixed(TWICE)} L from his middle, the two radii ${e.radius} and ${body.radius}`);
          }
        }
      }
      console.log(`[call-marks clear] ${form}, ${where.level} fight ${who}, starting number ${seed}: ${calls} calls, ${born} guards born; marks nearer him or the foot than the card's length ${under.length}; guards born inside his body ${inside.length}`);
      expect(calls, 'the fight has a Call to Arms').toBeGreaterThan(NONE);
      expect(born, 'guards are born at the marks').toBeGreaterThan(NONE);
      expect(under, 'no told mark is nearer his feet or the standard\'s foot than the card\'s length').toEqual([]);
      expect(inside, 'no guard is born inside his body').toEqual([]);
    });
  }
});

/** The seconds of each part of the test's own beat: a stand-in of the test, no number of the game. */
const PART_S = 1;

/**
 * The Warlord with a signature of this test's own: at the first joint of its loop, before any Call to Arms, a
 * beat with no mark that calls the card's count of guards at the role's own marks. Ridden to the tick the
 * helpers are asked for; the knight where `ride` puts him before the first tick.
 */
function beaten(strong: boolean, ride?: (f: F) => Vec): { f: F; before: number } {
  let played = false;
  const seams: WarlordSeams = {};
  const f = roleFixture((frame) => warlord(frame, [{ land: fightOf('Warlord', strong).land, role: 'Warlord', name: 'a test', key: 'test', seams }]), 'Warlord', strong) as F;
  f.answer = () => true;
  seams.beat = (_state, _ctx, _fight, body) => {
    if (played) return null;
    played = true;
    return {
      name: 'a test', marks: [], clearOf: null, tellS: PART_S, strikeS: PART_S, recoveryS: PART_S, openS: NONE, instead: false, by: body.id, face: null,
      helpers: { behaviour: f.kit.guards[NONE]!, count: f.kit.call.marks },
    };
  };
  if (ride) rideTo(f, ride(f));
  const before = f.calls.helpers.length;
  until(f, () => f.calls.helpers.length > before || own(f).attack === 'call', 'the helpers of the test\'s beat');
  return { f, before };
}

describe('O2935, the role\'s marks where no call has laid them: a beat that calls helpers at the role\'s own marks before the first Call to Arms asks for none under the Warlord (warlord.ts, the seam `helpers`; the boss roles\' builder\'s word of 10:09 PM MT)', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the plain form';
    for (const side of [ONE, -ONE]) {
      it(`4. ${form}, a mark of the old laying near his point of the wall, to the ${side > NONE ? 'side the bearing grows to' : 'other side'}: each helper is asked for on the wall, at least the card's length from his feet and from the knight, and as many are asked for as with the knight where the old laying is clear`, () => {
        // Where he stands when the beat's helpers are asked for, the knight on his own bearing (the old laying clear of him).
        const bare = beaten(strong, (x) => placeAt(x.fight.ring!, bearingOf(x.fight.ring!, x.body.pos), (x.fight.ring!.r - x.kit.call.clearL) / TWICE));
        const asked = bare.f.calls.helpers.length - bare.before;
        expect(own(bare.f).attack, 'the helpers come before the first Call to Arms').not.toBe('call');
        expect(asked, 'the beat\'s helpers are asked for').toBeGreaterThan(NONE);
        const clear = bare.f.kit.call.clearL;
        const ring = bare.f.fight.ring!;
        const feet0 = { x: bare.f.body.pos.x, y: bare.f.body.pos.y };
        const out = far(feet0, ring);
        expect(out, 'he stands off the ring\'s middle').toBeGreaterThan(NONE);
        const reach = Math.acos((ring.r * ring.r + out * out - clear * clear) / (TWICE * ring.r * out));
        expect(reach, 'a part of the wall is nearer him than the card\'s length').toBeGreaterThan(NONE);

        const { f, before } = beaten(strong, (x) => knightFor(x, feet0, side * OFF_SHARE * reach));
        const feet = { x: f.body.pos.x, y: f.body.pos.y };
        const rider = f.state.rider.pos;
        // The premise: the old laying puts a mark nearer his feet than the card's length.
        expect(least(oldPoints(f), feet), 'the old laying has a mark nearer his feet than the card\'s length').toBeLessThan(clear - HAIR);
        const came = f.calls.helpers.slice(before).map((h) => h.mark);
        expect(came.length, 'as many helpers are asked for as where the old laying is clear').toBe(asked);
        came.forEach((m, k) => {
          expect(Math.abs(far(m, ring) - ring.r), `helper ${k} is asked for on the wall`).toBeLessThan(HAIR);
          expect(far(m, feet), `helper ${k} is asked for at least the card's length from his feet`).toBeGreaterThanOrEqual(clear - HAIR);
          expect(far(m, rider), `helper ${k} is asked for at least the card's length from the knight`).toBeGreaterThanOrEqual(clear);
        });
      });
    }
  }
});
