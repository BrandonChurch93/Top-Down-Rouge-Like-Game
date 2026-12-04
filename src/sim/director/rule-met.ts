// The first meeting with the land's rule (the contract's event `landRuleMet { land }`, CONTRACT 3, G1; sent
// by the director, src/sim/contract/README.md, the table of the events; game-plan/SCREENS-run.md l.1026:
// "Shown once on the player's first meeting with that land's rule"). The event says "a land's rule first
// acted on this run, on that tick" (src/sim/contract/events.ts); "once" over the save is the app's.
// The director reads the meeting in the state alone, and never imports the enemies' folder: every effect of
// a land rule is a hazard that carries the rule's name in its own bag (`own.rule`), whoever laid it (a
// regular, an elite, a land rule's own tick).
import type { Hazard } from '../contract/index';

/**
 * True for a hazard that is a land rule acting: it carries a rule's name, is no rest of a site (`own.rest`:
 * the footprint kept after an effect ended) and no claim that waits for its place (`own.claim`: nothing is
 * on the ground yet), and is not spent.
 */
export function ruleActs(h: Hazard): boolean {
  return typeof h.own['rule'] === 'string' && h.own['rest'] !== true && h.own['claim'] !== true && h.phase !== 'spent';
}

/** True while any land rule acts among the hazards. */
export function ruleActing(hazards: readonly Hazard[]): boolean {
  return hazards.some(ruleActs);
}
