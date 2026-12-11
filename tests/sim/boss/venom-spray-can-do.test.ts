// VENOM SPRAY'S "CAN DO", ON THE REAL LOOP. The signature of the Scorpion, the Breaker of Scorched Wastes,
// the fourth land (src/sim/boss/breaker-la4.ts; game-plan/boss-cards/LA4-scorched-wastes.md l.40 to l.44).
// Its card's play (l.43): "Stay outside B2's 2 L impact ring, then immediately ride inward into one of the
// eight safe wedges, at least 3.1 L from the stinger tip and within 2.5 L of the Scorpion's flank, while
// Venom Spray fills and fires ... tumbling into a Stinger-Wrench opening for `scorpion.spray_open_s` = 2.0 s,
// open (`open_bonus_boss`). Staying farther than 2.5 L from its flank lets the Scorpion unpin cleanly in
// B2's plain 1.2 s recovery with no extended opening"; (l.42) "each 45-degree wedge between lines is at
// least 2.12 L clear".
//
// tests/sim/boss/breaker-la4.test.ts holds every sentence of the card on the boss's fixture, where the rider
// is a stub the test PLACES in a wedge. NOT HELD before this file: that a knight who rides as the card
// says, with the real rider's start and speed, round the real body, in the real ring, stands in a wedge by
// the flank while the Spray fills and fires, has the longer opening, and is not hurt there.
//
// THE RIDE: can-do-ride.ts. HIS WAY at a Stinger Drop (the kit's Overhead Smash): he picks one wedge of the
// eight the lines will make (the signature's own sprayLines, from the ring's middle and the Scorpion's, as a
// player who knows the card reads them off the body). Through the tell and the strike he rides to the place
// on that wedge's middle line outside the ring, a body and a half of his off its edge, and waits; from the
// strike's end, while the lines fill and fire, he rides out along that middle line to the place half a body
// of his beyond the least distance from the tip the card asks, and stands; where the Scorpion's body lies in
// the straight way he rides round it. At every other time he goes the way of can-do-ride.ts.
// THE TWO KNIGHTS differ by the one thing, the wedge:
//  - THE ONE BY THE FLANK picks, of the wedges whose place lies within the card's distance of the
//    Scorpion's body (less half a body of his), clear of that body and inside the wall, the nearest to him;
//  - THE ONE FAR FROM THE FLANK picks the wedge straight away from the Scorpion, beyond the tip.
// So the flank is the cause of the opening.
//
// HELD, on every Scorpion's fight of the data and both seeds of the bed: the Spray is laid after each
// knight's Stinger Drops; the one by the flank has the Stinger-Wrench in more than half of the Drops he
// found a wedge for, each such recovery lasts `scorpion.spray_open_s`, open all through, and no line of
// such a Spray hits him; the one far from the flank never has it, and every recovery of his is shorter.
// PRINTED, read and not held (`READING ...`): every Drop by loop: the wedge picked or none, whether the
// Spray was laid, the Wrench, the recovery's ticks and those open, how far he stood from the tip and from
// the body's edge as the lines fired, his hits in the Drop.
//
// No number of the game is typed: the distances and the opening are read by name.
import { describe, expect, it, vi } from 'vitest';
import { sprayLines, sprayOwn, venomSpray } from '../../../src/sim/boss/breaker-la4';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { BED_SEEDS, data } from '../integration/bed';
import { breakersOf, endedBy, listOf, rideFight, steerRound, STAND } from './can-do-ride';
import type { Ridden, Where } from './can-do-ride';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

const LAND = venomSpray().land;
const SCORPIONS: Where[] = breakersOf(LAND);
/** The frame's word of the Stinger Drop, the kit's Overhead Smash (breaker.ts, BreakerNow.attack). */
const SMASH = 'smash';
/** How many loops of the Scorpion a ride asks before it ends: a limit of the test. */
const LOOPS_ASKED = 6;
/** How far off the ring's edge he waits through the tell and the strike, and how far beyond the card's least distance from the tip he stands, in bodies of his: limits of the test. */
const WAIT_BODIES = 1.5;
const BEYOND_BODIES = 0.5;
/** How far off the Scorpion's middle he keeps where its body lies in his way, over its own reach, in bodies of his: a limit of the test. */
const KEEP_BODIES = 1.5;
/** How far inside the card's distance from the flank the place of the knight by the flank lies, in bodies of his: a limit of the test. */
const INSIDE_BODIES = 0.5;
type Kind = 'by the flank' | 'far from the flank';

interface Drop {
  loop: number;
  /** The wedge he picked, counted round from the one the Scorpion's body lies in; -1: none was found. */
  wedge: number;
  /** True once the Spray's lines lay on the field; true once the signature said the Wrench. */
  laid: boolean;
  wrench: boolean;
  /** The steps of the recovery, and those of them the Scorpion stood open. */
  recovery: number;
  open: number;
  /** As the lines fired: how far he stood from the tip and from the body's edge, in L. */
  fromTip: number;
  fromFlank: number;
  /** The hits he took from the Drop's lock to its recovery's end, and those of them in the recovery. */
  hits: number;
  hitsAfter: number;
}

interface Reading extends Ridden { kind: Kind; drops: Drop[] }

function ride(where: Where, seed: number, kind: Kind): Reading {
  const drops: Drop[] = [];
  let now: Drop | null = null;
  /** The middle line of the wedge picked for the Drop being played, as a unit way from the tip. */
  let way: Vec | null = null;
  const clearFrom = data.number('scorpion.spray_clear_from_L');
  const within = data.number('scorpion.spray_flank_within_L');
  const ridden = rideFight(where, seed, LOOPS_ASKED, (step) => {
    const { ctx, fight, boss, frame, events, marks, body, p } = step;
    const own = sprayOwn(fight);
    const inDrop = frame.attack === SMASH && (frame.phase === 'tell' || frame.phase === 'strike' || frame.phase === 'recovery');
    if (!inDrop || !own.pinned) {
      now = null;
      way = null;
      return null;
    }
    const tip = { x: own.x, y: own.y };
    const ringR = marks.find((h) => h.shape.kind === 'circle' && h.shape.x === tip.x && h.shape.y === tip.y)?.shape;
    if (now === null || (frame.phase === 'tell' && now.recovery > 0)) {
      now = { loop: frame.loop, wedge: -1, laid: false, wrench: false, recovery: 0, open: 0, fromTip: Number.NaN, fromFlank: Number.NaN, hits: 0, hitsAfter: 0 };
      drops.push(now);
      way = null;
      // The wedges, off the lines the signature will lay: each wedge's middle line lies half a step back from its line.
      const lines = sprayLines(ctx, tip, boss.pos);
      const r = ringR !== undefined && ringR.kind === 'circle' ? ringR.r : Number.NaN;
      const ring = fight.ring;
      const inWall = (q: Vec): boolean => !ring || Math.hypot(q.x - ring.x, q.y - ring.y) <= ring.r - body;
      const offBody = (q: Vec): boolean => Math.hypot(q.x - boss.pos.x, q.y - boss.pos.y) > boss.radius + body;
      let best = Number.POSITIVE_INFINITY;
      lines.forEach((line, i) => {
        const next = lines[(i + lines.length - 1) % lines.length]!;
        const mx = (line.x1 + next.x1) / 2 - tip.x;
        const my = (line.y1 + next.y1) / 2 - tip.y;
        const len = Math.hypot(mx, my);
        const u = { x: mx / len, y: my / len };
        const wait = { x: tip.x + u.x * (r + body * WAIT_BODIES), y: tip.y + u.y * (r + body * WAIT_BODIES) };
        const stand = { x: tip.x + u.x * (clearFrom + body * BEYOND_BODIES), y: tip.y + u.y * (clearFrom + body * BEYOND_BODIES) };
        if (!inWall(wait) || !inWall(stand) || !offBody(wait) || !offBody(stand)) return;
        const flank = Math.hypot(stand.x - boss.pos.x, stand.y - boss.pos.y) - boss.radius;
        // The wedge straight away from the Scorpion is the one half the lines round from the body's.
        const good = kind === 'by the flank' ? flank <= within - body * INSIDE_BODIES : 2 * i === lines.length;
        if (!good) return;
        const far = Math.hypot(wait.x - p.x, wait.y - p.y);
        if (far < best) {
          best = far;
          way = u;
          now!.wedge = i;
        }
      });
    }
    const hits = events.filter((e) => e.type === 'riderHit').length;
    now.hits += hits;
    if (own.lines.length > 0) now.laid = true;
    if (own.wrench) now.wrench = true;
    if (frame.phase === 'recovery') {
      now.recovery += 1;
      now.hitsAfter += hits;
      if (fight.open) now.open += 1;
      if (step.state.clock.tick === own.liveAt) {
        now.fromTip = Math.hypot(p.x - tip.x, p.y - tip.y);
        now.fromFlank = Math.hypot(p.x - boss.pos.x, p.y - boss.pos.y) - boss.radius;
      }
    }
    if (way === null) return null;
    const u: Vec = way;
    const r = ringR !== undefined && ringR.kind === 'circle' ? ringR.r : clearFrom - body * (WAIT_BODIES + BEYOND_BODIES);
    const far = frame.phase === 'recovery' ? clearFrom + body * BEYOND_BODIES : r + body * WAIT_BODIES;
    const to = { x: tip.x + u.x * far, y: tip.y + u.y * far };
    // He has come to the place where less than a tenth of his body is left to it: a limit of the test.
    return Math.hypot(to.x - p.x, to.y - p.y) < body / 10 ? STAND : steerRound(p, to, boss.pos, boss.radius + body * KEEP_BODIES);
  });
  return { ...ridden, kind, drops };
}


function say(r: Reading): string {
  const drops = r.drops.map((d) => `loop ${d.loop}, ${d.wedge < 0 ? 'no wedge' : `wedge ${d.wedge}`}${d.laid ? '' : ', no Spray'}${d.wrench ? ', the Wrench' : ''}, recovery ${d.recovery} ticks (${d.open} open)${Number.isNaN(d.fromTip) ? '' : `, ${d.fromTip.toFixed(2)} L from the tip and ${d.fromFlank.toFixed(2)} L from the body's edge at the fire`}, ${d.hits} hits (${d.hitsAfter} in the recovery)`).join('; ') || 'none';
  return `READING Venom Spray's "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight ${r.kind}: ${r.steps} steps, ended by ${r.ended}; told ${listOf(r.told)}; Drops ${r.drops.length}, a wedge found ${r.drops.filter((d) => d.wedge >= 0).length}, the Wrench ${r.drops.filter((d) => d.wrench).length}: ${drops}; rode out of a mark on ${r.dodged} steps; hits ${listOf(r.hits)}`;
}

describe('Venom Spray\'s "can do" on the real loop (breaker-la4.ts; LA4-scorched-wastes.md l.41 to l.44)', () => {
  const RIDES = SCORPIONS.flatMap((where) => BED_SEEDS.map((seed) => ({ ...where, seed })));
  const openTicks = ticksOf(data.number('scorpion.spray_open_s'));

  it('the data holds a Scorpion\'s fight', () => {
    expect(SCORPIONS.length).toBeGreaterThan(0);
  });

  // l.43: "ride inward into one of the eight safe wedges, at least 3.1 L from the stinger tip and within 2.5 L of the Scorpion's flank, while Venom Spray fills and fires ... a Stinger-Wrench opening for `scorpion.spray_open_s`".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who rides into a wedge by the flank has the Stinger-Wrench in most of the Drops he found a wedge for, each such recovery lasts the Spray\'s opening, open all through, and no line hits him in it', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'by the flank');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    const found = r.drops.filter((d) => d.wedge >= 0);
    const wrenched = r.drops.filter((d) => d.wrench);
    expect(found.length).toBeGreaterThan(0);
    expect(2 * wrenched.filter((d) => d.wedge >= 0).length).toBeGreaterThan(found.length);
    for (const d of wrenched) {
      expect(d.laid).toBe(true);
      expect(d.recovery).toBe(openTicks);
      expect(d.open).toBe(openTicks);
      // l.42 "each 45-degree wedge between lines is at least 2.12 L clear": a safe wedge.
      if (d.wedge >= 0) expect(d.hitsAfter).toBe(0);
    }
  });

  // l.43: "Staying farther than 2.5 L from its flank lets the Scorpion unpin cleanly in B2's plain 1.2 s recovery with no extended opening".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who rides into the wedge straight away from the Scorpion never has the Stinger-Wrench, and every recovery is shorter than the Spray\'s opening', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'far from the flank');
    console.log(say(r));
    expect(r.ended).toBe(endedBy(LOOPS_ASKED));
    expect(r.drops.filter((d) => d.laid).length).toBeGreaterThan(0);
    const within = data.number('scorpion.spray_flank_within_L');
    for (const d of r.drops) {
      // The wedge straight away from the Scorpion keeps him farther from the flank than the card's distance.
      if (d.wedge >= 0 && d.laid && !Number.isNaN(d.fromFlank)) expect(d.fromFlank).toBeGreaterThan(within);
      // A Drop he found no such wedge for is ridden by the way of can-do-ride.ts, wherever that leaves him:
      // where it left him within the card's distance of the flank as the lines fired, the card gives the
      // Wrench (l.43) and this clause asks nothing; it is printed. (Until Dec 11, 2026 the clause asked "no
      // Wrench" of those Drops too, and held by the luck of the rides: the knight's new way of can-do-ride.ts
      // moved LA4.6, fight 2, seed 20261202 to a Drop where he stood by the flank.)
      if (d.laid && d.fromFlank <= within) continue;
      expect(d.wrench).toBe(false);
      expect(d.recovery).toBeLessThan(openTicks);
    }
  });
});
