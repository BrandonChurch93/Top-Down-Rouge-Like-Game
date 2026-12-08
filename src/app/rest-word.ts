// RED FIRST (tests/app/rest-word.test.ts): the page's word of rest AS THE SHEETS BUILDER'S DEV BUILD SAID IT
// (tests/world/sheets/dev/staged.vite.config.mjs of eb977212: a hand whose moment is `rest`, a chest past its
// `reveal`, a prompt at once), so the test is red on the word the strips were taken with. The cure is the next rev.
import type { State } from '../sim/contract/index';
import type { RunUiFacts } from '../ui/run-moments';

export interface RestPage { ui: Pick<RunUiFacts, 'handMoment' | 'chestShow' | 'controllerLost'> }
export interface RestNow { whole: boolean; atRest: boolean }

export function standsWhole(state: State, page: RestPage): boolean {
  const overlay = state.run.overlay;
  if (overlay === null) return false;
  if (overlay.kind === 'hand') return page.ui.handMoment != null && page.ui.handMoment.name === 'rest';
  if (overlay.kind === 'chest') return overlay.stage !== 'reveal';
  return true;
}

export function restNow(state: State, page: RestPage, _before: boolean): RestNow {
  const whole = standsWhole(state, page);
  return { whole, atRest: whole };
}
