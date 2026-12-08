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
import { barRowPlace, barRowPlaces } from './status-bar';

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

/** A length across that is no move: the places are sums of floats. A number of this file's own, in shares of the chip. */
const STILL = 1e-9;

/**
 * The moves of a row under the bar over `changes` (a watch's, in the order of their ticks), in a way of the
 * row, by code or from the pictures, in an order: at each moment the marks that stay and stand elsewhere
 * across, and how far, in shares of the chip. `first`: the row before the first change (none: an empty one).
 * Where no bar stands (barRowPlace gives none) nothing is counted but the moments.
 */
export function barRowMoves(sink: Pick<WorldSink, 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'>, view: { readonly x: number; readonly y: number }, changes: readonly RowChange[], chip?: string, way?: string, pictured = false, order?: string, first: readonly string[] = []): BarMoves {
  const told: BarMoves = { moments: 0, moved: 0, marks: 0, far: 0, most: 0 };
  const size = barRowPlace(sink, view, chip)?.size ?? 0;
  const places = (row: ReadonlySet<string>): Map<string, number> => new Map(barRowPlaces(sink, view, [...row], chip, way, pictured, order).map((m) => [m.look, m.x]));
  const row = new Set<string>(first);
  for (let i = 0; i < changes.length;) {
    const was = places(row);
    const tick = changes[i]!.tick;
    for (; i < changes.length && changes[i]!.tick === tick; i += 1) {
      if (changes[i]!.kind === 'begins') row.add(changes[i]!.look); else row.delete(changes[i]!.look);
    }
    told.moments += 1;
    if (!(size > 0)) continue;
    let moved = 0;
    for (const [look, x] of places(row)) {
      const from = was.get(look);
      if (from === undefined) continue;
      const far = Math.abs(x - from) / size;
      if (!(far > STILL)) continue;
      moved += 1;
      told.far += far;
      told.most = Math.max(told.most, far);
    }
    if (moved > 0) told.moved += 1;
    told.marks += moved;
  }
  return told;
}
