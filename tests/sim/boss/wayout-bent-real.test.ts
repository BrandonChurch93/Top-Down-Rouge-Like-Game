// A BENT WAY OUT, RIDDEN ON THE REAL LOOP (the keeper's row O3090; the lead's bb70, term 3: "ONE test of the
// real loop in which a knight rides a bent path that the check kept and comes clear of the hit").
//
// THE RULE: ENEMIES-bosses.md l.144, a tell is laid only where the knight can ride clear of it "by a path clear
// of the ring wall, map walls, solid blocks and every mark live then"; the lead's ruling of Dec 11, 2026,
// 4:24 AM MT: "A path is any path". src/sim/boss/index.ts, placeOf, "THE BENT RIDE": where no straight ride
// reaches a place, a ride round a solid's end is tried, and the way kept names its turn (WayOut.turn).
//
// NOT HELD before this file: wayout-bent-ride.test.ts holds the check's arithmetic on scenes the test lays;
// no fight of the real loop had a knight ride a way with a turn in it (J 142, "NOT HELD").
//
// THE RIDE: can-do-ride.ts, one fight of a Breaker on every real module, the knight steered by the test and
// kept alive, the Breaker's health written full (said in that file's head). Nothing is placed by hand: the
// props are the level's own, and he comes to them by steering.
// HIS WAY: while no mark of the Breaker's lies on him he rides to the prop nearest him in the ring and leans
// on it, on the side the Breaker stands, so that a mark laid from the Breaker's side finds a solid at his
// back. Where a tell locks and the way the check kept has a turn in it (BossOwn.way, read on the step of the
// tell), he rides that way until the marks of that attack are spent:
//  - THE KNIGHT ROUND THE TURN steers round the turn's solid by the tests' own steering (bent-ride.ts,
//    written in angles, never the module's hand) until the line to the place is clear, then at the place;
//  - THE KNIGHT STRAIGHT AT THE PLACE steers at the place from the lock, reading no turn.
// The two differ by that one thing, and a fight is the same for both up to its first such tell.
//
// THE STEP IS FOUND BY THE RIDE ITSELF: no tick, no fight and no seed is picked by hand. Every Breaker's
// fight of the data is ridden on both seeds of the bed.
// MEASURED as this file was written (Dec 11, 2026, on main 567ee9a4 with the cure): 80 fights; 16 of them
// gave a tell with a turn, 33 such tells in all (the Quake Stomp 31, the Overhead Smash 2; lands 1, 2, 3, 4, 6
// and 7); the knight round the turn stood at the place before the mark hurt in all 33 and took no hit.
// The knight straight at the place was hit in 2 fights (LA4.10, fight 1, and LA2.7, fight 0, the bed's first
// seed), in LA4.10 at the fight's first such tell, where the other came clear.
//
// No number of the game is typed: the body, the speed and the lands are read by name.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { InputBody, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { BED_SEEDS, data } from '../integration/bed';
import { headingPast, lineClear, solidOfTurn } from './bent-ride';
import { breakersOf, endedBy, rideFight, steerTo, STAND } from './can-do-ride';
import type { Step, Where } from './can-do-ride';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

/** How many loops of the Breaker a ride asks before it ends: a limit of the test. */
const LOOPS_ASKED = 6;
/** How far inside the ring's wall a prop's middle lies for him to lean on it, in bodies of his: a limit of the test. */
const INSIDE_BODIES = 4;
/** How far off the prop's edge he stands as he leans, in strides of his: a limit of the test. */
const LEAN_STRIDES = 1 / 2;

const LANDS: number[] = levels.map((l) => l.number);
type Kind = 'round the turn' | 'straight at the place';

/** A tell whose way out the check kept with a turn in it, as the knight met and rode it. */
interface Tell {
  /** The tick of the world it locked on, and the attack's name. */
  tick: number;
  attack: string;
  /** The ticks of the turn the check named. */
  turnTicks: number;
  /** True where the tests' own steering found the solid of the turn. */
  solid: boolean;
  /** At the lock: true where the straight line from him to the place is clear of that solid; true where he could stand at the place. */
  lineAtLock: boolean;
  placeClear: boolean;
  /** The steps he was steered round the solid. */
  round: number;
  /** The ticks from the lock until he stood within a stride of the place, and until a mark of the attack first hurt: -1 where never. */
  reached: number;
  hurt: number;
  /** The hits he took from the attack told, and from anything else, until the attack's marks were spent. */
  hits: number;
  otherHits: number;
}

interface Reading { where: Where; seed: number; kind: Kind; ended: string; steps: number; locks: number; tells: Tell[]; unridden: number }

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The place of a solid's middle line nearest a place: a round one's middle. */
function onSpine(s: SolidShape, q: Vec): Vec {
  if (s.kind === 'circle') return { x: s.x, y: s.y };
  const a = { x: s.x - s.hx, y: s.y - s.hy };
  const dx = 2 * s.hx;
  const dy = 2 * s.hy;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((q.x - a.x) * dx + (q.y - a.y) * dy) / len2)) : 0;
  return { x: a.x + dx * t, y: a.y + dy * t };
}

function ride(where: Where, seed: number, kind: Kind): Reading {
  const stride = data.number('knight_ride_speed_L_s') / data.stepHz;
  const out: Reading = { where, seed, kind, ended: '', steps: 0, locks: 0, tells: [], unridden: 0 };
  let now: { tell: Tell; place: Vec; round: ReturnType<typeof solidOfTurn> } | null = null;
  const each = (s: Step): InputBody[] | null => {
    const tick = s.state.clock.tick;
    for (const e of s.events) {
      if (e.type !== 'attackBeat' || e.id !== s.fight.enemyId || e.beat !== 'tell') continue;
      out.locks += 1;
      const way = s.frame.way;
      const mark = s.state.hazards.find((h) => h.id === e.hazard);
      if (way === null || way.turn === undefined || mark === undefined) continue;
      if (now !== null) {
        out.unridden += 1;
        continue;
      }
      const round = solidOfTurn(s.state, s.boss, s.p, s.body, stride, way.turn);
      const tell: Tell = {
        tick, attack: mark.attack, turnTicks: way.turn.ticks, solid: round !== null,
        lineAtLock: round === null || lineClear(round.shape, s.p, way.place, s.body),
        placeClear: s.clear(way.place), round: 0, reached: -1, hurt: -1, hits: 0, otherHits: 0,
      };
      out.tells.push(tell);
      now = { tell, place: { ...way.place }, round };
    }
    if (now !== null) {
      const { tell, place, round } = now;
      for (const e of s.events) {
        if (e.type !== 'riderHit') continue;
        if (e.attack === tell.attack) tell.hits += 1;
        else tell.otherHits += 1;
      }
      const marks = s.marks.filter((h) => h.attack === tell.attack);
      if (marks.length === 0) now = null;
      else {
        if (tell.hurt < 0 && marks.some((h) => h.phase !== 'tell')) tell.hurt = tick - tell.tick;
        const there = away(s.p, place) < stride;
        if (tell.reached < 0 && there) tell.reached = tick - tell.tick;
        if (there) return STAND;
        if (kind === 'round the turn' && round !== null && !lineClear(round.shape, s.p, place, s.body)) {
          const heading = headingPast(round.shape, s.p, s.body, round.side);
          tell.round += 1;
          return steerTo(Math.cos(heading), Math.sin(heading));
        }
        return steerTo(place.x - s.p.x, place.y - s.p.y);
      }
    }
    // A mark lies on him and no way with a turn is his to ride: the way of can-do-ride.ts.
    if (s.marks.length > 0 && !s.clear(s.p)) return null;
    // He leans on the prop nearest him, on the side the Breaker stands.
    const ring = s.fight.ring;
    let prop: Solid | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const x of solidsOf(s.state)) {
      if (ring && away({ x: x.shape.x, y: x.shape.y }, ring) > ring.r - INSIDE_BODIES * s.body) continue;
      const gap = solidGap(x.shape, s.p.x, s.p.y, s.body);
      if (gap < least) {
        least = gap;
        prop = x;
      }
    }
    if (prop === null) return null;
    const c = onSpine(prop.shape, s.boss.pos);
    const far = away(c, s.boss.pos);
    if (!(far > 0)) return null;
    const off = prop.shape.r + s.body + stride * LEAN_STRIDES;
    const spot = { x: c.x + ((s.boss.pos.x - c.x) / far) * off, y: c.y + ((s.boss.pos.y - c.y) / far) * off };
    return away(s.p, spot) < stride ? STAND : steerTo(spot.x - s.p.x, spot.y - s.p.y);
  };
  const ridden = rideFight(where, seed, LOOPS_ASKED, each);
  out.ended = ridden.ended;
  out.steps = ridden.steps;
  return out;
}

/** The rides of a land, ridden once for all the clauses that read them. */
const kept = new Map<string, Reading[]>();
function ridesOf(land: number, kind: Kind): Reading[] {
  const key = `${land} ${kind}`;
  let rides = kept.get(key);
  if (rides === undefined) {
    rides = breakersOf(land).flatMap((where) => BED_SEEDS.map((seed) => ride(where, seed, kind)));
    kept.set(key, rides);
  }
  return rides;
}

function say(r: Reading): string {
  const tells = r.tells.map((t) => `${t.attack} on tick ${t.tick}: a turn of ${t.turnTicks} ticks${t.solid ? '' : ', NO SOLID FOUND'}, steered round ${t.round} steps, at the place after ${t.reached} ticks, the mark hurt after ${t.hurt}, hits of it ${t.hits}, other hits ${t.otherHits}`);
  return `READING a bent way out on the real loop, ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight ${r.kind}: ${r.steps} steps, ended by ${r.ended}; tells ${r.locks}, with a turn ${r.tells.length}${r.unridden > 0 ? `, met while he rode another ${r.unridden}` : ''}${tells.length > 0 ? `; ${tells.join(' | ')}` : ''}`;
}

describe('a bent way out that the check kept, ridden on the real loop (src/sim/boss/index.ts, placeOf, THE BENT RIDE; ENEMIES-bosses.md l.144)', () => {
  it('the data holds a Breaker\'s fight in every land', () => {
    expect(LANDS.length).toBeGreaterThan(0);
    for (const land of LANDS) expect(breakersOf(land).length, `land ${land}`).toBeGreaterThan(0);
  });

  // l.144: "by a path clear of the ring wall, map walls, solid blocks and every mark live then".
  it.each(LANDS.map((land) => ({ land })))('land $land: every tell whose way out the check kept with a turn in it is ridden round that turn by the knight, who stands at the place before the mark hurts and takes no hit of it', ({ land }) => {
    for (const r of ridesOf(land, 'round the turn')) {
      if (r.tells.length > 0) console.log(say(r));
      const what = `${r.where.level} fight ${r.where.fight} seed ${r.seed}`;
      expect(r.ended, what).toBe(endedBy(LOOPS_ASKED));
      for (const t of r.tells) {
        const which = `${what}, ${t.attack} on tick ${t.tick}`;
        // The turn is round a solid that stands, and the bend is no idle one: the straight line to the place is shut by it.
        expect(t.solid, `${which}: the solid of the turn is found by the tests' own steering`).toBe(true);
        expect(t.lineAtLock, `${which}: the straight line from him to the place is clear of the solid`).toBe(false);
        expect(t.placeClear, `${which}: he can stand at the place kept`).toBe(true);
        expect(t.round, `${which}: the steps he was steered round the solid`).toBeGreaterThan(0);
        // He comes to the place in the tell, and the attack told does not hit him.
        expect(t.reached, `${which}: he came to the place`).toBeGreaterThanOrEqual(0);
        if (t.hurt >= 0) expect(t.reached, `${which}: he came to the place before the mark hurt`).toBeLessThan(t.hurt);
        expect(t.hits, `${which}: the hits of the attack told`).toBe(0);
      }
    }
  });

  it('the real loop gives such a ride: over every Breaker\'s fight of the data on the bed\'s seeds, a tell is laid whose way out has a turn in it, and it is ridden clear', () => {
    const tells = LANDS.flatMap((land) => ridesOf(land, 'round the turn')).flatMap((r) => r.tells);
    console.log(`READING a bent way out on the real loop, in all: ${LANDS.flatMap((land) => ridesOf(land, 'round the turn')).length} fights ridden, ${tells.length} tells with a turn in the way kept, ${tells.filter((t) => t.hits === 0).length} of them ridden with no hit of the attack told`);
    expect(tells.length).toBeGreaterThan(0);
    expect(tells.filter((t) => t.hits === 0 && t.reached >= 0).length).toBe(tells.length);
  });

  // The bend is what brings him clear: the same fight, the same tell, the knight who reads no turn.
  it('the first such tell of a fight, met by both knights on the same tick: in one fight at least the knight who steers straight at the place is hit by the attack told, where the knight round the turn is hit in none', () => {
    const pairs = LANDS.flatMap((land) => {
      const bent = ridesOf(land, 'round the turn');
      const straight = ridesOf(land, 'straight at the place');
      return bent.flatMap((r, i) => (r.tells.length > 0 ? [{ r, twin: straight[i]! }] : []));
    });
    expect(pairs.length).toBeGreaterThan(0);
    let hit = 0;
    for (const { r, twin } of pairs) {
      const what = `${r.where.level} fight ${r.where.fight} seed ${r.seed}`;
      const first = r.tells[0]!;
      const his = twin.tells[0];
      // The fight is the same for both up to this tell.
      expect(his, `${what}: the twin met the tell`).toBeDefined();
      expect([his!.tick, his!.attack, his!.turnTicks], `${what}: the same tell`).toEqual([first.tick, first.attack, first.turnTicks]);
      expect(his!.round, `${what}: the twin is steered round nothing`).toBe(0);
      expect(first.hits, `${what}: the knight round the turn`).toBe(0);
      if (his!.hits > 0) {
        hit += 1;
        console.log(say(twin));
      }
    }
    console.log(`READING a bent way out on the real loop, the twins: ${pairs.length} fights with such a tell; the knight straight at the place hit at the first of them in ${hit}`);
    expect(hit).toBeGreaterThan(0);
  });
});
