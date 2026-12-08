// THE FIVE STATUS MARKS OVER FOES, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'status'`):
// the sheet of Bleed, Burn, Chill, Rot and Shock (work/OWED.md O1755; dev/status-hand.ts).
//
// HAND-SET, every part: bodies of the pack stand still in a grid about `place`, where the window looks,
// and each carries the rules' word of what it shows (Enemy.shown) written by hand: no weapon struck, no
// status runs, nothing hurts. The knight stands in the grid's empty cell. With `marks` 'none' the same
// bodies carry no word: the picture the sheet's script proves the other against.
//
// A dev tool: no file of the game reads it. It types no number of the game: the lay's own are named here.
import { settingNumber } from '../../../data/index';
import type { Enemy, ShownStatus, State, Vec } from '../../../sim/contract/index';
import type { StatusStacks } from '../status';

/**
 * The lay's own, no number of the game: the grid's pitch in L (three columns stand in an upright phone's
 * breadth), the cell the knight stands in, and each body: its cell (column, row; a share of a cell aside),
 * its kind and the words it shows. The last three are a clump, closer than a row is broad. `stacks`: how many
 * stacks of a status the body carries, WRITTEN BY HAND for Chill's stack pips (status.ts, statusPipParts; no
 * word of the rules says a body's stacks): one and two, alone, in a row of three over a health mark, in the
 * row of five and in the clump. Handed only where the page is asked for pips (pack-state.ts, Asked.pips).
 */
export const STATUS_LAY = {
  pitch: { x: 2.8, y: 2.3 },
  knight: { col: 1, row: 2 },
  bodies: [
    { col: 0, row: 0, shown: ['bleed'] },
    { col: 1, row: 0, shown: ['burn'] },
    { col: 2, row: 0, shown: ['chill'], stacks: { chill: 1 } },
    { col: 0, row: 1, shown: ['rot'] },
    { col: 1, row: 1, shown: ['shock'] },
    { col: 2, row: 1, shown: ['bleed', 'burn'] },
    { col: 0, row: 2, shown: ['chill', 'shock', 'rot'], elite: true, stacks: { chill: 2 } },
    { col: 2, row: 2, shown: ['burn', 'rot'], boar: true },
    { col: 0.4, row: 3, shown: ['bleed', 'burn', 'chill', 'rot', 'shock'], stacks: { chill: 1 } },
    { col: 1.55, row: 3, shown: ['bleed', 'shock'] },
    { col: 1.8, row: 3.12, shown: ['chill'], stacks: { chill: 2 } },
    { col: 2.05, row: 2.95, shown: ['burn', 'rot'] },
  ],
} as const satisfies { pitch: Vec; knight: { col: number; row: number }; bodies: readonly { col: number; row: number; shown: readonly ShownStatus[]; elite?: boolean; boar?: boolean; stacks?: StatusStacks }[] };

/** The stacks handed by hand at the last lay, by the body's id: none where the page was asked for no pips. */
const handed = new Map<number, StatusStacks>();
/** The stacks the last lay wrote for this body (none: an empty list). */
export const statusStacksOf = (id: number): StatusStacks => handed.get(id) ?? {};

/**
 * Lays the bodies about the knight, who stays where the fixture put him, with their words (`words` false:
 * none), and gives the grid's middle (where the window looks) and every body's place, in the list's order.
 * `stacks` true: the bodies' stacks are handed too (statusStacksOf), for Chill's pips.
 */
export function layStatus(state: State, words: boolean, place: (x: number, y: number, kind: 'hound' | 'elite' | 'boar') => Enemy, stacks = false): { middle: Vec; bodies: Vec[] } {
  handed.clear();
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
    if (words && stacks && 'stacks' in b) handed.set(body.id, b.stacks);
    bodies.push(at);
  }
  const first = cell(0, 0);
  const last = cell(cols - 1, rows - 1);
  return { middle: { x: (first.x + last.x) / 2, y: (first.y + last.y) / 2 }, bodies };
}

/**
 * THE WALK, for one short film of a foe walking with a mark on (the lead's order of Dec 7, 2026, 7:03 PM MT,
 * item 4): the lay's own, no number of the game. `over`: how many steps of the rules' clock the walk is laid
 * over; `up`: how far above the knight the window looks, in L (he stands under the picture's part that the
 * film cuts out); the walkers, each `ahead` L before the walk's own place on one line: a plain hound with one
 * mark, and behind him an elite with a row of three over its health mark. They walk level across the screen,
 * from the left, at the data's walking speed; the middle between them passes the window's middle at the
 * middle of the walk.
 */
export const STATUS_WALK = {
  over: 110,
  up: 3.2,
  walkers: [
    { ahead: 1.5, shown: ['burn'] },
    { ahead: -1.5, shown: ['chill', 'shock', 'rot'], elite: true },
  ],
} as const satisfies { over: number; up: number; walkers: readonly { ahead: number; shown: readonly ShownStatus[]; elite?: boolean }[] };

/**
 * Lays the walkers at the step `walk` of their walk (the state's clock is to be so many ticks on), with
 * their words (`words` false: none): each where the walking speed has brought him, his last place a step
 * behind, his speed the walk's. Gives where the window looks and every walker's place, in the list's order.
 */
export function layStatusWalk(state: State, words: boolean, walk: number, place: (x: number, y: number, kind: 'hound' | 'elite' | 'boar') => Enemy): { middle: Vec; bodies: Vec[] } {
  handed.clear();
  const hz = settingNumber('sim_step_hz');
  const step = (settingNumber('speed_walk') * settingNumber('knight_ride_speed_L_s')) / hz;
  const middle = { x: state.rider.pos.x, y: state.rider.pos.y - STATUS_WALK.up };
  const y = middle.y;
  const bodies: Vec[] = [];
  for (const b of STATUS_WALK.walkers) {
    const x = middle.x + step * (walk - (STATUS_WALK.over - 1) / 2) + b.ahead;
    const body = place(x, y, 'elite' in b && b.elite ? 'elite' : 'hound');
    body.prev = { x: x - step, y };
    body.vel = { x: step * hz, y: 0 };
    if (words) body.shown = [...b.shown];
    bodies.push({ x, y });
  }
  return { middle, bodies };
}
