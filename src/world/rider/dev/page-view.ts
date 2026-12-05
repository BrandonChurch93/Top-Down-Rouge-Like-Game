// THE VIEW A RIDE OF MY OWN PAGE HANDS THE RULES (the lead's order of Dec 5, 2026, 1:10 AM MT: `a test that your
// tool hands the rules the same view the app hands them, by windowView, so that no ride of yours can again differ
// from a player's`). The page of the painted rider in the level (level.ts) plays a replay in a window of another
// shape than the one it was recorded in, and its own ride into a lord's fight: both are rides of my own.
// AS IT STOOD (this commit holds it for the red test): the ground alone, by the rules' viewOf of the window's
// shape, with no top strip, no tray's foot and no part over the field, and nothing told when another bar is owed.
import { viewOf } from '../../../sim/index';
import type { InputBody, LevelId, SimData, State, ViewSize } from '../../../sim/contract/index';

/** What a ride of the page is told before a step: the input `view` of the bar newly ahead, or nothing. */
export type PageTeller = (state: State) => InputBody | null;

/** The view of the run's start in a window of `width` by `height` px on `level`, and the teller of its ride. */
export function pageViewOf(data: SimData, _level: LevelId, width: number, height: number): { start: ViewSize; teller: PageTeller | null } {
  return { start: viewOf(width / height, data), teller: null };
}
