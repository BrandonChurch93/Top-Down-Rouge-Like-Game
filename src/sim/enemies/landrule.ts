// The land rules (ENEMIES-behaviours.md l.502 to l.535): "authored variants, not new enemy classes". THE OLD
// PLACE OF THEIR NAMES. Since the carve of Dec 9, 2026 (the lead's en10: a file a land) the code lies in
// ./lands: what every rule shares in ./lands/shared.ts (the caps of l.521 to l.533, the shared placement of
// l.519), Briar Snags (LA2) in ./lands/la2.ts, Lingering Bile (LA3) in ./lands/la3.ts, Cinder Fall (LA6) in
// ./lands/la6.ts. Every name this file held is handed on from here, so no import of anyone moved; and what
// reads more lands than one at once stays here (effectsCleared, arenaOver).
import type { State } from '../contract/index';
import { SNAG } from './lands/la2';
import { BILE_CLAIM, BILE_POOL } from './lands/la3';
import { PULSE } from './lands/la6';

export * from './lands/shared';
export * from './lands/la2';
export * from './lands/la3';
export * from './lands/la6';

/**
 * The warning's clearing (ENEMIES-bosses.md l.72, "Enemy shots and harmful ground marks still on screen
 * vanish, and marks not yet released are dropped"): a Lingering Bile ring, warned or live, a claim of one
 * and a Cinder Fall pulse in its tell are spent. Each outlives its source (own.stays; l.554, "an already
 * warned patch persists through source death until a clear"), so the body's leaving does not take it.
 * A Briar Snag, waiting or standing, goes with them (ENEMIES-behaviours.md l.517: "Drop pending or live
 * land effects on an arena boundary or stage end, not merely because their source gets hit"; Land 2's
 * team, Dec 9, 2026, MEASURED by a ride of LA2.1: a Briar Thrall's snag stood through a fight's warning):
 * it harms nothing, so l.72 does not name it, and l.517 does.
 * The rest of a site is left: it hurts nothing and is no mark.
 */
export function effectsCleared(state: State): void {
  for (const h of state.hazards) {
    const hand = h.own['hand'];
    if (h.phase !== 'spent' && (hand === BILE_POOL || hand === BILE_CLAIM || hand === PULSE || hand === SNAG)) h.phase = 'spent';
  }
}

/**
 * True on a tick an arena ends on (ENEMIES-behaviours.md l.517, "Drop pending or live land effects on an
 * arena boundary or stage end"): a fight that is over, as the contract tells it (BossFight.stage 'dying' or
 * 'dead'), or the clock held at the level's clear (Clock.held 'cleared'). The effects of this folder that
 * a fight's own giant left (ENEMIES-bosses.md l.612, LR74) go there: effectsCleared.
 * PICK (l.517 names "an arena boundary" and no tick; ridges.ts, atBoundary, reads the same two words of the
 * contract for a ridge): an arena's boundaries are the field's clearing in its warning (the module's
 * fieldClears, where every effect of the field goes) and the fight's end: read here for a last boss, whose
 * death runs through 'dying', and at the module's kill for a middle one, whose fight the boss ends inside
 * the killing hit. Between the two the giant's effects stand, each for its own time. To undo: the call of
 * this in the module's move and the one line of its kill.
 */
export function arenaOver(state: State): boolean {
  if (state.clock.held === 'cleared') return true;
  const fight = state.boss;
  return fight !== null && (fight.stage === 'dying' || fight.stage === 'dead');
}
