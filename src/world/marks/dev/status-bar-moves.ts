// MARKS 152: THE MOVES OF A ROW UNDER A BOSS'S BAR, COUNTED (the painter's own next row, named to the lead in
// the mail of MARKS 151: "over the rides' 801 moments, how often and how far a staying mark moves under the
// bar in A, B and C"). Dev alone: nothing of the game reads it.
// A MOMENT: a tick with one change or more of the row (dev/row-changes.ts). A MOVE: at a moment, a mark that
// STAYS (shown before and after) stands at another place across, in a way of the row (dev/status-bar.ts,
// BAR_ROW_WAYS; the places are barRowPlaces's own, this file reckons none). HOW FAR: the length between the
// two places in shares of the chip, so that it is one figure in every window and at every chip.
// What is weighed: the row with the gaps even is tidier than the row a chip's step apart; this says what stir
// each costs as marks begin and end. The changes bear no stacks: Chill is reckoned with none.
// It types no number of the game.
import type { WorldSink } from '../../../contracts/world';
import type { RowChange } from './row-changes';

export interface BarMoves {
  /** The ticks with one change or more. */
  moments: number;
  /** Those of them at which a mark that stays stands elsewhere. */
  moved: number;
  /** The marks that stay and stand elsewhere, over all the moments. */
  marks: number;
  /** How far they move in all, and the farthest one mark moves at one moment, in shares of the chip. */
  far: number;
  most: number;
}

/** RED (MARKS 152): a stub, nothing is counted yet. */
export function barRowMoves(sink: Pick<WorldSink, 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'>, view: { readonly x: number; readonly y: number }, changes: readonly RowChange[], chip?: string, way?: string, pictured = false, order?: string, first: readonly string[] = []): BarMoves {
  void sink; void view; void changes; void chip; void way; void pictured; void order; void first;
  return { moments: 0, moved: 0, marks: 0, far: 0, most: 0 };
}
