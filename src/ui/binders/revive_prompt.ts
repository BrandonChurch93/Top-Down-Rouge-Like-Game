// The binder of the revive prompt (game-plan/SCREENS-run.md, Screen 23, moment 1, l.1129; its words l.1134 to
// l.1136; its controls l.1140 to l.1142): FALLEN, the health a rise gives and the revives left, over the
// frozen HUD. See src/ui/bind.ts for a binder's shape. The prompt is the rules' overlay of kind 'revive'
// (src/sim/contract/types.ts, ReviveOverlay); its two buttons are inputs of the rules.
import { settingNumber } from '../../data/index';
import type { InputBody, State } from '../../sim/contract/index';
import { bindHud, setVars } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import { hudKeys } from './boss_warning';
import { layPointedRules } from '../pointed-rule';

export const screens = ['revive_prompt'] as const;

export const MOMENT = 'revive_prompt';
export const KEY_SUBLINE = 'run.revive.subline';
/** The ids of the two controls, as the layout composes them (a control with no id of its own takes its text key). */
export const RISE = 'run.revive.rise';
export const FALL = 'run.revive.fall';
const PERCENT = 100; // a share shown as a percent, not a number of the game

/** Whether the prompt stands: the rules' overlay of a revive, with no end, no Pause and no lost controller over it. */
export function momentOf(state: State, ui: RunUi): string | null {
  const { run } = state;
  if (run.end !== null || run.pause !== null || ui.controllerLost) return null;
  return run.overlay !== null && run.overlay.kind === 'revive' ? MOMENT : null;
}

/**
 * The input of the rules a control of the prompt is (src/sim/contract/inputs.ts, { prompt: 'revive', rise });
 * null for any other control. Back is no control of it: it does nothing here (l.1141, LR28).
 */
export function inputOf(control: string): InputBody | null {
  if (control === RISE) return { type: 'prompt', prompt: 'revive', rise: true };
  if (control === FALL) return { type: 'prompt', prompt: 'revive', rise: false };
  return null;
}

/** The blanks of the subline: the share of health a rise gives, as a percent, and the revives left on this run. */
export function sublineVars(state: State): { pct: number; n: number } {
  return { pct: Math.round(settingNumber('revive_health') * PERCENT), n: state.rider.reviveLeft };
}

export const bind: Binder = (elements, { state }) => {
  // Every stand-in of the pointed rule in the tree is laid from the kit (src/ui/pointed-rule.ts: arm, star, arm
  // mirrored in the rule's own box), before all else, so that a file shown with no
  // run on hand wears it too.
  layPointedRules(elements);
  if (state === null) return;
  // The file was composed on a fixture with no values of the HUD (hudKeys): the run's own are shown.
  hudKeys(elements);
  bindHud(elements, state);
  setVars(elements, KEY_SUBLINE, sublineVars(state));
};
