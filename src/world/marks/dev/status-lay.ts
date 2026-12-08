// THE FIVE STATUS MARKS OVER FOES, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'status'`):
// the sheet of Bleed, Burn, Chill, Rot and Shock (work/OWED.md O1755; dev/status-hand.ts).
//
// HAND-SET, every part: bodies of the pack stand still in a grid about `place`, where the window looks,
// and each carries the rules' word of what it shows (Enemy.shown) written by hand: no weapon struck, no
// status runs, nothing hurts. The knight stands in the grid's empty cell. With `marks` 'none' the same
// bodies carry no word: the picture the sheet's script proves the other against.
//
// A dev tool: no file of the game reads it. It types no number of the game: the lay's own are named here.
import type { Enemy, ShownStatus, State, Vec } from '../../../sim/contract/index';

/**
 * The lay's own, no number of the game: the grid's pitch in L (three columns stand in an upright phone's
 * breadth), the cell the knight stands in, and each body: its cell (column, row; a share of a cell aside),
 * its kind and the words it shows. The last three are a clump, closer than a row is broad.
 */
export const STATUS_LAY = {
  pitch: { x: 2.8, y: 2.3 },
  knight: { col: 1, row: 2 },
  bodies: [
    { col: 0, row: 0, shown: ['bleed'] },
    { col: 1, row: 0, shown: ['burn'] },
    { col: 2, row: 0, shown: ['chill'] },
    { col: 0, row: 1, shown: ['rot'] },
    { col: 1, row: 1, shown: ['shock'] },
    { col: 2, row: 1, shown: ['bleed', 'burn'] },
    { col: 0, row: 2, shown: ['chill', 'shock', 'rot'], elite: true },
    { col: 2, row: 2, shown: ['burn', 'rot'], boar: true },
    { col: 0.4, row: 3, shown: ['bleed', 'burn', 'chill', 'rot', 'shock'] },
    { col: 1.55, row: 3, shown: ['bleed', 'shock'] },
    { col: 1.8, row: 3.12, shown: ['chill'] },
    { col: 2.05, row: 2.95, shown: ['burn', 'rot'] },
  ],
} as const satisfies { pitch: Vec; knight: { col: number; row: number }; bodies: readonly { col: number; row: number; shown: readonly ShownStatus[]; elite?: boolean; boar?: boolean }[] };

/**
 * Lays the bodies about the knight, who stays where the fixture put him, with their words (`words` false:
 * none), and gives the grid's middle (where the window looks) and every body's place, in the list's order.
 */
export function layStatus(state: State, words: boolean, place: (x: number, y: number, kind: 'hound' | 'elite' | 'boar') => Enemy): { middle: Vec; bodies: Vec[] } {
  const p = STATUS_LAY.pitch;
  const cols = 3;
  const rows = 4;
  const cell = (col: number, row: number): Vec => ({
    x: state.rider.pos.x + (col - STATUS_LAY.knight.col) * p.x,
    y: state.rider.pos.y + (row - STATUS_LAY.knight.row) * p.y,
  });
  const bodies: Vec[] = [];
  for (const b of STATUS_LAY.bodies) {
    const at = cell(b.col, b.row);
    const body = place(at.x, at.y, 'elite' in b && b.elite ? 'elite' : 'boar' in b && b.boar ? 'boar' : 'hound');
    if (words) body.shown = [...b.shown];
    bodies.push(at);
  }
  const first = cell(0, 0);
  const last = cell(cols - 1, rows - 1);
  return { middle: { x: (first.x + last.x) / 2, y: (first.y + last.y) / 2 }, bodies };
}
