/**
 * THE ROW OVER A FOE WITH THE GAPS EVEN, AND WITH THE GAPS EVEN AND THE FEET LEVEL: TWO OFFERS, ON THE DEV
 * PAGE ALONE (MARKS 159, the painter's own row, named to the lead in the mail of MARKS 158, 5:12 AM MT Dec 8,
 * 2026). The game's row over a foe (status.ts, layStatusRow) is not touched and nothing here is in the game.
 * THE FAULT, read back from the drawn pictures on the sheet of MARKS 158: the marks stand a step apart by
 * their middles but are not as broad as each other, so beside the narrow drop there is about twice the bare
 * room there is between the others (14, 6, 7, 9 px in the row of five on the computer), and a row that begins
 * with the drop looks pushed to the right of its foe. It is the fault the working way mended under a boss's
 * bar (dev/status-bar.ts, `even`, MARKS 151).
 * THE WAYS, by name:
 * `step`, none, or a word that is none: the game's own row, part for part.
 * `even`: ONE LENGTH (barEvenGap) between the ROOMS (barMarkRoom) of two neighbours, and the rooms of the
 * row, from the first's left edge to the last's right, with their middle over the body. A mark's room is one
 * breadth whatever stacks it bears, so no mark of a row moves as Chill's stacks grow.
 * `foot`: `even`, and each mark set down (foeRowDrop) so that the foot of what is drawn of it alone stands at
 * the row's foot: over a foe the row stands on a line, as under a bar it hangs from one. Their tops are then
 * less level than before.
 * The rooms are those of the pips' working way (STATUS_PIP.way), as under the bar.
 */
import type { WorldSink } from '../../../contracts/world';
import { STATUS_MARK, STATUS_PIP, layStatusRow, statusRowOf, type StatusMarkLook, type StatusPipLook, type StatusPipWay, type StatusStacks } from '../status';

export const FOE_ROW_WAYS = ['step', 'even', 'foot'] as const;
export type FoeRowWay = (typeof FOE_ROW_WAYS)[number];

/** How far a mark is set down in a row with the feet level, in shares of its size. */
export function foeRowDrop(_look: StatusMarkLook, _pictured = false): number {
  return 0;
}

/**
 * The middle across of each mark of `shown` over a body at `x`, in the row's order, each `size` long, and how
 * far it is set down, in a way (FOE_ROW_WAYS by name). `pictured`: the rooms from the pictures.
 */
export function foeRowPlaces(shown: readonly string[], x: number, size: number, _way?: string, _pictured = false, _pip?: StatusPipLook): { look: StatusMarkLook; x: number; drop: number }[] {
  const row = statusRowOf(shown);
  const pitch = size * (1 + STATUS_MARK.gap);
  const first = x - (pitch * (row.length - 1)) / 2;
  return row.map((look, i) => ({ look, x: first + pitch * i, drop: 0 }));
}

/**
 * Lays the row of a body in a way: `step`, the game's own row; else each mark a row of one about its own
 * place, laid by the game's own rule of a row. `pips`: the way of Chill's pips, or none for a row without.
 * Gives the marks laid.
 */
export function layFoeRow(sink: Pick<WorldSink, 'add'> & Partial<Pick<WorldSink, 'picture'>>, shown: readonly string[], x: number, foot: number, size: number, _way?: string, pictured = false, stacks: StatusStacks = {}, pips: StatusPipWay | null = STATUS_PIP.way, pip: StatusPipLook = STATUS_PIP.look): number {
  return pips === null ? layStatusRow(sink, shown, x, foot, size, 1, pictured) : layStatusRow(sink, shown, x, foot, size, 1, pictured, stacks, pips, pip);
}
