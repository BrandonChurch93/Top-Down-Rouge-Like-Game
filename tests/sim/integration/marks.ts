// The bed's watch of a hazard's printed footprint (R71; the lead's order of Dec 3, 2026, 12:03 PM MT;
// src/sim/contract/types.ts, NEUTRAL_MARK_KINDS: "a neutral kind stands only on a hazard that has an
// effect"). Held at every tick of every ride: each hazard's mark names a word of HAZARD_MARK_KINDS, and no
// neutral word stands on a hazard that could hurt. Printed in every ride: the hazards that carried each
// word. Nothing here mends a module, and no number of the game is typed here.
import { HAZARD_MARK_KINDS, isNeutralMarkKind, neutralMarkStrays } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';

const WORDS: readonly string[] = HAZARD_MARK_KINDS;

/** What the watch keeps from one tick to the next: each hazard with the word its mark carried, seen once. */
export interface MarkWatch {
  seen: Set<string>;
  strayed: Set<number>;
}

export function newMarkWatch(): MarkWatch {
  return { seen: new Set(), strayed: new Set() };
}

export interface MarkFacts {
  /** The hazards that carried a mark of each word, a hazard counted once a word. */
  kinds: Record<string, number>;
  /** The hazards that carried a neutral word. */
  neutral: number;
  /** The hazards among them that had no effect: each breaks the rule. */
  strays: number;
}

export function newMarkFacts(): MarkFacts {
  return { kinds: {}, neutral: 0, strays: 0 };
}

/** Every fault of the hazards' marks as the state stands after one call of step(). */
export function markFaults(state: State, watch: MarkWatch, facts: MarkFacts): string[] {
  const faults: string[] = [];
  for (const hazard of state.hazards) {
    const mark = hazard.mark;
    if (mark === undefined) continue;
    const word: string = mark.kind;
    const key = `${hazard.id} ${word}`;
    if (!watch.seen.has(key)) {
      watch.seen.add(key);
      facts.kinds[word] = (facts.kinds[word] ?? 0) + 1;
      if (isNeutralMarkKind(mark.kind)) facts.neutral += 1;
    }
    if (!WORDS.includes(word)) faults.push(`hazard ${hazard.id} (${hazard.attack}) carries the mark ${word}, no word of HAZARD_MARK_KINDS`);
    if (neutralMarkStrays(hazard)) {
      if (!watch.strayed.has(hazard.id)) {
        watch.strayed.add(hazard.id);
        facts.strays += 1;
      }
      faults.push(`hazard ${hazard.id} (${hazard.attack}) carries the neutral mark ${word} and has no effect: a neutral kind stands only on a hazard that has an effect`);
    }
  }
  return faults;
}

export function markLine(f: MarkFacts): string {
  const kinds = Object.entries(f.kinds).map(([word, n]) => `${word} ${n}`).join(', ') || 'none';
  return `  the marks: hazards that carried a mark, by its word: ${kinds}; a neutral word on ${f.neutral}, on a hazard with no effect ${f.strays}`;
}
