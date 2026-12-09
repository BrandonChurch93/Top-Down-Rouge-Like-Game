/**
 * THE ROW OVER A FOE IN ITS WAYS, BY HAND, ON THE DEV PAGE ALONE (MARKS 159, the painter's own row, named to
 * the lead in the mail of MARKS 158, 5:12 AM MT Dec 8, 2026). SINCE MARKS 160 (the lead's ruling of 5:48 AM MT
 * on the sheet of MARKS 159: "EVEN IS THE WAY of the row over a foe") `even` is the game's own row (status.ts,
 * layStatusRow, statusRowPlaces): this file asks it. `foot` stays an offer in hand, on this page alone.
 * THE FAULT, read back from the drawn pictures on the sheet of MARKS 158: the marks stand a step apart by
 * their middles but are not as broad as each other, so beside the narrow drop there is about twice the bare
 * room there is between the others (14, 6, 7, 9 px in the row of five on the computer), and a row that begins
 * with the drop looks pushed to the right of its foe. It is the fault the working way mended under a boss's
 * bar (dev/status-bar.ts, `even`, MARKS 151).
 * THE WAYS, by name:
 * none, or a word that is none: the game's own row, part for part (`even` since MARKS 160).
 * `step`: the row before the ruling, a step of one size and the gap from middle to middle (kept by name in
 * status.ts until Brandon's pick of the look).
 * `even`: ONE LENGTH (statusRowGap) between the ROOMS (statusRowRoom) of two neighbours, and the rooms of the
 * row, from the first's left edge to the last's right, with their middle over the body. A mark's room is one
 * breadth whatever stacks it bears, so no mark of a row moves as Chill's stacks grow.
 * `foot`: `even`, and each mark set down (foeRowDrop) so that the foot of what is drawn of it alone stands at
 * the row's foot: over a foe the row stands on a line, as under a bar it hangs from one. Their tops are then
 * less level than before.
 * The rooms are those of the pips' working way (STATUS_PIP.way), as under the bar.
 */
import type { WorldSink } from '../../../contracts/world';
import { STATUS_PIP, layStatusRow, statusRowBox, statusRowPlaces, type StatusMarkLook, type StatusPipLook, type StatusPipWay, type StatusStacks } from '../status';

export const FOE_ROW_WAYS = ['step', 'even', 'foot'] as const;
export type FoeRowWay = (typeof FOE_ROW_WAYS)[number];

/**
 * How far a mark is set down in a row with the feet level, in shares of its size: so that the foot of what
 * is drawn of it stands at the row's foot (a mark stands on the middle of its square, and its box reaches as
 * far down from there as it is low). A mark's own: it changes neither with the row nor with its stacks.
 */
export function foeRowDrop(look: StatusMarkLook, pictured = false): number {
  return 1 / 2 - statusRowBox(look, pictured).y1;
}

/**
 * The middle across of each mark of `shown` over a body at `x`, in the row's order, each `size` long, and how
 * far it is set down, in a way (FOE_ROW_WAYS by name; none, or a word that is none: the game's own row).
 * `pictured`: the rooms from the pictures.
 */
export function foeRowPlaces(shown: readonly string[], x: number, size: number, way?: string, pictured = false, pip?: StatusPipLook): { look: StatusMarkLook; x: number; drop: number }[] {
  if (way === 'step') return statusRowPlaces(shown, x, size, pictured, pip, 'step').map((m) => ({ ...m, drop: 0 }));
  if (way === 'even' || way === 'foot') return statusRowPlaces(shown, x, size, pictured, pip, 'even').map((m) => ({ ...m, drop: way === 'foot' ? foeRowDrop(m.look, pictured) * size : 0 }));
  return statusRowPlaces(shown, x, size, pictured, pip).map((m) => ({ ...m, drop: 0 }));
}

/**
 * Lays the row of a body in a way: none, or a word that is none: the game's own row; `step` and `even`: the
 * game's row in that way of its own; `foot`: each mark a row of one about its own place, set down. `pips`:
 * the way of Chill's pips, or none for a row without. Gives the marks laid.
 */
export function layFoeRow(sink: Pick<WorldSink, 'add'> & Partial<Pick<WorldSink, 'picture'>>, shown: readonly string[], x: number, foot: number, size: number, way?: string, pictured = false, stacks: StatusStacks = {}, pips: StatusPipWay | null = STATUS_PIP.way, pip: StatusPipLook = STATUS_PIP.look): number {
  const handed = pips === null ? {} : stacks;
  const ofPips = pips ?? STATUS_PIP.way;
  if (way === 'step' || way === 'even') return layStatusRow(sink, shown, x, foot, size, 1, pictured, handed, ofPips, pip, way);
  if (way !== 'foot') return layStatusRow(sink, shown, x, foot, size, 1, pictured, handed, ofPips, pip);
  if (!(size > 0)) return 0;
  // A sink that lays no picture lays the marks by code: the row is then set by the code's boxes.
  const drawn = pictured && sink.picture !== undefined;
  let marks = 0;
  for (const m of foeRowPlaces(shown, x, size, way, drawn, pip)) marks += layStatusRow(sink, [m.look], m.x, foot + m.drop, size, 1, pictured, handed, ofPips, pip, 'step');
  return marks;
}
