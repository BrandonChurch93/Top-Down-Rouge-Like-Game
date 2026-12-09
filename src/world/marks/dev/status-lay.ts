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
import { SHOWN_STATUSES } from '../../../sim/contract/index';
import type { BossFight, Enemy, ShownStatus, State, Vec } from '../../../sim/contract/index';
import type { StatusStacks } from '../status';
import { STATUS_MARK_LOOKS } from '../status-words';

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

/**
 * THE BODY WHOSE HEALTH THE BAR AT THE TOP SHOWS, BY HAND (MARKS 137, the row under a boss's bar): the lay's
 * own, no number of the game. `body`: which of STATUS_LAY's bodies is named the fight's (the elite); `card`:
 * the fight's card, as the lay of the gust names it (dev/gust-lay.ts); `order`: the words it shows, of which
 * the page asks the first so many (1: Chill alone; 3; 5: all); `stacks`: its stacks of Chill; `up`: how far
 * above the grid's middle the window looks, in L, so that no body of the grid stands under the bar and the row
 * is seen on bare ground (not with `barFoes`: the window looks at the middle, bodies under the bar). A STAND-IN: an
 * elite hound is no boss, and no fight of the rules runs: the fight is written so that the scene's own rule
 * (src/scenes/level/kinds.ts, barAtTopShows) says the bar at the top shows this body.
 */
export const STATUS_BAR = {
  body: 6,
  card: 'Skull-Banner Warchief',
  order: ['chill', 'shock', 'rot', 'bleed', 'burn'],
  stacks: { chill: 2 },
  up: 2.4,
} as const satisfies { body: number; card: string; order: readonly ShownStatus[]; stacks: StatusStacks; up: number };

/** The stacks handed by hand at the last lay, by the body's id: none where the page was asked for no pips. */
const handed = new Map<number, StatusStacks>();
/** The stacks the last lay wrote for this body (none: an empty list). */
export const statusStacksOf = (id: number): StatusStacks => handed.get(id) ?? {};

/**
 * Lays the bodies about the knight, who stays where the fixture put him, with their words (`words` false:
 * none), and gives the grid's middle (where the window looks) and every body's place, in the list's order.
 * `stacks` true: the bodies' stacks are handed too (statusStacksOf), for Chill's pips.
 * `bar` (a count, 0 to five): the body STATUS_BAR names is the body of a fight written by hand, so that the
 * bar at the top shows its health, and it shows the first `bar` words of STATUS_BAR.order (0: none).
 * `shown` (MARKS 146, with `bar`): the words that body shows, handed by hand in the place of those (a row of
 * a counted fight), laid as the contract asks of Enemy.shown: in the order of SHOWN_STATUSES, each at most
 * once; a word that is none of the contract's is left out; an empty list is a row of none. No stack is
 * handed with them (a count holds none), so a Chill handed bears no pip.
 */
export function layStatus(state: State, words: boolean, place: (x: number, y: number, kind: 'hound' | 'elite' | 'boar') => Enemy, stacks = false, bar?: number, shown?: readonly string[]): { middle: Vec; bodies: Vec[] } {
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
    if (bar !== undefined && bodies.length === STATUS_BAR.body) {
      const fight: BossFight = { fight: 0, last: false, card: STATUS_BAR.card, enemyId: body.id, stage: 'fight', warningUntil: 0, ring: null, open: false, openUntil: 0, own: {} };
      state.boss = fight;
      if (words) body.shown = shown ? SHOWN_STATUSES.filter((word) => shown.includes(word)) : STATUS_BAR.order.slice(0, Math.max(0, Math.round(bar)));
      // Words handed are a row of a count, which holds no stacks: none of the lay's own is handed with them.
      if (words && stacks && !shown) handed.set(body.id, STATUS_BAR.stacks);
      else handed.delete(body.id);
    }
    bodies.push(at);
  }
  const first = cell(0, 0);
  const last = cell(cols - 1, rows - 1);
  return { middle: { x: (first.x + last.x) / 2, y: (first.y + last.y) / 2 }, bodies };
}

/**
 * PLAIN HOUNDS AT THE PLACES HANDED, each with ONE word (MARKS 166, the sheet of the size over a plain foe;
 * the lead's order of Dec 8, 2026, 10:53 AM MT: "the five words side by side over hounds on the grass and on
 * the paving by your dev pages hand"): the place of each in L from where the window looks, which is where it
 * looks at the twelve bodies (layStatus: the grid's middle), so that a still of the bare ground of that lay
 * tells where the paving lies; the words in the row's order, one a hound, in turn. Chill carries the lay's own
 * one stack where pips are asked (the rules give a chilled body one at least). The lay's own, no number of the game.
 */
export const STATUS_SPOTS = { stacks: { chill: 1 } } as const satisfies { stacks: StatusStacks };
export function layStatusSpots(state: State, words: boolean, place: (x: number, y: number, kind: 'hound' | 'elite' | 'boar') => Enemy, spots: readonly Vec[], stacks = false): { middle: Vec; bodies: Vec[] } {
  handed.clear();
  const p = STATUS_LAY.pitch;
  // The grid's middle of layStatus: its first and its last cell (three columns, four rows).
  const middle: Vec = { x: state.rider.pos.x + (1 - STATUS_LAY.knight.col) * p.x, y: state.rider.pos.y + (1.5 - STATUS_LAY.knight.row) * p.y };
  const bodies: Vec[] = [];
  spots.forEach((spot, i) => {
    const at = { x: middle.x + spot.x, y: middle.y + spot.y };
    const word = STATUS_MARK_LOOKS[i % STATUS_MARK_LOOKS.length]!;
    const body = place(at.x, at.y, 'hound');
    if (words) body.shown = [word];
    if (words && stacks && word === 'chill') handed.set(body.id, STATUS_SPOTS.stacks);
    bodies.push(at);
  });
  return { middle, bodies };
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

/**
 * FOES THAT STAND CLOSE (MARKS 161, the painter's own row: the rows of two foes that stand close): the lay's
 * own, no number of the game. Groups of three plain hounds, each group in a cell of its own (`pitch`, in L;
 * two columns stand in an upright phone's breadth): `beside`, on one line across; `behind`, one behind the
 * other down the screen. Neighbours stand as near as the rules keep two bodies in pursuit: the data's
 * `enemy_sep_factor` times the sum of their radii (src/sim/enemies/index.ts, separate; BALANCE-feel.md
 * l.248), read by name from the bodies placed. Each body's words and its stacks of Chill are written by hand.
 */
export const CLOSE_LISTS = ['groups', 'same', 'huddle'] as const;
export type CloseList = (typeof CLOSE_LISTS)[number];
export interface CloseGroup { readonly col: number; readonly row: number; readonly way: 'beside' | 'behind' | 'block'; readonly across?: number; readonly bodies: readonly { readonly shown: readonly ShownStatus[]; readonly stacks?: StatusStacks }[] }
/** `count` bodies that each carry these words. */
function closeBodies(count: number, shown: readonly ShownStatus[]): { shown: readonly ShownStatus[] }[] {
  return Array.from({ length: count }, () => ({ shown }));
}
export const STATUS_CLOSE = {
  pitch: { x: 5, y: 2.6 },
  groups: [
    { col: 0, row: 0, way: 'beside', bodies: [{ shown: ['burn'] }, { shown: ['chill'], stacks: { chill: 2 } }, { shown: ['shock'] }] },
    { col: 1, row: 0, way: 'beside', bodies: [{ shown: ['bleed', 'burn'] }, { shown: ['chill', 'rot'], stacks: { chill: 1 } }, { shown: ['burn', 'shock'] }] },
    { col: 0, row: 1, way: 'beside', bodies: [{ shown: ['bleed', 'burn', 'rot'] }, { shown: ['chill', 'rot', 'shock'], stacks: { chill: 2 } }, { shown: ['bleed', 'burn', 'shock'] }] },
    { col: 1, row: 1, way: 'behind', bodies: [{ shown: ['bleed', 'burn'] }, { shown: ['chill', 'rot'], stacks: { chill: 1 } }, { shown: ['burn', 'shock'] }] },
  ],
  // NEIGHBOURS WITH THE SAME WORDS (MARKS 162, the painter's own row: what one weapon leaves on a huddle):
  // every body of a group carries the words of its neighbours, and the same stacks.
  same: [
    { col: 0, row: 0, way: 'beside', bodies: [{ shown: ['burn'] }, { shown: ['burn'] }, { shown: ['burn'] }] },
    { col: 1, row: 0, way: 'beside', bodies: [{ shown: ['burn', 'shock'] }, { shown: ['burn', 'shock'] }, { shown: ['burn', 'shock'] }] },
    { col: 0, row: 1, way: 'beside', bodies: [{ shown: ['bleed', 'burn', 'shock'] }, { shown: ['bleed', 'burn', 'shock'] }, { shown: ['bleed', 'burn', 'shock'] }] },
    { col: 1, row: 1, way: 'beside', bodies: [{ shown: ['chill'], stacks: { chill: 2 } }, { shown: ['chill'], stacks: { chill: 2 } }, { shown: ['chill'], stacks: { chill: 2 } }] },
    { col: 0, row: 2, way: 'behind', bodies: [{ shown: ['burn'] }, { shown: ['burn'] }, { shown: ['burn'] }] },
    { col: 1, row: 2, way: 'behind', bodies: [{ shown: ['burn', 'shock'] }, { shown: ['burn', 'shock'] }, { shown: ['burn', 'shock'] }] },
  ],
  // A HUDDLE OF THREE AND OF TWELVE WITH THE SAME WORDS (MARKS 163; the lead's order of Dec 8, 2026, 6:57 AM
  // MT: "the SAME words on a huddle of three and of twelve hounds"): `block`, ranks of `across` bodies side by
  // side, rank behind rank, neighbours across and down as near as the rules keep two.
  huddle: [
    { col: 0, row: 0, way: 'beside', bodies: closeBodies(3, ['burn', 'shock']) },
    { col: 1, row: 0, way: 'block', across: 4, bodies: closeBodies(12, ['burn']) },
    { col: 0, row: 1, way: 'block', across: 4, bodies: closeBodies(12, ['burn', 'shock']) },
    { col: 1, row: 1, way: 'block', across: 4, bodies: closeBodies(12, ['bleed', 'burn', 'shock']) },
  ],
} as const satisfies { pitch: Vec } & Record<CloseList, readonly CloseGroup[]>;

/**
 * Lays the groups of STATUS_CLOSE above the knight, who stays where the fixture put him, with their words
 * (`words` false: none; `only`: the words of the body of that place in the list alone, for a still of one
 * row with nothing of another's over it), and gives where the window looks and every body's place, in the
 * list's order. `stacks` true: the bodies' stacks are handed too (statusStacksOf), for Chill's pips. `list`
 * (CLOSE_LISTS): which list of STATUS_CLOSE; none, the groups of MARKS 161.
 */
export function layStatusClose(state: State, words: boolean, place: (x: number, y: number, kind: 'hound' | 'elite' | 'boar') => Enemy, stacks = false, only?: number, list: CloseList = 'groups'): { middle: Vec; bodies: Vec[] } {
  handed.clear();
  const p = STATUS_CLOSE.pitch;
  const groups: readonly CloseGroup[] = STATUS_CLOSE[list];
  const rows = Math.max(...groups.map((g) => g.row)) + 1;
  const factor = settingNumber('enemy_sep_factor');
  const bodies: Vec[] = [];
  for (const g of groups) {
    // The group's first body in its cell, the cells above the knight; each next as near its last as the rules keep the two.
    const from: Vec = { x: state.rider.pos.x + g.col * p.x, y: state.rider.pos.y + (g.row - rows - 1) * p.y };
    let at: Vec = from;
    let last: Enemy | null = null;
    for (const [k, b] of g.bodies.entries()) {
      if (last !== null && g.way === 'block') {
        // A block: so many bodies across from the first, so many ranks behind it, the same length each way.
        const kept = factor * (last.radius + last.radius);
        const across = g.across ?? g.bodies.length;
        at = { x: from.x + (k % across) * kept, y: from.y + Math.floor(k / across) * kept };
      } else if (last !== null) {
        // Every body of a close group is a plain hound, so the next one's radius is the last one's; the
        // page's placer puts each body down once and nothing moves it after (the test reads the two radii
        // of the bodies placed).
        const kept = factor * (last.radius + last.radius);
        at = g.way === 'beside' ? { x: at.x + kept, y: at.y } : { x: at.x, y: at.y + kept };
      }
      const body = place(at.x, at.y, 'hound');
      if (words && (only === undefined || only === bodies.length)) {
        body.shown = [...b.shown];
        if (stacks && b.stacks !== undefined) handed.set(body.id, b.stacks);
      }
      bodies.push(at);
      last = body;
    }
  }
  const xs = bodies.map((b) => b.x);
  const ys = bodies.map((b) => b.y);
  return { middle: { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }, bodies };
}
