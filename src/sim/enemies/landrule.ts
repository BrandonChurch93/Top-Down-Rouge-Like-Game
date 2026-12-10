// The land rules (ENEMIES-behaviours.md l.502 to l.535): "authored variants, not new enemy classes". THE OLD
// PLACE OF THEIR NAMES. Since the carve of Dec 9, 2026 (the lead's en10: a file a land) the code lies in
// ./lands: what every rule shares in ./lands/shared.ts (the caps of l.521 to l.533, the shared placement of
// l.519), Briar Snags (LA2) in ./lands/la2.ts, Lingering Bile (LA3) in ./lands/la3.ts, Cinder Fall (LA6) in
// ./lands/la6.ts. Every name this file held is handed on from here, so no import of anyone moved; and the
// one thing that reads two lands at once stays here (effectsCleared).
import type { State } from '../contract/index';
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
 * The rest of a site is left: it hurts nothing and is no mark.
 */
export function effectsCleared(state: State): void {
  for (const h of state.hazards) {
    const hand = h.own['hand'];
    if (h.phase !== 'spent' && (hand === BILE_POOL || hand === BILE_CLAIM || hand === PULSE)) h.phase = 'spent';
  }
}
