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
import { barEvenGap, barMarkBox, barMarkRoom } from './status-bar';

export const FOE_ROW_WAYS = ['step', 'even', 'foot'] as const;
export type FoeRowWay = (typeof FOE_ROW_WAYS)[number];

/**
 * How far a mark is set down in a row with the feet level, in shares of its size: so that the foot of what
 * is drawn of it stands at the row's foot (a mark stands on the middle of its square, and its box reaches as
 * far down from there as it is low). A mark's own: it changes neither with the row nor with its stacks.
 */
export function foeRowDrop(look: StatusMarkLook, pictured = false): number {
  return 1 / 2 - barMarkBox(look, pictured).y1;
}

/**
 * The middle across of each mark of `shown` over a body at `x`, in the row's order, each `size` long, and how
 * far it is set down, in a way (FOE_ROW_WAYS by name). `pictured`: the rooms from the pictures.
 */
export function foeRowPlaces(shown: readonly string[], x: number, size: number, way?: string, pictured = false, pip?: StatusPipLook): { look: StatusMarkLook; x: number; drop: number }[] {
  const row = statusRowOf(shown);
  if (way !== 'even' && way !== 'foot') {
    // The game's own row (status.ts, layStatusRow): a step from middle to middle, the middles' middle over the body.
    const pitch = size * (1 + STATUS_MARK.gap);
    const first = x - (pitch * (row.length - 1)) / 2;
    return row.map((look, i) => ({ look, x: first + pitch * i, drop: 0 }));
  }
  const gap = barEvenGap(pictured);
  const rooms = row.map((look) => barMarkRoom(look, pictured, pip));
  // The rooms and the one length between two of them, in shares of the size: half of it to each side of the body.
  const broad = rooms.reduce((sum, room) => sum + room.x1 - room.x0, 0) + gap * Math.max(0, row.length - 1);
  let from = x - (broad * size) / 2;
  return row.map((look, i) => {
    const at = from - rooms[i]!.x0 * size;
    from = at + (rooms[i]!.x1 + gap) * size;
    return { look, x: at, drop: way === 'foot' ? foeRowDrop(look, pictured) * size : 0 };
  });
}

/**
 * Lays the row of a body in a way: `step`, the game's own row; else each mark a row of one about its own
 * place, laid by the game's own rule of a row. `pips`: the way of Chill's pips, or none for a row without.
 * Gives the marks laid.
 */
export function layFoeRow(sink: Pick<WorldSink, 'add'> & Partial<Pick<WorldSink, 'picture'>>, shown: readonly string[], x: number, foot: number, size: number, way?: string, pictured = false, stacks: StatusStacks = {}, pips: StatusPipWay | null = STATUS_PIP.way, pip: StatusPipLook = STATUS_PIP.look): number {
  const lay = (of: readonly string[], cx: number, at: number): number => (pips === null ? layStatusRow(sink, of, cx, at, size, 1, pictured) : layStatusRow(sink, of, cx, at, size, 1, pictured, stacks, pips, pip));
  if (way !== 'even' && way !== 'foot') return lay(shown, x, foot);
  if (!(size > 0)) return 0;
  // A sink that lays no picture lays the marks by code: the row is then set by the code's boxes.
  const drawn = pictured && sink.picture !== undefined;
  let marks = 0;
  for (const m of foeRowPlaces(shown, x, size, way, drawn, pip)) marks += lay([m.look], m.x, foot + m.drop);
  return marks;
}
