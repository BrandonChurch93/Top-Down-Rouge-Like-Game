// MARKS 145: THE COUNTER OF A BOSS'S ROW (the lead's order of Dec 7, 2026, 11:40 PM MT: "for each fight how
// many times a status mark of the boss begins or ends, and the shortest time between two changes").
// Dev alone: nothing of the game reads it. dev/boss-row-count.mjs plays the stored rides on the rules and
// hands this what the boss's body shows tick by tick (Enemy.shown of the contract); the test
// tests/world/marks/status-row-changes.test.ts holds what is counted, on rows written by hand.
//
// A CHANGE: one of the five marks of the row (STATUS_MARK_LOOKS, by statusRowOf) is shown and was not on
// the tick seen before (it begins), or was and is not (it ends). What a body shows beside the five is no
// mark of the row. A MOMENT: a tick with one change or more. THE SHORTEST TIME: the fewest ticks between
// two moments that follow each other. A MOVE: a moment at which a mark that STAYS stands at another place
// of the row as the game lays it now, the row's middle under the bar's middle (layStatusRow): the place of
// the i-th of n marks is i less half of n less one, in steps of the row. A BODY THAT IS NOT THERE (null)
// takes its marks with it: they are counted apart and are no ends, and what it shows when it is back began
// while it was away: no change either. BESIDE IT (MARKS 147), A MOVE OF A ROW GROWN FROM A KEPT LEFT END (dev/
// status-bar.ts, BAR_ROW_WAYS, `left`): a moment at which a mark that stays has another number in the row,
// counted from its left end. With kept places no mark ever moves. It types no number of the game.
import { statusRowOf, type StatusMarkLook } from '../status';

export interface RowChange { tick: number; look: StatusMarkLook; kind: 'begins' | 'ends' }
export interface RowTold {
  /** The ticks the body was seen on, and those of them on which its row held a mark. */
  ticks: number;
  shownTicks: number;
  begins: number;
  ends: number;
  /** The ticks with one change or more, and those of them at which a mark that stays is laid elsewhere. */
  moments: number;
  moves: number;
  /** The moments at which a mark that stays has another number in the row counted from its left end (a row grown from a kept left end). */
  movesLeft: number;
  /** The most marks the row held at once. */
  most: number;
  /** The fewest ticks between two moments that follow each other, and the two ticks; null with fewer than two moments. */
  shortest: { ticks: number; from: number; to: number } | null;
  /** The ticks between each moment and the next, in the ride's order. */
  gaps: number[];
  /** The marks that were shown when the body was no longer there. */
  goneWithBody: number;
  changes: RowChange[];
}

/** The place of each mark of a row laid about its middle, in steps of the row from that middle. */
function placesOf(row: readonly StatusMarkLook[]): Map<StatusMarkLook, number> {
  const half = (row.length - 1) / 2;
  return new Map(row.map((look, i) => [look, i - half]));
}

export function rowWatch(): { see(tick: number, shown: readonly string[] | null): void; told(): RowTold } {
  const told: RowTold = { ticks: 0, shownTicks: 0, begins: 0, ends: 0, moments: 0, moves: 0, movesLeft: 0, most: 0, shortest: null, gaps: [], goneWithBody: 0, changes: [] };
  /** The row of the tick seen before; null before the first and while the body is away. */
  let before: StatusMarkLook[] | null = null;
  let lastMoment: number | null = null;
  return {
    see(tick, shown) {
      if (shown === null) {
        if (before) told.goneWithBody += before.length;
        before = null;
        return;
      }
      const row = statusRowOf(shown);
      told.ticks += 1;
      if (row.length > 0) told.shownTicks += 1;
      told.most = Math.max(told.most, row.length);
      if (before) {
        const was = before;
        const begun = row.filter((look) => !was.includes(look));
        const ended = was.filter((look) => !row.includes(look));
        if (begun.length + ended.length > 0) {
          for (const look of statusRowOf([...begun, ...ended])) told.changes.push({ tick, look, kind: begun.includes(look) ? 'begins' : 'ends' });
          told.begins += begun.length;
          told.ends += ended.length;
          told.moments += 1;
          const from = placesOf(was);
          const to = placesOf(row);
          if (row.some((look) => from.has(look) && from.get(look) !== to.get(look))) told.moves += 1;
          if (row.some((look) => was.includes(look) && was.indexOf(look) !== row.indexOf(look))) told.movesLeft += 1;
          if (lastMoment !== null) {
            const ticks = tick - lastMoment;
            told.gaps.push(ticks);
            if (!told.shortest || ticks < told.shortest.ticks) told.shortest = { ticks, from: lastMoment, to: tick };
          }
          lastMoment = tick;
        }
      }
      before = row;
    },
    told: () => told,
  };
}

/**
 * MARKS 149: the moments of `changes` (a watch's, in the order of their ticks) that move a mark that stays, in
 * a row grown from a left end with its marks in `order`: a moment at which a staying mark has another number
 * in the row. `first`: the row the watch first saw (none: an empty one); a mark it names stands until a change
 * ends it. A change of a mark that `order` does not name moves none. In the row's own order
 * (STATUS_MARK_LOOKS) and on a body that never left it is the watch's own `movesLeft`.
 */
export function movesInOrder(changes: readonly RowChange[], order: readonly string[], first: readonly string[] = []): number {
  const inOrder = (row: ReadonlySet<string>): string[] => order.filter((look) => row.has(look));
  const row = new Set<string>(first);
  let moves = 0;
  for (let i = 0; i < changes.length;) {
    const was = inOrder(row);
    const tick = changes[i]!.tick;
    for (; i < changes.length && changes[i]!.tick === tick; i += 1) {
      if (changes[i]!.kind === 'begins') row.add(changes[i]!.look); else row.delete(changes[i]!.look);
    }
    const now = inOrder(row);
    if (now.some((look) => was.includes(look) && was.indexOf(look) !== now.indexOf(look))) moves += 1;
  }
  return moves;
}
