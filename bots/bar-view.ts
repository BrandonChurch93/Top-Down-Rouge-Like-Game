// The view a ride under Node holds as the app tells it (the lead's order of Dec 4, 2026, 2:08 AM MT: "a ride in
// Node holds the view the app tells, by ONE rule in one place: the app's step() and bots/playRun call the same
// function ... NO copy of the rule in bots/"). The rule is the app's: src/ui/hud-top.ts, barMemoAtStart,
// barOwedNow and viewInputOf, which src/app/core.ts step() calls, on the manager's reading of BUILD-43, 3 (a
// fight's number is the deepest block it shows while its boss lives: a level whose bars are of one kind is told
// nothing, the finish too; a lord's level is told the lord's bar once, between the fights). A view itself is
// the app's as well: the commands of bots/ hand in the app's one call of it (windowView of the same file: the
// ground, the strip of the kind of bar, the HUD's parts over the field, R82) beside the rule. This file joins
// the two to a level and holds no line of either: which kind of bar is ahead, when it is told, what a view of a
// kind holds and how it is written as an input are asked.
import type { InputBody, LevelId, SimData, State, ViewSize } from '../src/sim/contract/index';
import type * as HudTop from '../src/ui/hud-top';

/** The app's functions of the bar's view, as src/ui/hud-top.ts gives them. */
export type BarRule = Pick<typeof HudTop, 'barMemoAtStart' | 'barOwedNow' | 'viewInputOf'>;
/** The app's kinds of the boss's bar: the strip is one number a window a kind. */
export type BarKind = HudTop.BarKind;
/** What a run is told before a step: the input `view` of the bar newly ahead, or nothing. */
export type Teller = (state: State) => InputBody | null;

/** A level's views in one window. */
export interface BarView {
  /** The view of the run's start: with the app's rule the strip of the level's first bar, without it the plain bar's. */
  start: ViewSize;
  /** A teller for one run, with a memo of its own; none without the app's rule (the view then stands as it began). */
  teller(): Teller | undefined;
}

/**
 * The views of a level in a window. `viewOfKind` gives the window's whole view under a kind of bar as the app
 * hands it to the rules, and with no kind named the plain bar's (as every reader had it before the kinds).
 */
export function barViewOf(bar: BarRule | undefined, data: SimData, level: LevelId, viewOfKind: (kind?: BarKind) => ViewSize): BarView {
  if (!bar) return { start: viewOfKind(), teller: () => undefined };
  const fights = data.level(level).fights;
  return {
    start: viewOfKind(bar.barMemoAtStart(fights).told),
    teller: () => {
      const memo = bar.barMemoAtStart(fights);
      return (state) => {
        const kind = bar.barOwedNow(memo, state, data);
        return kind === null ? null : bar.viewInputOf(viewOfKind(kind));
      };
    },
  };
}
