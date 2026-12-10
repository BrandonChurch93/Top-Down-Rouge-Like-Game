// TWO-HEAD QUARREL'S "CAN DO", ON THE REAL LOOP. The signature of the Avalanche Ettin, the Breaker of
// Frostpeak Pass, the fifth land (src/sim/boss/breaker-la5.ts; game-plan/boss-cards/LA5-frostpeak-pass.md
// l.27 to l.33). Its card's play (l.30): "Ride into the bald head's marked blind-side sector and hold that
// flank for 1.5 s between tells so the two heads fight over the club and give a 1.8 s open punish window";
// (l.29) "holds inside the blind-side arc for 1.5 s straight ... a 1.8 s open stagger
// (`ettin.quarrel_open_s` = 1.8, `open_bonus_boss`, at most once per loop)"; (l.31) "Never hurts the rider
// with the blind-side arc or the quarrel".
//
// tests/sim/boss/breaker-la5.test.ts holds every sentence of the card on the boss's fixture, where the rider
// is a stub the test PLACES on the flank. NOT HELD before this file: that a knight who rides as the card
// says, with the real rider's start and speed, round the real body, in the real ring and among the Ettin's
// own marks, can stay on that flank for the hold's whole time and has the opening for it.
//
// THE RIDE: can-do-ride.ts. HIS WAY: on every step he rides for the middle of one side of the Ettin, the
// place half way between the two distances of the card on the bearing of that side's middle, round the
// Ettin's body where it lies in the straight way, and stands once he is there; where that place is not
// clear (a mark stands on it, or the wall) he rides for the nearest clear place of the same side, turned
// off its middle by eighths of the side's arc; on a step no such place is clear he goes the way of
// can-do-ride.ts.
// THE TWO KNIGHTS differ by the one thing, the side:
//  - THE ONE ON THE BLIND SIDE rides for the middle of the blind side (the signature's own blindMid);
//  - THE ONE ON THE SIGHTED SIDE rides for the place straight across the Ettin from it, and never rests in
//    the blind side: on a step no place of his side is clear and he is counted inside the blind one, he
//    rides for the nearest clear place out of it. (The first rides stood him still where the Ettin lay
//    stunned at the wall and his side was beyond it: he stood in the blind side by chance. A test's fault.)
// So the blind side is the cause of the opening.
//
// HELD, on every Ettin's fight of the data and both seeds of the bed: the one on the blind side has his
// hold whole in more than half of the loops asked; every hold that came whole is followed by the quarrel,
// and there is no quarrel without one; never two quarrels in a loop; every quarrel is the Ettin open for
// `ettin.quarrel_open_s`, all through, and nothing hits him in it; the one on the sighted side never has a
// hold whole and never the quarrel.
// HELD since the lead's ruling bb26 of Dec 10, 2026, 4:10 AM MT ("a hold that comes whole inside a tell or
// a strike waits for the end of that strike ... a hold that comes whole while the Ettin already stands open
// (an open recovery, a Wall Stun, an Opening) pays at the step that open state ends ... and NOT at a later
// rest"): no attack's tell begins while a hold that is whole waits for its quarrel.
// PRINTED, read and not held (`READING ...`): every loop: the steps counted inside and the longest hold;
// the attack and the phase in which a hold came whole, the ticks from there to the quarrel and the tells
// of a further attack that began in them (breaker-la5.ts, `earned` and `owing`); the
// quarrel's ticks and those open; his hits in the loop, those taken inside and those in the quarrel.
//
// No number of the game is typed: the distances, the hold and the opening are read by name.
import { describe, expect, it, vi } from 'vitest';
import { blindMid, inBlindSide, quarrelOwn, twoHeadQuarrel } from '../../../src/sim/boss/breaker-la5';
import { ticksOf } from '../../../src/sim/contract/index';
import { BED_SEEDS, data } from '../integration/bed';
import { breakersOf, endedBy, listOf, rideFight, ROUND, steerRound, steerTo, STAND } from './can-do-ride';
import type { Ridden, Where } from './can-do-ride';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

const LAND = twoHeadQuarrel().land;
const ETTINS: Where[] = breakersOf(LAND);
/** The pose the signature gives the frame for its opening (breaker-la5.ts, seams.poses.earned). */
const QUARREL = twoHeadQuarrel().seams.poses!.earned!;
/** How many loops of the Ettin a ride asks before it ends: a limit of the test. */
const LOOPS_ASKED = 6;
/** How far off the Ettin's middle he keeps where its body lies in his way, over its own reach, in bodies of his: a limit of the test. */
const KEEP_BODIES = 1.5;
/** The places of his side he tries, the middle first, as parts of the side's whole arc turned off its middle: limits of the test. */
const TURNS = [0, 1 / 8, -1 / 8, 1 / 4, -1 / 4, 3 / 8, -3 / 8];
/** How far the knight of the sighted side looks for a clear place out of the blind one, in bodies of his: a limit of the test. */
const REACH_BODIES = 30;
type Kind = 'on the blind side' | 'on the sighted side';

interface Loop {
  loop: number;
  /** The longest hold counted in the loop, in ticks, and the steps he was counted inside. */
  held: number;
  inside: number;
  /** The attack and the phase a hold came whole in; '': none did. The ticks from there to the quarrel; -1: none came. */
  whole: string;
  waited: number;
  /** The tells of a further attack that began while the hold, whole, waited for its quarrel. */
  tells: number;
  /** How many times the quarrel began; its steps, and those of them the Ettin stood open. */
  quarrels: number;
  quarrel: number;
  open: number;
  /** The hits he took in the loop; those taken while counted inside; those taken in the quarrel. */
  hits: number;
  hitsInside: number;
  hitsInQuarrel: number;
}

interface Reading extends Ridden { kind: Kind; loops: Loop[] }

function ride(where: Where, seed: number, kind: Kind): Reading {
  const loops: Loop[] = [];
  let before = false;
  let ready = false;
  /** The loop whose hold is whole and waits for its quarrel, and the steps it has waited. */
  let waits: Loop | null = null;
  let waited = 0;
  /** The frame's phase on the step before. */
  let phase = '';
  const middle = (data.number('ettin.blind_from_L') + data.number('ettin.blind_to_L')) / 2;
  const arc = (data.number('ettin.blind_arc_deg') * Math.PI) / 180;
  const ridden = rideFight(where, seed, LOOPS_ASKED, (step) => {
    const { ctx, fight, boss, frame, events, body, p, clear } = step;
    const own = quarrelOwn(fight);
    let now = loops[loops.length - 1];
    if (now === undefined || now.loop !== frame.loop) {
      now = { loop: frame.loop, held: 0, inside: 0, whole: '', waited: -1, tells: 0, quarrels: 0, quarrel: 0, open: 0, hits: 0, hitsInside: 0, hitsInQuarrel: 0 };
      loops.push(now);
    }
    const hits = events.filter((e) => e.type === 'riderHit').length;
    const quarrels = fight.pose === QUARREL;
    now.hits += hits;
    now.held = Math.max(now.held, own.held);
    if (own.inside) {
      now.inside += 1;
      now.hitsInside += hits;
    }
    if (waits !== null) waited += 1;
    // A further attack's tell: one that follows no tell and no strike (a Twin Charge's second run is told as its first ends).
    if (waits !== null && frame.phase === 'tell' && phase !== 'tell' && phase !== 'strike') waits.tells += 1;
    phase = frame.phase;
    if (own.ready && !ready) {
      now.whole = `${frame.attack} ${frame.phase}`;
      waits = now;
      waited = 0;
    }
    ready = own.ready;
    if (quarrels) {
      if (!before) {
        now.quarrels += 1;
        if (waits !== null) waits.waited = waited;
        waits = null;
      }
      now.quarrel += 1;
      now.hitsInQuarrel += hits;
      if (fight.open) now.open += 1;
    }
    before = quarrels;
    const mid = blindMid(frame.face) + (kind === 'on the blind side' ? 0 : Math.PI);
    const to = TURNS.map((turn) => ({ x: boss.pos.x + Math.cos(mid + turn * arc) * middle, y: boss.pos.y + Math.sin(mid + turn * arc) * middle })).find(clear);
    if (to === undefined) {
      if (kind === 'on the blind side' || !own.inside) return null;
      for (let n = 1; n <= REACH_BODIES; n++) {
        const out = ROUND.find((r) => {
          const q = { x: p.x + r.x * body * n, y: p.y + r.y * body * n };
          return clear(q) && !inBlindSide(ctx, boss.pos, frame.face, q);
        });
        if (out !== undefined) return steerTo(out.x, out.y);
      }
      return null;
    }
    // He has come to the place where less than a tenth of his body is left to it: a limit of the test.
    return Math.hypot(to.x - p.x, to.y - p.y) < body / 10 ? STAND : steerRound(p, to, boss.pos, boss.radius + body * KEEP_BODIES);
  }, ({ fight }) => quarrelOwn(fight).ready || fight.pose === QUARREL);
  return { ...ridden, kind, loops };
}

function say(r: Reading): string {
  const loops = r.loops.map((l) => `loop ${l.loop}: inside ${l.inside} steps, longest hold ${l.held}${l.whole === '' ? '' : `, whole in ${l.whole}, ${l.waited < 0 ? 'no quarrel for it' : `the quarrel ${l.waited} ticks on, ${l.tells} tells begun before it`}`}${l.quarrels === 0 ? ', no quarrel' : `, ${l.quarrels} quarrel of ${l.quarrel} ticks (${l.open} open)`}, hits ${l.hits} (${l.hitsInside} inside, ${l.hitsInQuarrel} in the quarrel)`).join('; ');
  return `READING Two-Head Quarrel's "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight ${r.kind}: ${r.steps} steps, ended by ${r.ended}; ${loops}; told ${listOf(r.told)}; hits ${listOf(r.hits)}; ${r.dodged} steps out of a mark`;
}

describe('Two-Head Quarrel\'s "can do" on the real loop (breaker-la5.ts; LA5-frostpeak-pass.md l.28 to l.31)', () => {
  const RIDES = ETTINS.flatMap((where) => BED_SEEDS.map((seed) => ({ ...where, seed })));
  const openTicks = ticksOf(data.number('ettin.quarrel_open_s'));

  it('the data holds an Ettin\'s fight', () => {
    expect(ETTINS.length).toBeGreaterThan(0);
  });

  // l.30: "Ride into the bald head's marked blind-side sector and hold that flank for 1.5 s between tells so the two heads fight over the club and give a 1.8 s open punish window"; l.29 "at most once per loop"; l.31 "Never hurts the rider with the blind-side arc or the quarrel".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who rides for the blind side has his hold whole in most loops, the quarrel for every hold, once a loop at most, each the Ettin open for ettin.quarrel_open_s, and nothing hits him in it', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'on the blind side');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    // The loops asked: the ride goes on past them only while a hold that is whole waits or its quarrel plays.
    const asked = r.loops.filter((l) => l.loop < LOOPS_ASKED);
    expect(asked.length).toBe(LOOPS_ASKED);
    const held = r.loops.filter((l) => l.whole !== '');
    expect(2 * held.filter((l) => l.loop < LOOPS_ASKED).length).toBeGreaterThan(LOOPS_ASKED);
    // l.29 "When the rider holds inside the blind-side arc for 1.5 s straight, the two heads erupt".
    for (const l of held) expect(l.waited).toBeGreaterThanOrEqual(0);
    // The lead's bb26: the quarrel comes as the strike or the open stand the hold came whole in ends, and no later.
    for (const l of held) expect(l.tells).toBe(0);
    expect(r.loops.reduce((n, l) => n + l.quarrels, 0)).toBe(held.length);
    for (const l of r.loops) {
      expect(l.quarrels).toBeLessThanOrEqual(1);
      if (l.quarrels === 0) continue;
      expect(l.quarrel).toBe(openTicks);
      expect(l.open).toBe(openTicks);
      expect(l.hitsInQuarrel).toBe(0);
    }
  });

  // l.29: "When the rider holds inside the blind-side arc": the other flank is no blind side.
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who rides for the sighted side, straight across the Ettin, never has a hold whole and never the quarrel', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'on the sighted side');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    expect(r.loops.length).toBeGreaterThanOrEqual(LOOPS_ASKED);
    for (const l of r.loops) {
      expect(l.quarrels).toBe(0);
      expect(l.quarrel).toBe(0);
      expect(l.whole).toBe('');
    }
  });
});
