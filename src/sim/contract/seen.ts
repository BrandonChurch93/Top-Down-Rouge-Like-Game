// Seen and hurting no more (the lead's order of Dec 6, 2026, 3:30 PM MT on the lords builder's finding): the
// ONE reading and the guard of the key `Hazard.seen` of types.ts, so that the rider's rule, a rider's way
// out, a bot, the bed and the scene read one thing.
//
// Pure functions: they read the list and write nothing; no rule reads the machine.
import { HAZARD_SEENS } from './types';
import type { Hazard, HazardSeen } from './types';

/** The word of a hazard whose hurt is spent and which is seen still. */
const SPENT: HazardSeen = 'spent';

/**
 * True where the hazard is seen and hurts no more (Hazard.seen, 'spent'): its one hit landed, or its
 * group's. Whoever asks whether a hazard can hurt reads this beside the phase: a hazard of which it is true
 * hurts no more than one whose phase is 'spent'. False where the key is absent or says 'hurting'.
 */
export function seenSpent(hazard: Hazard): boolean {
  return hazard.seen === SPENT;
}

/**
 * What the hazards break of the form of Hazard.seen, a line a fault, each naming its hazard; none where no
 * hazard says the key. A fault: a word that is none of HAZARD_SEENS; and either word on a hazard that
 * stays (`once` false): no hit spends one, so there is nothing to outlast. The phase is not asked: a mark
 * laid under a spent group is 'spent' in its tell, and a maker may end one that is 'hurting'.
 */
export function seenStrays(hazards: readonly Hazard[]): string[] {
  const faults: string[] = [];
  for (const hazard of hazards) {
    const seen: unknown = hazard.seen;
    if (seen === undefined) continue;
    const name = `hazard ${hazard.id} (${hazard.attack})`;
    if (!(HAZARD_SEENS as readonly unknown[]).includes(seen)) faults.push(`${name}: its word of being seen is none of ${HAZARD_SEENS.join(', ')} (${JSON.stringify(seen)})`);
    else if (!hazard.once) faults.push(`${name}: it says it is seen (${String(seen)}) and stays (once false): no hit spends a hazard that stays`);
  }
  return faults;
}
