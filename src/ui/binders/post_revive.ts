// The binder of the safety window after a revive (game-plan/SCREENS-run.md, Screen 23, moment 2, l.1130;
// l.1143: the glow lasts revive_safety_s): the run's own HUD with the health the rise gave; the gold aura is
// the field's and is drawn there. See src/ui/bind.ts for a binder's shape.
// CONTRACT ASK: the state does not say that the safety that runs is the revive's (rider.safetyUntil is one
// tick for the safety after a hit, after an overlay and after a revive, src/sim/contract/types.ts l.270), so
// the tick it ends at is taken from the app (RunFacts.reviveSafetyUntil) until rider.reviveSafetyUntil is there.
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

/** The tick the revive's safety ends, or null when none is known. The one line that changes when the contract holds it. */
export function safetyEnds(_state: State, ui: RunUiFacts): Tick | null {
  return ui.reviveSafetyUntil ?? null;
}

/** The moment that shows now, or null: the plain HUD inside the revive's own safety. */
export function momentOf(state: State, ui: RunUiFacts): string | null {
  const until = safetyEnds(state, ui);
  if (until === null || !plainHud(state, ui)) return null;
  return state.clock.tick < until ? MOMENT : null;
}

export const bind: Binder = (elements, { state }) => {
  if (state === null) return;
  // The file was composed on a fixture with no values of the HUD (hudKeys): the run's own are shown.
  hudKeys(elements);
  bindHud(elements, state);
};
