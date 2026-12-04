// R71 (the scene's form of Dec 3, 2026, 11:38 AM MT; the lead's order of 12:03 PM MT): the families of a
// hazard's printed footprint, and the one rule of the neutral ones. The words and the plan's lines stand at
// NEUTRAL_MARK_KINDS of types.ts. Pure functions: they read a hazard and write nothing.
import { DANGER_MARK_KINDS, NEUTRAL_MARK_KINDS } from './types';
import type { DangerMarkKind, Hazard, HazardMarkKind, NeutralMarkKind } from './types';

const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;

/** True for a footprint family of a danger mark (DANGER_MARK_KINDS). 'none' is neither this nor neutral. */
export function isDangerMarkKind(kind: HazardMarkKind): kind is DangerMarkKind {
  return DANGER.includes(kind);
}

/** True for a footprint family of a mark that hurts nobody (NEUTRAL_MARK_KINDS). */
export function isNeutralMarkKind(kind: HazardMarkKind): kind is NeutralMarkKind {
  return NEUTRAL.includes(kind);
}

/**
 * The rule of R71 as a function: true when the hazard breaks it, that is when its mark names a neutral
 * family and the hazard has no effect, so that it could hurt under a mark that says it cannot. A hazard with
 * no mark, with 'none' or with a danger family never strays, with an effect or without one.
 */
export function neutralMarkStrays(hazard: Hazard): boolean {
  return hazard.mark !== undefined && isNeutralMarkKind(hazard.mark.kind) && hazard.effect === undefined;
}
