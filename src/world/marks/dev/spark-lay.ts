// The Dead Fuse's pops, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'spark'`): the sheet of
// the neutral spark (the lead's ruling of Dec 6, 2026, 6:58 AM MT: the Dead Fuse's neutral spark "reads as
// dominoes": "a sheet first: the spark as built beside one or two cures at 100 and 300 percent on the palest
// and darkest floor, nothing wired").
//
// A pop is laid as the Sapper's rules lay it (src/sim/enemies/sapper.ts, died): a hazard of the enemies that
// is never live (its tell ends on the tick it is spent), effect 'none', its printed footprint the spark on
// the pop's own disk from the tick of the death; a chain's link waits the chain's delay and then stands its
// strike. The card's numbers are read by the names the rules read them by (src/sim/enemies/reads.ts, num:
// radius_L, chainDelay_s, strike_s; the plain tier's, no elite's; game-plan/ENEMIES-behaviours.md l.302 to l.305:
// "chain births delayed by 0.10 s per link", "Strike: 0.10 s, radius 1.35 L"). No Sapper stands here
// (ownerId -1), no body falls and nothing is hurt: the page shows the mark alone.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { settingNumber } from '../../../data/index';
import { addHazard } from '../../../sim/contract/index';
import type { Hazard, State, Vec } from '../../../sim/contract/index';
import { num } from '../../../sim/enemies/reads';

/** The card's heading among the enemy cards. */
export const SPARK_CARD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';

export interface SparkCard { name: string; radiusL: number; delayTicks: number; strikeTicks: number; hz: number }

/** The card as the data holds it. */
export function sparkCard(): SparkCard {
  const hz = settingNumber('sim_step_hz');
  return {
    name: SPARK_CARD.split(',')[0]!.trim(),
    radiusL: num(SPARK_CARD, 'radius_L'),
    delayTicks: Math.max(1, Math.round(num(SPARK_CARD, 'chainDelay_s') * hz)),
    strikeTicks: Math.max(1, Math.round(num(SPARK_CARD, 'strike_s') * hz)),
    hz,
  };
}

/** A pop: where the Sapper died, the tick it died on, and whether another Sapper's blast killed it (a link: it waits). */
export interface Pop { x: number; y: number; born: number; link: boolean }

/**
 * The heap of the sheet, the page's own and no number of the game: about the first pop (which the rider
 * made: no wait) a first ring of links and a second, each ring's pops evenly round it at a share of the
 * pop's radius from the middle, the second ring's turned by half a place; a ring's links die on the tick
 * the ring within goes off.
 */
const HEAP = { rings: [{ pops: 6, out: 0.8 }, { pops: 12, out: 1.55 }], firstTurn: 0.04 } as const;

/** The pops of a heap about `at` whose first pop dies on the tick `born`. */
export function heapOf(card: SparkCard, at: Vec, born: number): Pop[] {
  const out: Pop[] = [{ x: at.x, y: at.y, born, link: false }];
  HEAP.rings.forEach((ring, k) => {
    for (let i = 0; i < ring.pops; i++) {
      const a = Math.PI * 2 * (HEAP.firstTurn + (i + (k % 2) / 2) / ring.pops);
      out.push({ x: at.x + Math.cos(a) * card.radiusL * ring.out, y: at.y + Math.sin(a) * card.radiusL * ring.out, born: born + k * card.delayTicks, link: true });
    }
  });
  return out;
}

/** Lay the pops that stand on the tick `tick` (born, and not yet spent) into a state. */
export function layPops(state: State, card: SparkCard, pops: readonly Pop[], tick: number): Hazard[] {
  const out: Hazard[] = [];
  for (const p of pops) {
    const at = p.born + (p.link ? card.delayTicks : 0);
    const end = at + card.strikeTicks;
    if (tick < p.born || tick >= end) continue;
    const shape = { kind: 'circle' as const, x: p.x, y: p.y, r: card.radiusL };
    out.push(addHazard(state, {
      ownerId: -1, owner: 'enemies', attack: card.name, class: 'Heavy', phase: 'tell',
      shape, liveAt: end, endAt: end, once: true, effect: 'none',
      mark: { kind: 'spark', shape: { ...shape }, from: p.born },
      own: { hand: 'sapper.dead', stays: true, effect: 'none', at, waits: p.link },
    }));
  }
  return out;
}
