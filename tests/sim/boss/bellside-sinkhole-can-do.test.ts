// BELLSIDE SINKHOLE'S "CAN DO", ON THE REAL LOOP. The signature of the Bell-Diver Colossus, the Breaker of
// Blighted Mire, the third land (src/sim/boss/breaker-la3.ts; game-plan/boss-cards/LA3-blighted-mire.md l.31
// to l.36). Its card's play (l.34): "Dodge toward the bell side, circle the lip and close from outside, as
// the visor starts to follow. If the rider reaches the marked `colossus.sinkhole.lip_width_L` = 1.5 L-wide
// arc during the B2 open recovery, the Colossus tips the heavy bell after him ... `colossus.sinkhole.open_s`
// = 2.2 s total B2 recovery from impact, instead of 1.2 s."; (l.33) "When it ends, a harmless solid disk of
// radius 2 L remains fixed ... The selected lip is outside the disk and stays passable."; (l.35) "No suction
// on the rider, no contact damage after B2 and no sudden hole at the rider's feet."
//
// tests/sim/boss/breaker-la3.test.ts holds every sentence of the card on the boss's fixture, where the rider
// is a stub the test PLACES on the lip and the disk is a stub field's. NOT HELD before this file: that a
// knight who rides as the card says, with the real rider's start and speed, against the real field's solid
// disk, reaches the lip in the open recovery and has the longer opening.
//
// THE RIDE: can-do-ride.ts. HIS WAY at an Overhead Smash whose rim is offered (the signature's own state,
// fight.own['breaker.la3'], which the picture reads): through its tell and its strike he rides to the place
// outside the ring, a body and a half of his off the rim; from the strike's end, through the recovery, he
// rides from there at the ring's middle ("close from outside"), against the disk. At every other time he
// goes the way of can-do-ride.ts.
// THE TWO KNIGHTS differ by the one thing, the side of the ring that place lies on:
//  - THE ONE ON THE LIP: at the bearing of the lip's middle (l.34 "Dodge toward the bell side");
//  - THE ONE ON THE FAR SIDE: half a turn round the ring from it.
// So the lip is the cause of the longer opening.
//
// HELD, on every Colossus's fight of the data and both seeds of the bed: rims are offered each knight; the
// one on the lip reaches it in more than half of the Smashes whose rim is offered him, and each recovery he
// reached it in lasts `colossus.sinkhole.open_s`, open all through, his own place never in the disk and no
// hit taken; the one on the far side never reaches
// it, and every recovery of his is shorter than that; and NO SMASH IS PLAIN WHERE A LIP HAS ROOM (the keeper's
// row O2624 of rev 239; l.32 "picks a clear lip on the bell-arm side", l.35 "Skip the special rim if the
// reachable outside arc cannot fit"): at each Smash's lock this file reads, by its own measure and with a
// body of his to spare, whether an arc as wide as the lip lies clear somewhere on the bell-arm half of the
// rim; where one does, the rim is offered. PRINTED, read and not held (`READING ...`): every
// Smash by loop: whether its rim was offered, whether he reached the lip, the recovery's ticks and those of
// them open, how near the ring's middle he came, the hits he took from the Smash's lock to its recovery's end.
//
// No number of the game is typed: the opening is read by name; the ring and the lip off the signature's state.
import { describe, expect, it, vi } from 'vitest';
import { bellsideSinkhole, sinkholeOwn } from '../../../src/sim/boss/breaker-la3';
import { placeFree, solidsOf, ticksOf } from '../../../src/sim/contract/index';
import { BED_SEEDS, data } from '../integration/bed';
import { breakersOf, endedBy, listOf, rideFight, steerTo, STAND } from './can-do-ride';
import type { Ridden, Where } from './can-do-ride';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

const LAND = bellsideSinkhole().land;
const COLOSSI: Where[] = breakersOf(LAND);
/** The frame's word of the Overhead Smash (breaker.ts, BreakerNow.attack). */
const SMASH = 'smash';
/** How many loops of the Colossus a ride asks before it ends: a limit of the test. */
const LOOPS_ASKED = 6;
/** How far off the rim he waits through the tell and the strike, in bodies of his: a limit of the test. */
const WAIT_BODIES = 1.5;
/** The places on the bell-arm half of the rim this file looks for a lip's middle at: a limit of the test. */
const ROOM_PLACES = 48;
/** The places across one arc this file asks for a clear body at: a limit of the test. */
const ARC_PLACES = 12;
/** The side of the ring a knight rides to. */
type Side = 'the lip' | 'the far side';

interface Smash {
  loop: number;
  /** True where the rim was offered at the lock. */
  offered: boolean;
  /** True where, by this file's own measure at the lock, a lip has room on the bell-arm half of the rim with a body of his to spare. */
  room: boolean;
  /** True once the signature said he reached the lip. */
  reached: boolean;
  /** The steps of its recovery, and those of them the Colossus stood open. */
  recovery: number;
  open: number;
  /** The hits he took from its lock to its recovery's end. */
  hits: number;
  /** Where its rim was offered: how far he was from the ring's middle on the recovery's first step and the nearest he came to it in the recovery, in L; the ring's radius. */
  away: number;
  nearest: number;
  r: number;
}

interface Reading extends Ridden { side: Side; smashes: Smash[] }

function ride(where: Where, seed: number, side: Side): Reading {
  const smashes: Smash[] = [];
  /** The Smash being played: the tick its tell was seen first, or -1. */
  let now: Smash | null = null;
  const ridden = rideFight(where, seed, LOOPS_ASKED, (step) => {
    const { state, ctx, fight, boss, frame, events, marks, body, p } = step;
    const own = sinkholeOwn(fight);
    const inSmash = frame.attack === SMASH && (frame.phase === 'tell' || frame.phase === 'strike' || frame.phase === 'recovery');
    if (!inSmash) {
      now = null;
      return null;
    }
    if (now === null || (frame.phase === 'tell' && now.recovery > 0)) {
      // THIS FILE'S OWN MEASURE OF ROOM FOR A LIP, at the lock: the Smash's ring off its mark, the Colossus's
      // right as the bell-arm side (the signature's pick), and at each of this file's places of that half
      // of the rim an arc as wide as the lip; the arc has room where, at each of this file's places across
      // it, a body of his against the rim keeps a body more from the ring's wall, from every solid and from
      // the Colossus.
      const ringOf = marks.find((h) => h.shape.kind === 'circle')?.shape;
      const wall = fight.ring;
      let room = false;
      if (ringOf !== undefined && ringOf.kind === 'circle' && wall) {
        const solids = solidsOf(state);
        const half = ctx.data.number('colossus.sinkhole.lip_width_L') / 2 / ringOf.r;
        const facing = Math.atan2(ringOf.y - boss.pos.y, ringOf.x - boss.pos.x);
        const stands = (a: number): boolean => {
          const q = { x: ringOf.x + Math.cos(a) * (ringOf.r + body), y: ringOf.y + Math.sin(a) * (ringOf.r + body) };
          return Math.hypot(q.x - wall.x, q.y - wall.y) <= wall.r - 2 * body && placeFree(solids, q.x, q.y, body, body) && Math.hypot(q.x - boss.pos.x, q.y - boss.pos.y) >= boss.radius + 2 * body;
        };
        for (let i = 0; i <= ROOM_PLACES && !room; i++) {
          const lip = facing + half + ((Math.PI - 2 * half) * i) / ROOM_PLACES;
          let all = true;
          for (let j = 0; j <= ARC_PLACES && all; j++) all = stands(lip - half + (2 * half * j) / ARC_PLACES);
          room = all;
        }
      }
      now = { loop: frame.loop, offered: own.shown, room, reached: false, recovery: 0, open: 0, hits: 0, away: Number.NaN, nearest: Number.NaN, r: own.shown ? own.r : Number.NaN };
      smashes.push(now);
    }
    now.hits += events.filter((e) => e.type === 'riderHit').length;
    if (own.reached) now.reached = true;
    if (frame.phase === 'recovery') {
      if (now.offered) {
        const away = Math.hypot(p.x - own.x, p.y - own.y);
        if (now.recovery === 0) now.away = away;
        if (!(now.nearest <= away)) now.nearest = away;
      }
      now.recovery += 1;
      if (fight.open) now.open += 1;
    }
    if (!now.offered) return null;
    const a = side === 'the lip' ? own.lip : own.lip + Math.PI;
    if (frame.phase === 'recovery') return steerTo(own.x - p.x, own.y - p.y);
    const wait = { x: own.x + Math.cos(a) * (own.r + body * WAIT_BODIES), y: own.y + Math.sin(a) * (own.r + body * WAIT_BODIES) };
    // He has come to the place where less than a tenth of his body is left to it: a limit of the test.
    return Math.hypot(wait.x - p.x, wait.y - p.y) < body / 10 ? STAND : steerTo(wait.x - p.x, wait.y - p.y);
  });
  return { ...ridden, side, smashes };
}

function say(r: Reading): string {
  const smashes = r.smashes.map((s) => `loop ${s.loop}${s.offered ? '' : ', no rim'}${s.room ? ', a lip has room' : ', no room for a lip'}${s.reached ? ', the lip reached' : ''}, recovery ${s.recovery} ticks (${s.open} open)${s.offered ? `, ${s.away.toFixed(2)} L off the middle of a ring of ${s.r.toFixed(2)} L as it began and ${s.nearest.toFixed(2)} L at the nearest` : ''}, ${s.hits} hits`).join('; ') || 'none';
  return `READING Bellside Sinkhole's "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight on ${r.side}: ${r.steps} steps, ended by ${r.ended}; told ${listOf(r.told)}; Smashes ${r.smashes.length}, rims offered ${r.smashes.filter((s) => s.offered).length} (after the first Smash of the fight ${r.smashes.slice(1).filter((s) => s.offered).length} of ${Math.max(0, r.smashes.length - 1)}), a lip had room at ${r.smashes.filter((s) => s.room).length}, the lip reached ${r.smashes.filter((s) => s.reached).length}: ${smashes}; rode out of a mark on ${r.dodged} steps; hits ${listOf(r.hits)}`;
}

describe('Bellside Sinkhole\'s "can do" on the real loop (breaker-la3.ts; LA3-blighted-mire.md l.32 to l.35)', () => {
  const RIDES = COLOSSI.flatMap((where) => BED_SEEDS.map((seed) => ({ ...where, seed })));
  const openTicks = ticksOf(data.number('colossus.sinkhole.open_s'));

  it('the data holds a Colossus\'s fight', () => {
    expect(COLOSSI.length).toBeGreaterThan(0);
  });

  // l.34: "If the rider reaches the marked ... arc during the B2 open recovery ... `colossus.sinkhole.open_s` = 2.2 s total B2 recovery from impact, instead of 1.2 s."
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who dodges to the lip and closes on the disk from outside reaches the lip in most of the Smashes whose rim is offered, and each such recovery lasts the sinkhole\'s opening, open all through', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'the lip');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    const offered = r.smashes.filter((s) => s.offered);
    const reached = r.smashes.filter((s) => s.reached);
    expect(offered.length).toBeGreaterThan(0);
    // O2624: no Smash is plain where a lip has room on the bell-arm half of the rim.
    expect(r.smashes.filter((s) => s.room && !s.offered).map((s) => `loop ${s.loop}`)).toEqual([]);
    expect(2 * reached.length).toBeGreaterThan(offered.length);
    for (const s of reached) {
      expect(s.offered).toBe(true);
      expect(s.recovery).toBe(openTicks);
      expect(s.open).toBe(openTicks);
      // l.33 "a harmless solid disk": his own place never lies in it, and he is not hurt.
      expect(s.nearest).toBeGreaterThanOrEqual(s.r);
      expect(s.hits).toBe(0);
    }
  });

  // The same ride on the other side of the ring: the lip is the cause.
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who dodges to the far side of the ring and closes on the disk from outside never reaches the lip, and every recovery is shorter than the sinkhole\'s opening', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'the far side');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    expect(r.smashes.filter((s) => s.offered).length).toBeGreaterThan(0);
    expect(r.smashes.filter((s) => s.room && !s.offered).map((s) => `loop ${s.loop}`)).toEqual([]);
    for (const s of r.smashes) {
      expect(s.reached).toBe(false);
      expect(s.recovery).toBeLessThan(openTicks);
    }
  });
});
