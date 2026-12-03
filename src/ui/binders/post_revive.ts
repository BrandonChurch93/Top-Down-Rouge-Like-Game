// The binder of the safety window after a revive (game-plan/SCREENS-run.md, Screen 23, moment 2, l.1130;
// l.1143: the glow lasts revive_safety_s): the run's own HUD with the health the rise gave; the gold aura is
// the field's and is drawn there. See src/ui/bind.ts for a binder's shape.
// CONTRACT 3 (src/sim/contract/types.ts, rider.reviveSafetyUntil: "the tick the revive's own safety ends ...
// 0 when none"): the screen reads that tick from the state, and no word of the app.
import type { State, Tick } from '../../sim/contract/index';
import { bindHud } from '../bind';
import type { Binder } from '../bind';
import { plainHud } from '../run-moments';
import type { RunUiFacts } from '../run-moments';
import { hudKeys } from './boss_warning';

export const screens = ['post_revive'] as const;

export const MOMENT = 'post_revive_safety';
/** The setting of the seconds the safety lasts (l.1130, l.1143): the app counts the window with it. */
export const LASTS = 'revive_safety_s';

/** The tick the revive's safety ends, or null when none runs: the state's own word (the contract's none is no tick). */
export function safetyEnds(state: State): Tick | null {
  return state.rider.reviveSafetyUntil || null;
}

/** The moment that shows now, or null: the plain HUD inside the revive's own safety. */
export function momentOf(state: State, ui: RunUiFacts): string | null {
  const until = safetyEnds(state);
  if (until === null || !plainHud(state, ui)) return null;
  return state.clock.tick < until ? MOMENT : null;
}

export const bind: Binder = (elements, { state }) => {
  if (state === null) return;
  // The file was composed on a fixture with no values of the HUD (hudKeys): the run's own are shown.
  hudKeys(elements);
  bindHud(elements, state);
};
