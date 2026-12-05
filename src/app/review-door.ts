// The review door of the play copy (the lead's order of Dec 5, 2026, 12:07 AM MT; row O1357).
// "ONE WORD GIVEN AT THE BUILD of the play copy ... with which a fresh account IN MEMORY has every level of
// every LOADED land open in Level Select (today lands 1 and 4), and nothing else changes: no win is written,
// no gold, no star, no Codex or Stable entry, no record claims a clear, the first press of RIDE still rides
// level 1 with its lessons. With the word absent the game is byte for byte the plain build's and every rule of
// opening stands ... THE TITLE AND THE MAIN MENU say it in one plain line while the word is given".
//
// The word is read by the page alone (src/app/main.ts: `VITE_REVIEW_COPY=1` in the build's environment, which
// Vite folds to a constant), and this file is asked for only behind it: the plain build holds no line of it.
// Nothing here writes: the door is three rows laid over the road's own (src/app/roads.ts), a mark on two views
// which their binders honour (src/ui/binders/world_map.ts `MapView.open`, land_view.ts `LandView.open`), and
// what it lays on the Title and on Main after their binders. The account is never touched, so nothing of the
// save's body differs from a fresh save's, and the land's own door still answers (src/app/core.ts `onLandAsk`:
// a land whose pack does not stand is LAND NOT LOADED, as without the word).
//
// PICKS (each the reading easiest to undo; the order names where the line stands and whether Main is reached
// as the door's builder's picks):
// 1. A LOADED LAND is a land whose pack lies beside the page: a name of the list `npm run art` wrote
//    (src/world/sheets/load.ts `PACKS`; src/world/index.ts `packOf`). Today la1 and la4.
// 2. MAIN IS REACHED from a fresh save's Title (the lead's pick: "yes, MAIN MENU beside RIDE"): the returning
//    Title's own MAIN MENU, taken from the file that holds it, under RIDE by the kit's least gap where the design
//    box holds it there, else over RIDE by the same gap. RIDE keeps its place, and the focus opens on it.
// 3. THE LINE stands in the first of these bands that holds its words inside the design box, clear of every
//    control and every word: under the lowest thing of the leading button's column; under the lettering; under
//    the column again at the design box's whole width; beside the wallet; under the rider. First with the rider's
//    picture kept clear as well, then with the line let over it. Where none holds it the line is not laid.
// 4. WHAT A LEVEL LOOKS LIKE is not changed: the lane's seals, its fog and the knight stand as the account has
//    them (a level past the one to win next keeps its locked seal), and START answers on every one of them.
import type { LayoutFile } from '../ui/layouts';
import { PACKS } from '../world/sheets/load';
import type { RoadScreen } from './roads';

/** The word of the build's environment that opens the door, and the value that gives it (src/app/main.ts reads them). */
export const REVIEW_WORD = 'VITE_REVIEW_COPY';
/** The key of the line (ordered of the data builder by the lead, Dec 5, 2026, 12:06 AM MT). */
export const REVIEW_LINE = 'menu.review.open_levels';
/**
 * STAND-IN, until the data holds `REVIEW_LINE`: the lead's working words (12:07 AM MT), a local copy of that one
 * row, as the lead ordered at 12:06 AM MT. Where the table holds the key this is not read.
 */
export const REVIEW_LINE_STAND_IN = 'Review copy: every loaded level is open.';
/** The name of the line's element: a built game that holds this name holds the door. */
export const REVIEW_NAME = 'review line (the review door of the play copy, src/app/review-door.ts)';
/** The name of the borrowed button. */
export const REVIEW_MAIN = 'MAIN MENU (the review door)';

export interface ReviewDoor {
  /** The lands held open, by their numbers. */
  readonly lands: readonly number[];
  /** The rows laid over the road's own (src/app/roads.ts `ROADS`). */
  readonly roads: Readonly<Record<string, RoadScreen>>;
  /**
   * What the door lays on a screen after its binder: on the Title and on Main the line, and on a fresh save's
   * Title the way to Main. `sibling` gives another moment's file of the same screen (null until it has come).
   * The file given is not changed: the answer is a copy where anything was laid.
   */
  lay(file: LayoutFile, screen: { id: string; moment?: string | null }, sibling: (moment: string) => LayoutFile | null): LayoutFile;
}

/** NOT BUILT (the red commit): the door's shape alone, so that its test fails on what the door does. */
export function reviewDoor(packs: readonly string[] = PACKS): ReviewDoor {
  void packs;
  return { lands: [], roads: {}, lay: (file) => file };
}
