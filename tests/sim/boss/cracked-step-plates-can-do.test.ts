// CRACKED STEP PLATES' "CAN DO", ON THE REAL LOOP. The signature of the Basalt Behemoth, the Breaker of the
// Ashen Citadel, the sixth land (src/sim/boss/breaker-la6.ts; game-plan/boss-cards/LA6-ashen-citadel.md
// l.27 to l.33). Its card's play (l.30): "Stay off the burning lane while it is striped hot, then ride onto
// the cooled grey step plate just before Column Crush (B2) begins, step clear of the 2 L ring during the
// 1.0 s tell, and punish hard during the 2.0 s open armour-break stagger"; (l.29) "Riding onto a cooled step
// plate baits Column Crush (B2) onto it ... a 2.0 s open stagger (`behemoth.armour_break_open_s` = 2.0,
// `open_bonus_boss`, replacing B2's 1.2 s haul-out)"; (l.31) "never deals damage from a cooled grey step
// plate".
//
// tests/sim/boss/breaker-la6.test.ts holds every sentence of the card on the boss's fixture, where the rider
// is a stub the test PLACES on a plate. NOT HELD before this file: that a knight who rides as the card says,
// with the real rider's start and speed, round the real body, in the real ring, is on a cooled plate when
// the Column Crush locks, is clear of its ring when it lands, and has the longer opening for it.
//
// THE RIDE: can-do-ride.ts. HIS WAY: while a tell or a strike of the Behemoth's stands, or he stands in a
// crack that burns, he goes the way of can-do-ride.ts: out of a mark he stands in, and clear of it till it
// is spent; so he steps clear of the Landing ring in its tell. Else, with a cooled plate on the floor, he
// rides for his place, round the Behemoth's body where it lies in the straight way, and stands there; he
// takes no place whose straight way crosses a crack that burns, so he stays off the burning lane. (The
// first rides held him still while any crack burned: the Column Crush that follows a Magma Rush locked
// before its crack cooled, and he was seldom on a plate. A test's fault.)
// THE TWO KNIGHTS differ by the one thing, the place:
//  - THE ONE ON THE PLATE rides for the nearest clear place on the middle line of a cooled plate that lies
//    within the Column Crush's range of the Behemoth by his body (ENEMIES-bosses.md l.253: the second
//    attack of the loop is the Smash "if the rider is within its range, otherwise a second Charge"), and
//    with no such place for the nearest clear place on a cooled plate's middle line;
//  - THE ONE OFF THE PLATES rides for the nearest clear place of the ring that lies farther from every
//    cooled plate than a Landing ring can reach from him (the ring's radius and its offset from the
//    Behemoth together: the ring's middle lies no farther from him than that offset), and where the ring
//    holds no such place, for the place farthest from the plates.
// So the plate is the cause of the stagger.
//
// HELD, on every Behemoth's fight of the data and both seeds of the bed: the one on the plate stands with
// his body over a cooled plate at the lock of a Column Crush in every fight;
// every such Crush shatters a plate, its recovery is `behemoth.armour_break_open_s`, open all through, and
// nothing hits him from its lock to its recovery's end; no Crush of the one off the plates whose told ring
// lies over no cooled plate (the ring read off its mark, as a player sees it) shatters one, and each such
// recovery is shorter; such Crushes are told him with a cooled plate on the floor. Of both: the signature's own hazard never hits him on a tick no crack
// burns (l.31).
// PRINTED, read and not held (`READING ...`): every Column Crush by loop: the cooled plates at its lock,
// how far he stood from the nearest, whether a plate flashed and shattered, the recovery's ticks and those
// open, his hits in it; the hits of the burning cracks.
//
// No number of the game is typed: the ring, its offset and the stagger are read by name.
import { describe, expect, it, vi } from 'vitest';
import { crackedStepPlates, platesOwn } from '../../../src/sim/boss/breaker-la6';
import { kitOf } from '../../../src/sim/boss/kit';
import { laneAway } from '../../../src/sim/boss/lane';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { BED_SEEDS, data } from '../integration/bed';
import { breakersOf, endedBy, listOf, rideFight, ROUND, steerRound, STAND } from './can-do-ride';
import type { Ridden, Where } from './can-do-ride';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

const SIGN = crackedStepPlates();
const LAND = SIGN.land;
const BEHEMOTHS: Where[] = breakersOf(LAND);
/** The frame's word of the Column Crush, the kit's Overhead Smash (breaker.ts, BreakerNow.attack). */
const SMASH = 'smash';
/** How many loops of the Behemoth a ride asks before it ends: a limit of the test. */
const LOOPS_ASKED = 6;
/** How far off the Behemoth's middle he keeps where its body lies in his way, over its own reach, in bodies of his: a limit of the test. */
const KEEP_BODIES = 1.5;
/** The places along a plate's middle line the knight on the plate tries, and the rings of places round the fight's ring the knight off the plates tries: limits of the test. */
const ALONG = 16;
const RINGS = 16;
/** The places along his straight way that are tried against the cracks that burn: a limit of the test. */
const WAY = 16;
/** What a place out of the Crush's range costs over one in it, in L: more than any ride across the ring. A limit of the test. */
const FAR = 1000;
type Kind = 'on the plate' | 'off the plates';

interface Crush {
  loop: number;
  /** The cooled plates on the floor at the lock, and how far his place lay off the nearest, in L (0: on it; less than his body: his body over it). */
  plates: number;
  away: number;
  /** True where the Landing ring, read off its mark at the lock, lies over a cooled plate. */
  over: boolean;
  /** True once a plate flashed under the ring; true once one shattered. */
  flashed: boolean;
  broke: boolean;
  /** The steps of the recovery, and those of them the Behemoth stood open. */
  recovery: number;
  open: number;
  /** The hits he took from the lock to the recovery's end. */
  hits: number;
}

interface Reading extends Ridden { kind: Kind; crushes: Crush[]; reach: number; burns: number; cold: number }

function ride(where: Where, seed: number, kind: Kind): Reading {
  const crushes: Crush[] = [];
  let now: Crush | null = null;
  let burns = 0;
  let cold = 0;
  const smash = kitOf(data, LAND).breaker.smash;
  // No Landing ring reaches a plate farther from him than this: its radius, and its middle's offset from the Behemoth.
  const reach = smash.radiusL + smash.offsetL;
  const ridden = rideFight(where, seed, LOOPS_ASKED, (step) => {
    const { state, fight, boss, frame, events, marks, body, p, clear } = step;
    const own = platesOwn(fight);
    const tick = state.clock.tick;
    const cooled = own.cracks.filter((c) => tick >= c.cooledAt);
    const least = (q: Vec): number => cooled.reduce((m, c) => Math.min(m, laneAway(c, q.x, q.y)), Number.POSITIVE_INFINITY);
    const hits = events.filter((e) => e.type === 'riderHit');
    const ofSign = hits.filter((e) => e.type === 'riderHit' && e.attack === SIGN.name).length;
    burns += ofSign;
    // l.31 "never deals damage from a cooled grey step plate": a hit of the signature's on a tick no crack burns.
    if (ofSign > 0 && !state.hazards.some((h) => h.attack === SIGN.name && h.phase === 'live')) cold += ofSign;
    const inCrush = frame.attack === SMASH && (frame.phase === 'tell' || frame.phase === 'strike' || frame.phase === 'recovery');
    if (!inCrush) now = null;
    else {
      if (now === null || (frame.phase === 'tell' && now.recovery > 0)) {
        const ring = marks.map((h) => h.shape).find((sh) => sh.kind === 'circle');
        const over = ring !== undefined && ring.kind === 'circle' && least({ x: ring.x, y: ring.y }) < ring.r;
        now = { loop: frame.loop, plates: cooled.length, away: least(p), over, flashed: false, broke: false, recovery: 0, open: 0, hits: 0 };
        crushes.push(now);
      }
      now.hits += hits.length;
      if (own.cracks.some((c) => c.flash)) now.flashed = true;
      if (own.broke) now.broke = true;
      if (frame.phase === 'recovery') {
        now.recovery += 1;
        if (fight.open) now.open += 1;
      }
    }
    // The cracks that burn, and whether a place and the straight way to it lie off them by his body.
    const hot = own.cracks.filter((c) => tick < c.hotUntil);
    const offHot = (q: Vec): boolean => hot.every((c) => laneAway(c, q.x, q.y) >= body);
    const wayOff = (q: Vec): boolean => Array.from({ length: WAY + 1 }, (_, n) => ({ x: p.x + ((q.x - p.x) * n) / WAY, y: p.y + ((q.y - p.y) * n) / WAY })).every(offHot);
    if (marks.some((h) => h.attack !== SIGN.name) || !offHot(p) || cooled.length === 0) return null;
    let to: Vec | null = null;
    let best = Number.POSITIVE_INFINITY;
    const near = (q: Vec): number => Math.hypot(q.x - p.x, q.y - p.y);
    if (kind === 'on the plate') {
      for (const c of cooled) {
        for (let n = 0; n <= ALONG; n++) {
          const q = { x: c.x0 + ((c.x1 - c.x0) * n) / ALONG, y: c.y0 + ((c.y1 - c.y0) * n) / ALONG };
          if (!clear(q) || !wayOff(q)) continue;
          // A place within the Crush's range of the Behemoth comes before any place out of it.
          const cost = near(q) + (Math.hypot(q.x - boss.pos.x, q.y - boss.pos.y) <= smash.rangeL - body ? 0 : FAR);
          if (cost < best) {
            best = cost;
            to = q;
          }
        }
      }
    } else {
      const ring = fight.ring!;
      let farthest = -1;
      let any = false;
      for (let n = 0; n <= RINGS; n++) {
        for (const r of ROUND) {
          const q = { x: ring.x + (r.x * (ring.r - body) * n) / RINGS, y: ring.y + (r.y * (ring.r - body) * n) / RINGS };
          if (!clear(q) || !wayOff(q)) continue;
          const off = least(q);
          if (off > reach) {
            if (!any || near(q) < best) {
              any = true;
              best = near(q);
              to = q;
            }
          } else if (!any && off > farthest) {
            farthest = off;
            to = q;
          }
        }
      }
    }
    if (to === null) return null;
    // He has come to the place where less than a tenth of his body is left to it: a limit of the test.
    return near(to) < body / 10 ? STAND : steerRound(p, to, boss.pos, boss.radius + body * KEEP_BODIES);
  });
  return { ...ridden, kind, crushes, reach, burns, cold };
}

function say(r: Reading): string {
  const crushes = r.crushes.map((c) => `loop ${c.loop}, ${c.plates} cooled${c.plates > 0 ? `, ${c.away.toFixed(2)} L off the nearest` : ''}${c.over ? ', the ring over a plate' : ''}${c.flashed ? ', a flash' : ''}${c.broke ? ', shattered' : ''}, recovery ${c.recovery} ticks (${c.open} open), hits ${c.hits}`).join('; ') || 'none';
  return `READING Cracked Step Plates' "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight ${r.kind}: ${r.steps} steps, ended by ${r.ended}; Column Crushes ${r.crushes.length}: ${crushes}; told ${listOf(r.told)}; hits ${listOf(r.hits)}; ${r.burns} of the burning cracks, ${r.cold} with no crack burning; ${r.dodged} steps out of a mark, ${r.byCheck} of them by the check's own way, ${r.bent} round a turn`;
}

describe('Cracked Step Plates\' "can do" on the real loop (breaker-la6.ts; LA6-ashen-citadel.md l.28 to l.31)', () => {
  const RIDES = BEHEMOTHS.flatMap((where) => BED_SEEDS.map((seed) => ({ ...where, seed })));
  const openTicks = ticksOf(data.number('behemoth.armour_break_open_s'));

  it('the data holds a Behemoth\'s fight', () => {
    expect(BEHEMOTHS.length).toBeGreaterThan(0);
  });

  // l.30: "ride onto the cooled grey step plate just before Column Crush (B2) begins, step clear of the 2 L ring during the 1.0 s tell, and punish hard during the 2.0 s open armour-break stagger".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who rides onto a cooled plate stands on one at the lock of a Column Crush; each such Crush shatters it, the Behemoth stands open for behemoth.armour_break_open_s, and nothing hits him in that Crush', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'on the plate');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    const offered = r.crushes.filter((c) => c.plates > 0);
    // On a plate: his body lies over it.
    const on = offered.filter((c) => c.away < data.number('rider_body_radius_L'));
    expect(on.length).toBeGreaterThan(0);
    for (const c of on) {
      expect(c.flashed).toBe(true);
      expect(c.broke).toBe(true);
      expect(c.recovery).toBe(openTicks);
      expect(c.open).toBe(openTicks);
      expect(c.hits).toBe(0);
    }
    expect(r.cold).toBe(0);
  });

  // l.29: "when the broken column slams onto the cooled step plate, the plate shatters": a Crush that reaches no cooled plate is the plain one.
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who keeps off the plates is told Column Crushes whose ring lies over no cooled plate; none of them shatters a plate, and each recovery is shorter than the stagger', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'off the plates');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    const out = r.crushes.filter((c) => c.plates > 0 && !c.over);
    expect(out.length).toBeGreaterThan(0);
    for (const c of out) {
      expect(c.flashed).toBe(false);
      expect(c.broke).toBe(false);
      expect(c.recovery).toBeLessThan(openTicks);
    }
    expect(r.cold).toBe(0);
  });
});
