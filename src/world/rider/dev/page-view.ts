// THE VIEW A RIDE OF MY OWN PAGE HANDS THE RULES (the lead's order of Dec 5, 2026, 1:10 AM MT: `a test that your
// tool hands the rules the same view the app hands them, by windowView, so that no ride of yours can again differ
// from a player's`). The page of the painted rider in the level (level.ts) plays a replay in a window of another
// shape than the one it was recorded in, and its own ride into a lord's fight: both are rides of my own. Until
// this file they were handed the ground alone (the rules' viewOf of the window's shape), with no top strip, no
// tray's foot (R96) and no part over the field (R82), and nothing was told when another bar was owed: at a top
// wall the page's camera stood where no player's stands.
// This file holds no line of the rule. The view is the app's one call (src/ui/hud-top.ts, windowView, on the
// reference window of the page's size, at the first Text size); the kind of bar at the start, when another is
// owed and how a view is written as an input are the app's too (barMemoAtStart, barOwedNow, viewInputOf), called
// as src/app/core.ts calls them. The page draws no interface: its camera is a player's, its picture is the field.
// A window that is none of the reference shapes has no view of the app: referenceWindow throws, and so does this.
import type { InputBody, LevelId, SimData, State, ViewSize } from '../../../sim/contract/index';
import { barMemoAtStart, barOwedNow, viewInputOf, windowView } from '../../../ui/hud-top';
import type { BarKind } from '../../../ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../ui/window-rule';

/** What a ride of the page is told before a step: the input `view` of the bar newly ahead, or nothing. */
export type PageTeller = (state: State) => InputBody | null;

/** The view of the run's start in a window of `width` by `height` px on `level`, and the teller of its ride (one memo a call). */
export function pageViewOf(data: SimData, level: LevelId, width: number, height: number): { start: ViewSize; teller: PageTeller | null } {
  const win = referenceWindow('page', { width, height });
  const lay = layoutWindow(win);
  const textPct = textScales()[0]! * 100;
  const under = (kind: BarKind): ViewSize => windowView(win, lay, data, textPct, kind);
  const fights = data.level(level).fights;
  const memo = barMemoAtStart(fights);
  return {
    start: under(memo.told),
    teller: (state) => {
      const kind = barOwedNow(memo, state, data);
      return kind === null ? null : viewInputOf(under(kind));
    },
  };
}
