// RULE 6 OF ADDENDUM 008 IN THE REAL LOOP (kit/addenda/008-a-boss-over-the-knight.md, rule 6: "From every
// lock that passed the check with the knight over the body, a rider who rides the check's way reaches the
// counted place before the strike, and is not hit"; rule 8, its third measure: "the count of hits in the
// test of rule 6"; the lead's order of Dec 4, 2026, 6:32 PM MT: "rule 6 of addendum 008 in the real loop at
// the four locks you found with the knight over a lord's body ... A kept test; if it is red, that is a
// finding").
//
// over-ride.test.ts holds the rule on the lords' fixture, the lord and the knight put by the test. Here
// nothing is put: the fight is the real loop's (union-ride.ts, createSim with buildModules()), and the locks
// are the ones the game itself comes to. The knight of shove.test.ts's fourth ride ('ridden in, hurt') is
// steered at the lord's middle on every tick from the lord's lock; a mark of the lord's hits him, in the
// grace of that hit he rides into the body, and a tell locks with his circle over it. Every such lock of
// that ride is taken, on every land: the ride is played again from the lock's own beginning to that tick,
// equal tick for tick, and from there the knight rides the check's way as the frame kept it (LordOwn.way):
// at the place where his circle is first clear, then at the counted place, and stands on it; to the end of
// that card's strike.
//
// What is held of each lock, each a clause of the rule or of rule 3 beside it:
// - the counted place is no place inside the body: its whole clear disk lay outside the lord's rim at the lock;
// - he is clear of the body no later than the check counted (rule 3: "never counts him clear sooner than the
//   game's own movement brings him clear at the no-upgrades riding speed");
// - he is on the counted place, within half the clear disk of its middle, on a tick of the tell;
// - the strike comes, and he is not hit: no `riderHit` is said from the lock to the strike's end, and on no
//   tick of the strike does his place lie inside a live mark of the lord's.
// PICK ("is not hit" names no measure; the knight of that ride comes into the body in the grace of a hit, and
// a lock may fall inside that grace, when no hit lands whatever he does): BOTH are held, the loop's own word
// (riderHit) and his place against the live marks, so that a grace cannot pass the rule for him. To undo:
// drop the count of the marks.
// PICK (rule 6 says "every lock"; no line names which rides): the locks are those of that one ride on each
// land, with a gate struck after each GATE_EVERY ticks so that every phase is ridden, as shove.test.ts rides
// it. The count a land is a measure, printed, and not held: a card moved by its owner moves it. Held: the
// rides hold the case at all.
//
// No number of the game is typed here: every one is read from the data by its name. The length of a ride,
// the ticks of its gates and the hair EDGE are the tests' own.
import { describe, expect, it, vi } from 'vitest';
import type { Vec } from '../../../../src/sim/contract/index';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import type { LordWay } from '../../../../src/sim/boss/lords/frame';
import { phasing } from '../../../../src/sim/rider/index';
import { inside } from './helpers';
import { LANDS, data, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000): each rides the real loop. Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The hair of a place's rounding. A test's own number. */
const EDGE = 1e-9;
/** The ticks of a ride from the lord's lock, and the ticks between two gates: shove.test.ts's own, so that the ride is that ride. */
const RIDE_TICKS = 9_000;
const GATE_EVERY = 2_500;

const riderR = data.number('rider_body_radius_L');
const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** A lock of the ride that passed the check with the knight over the body: the tick of the ride it fell on, and what the frame kept. */
interface Lock {
  tick: number;
  card: string;
  phase: number;
  way: LordWay;
  /** In the grace of a hit at the lock. */
  grace: boolean;
  /** How deep his circle lay under the lord's rim at the lock. */
  depth: number;
  /** How far the counted place lay outside the lord's rim at the lock. */
  placeOut: number;
}

/**
 * The ride of shove.test.ts's 'ridden in, hurt': from the lord's lock the knight is steered at the lord's
 * middle on every tick, and a gate is struck after each GATE_EVERY ticks. Ridden for `upTo` ticks; `seen` is
 * told of every tick on which a tell began.
 */
function riddenIn(land: number, upTo: number, seen: (r: LordRide, tick: number) => void): LordRide {
  const r = lordRide(land, 1);
  const lordId = r.body().id;
  let phase = 1;
  let last = '';
  for (let t = 0; t < upTo; t++) {
    const b = r.state.enemies.find((e) => e.id === lordId && !e.gone);
    if (!b || r.state.boss === null) break;
    r.step({ x: b.pos.x, y: b.pos.y });
    if (r.state.boss === null) break;
    const step = r.own().step;
    if (step === 'tell' && last !== 'tell') seen(r, t);
    last = step;
    if (t > 0 && t % GATE_EVERY === 0 && phase < r.phases) {
      r.strike();
      phase += 1;
    }
  }
  return r;
}

/** His circle's depth under the lord's rim: above 0, over the body. */
function depthOf(r: LordRide): number {
  const b = r.body();
  return riderR + b.radius - away(r.state.rider.pos, b.pos);
}

const found = new Map<number, Lock[]>();

/** Every lock of a land's ride that passed the check with the knight over the body. Ridden once. */
function locksOf(land: number): Lock[] {
  const had = found.get(land);
  if (had) return had;
  const locks: Lock[] = [];
  riddenIn(land, RIDE_TICKS, (r, tick) => {
    const way = r.own().way;
    // "A lock that passed the check with the knight over the body": the frame kept a way that begins in the body.
    if (way === null || way.clear === null) return;
    locks.push({
      tick, card: r.own().card, phase: r.own().phase, grace: phasing(r.state), depth: depthOf(r),
      placeOut: away(way.place, r.body().pos) - r.body().radius,
      way: { clear: { at: { ...way.clear.at }, ticks: way.clear.ticks }, place: { ...way.place } },
    });
  });
  found.set(land, locks);
  return locks;
}

interface Ridden {
  /** The ticks until his circle was clear of the body; -1: never. */
  clearIn: number;
  /** The tick of the tell on which he came on the counted place; -1: not before the strike. */
  onPlaceIn: number;
  /** The ticks of the tell and of the strike that he rode. */
  tells: number;
  strikes: number;
  /** The ticks of the strike on which his place lay inside a live mark of the lord's, and the hits the loop said. */
  inMark: number;
  said: number;
  /** The ticks of the ride on which he was in the grace of a hit. */
  grace: number;
}

/**
 * The ride played again to the lock's tick, and from there the check's way: at the place where his circle is
 * first clear while he is over the body, then at the counted place, and no thumb once he is nearer it than
 * one stride; to the end of that card's strike. (After over-ride.test.ts, rideTheWay.)
 */
function rideTheWay(land: number, lock: Lock): Ridden {
  let at = -1;
  const r = riddenIn(land, lock.tick + 1, (_, tick) => { at = tick; });
  // The ride is the same ride: the tell began on the same tick, of the same card, with the same way kept.
  expect([at, r.own().card, r.own().step], 'the ride played again comes to the same lock').toEqual([lock.tick, lock.card, 'tell']);
  expect(r.own().way, 'the ride played again keeps the same way').toEqual(lock.way);
  const kit = lordKit(data, land);
  const half = kit.wayOutClearL / 2;
  const stride = kit.rideLs / data.stepHz;
  const lordId = r.body().id;
  const out: Ridden = { clearIn: -1, onPlaceIn: -1, tells: 0, strikes: 0, inMark: 0, said: 0, grace: 0 };
  const from = r.events.length;
  for (let i = 1; r.state.boss !== null && r.own().card === lock.card && (r.own().step === 'tell' || r.own().step === 'strike'); i++) {
    const far = away(r.state.rider.pos, lock.way.place);
    if (phasing(r.state)) out.grace += 1;
    r.step(out.clearIn < 0 && depthOf(r) > EDGE ? lock.way.clear!.at : far > stride ? lock.way.place : 'still');
    if (r.state.boss === null) break;
    const now = r.state.rider.pos;
    if (out.clearIn < 0 && depthOf(r) <= EDGE) out.clearIn = i;
    const step = r.own().card === lock.card ? r.own().step : '';
    if (step === 'tell') {
      out.tells += 1;
      if (out.onPlaceIn < 0 && away(now, lock.way.place) <= half + EDGE) out.onPlaceIn = i;
    }
    if (step === 'strike') {
      out.strikes += 1;
      const live = r.state.hazards.filter((h) => h.ownerId === lordId && h.phase === 'live' && h.effect === undefined);
      if (live.some((h) => inside(h.shape, now))) out.inMark += 1;
    }
  }
  out.said = r.events.slice(from).filter((e) => e.type === 'riderHit').length;
  return out;
}

describe('addendum 008, rule 6, in the real loop: from every lock that passed the check with the knight over a lord\'s body, a rider who rides the check\'s way reaches the counted place before the strike and is not hit', () => {
  it('the rides hold the case: on some land a tell locked with the knight\'s circle over the lord\'s body and the check passed from the place where it is first clear', () => {
    const all = LANDS.flatMap((land) => locksOf(land).map((lock) => ({ land, ...lock })));
    console.log(`LORD OVER, the real loop, the knight steered at the lord's middle from the lock (${RIDE_TICKS} ticks a land, a gate every ${GATE_EVERY}): locks that passed the check with the knight over the body: ${LANDS.map((land) => `land ${land}: ${locksOf(land).length}`).join(', ')}; ${all.map((x) => `land ${x.land} tick ${x.tick} ${x.card} phase ${x.phase}, ${x.depth.toFixed(3)} L deep, ${x.grace ? 'in the grace of a hit' : 'outside a grace'}, counted clear in ${x.way.clear!.ticks} ticks, the counted place ${x.placeOut.toFixed(3)} L outside his rim`).join('; ')}`);
    expect(all.length).toBeGreaterThan(0);
    // Over the body at the lock, each of them: the way begins in it.
    expect(all.filter((x) => x.depth <= EDGE).map((x) => `land ${x.land} tick ${x.tick}`)).toEqual([]);
  });

  for (const land of LANDS) {
    it(`land ${land}: from each such lock the rider who rides the check's way is clear of the body no later than counted, is on the counted place in the tell, and no mark of the strike hits him`, () => {
      const locks = locksOf(land);
      let hits = 0;
      const lines: string[] = [];
      for (const lock of locks) {
        const what = `land ${land}, tick ${lock.tick}, ${lock.card}`;
        // The counted place is no place inside the body (addendum 007, rule 1): its whole clear disk lay outside his rim at the lock.
        expect(lock.placeOut, what).toBeGreaterThanOrEqual(lordKit(data, land).wayOutClearL / 2 - EDGE);
        expect(lock.way.clear!.ticks, what).toBeGreaterThanOrEqual(1);
        const ridden = rideTheWay(land, lock);
        hits += ridden.said + ridden.inMark;
        lines.push(`${what}: clear of the body in ${ridden.clearIn} ticks (counted ${lock.way.clear!.ticks}), on the counted place on tick ${ridden.onPlaceIn} of a tell of ${ridden.tells}, ${ridden.strikes} ticks of strike, ${ridden.inMark} of them inside a live mark, ${ridden.said} riderHit, ${ridden.grace} ticks in a grace`);
        expect(ridden.clearIn, what).toBeGreaterThan(0);
        expect(ridden.clearIn, what).toBeLessThanOrEqual(lock.way.clear!.ticks);
        expect(ridden.onPlaceIn, what).toBeGreaterThan(0);
        expect(ridden.strikes, what).toBeGreaterThan(0);
        expect(ridden.said, what).toBe(0);
        expect(ridden.inMark, what).toBe(0);
      }
      console.log(`LORD OVER, rule 6 in the real loop, land ${land}: ${locks.length} locks, ${hits} hits on the rider who rode the check's way (rule 8, the third measure)${lines.length ? `; ${lines.join('; ')}` : ''}`);
    });
  }
});
