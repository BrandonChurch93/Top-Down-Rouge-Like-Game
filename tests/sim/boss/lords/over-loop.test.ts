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
// THE OTHER RIDES (row O1289 of the mapper's list; the lead's order of Dec 4, 2026, 9:30 PM MT: "rule 6's lock
// ridden on other rides of lands 3 to 8 ... LORD 35 found 0 locks there; ride more seeds and riders until each
// land shows a lock, or say after how many rides none came"). The ride above comes to such a lock on lands 1
// and 2 alone. On lands 3 to 8 a list of other riders is ridden in its order (RIDERS, below) until a ride
// shows such a lock; the rule is then held at every such lock of that ride, clause for clause as above. Where
// the whole list shows none, the count of rides is printed with the nearest it came. The last of the list is
// the one rider who times his hit to the next tell ('timed', below). Which land shows a lock,
// and on which ride, is a measure, printed, and not held: a card moved by its owner moves it.
// PICK (the order names "seeds and riders"; the seed is no part of a lord's ride as these are ridden: the
// rider of union-ride.ts takes his way from the test on every tick): the rides differ by their rider alone.
// To undo: a seed beside the rider in RIDERS, passed on to lordRide.
//
// A CARD OF TWO BEATS (found on the other rides: land 8, R6 First Light; game-plan/ENEMIES-lords.md l.719,
// "The later pair is a preview ... until the first pair has struck ... so it does not close floor on the first
// beat ... The first gaps, the floor under that preview, are the way out of the first beat"; l.722, "The 2.00 s
// handover is fully harmless ... take the longer of 2.00 s and the longest legal side-step"). The check at
// such a lock leaves a preview out (frame.ts), so its counted place may lie on the floor the later beat
// fills: a rider who stood on it to the strike's end was hit by the later pair (MEASURED here, red, before
// this was written).
// PICK (rule 6, "reaches the counted place before the strike, and is not hit", names no end of the ride; the
// plan gives the later beat a warning of its own, the handover): at a lock whose card shows a preview the
// rule's own ride ends on the tick the preview's fill starts. From that tick the rider answers the later beat
// as its own warning asks: he stands while his clear disk lies off every filled mark of the lord's, and rides
// at the nearest place whose disk does; his hits there are counted apart, and held at none as well. To undo:
// `beatTwoAt` below stays -1.
//
// No number of the game is typed here: every one is read from the data by its name. The length of a ride,
// the ticks of its gates, the hair EDGE and the measures of the other riders (RIDERS, SEEK) are the tests' own.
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
  /** The rider of the ride it fell on. */
  rider: Rider;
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

/** How a rider is steered outside a tell he answers: the place he rides at on a tick. */
type Thumb = 'at' | 'seek' | 'late' | 'wall' | 'timed';

/**
 * A rider of a ride from the lord's lock: steered by `first` to the ride's tick `from`, by `then` after it;
 * a gate is struck after each `gate` ticks.
 */
interface Rider {
  first: Thumb;
  then: Thumb;
  from: number;
  gate: number;
  /** Of a 'timed' rider: the ticks before the end of the lord's step in which he seeks his hit. */
  window?: number;
}

const nameOf = (x: Rider): string => `${x.from > 0 ? `'${x.first}' to tick ${x.from}, then ` : ''}'${x.then}'${x.window === undefined ? '' : ` in the last ${x.window} ticks of a step`}, a gate every ${x.gate}`;

/** The rider of shove.test.ts's 'ridden in, hurt': at the lord's middle on every tick. */
const AT: Rider = { first: 'at', then: 'at', from: 0, gate: GATE_EVERY };

/**
 * The search of a rider who seeks a mark: the rings round the lord's middle and the places on a ring that he
 * looks at, and how far out the last ring lies, in the lord's radius and three of the knight's. The tests' own.
 */
const SEEK = { rings: 12, places: 24, rimShare: 0.9 };

/**
 * The place a rider rides at on a tick of the ride (a rider of these rides to be hit; he answers no tell).
 *  - 'at': the lord's middle (the rider of LORD 35).
 *  - 'seek': the lord's middle while he is in the grace of a hit, while no mark of the lord's is live, and
 *    while he stands in one; else the place in a live mark of the lord's, of those looked at round the lord,
 *    with the shortest way from him to it and from it to the lord's middle. (He is over the body only in the
 *    grace of a hit: the shove puts him out. So he seeks the hit near the body.)
 *  - 'late': as 'seek', and at the lord's middle while the lord's step is a tell or a strike.
 *  - 'wall': as 'seek', the lord's middle taken as the place under his rim on the side of the ring's wall.
 *  - 'timed': he takes his hit shortly before a tell. Outside a grace he keeps off every mark of the lord's
 *    and of his helpers that can hurt, warned or live, at the nearest such place by the lord's rim; in the
 *    rider's `window`, the last ticks of a step of the lord's that is no tell, strike or break, he rides into a
 *    live one as 'seek' does. (The lord's step and its end are read from his own record, LordOwn: a rider of a
 *    test, who knows the fight.)
 */
function placeFor(thumb: Thumb, r: LordRide, b: { id: number; pos: Vec; radius: number }, window = 0): Vec | 'still' {
  if (thumb === 'timed') return timedFor(r, b, window);
  let mid: Vec = { x: b.pos.x, y: b.pos.y };
  const ring = r.state.boss!.ring;
  if (thumb === 'wall' && ring) {
    const d = away(b.pos, ring);
    if (d > EDGE) mid = { x: b.pos.x + ((b.pos.x - ring.x) / d) * b.radius * SEEK.rimShare, y: b.pos.y + ((b.pos.y - ring.y) / d) * b.radius * SEEK.rimShare };
  }
  if (thumb === 'at' || phasing(r.state)) return mid;
  if (thumb === 'late' && (r.own().step === 'tell' || r.own().step === 'strike')) return mid;
  const live = r.state.hazards.filter((h) => h.ownerId === b.id && h.phase === 'live' && h.effect === undefined);
  const me = r.state.rider.pos;
  if (live.length === 0 || live.some((h) => inside(h.shape, me))) return mid;
  return nearestIn(live, me, b) ?? mid;
}

/** The nearest place in a live one of the marks, of those looked at on the rings round the lord's middle: the shortest way from the knight to it and from it to the lord's middle. */
function nearestIn(live: readonly { shape: Parameters<typeof inside>[0] }[], me: Vec, b: { pos: Vec; radius: number }): Vec | null {
  let best: Vec | null = null;
  let least = Infinity;
  for (let ringOf = 1; ringOf <= SEEK.rings; ringOf++) {
    const rad = (ringOf * (b.radius + 3 * riderR) * 2) / SEEK.rings;
    for (let i = 0; i < SEEK.places; i++) {
      const a = (Math.PI * 2 * i) / SEEK.places;
      const p = { x: b.pos.x + Math.cos(a) * rad, y: b.pos.y + Math.sin(a) * rad };
      if (!live.some((h) => inside(h.shape, p))) continue;
      const d = away(p, me) + away(p, b.pos);
      if (d < least) {
        least = d;
        best = p;
      }
    }
  }
  return best;
}

/** The 'timed' thumb (placeFor). */
function timedFor(r: LordRide, b: { id: number; pos: Vec; radius: number }, window: number): Vec | 'still' {
  const mid: Vec = { x: b.pos.x, y: b.pos.y };
  if (phasing(r.state)) return mid;
  const o = r.own();
  const me = r.state.rider.pos;
  const theirs = new Set<number>([b.id, ...o.helpers.map((h) => h.id)]);
  const marks = r.state.hazards.filter((h) => theirs.has(h.ownerId) && h.phase !== 'spent' && h.effect === undefined && h.mark?.preview !== true);
  const waits = o.step !== 'tell' && o.step !== 'strike' && o.step !== 'break' && o.step !== 'warning';
  if (waits && o.until - r.state.clock.tick <= window) {
    const live = marks.filter((h) => h.phase === 'live');
    if (live.some((h) => inside(h.shape, me))) return mid;
    const into = nearestIn(live, me, b);
    if (into) return into;
  }
  // Off every mark, by the rim: the rings out from his rim, half a knight apart; the first ring that holds a clear place, its nearest.
  const ring = r.state.boss!.ring!;
  const reach = riderR * 2;
  for (let n = 0; n < SEEK.rings; n++) {
    const rad = b.radius + riderR * (1 + SEEK.rimShare / SEEK.rings) + n * riderR;
    let best: Vec | null = null;
    let least = Infinity;
    for (let i = 0; i < SEEK.places; i++) {
      // His own bearing from the lord first, then round.
      const a = Math.atan2(me.y - b.pos.y, me.x - b.pos.x) + (Math.PI * 2 * i) / SEEK.places;
      const p = { x: b.pos.x + Math.cos(a) * rad, y: b.pos.y + Math.sin(a) * rad };
      if (away(p, ring) > ring.r - reach || !clearOf(marks, p, reach)) continue;
      const d = away(p, me);
      if (d < least) {
        least = d;
        best = p;
      }
    }
    if (best) return least <= EDGE ? 'still' : best;
  }
  return mid;
}

/**
 * A ride from the lord's lock: the knight is steered by the rider's thumb on every tick, and a gate is struck
 * after each of the rider's `gate` ticks. With AT it is the ride of shove.test.ts's 'ridden in, hurt'. Ridden
 * for `upTo` ticks; `seen` is told of every tick on which a tell began, `each` of every tick ridden.
 */
function riddenIn(land: number, upTo: number, seen: (r: LordRide, tick: number) => void, rider: Rider = AT, each?: (r: LordRide, tick: number) => void): LordRide {
  const r = lordRide(land, 1);
  const lordId = r.body().id;
  let phase = 1;
  let last = '';
  for (let t = 0; t < upTo; t++) {
    const b = r.state.enemies.find((e) => e.id === lordId && !e.gone);
    if (!b || r.state.boss === null) break;
    r.step(placeFor(t < rider.from ? rider.first : rider.then, r, b, rider.window));
    if (r.state.boss === null) break;
    each?.(r, t);
    const step = r.own().step;
    if (step === 'tell' && last !== 'tell') seen(r, t);
    last = step;
    if (t > 0 && t % rider.gate === 0 && phase < r.phases) {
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

/** Every lock of a land's ride with a rider that passed the check with the knight over the body. */
function locksIn(land: number, rider: Rider, each?: (r: LordRide, tick: number) => void): Lock[] {
  const locks: Lock[] = [];
  riddenIn(land, RIDE_TICKS, (r, tick) => {
    const way = r.own().way;
    // "A lock that passed the check with the knight over the body": the frame kept a way that begins in the body.
    if (way === null || way.clear === null) return;
    locks.push({
      rider, tick, card: r.own().card, phase: r.own().phase, grace: phasing(r.state), depth: depthOf(r),
      placeOut: away(way.place, r.body().pos) - r.body().radius,
      way: { clear: { at: { ...way.clear.at }, ticks: way.clear.ticks }, place: { ...way.place } },
    });
  }, rider, each);
  return locks;
}

const found = new Map<number, Lock[]>();

/** Every such lock of a land's ride with the rider steered at the lord's middle. Ridden once. */
function locksOf(land: number): Lock[] {
  const had = found.get(land);
  if (had) return had;
  const locks = locksIn(land, AT);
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
  /** The tick of the way on which a preview of the lock began to fill (a card of two beats); -1: the card showed none. */
  beatTwoAt: number;
  /** After that tick: the ticks of the strike inside a live mark, and the hits the loop said. */
  laterInMark: number;
  laterSaid: number;
  /** Each hit the loop said, as the loop said it: the tick of the way it fell on, the step of the card, the attack and the body it came from. */
  hits: string[];
}

/** The marks of the lord's that can hurt and are not spent, a preview left out as the check leaves it. */
const filled = (r: LordRide, lordId: number) => r.state.hazards.filter((h) => h.ownerId === lordId && h.phase !== 'spent' && h.effect === undefined && h.mark?.preview !== true);

/** A place whose clear disk (its middle and SEEK.places places of its rim) lies off every one of the marks. */
function clearOf(marks: readonly { shape: Parameters<typeof inside>[0] }[], p: Vec, half: number): boolean {
  const rim = Array.from({ length: SEEK.places }, (_, i) => ({ x: p.x + Math.cos((Math.PI * 2 * i) / SEEK.places) * half, y: p.y + Math.sin((Math.PI * 2 * i) / SEEK.places) * half }));
  return [p, ...rim].every((q) => !marks.some((h) => inside(h.shape, q)));
}

/**
 * The answer to a later beat (a preview that fills): no thumb while his clear disk lies off every filled mark
 * of the lord's; else the nearest place, of those looked at on rings round him one clear disk apart, whose
 * disk does, inside the ring's wall and off the lord's body.
 */
function answerOf(r: LordRide, lordId: number, half: number): Vec | 'still' {
  const marks = filled(r, lordId);
  const me = r.state.rider.pos;
  const reach = half + riderR;
  if (clearOf(marks, me, reach)) return 'still';
  const ring = r.state.boss!.ring!;
  const b = r.body();
  for (let n = 1; n * half <= ring.r * 2; n++) {
    let best: Vec | null = null;
    for (let i = 0; i < SEEK.places; i++) {
      const a = (Math.PI * 2 * i) / SEEK.places;
      const p = { x: me.x + Math.cos(a) * n * half, y: me.y + Math.sin(a) * n * half };
      if (away(p, ring) > ring.r - reach || away(p, b.pos) < b.radius + reach || !clearOf(marks, p, reach)) continue;
      best = best ?? p;
    }
    if (best) return best;
  }
  return 'still';
}

/**
 * The ride played again to the lock's tick, and from there the check's way: at the place where his circle is
 * first clear while he is over the body, then at the counted place, and no thumb once he is nearer it than
 * one stride; to the end of that card's strike. (After over-ride.test.ts, rideTheWay.) Where the card showed
 * a preview at the lock, from the tick its fill starts he answers the later beat (answerOf).
 */
function rideTheWay(land: number, lock: Lock): Ridden {
  let at = -1;
  const r = riddenIn(land, lock.tick + 1, (_, tick) => { at = tick; }, lock.rider);
  // The ride is the same ride: the tell began on the same tick, of the same card, with the same way kept.
  expect([at, r.own().card, r.own().step], 'the ride played again comes to the same lock').toEqual([lock.tick, lock.card, 'tell']);
  expect(r.own().way, 'the ride played again keeps the same way').toEqual(lock.way);
  const kit = lordKit(data, land);
  const half = kit.wayOutClearL / 2;
  const stride = kit.rideLs / data.stepHz;
  const lordId = r.body().id;
  const out: Ridden = { clearIn: -1, onPlaceIn: -1, tells: 0, strikes: 0, inMark: 0, said: 0, grace: 0, beatTwoAt: -1, laterInMark: 0, laterSaid: 0, hits: [] };
  let from = r.events.length;
  // The previews the card showed at the lock: the later beat begins when one of them fills.
  const previews = r.state.hazards.filter((h) => h.ownerId === lordId && h.mark?.preview === true).map((h) => h.id);
  for (let i = 1; r.state.boss !== null && r.own().card === lock.card && (r.own().step === 'tell' || r.own().step === 'strike'); i++) {
    const far = away(r.state.rider.pos, lock.way.place);
    if (phasing(r.state)) out.grace += 1;
    r.step(out.beatTwoAt >= 0 ? answerOf(r, lordId, half) : out.clearIn < 0 && depthOf(r) > EDGE ? lock.way.clear!.at : far > stride ? lock.way.place : 'still');
    for (const e of r.events.slice(from)) {
      if (e.type !== 'riderHit') continue;
      if (out.beatTwoAt >= 0) out.laterSaid += 1;
      else out.said += 1;
      out.hits.push(`tick ${i} of the way, in the ${r.state.boss === null ? 'end' : r.own().step} of ${r.state.boss === null ? 'the fight' : r.own().card}: ${e.attack}, ${e.from === lordId ? 'from the lord' : `from body ${e.from}`}, ${depthOf(r) > EDGE ? 'over the body' : 'clear of the body'}`);
    }
    from = r.events.length;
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
      if (live.some((h) => inside(h.shape, now))) {
        if (out.beatTwoAt >= 0) out.laterInMark += 1;
        else out.inMark += 1;
      }
    }
    // A preview of the lock fills: what follows this tick is the later beat's.
    if (out.beatTwoAt < 0 && r.state.hazards.some((h) => previews.includes(h.id) && h.phase !== 'spent' && h.mark?.preview !== true)) out.beatTwoAt = i;
  }
  return out;
}

/** The rule held at each lock of a ride of a land: what was ridden of each, a line a lock, and the hits (rule 8, the third measure). */
function heldAt(land: number, locks: readonly Lock[]): { hits: number; lines: string[] } {
  let hits = 0;
  const lines: string[] = [];
  for (const lock of locks) {
    const what = `land ${land}, tick ${lock.tick}, ${lock.card}`;
    // The counted place is no place inside the body (addendum 007, rule 1): its whole clear disk lay outside his rim at the lock.
    expect(lock.placeOut, what).toBeGreaterThanOrEqual(lordKit(data, land).wayOutClearL / 2 - EDGE);
    expect(lock.way.clear!.ticks, what).toBeGreaterThanOrEqual(1);
    const ridden = rideTheWay(land, lock);
    hits += ridden.said + ridden.inMark + ridden.laterSaid + ridden.laterInMark;
    lines.push(`${what}: clear of the body in ${ridden.clearIn} ticks (counted ${lock.way.clear!.ticks}), on the counted place on tick ${ridden.onPlaceIn} of a tell of ${ridden.tells}, ${ridden.strikes} ticks of strike, ${ridden.inMark} of them inside a live mark, ${ridden.said} riderHit, ${ridden.grace} ticks in a grace${ridden.beatTwoAt < 0 ? '' : `; a card of two beats, a preview filled on tick ${ridden.beatTwoAt} of the way: after it ${ridden.laterInMark} ticks inside a live mark, ${ridden.laterSaid} riderHit`}`);
    // Said before it is held: a red lock shows its measure.
    if (ridden.said + ridden.inMark + ridden.laterSaid + ridden.laterInMark > 0) console.log(`LORD OVER, A HIT ON THE CHECK'S WAY, ${lines[lines.length - 1]}; ${ridden.hits.join('; ')}`);
    expect(ridden.clearIn, what).toBeGreaterThan(0);
    expect(ridden.clearIn, what).toBeLessThanOrEqual(lock.way.clear!.ticks);
    expect(ridden.onPlaceIn, what).toBeGreaterThan(0);
    expect(ridden.strikes, what).toBeGreaterThan(0);
    expect(ridden.said, what).toBe(0);
    expect(ridden.inMark, what).toBe(0);
    // The later beat of a card of two, answered at its own warning (l.722): none there either.
    expect([ridden.laterSaid, ridden.laterInMark], `${what}, the later beat`).toEqual([0, 0]);
  }
  return { hits, lines };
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
      const { hits, lines } = heldAt(land, locks);
      console.log(`LORD OVER, rule 6 in the real loop, land ${land}: ${locks.length} locks, ${hits} hits on the rider who rode the check's way (rule 8, the third measure)${lines.length ? `; ${lines.join('; ')}` : ''}`);
    });
  }
});

// ---------------------------------------------------------------------------------------------------
// The other rides (O1289)

/** The ticks of the other riders' gates, and the ticks between two riders' changes of thumb. The tests' own. */
const GATES = [GATE_EVERY, 1_000, 4_000];
const CHANGE_EVERY = 1_000;
const SEEKERS: readonly Thumb[] = ['seek', 'late', 'wall'];
/**
 * The window of the one 'timed' rider, in ticks (the lead's ruling of Dec 4, 2026, 10:11 PM MT: "ONE timed
 * rider (his hit timed to the next tell) on lands 3, 5 and 6 ... if no lock shows, O1289 closes for Phase 2
 * with the count of rides and the word UNKNOWN whether such a lock can be reached there, and no further
 * riders"). The tests' own.
 */
const WINDOW = 15;

/**
 * The other riders, in the order they are ridden: each seeker from the lock at each gate, then each seeker
 * after the rider of LORD 35 ('at') to a tick of the ride, a change every CHANGE_EVERY ticks, then the one
 * 'timed' rider, the last.
 */
const RIDERS: readonly Rider[] = [
  ...GATES.flatMap((gate) => SEEKERS.map((then): Rider => ({ first: then, then, from: 0, gate }))),
  ...Array.from({ length: Math.ceil(RIDE_TICKS / CHANGE_EVERY) - 1 }, (_, i) => (i + 1) * CHANGE_EVERY)
    .flatMap((from) => SEEKERS.map((then): Rider => ({ first: 'at', then, from, gate: GATE_EVERY }))),
  { first: 'timed', then: 'timed', from: 0, gate: GATE_EVERY, window: WINDOW },
];

/** The lands the rider of LORD 35 comes to no such lock on: read from that ride, not typed. */
const others = (): number[] => LANDS.filter((land) => locksOf(land).length === 0);

describe('addendum 008, rule 6, in the real loop, on other rides (O1289): the lands where the rider steered at the lord\'s middle comes to no lock over the body are ridden by riders who seek a hit near it', () => {
  it('there are other riders, each a ride of its own, and the rule\'s own rides stand as they were: the first rider of the list is no rider of LORD 35', () => {
    expect(RIDERS.length).toBeGreaterThan(SEEKERS.length);
    expect(new Set(RIDERS.map(nameOf)).size).toBe(RIDERS.length);
    expect(RIDERS.map(nameOf)).not.toContain(nameOf(AT));
  });

  for (const land of LANDS) {
    it(`land ${land}: the other riders are ridden in their order until a ride shows a lock that passed the check with the knight over the body; at every such lock of that ride the rider who rides the check's way is clear no later than counted, is on the counted place in the tell, and no mark of the strike hits him`, () => {
      if (!others().includes(land)) {
        console.log(`LORD OVER, the other rides, land ${land}: not ridden, the rider steered at the lord's middle comes to ${locksOf(land).length} such locks`);
        return;
      }
      let rides = 0;
      // The nearest a ride came where none shows a lock: the fewest ticks from a hit on the knight to the next tell's first tick.
      let nearest = Infinity;
      let locks: Lock[] = [];
      for (const rider of RIDERS) {
        rides += 1;
        let hitAt = -Infinity;
        let seen = 0;
        let last = '';
        locks = locksIn(land, rider, (r, tick) => {
          if (r.events.slice(seen).some((e) => e.type === 'riderHit')) hitAt = tick;
          seen = r.events.length;
          const step = r.own().step;
          if (step === 'tell' && last !== 'tell') nearest = Math.min(nearest, tick - hitAt);
          last = step;
        });
        if (locks.length > 0) break;
      }
      if (locks.length === 0) {
        console.log(`LORD OVER, the other rides, land ${land}: NO lock that passed the check with the knight over the body in ${rides} rides of ${RIDERS.length} (${RIDE_TICKS} ticks a ride); the nearest: a tell began ${nearest} ticks after a hit on the knight`);
        return;
      }
      // Over the body at the lock, each of them: the way begins in it.
      expect(locks.filter((x) => x.depth <= EDGE).map((x) => `tick ${x.tick}`)).toEqual([]);
      const { hits, lines } = heldAt(land, locks);
      console.log(`LORD OVER, the other rides, land ${land}: a lock on ride ${rides} of ${RIDERS.length} (${nameOf(locks[0]!.rider)}): ${locks.length} locks (${locks.map((x) => `tick ${x.tick} ${x.card} phase ${x.phase}, ${x.depth.toFixed(3)} L deep, ${x.grace ? 'in the grace of a hit' : 'outside a grace'}`).join('; ')}), ${hits} hits on the rider who rode the check's way (rule 8, the third measure); ${lines.join('; ')}`);
    });
  }
});
