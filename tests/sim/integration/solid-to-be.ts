// The bed's watch of a hazard that will be a solid (R74; the lead's order of Dec 3, 2026, 12:16 PM MT;
// src/sim/contract/types.ts, Hazard.effect 'solid': "Its shape is the very footprint of the barrier its
// maker raises through the field at `liveAt`, and `liveAt` and `endAt` are the ticks that barrier stands
// from and until"). The key raises nothing, so a maker that writes it and raises no barrier leaves a wall
// that is drawn and stops nobody, and a rider that reads solidsOf(state) alone rides through it. Held at
// every tick of every ride: a live hazard of effect solid has a barrier of the field under it. Printed in
// every ride. Nothing here mends a module, and no number of the game is typed here.
import { solidGap, wholeOf } from '../../../src/sim/index';
import type { Barrier, Hazard, State, Vec } from '../../../src/sim/index';

export interface SolidWatch {
  seen: Set<number>;
  live: Set<number>;
  bare: Set<number>;
}

export function newSolidWatch(): SolidWatch {
  return { seen: new Set(), live: new Set(), bare: new Set() };
}

export interface SolidFacts {
  /** The hazards of effect solid the run showed. */
  seen: number;
  /** Those that stood live inside their time. */
  live: number;
  /** Those among them that stood live with no barrier under them, on any tick: each is a fault. */
  bare: number;
}

export function newSolidFacts(): SolidFacts {
  return { seen: 0, live: 0, bare: 0 };
}

/**
 * The middle of the hazard's shape: of a circle, a box, a sector and a ring its own (x, y); of a capsule the
 * middle of its two ends; of a shape with a hole (contract 3C) the middle of the whole shape, the hole filled.
 */
function middle(hazard: Hazard): Vec {
  const s = wholeOf(hazard.shape);
  return s.kind === 'capsule' ? { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 } : { x: s.x, y: s.y };
}

/**
 * True for a barrier that is this hazard's wall: it stands until the hazard's `endAt` (the contract's word:
 * the hazard's ticks are the barrier's), and the middle of the hazard's shape lies in it or on its rim. No
 * shape is compared field by field: a hazard's capsule is two ends and a solid's is a middle and a half
 * vector, and the sums between the two need not come back to the last bit.
 */
export function isWallOf(barrier: Barrier, hazard: Hazard): boolean {
  if (barrier.until !== hazard.endAt) return false;
  const at = middle(hazard);
  return solidGap(barrier.shape, at.x, at.y) <= 0;
}

/** True for a hazard of effect solid that is live inside its time on this tick. */
function stands(hazard: Hazard, tick: number): boolean {
  return hazard.effect === 'solid' && hazard.phase === 'live' && tick >= hazard.liveAt && tick < hazard.endAt;
}

/** Every fault of the solids to be as the state stands after one call of step(). */
export function solidFaults(state: State, watch: SolidWatch, facts: SolidFacts): string[] {
  const faults: string[] = [];
  const tick = state.clock.tick;
  const barriers = state.field.barriers ?? [];
  for (const hazard of state.hazards) {
    if (hazard.effect !== 'solid') continue;
    if (!watch.seen.has(hazard.id)) {
      watch.seen.add(hazard.id);
      facts.seen += 1;
    }
    if (!stands(hazard, tick)) continue;
    if (!watch.live.has(hazard.id)) {
      watch.live.add(hazard.id);
      facts.live += 1;
    }
    if (barriers.some((barrier) => isWallOf(barrier, hazard))) continue;
    if (!watch.bare.has(hazard.id)) {
      watch.bare.add(hazard.id);
      facts.bare += 1;
    }
    faults.push(`hazard ${hazard.id} (${hazard.attack}) is a live solid to be, from tick ${hazard.liveAt} until ${hazard.endAt}, and no barrier of the field that stands until ${hazard.endAt} lies under it: its maker raised none, so solidsOf(state) has no wall where one is drawn`);
  }
  return faults;
}

export function solidLine(f: SolidFacts): string {
  return `  the solids to be: hazards of effect solid ${f.seen}, stood live ${f.live}, live with no barrier under it ${f.bare}`;
}
