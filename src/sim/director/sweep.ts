// The Crow Sweep's side of the director (game-plan/ENEMIES-behaviours.md l.112 to l.121; BALANCE.md l.325,
// l.332; GAME-PLAN-systems.md l.443): which level's stampede lane is a Crow Sweep, when one may start, and
// where its flock forms. Pure parts, with no state of their own: the director's events call them from the
// stampede's turn once this file is wired in (after T21). The flock's lane, tell, band and flight are the
// enemies' (src/sim/enemies/crow.ts); the director gives the bodies their places and their heading.
import type { DataId, SimData, Vec } from '../contract/index';
import type { LevelData } from '../contract/index';

/** The role of the body of the event in the rosters. */
export const SWEEP_ROLE = 'Swarmer (event)';
/** The card of the event. */
export const SWEEP_CARD = 'Crow Sweep, Carrion Crow-Swarm event only';

/** The count words of the plan's sentences, each at the place of its count. */
export const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'] as const;

function card(data: SimData): SimData['tables']['enemyCards'][number] {
  const found = data.tables.enemyCards.find((c) => c.heading === SWEEP_CARD);
  if (!found) throw new Error(`The data holds no card "${SWEEP_CARD}"`);
  return found;
}

/**
 * The body of a level's Crow Sweep, or null: the land's event-only Swarmer, from the level on which the
 * roster first meets it (ENEMIES-rosters.md; GAME-PLAN-systems.md l.443, "in LA1 the Crow Sweep"). On such a
 * level the stampede lane of the event clock is the sweep (BALANCE.md l.325: "a group or Crow Sweep crosses
 * the screen", one clock, `ev_stampede_*`).
 */
export function sweepBody(data: SimData, level: LevelData): { name: string; id: DataId; hpClass: string; first: boolean } | null {
  const land = data.tables.rosters.find((l) => l.code === level.landCode);
  const body = land?.bodies.find((b) => b.fields['Behaviour']?.raw === SWEEP_ROLE);
  const met = body?.fields['First met']?.level;
  const hpClass = body?.fields['Stats']?.classes?.['health']?.class;
  if (!body || !hpClass || met === undefined || met > level.level) return null;
  for (const group of Object.values(data.tables.catalogue)) {
    for (const id of group.order) {
      const item = group.items[id]!;
      // `first`: the level of the event-only lesson (ENEMIES-behaviours.md l.648), which reserves the
      // lesson's beat at the sweep's first start.
      if (item['Land']?.raw === level.landCode && item['Shown name']?.raw === body.name) return { name: body.name, id, hpClass, first: met === level.level };
    }
  }
  throw new Error(`The catalogue holds no body "${body.name}" of ${level.landCode}`);
}

/**
 * `crow_sweep_limit_per_block` (ENEMIES-behaviours.md l.114, "One sweep per wave block"): the setting where
 * the data holds it, and until then (DATA2) the count word of the card's own sentence.
 */
export function sweepLimitPerBlock(data: SimData): number {
  const setting = (data.tables.settings as Record<string, { value: unknown } | undefined>)['crow_sweep_limit_per_block'];
  if (setting && typeof setting.value === 'number') return setting.value;
  const word = /(\w+) sweep per wave block/.exec(card(data).fields['When']?.raw ?? '')?.[1];
  const count = COUNT_WORDS.findIndex((w) => w === word?.toLowerCase());
  if (count < 0) throw new Error(`The card "${SWEEP_CARD}" names no limit of sweeps a wave block`);
  return count;
}

/** The lane's width in L (l.117, the Strike's first length), the width the flock forms in. */
export function sweepLaneWidthL(data: SimData): number {
  const width = card(data).fields['Strike']?.measures.find((m) => m.unit === 'L')?.value;
  if (width === undefined) throw new Error(`The card "${SWEEP_CARD}" names no lane width`);
  return width;
}

/** What the director keeps of its sweeps: the wave block of the last one and how many that block has seen. */
export interface SweepBook { block: number; count: number }

/**
 * May a sweep start now (l.114: "One sweep per wave block (`crow_sweep_limit_per_block`); one event in
 * play")? A due sweep that may not start waits; it is not dropped.
 * PICK (ENEMIES-behaviours.md l.114: the plan names the "wave block" nowhere else by that word): a wave
 * block is a row of the minute pattern, one minute of the wave clock (l.645, "the previous active block",
 * under "The minute pattern inside a level").
 */
export function maySweep(book: SweepBook, block: number, limit: number, eventsInPlay: number): boolean {
  if (eventsInPlay > 0) return false;
  return book.block !== block || book.count < limit;
}

/** The book after a sweep started in a block. */
export function noteSweep(book: SweepBook, block: number): SweepBook {
  return book.block === block ? { block, count: book.count + 1 } : { block, count: 1 };
}

/** The four edges a flock may form outside, each with the heading that crosses the view from it. */
export const SWEEP_EDGES: readonly Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

export interface SweepPlan {
  /** The flock's heading: straight across the view from its entry edge (l.117). */
  dir: Vec;
  /** A place a body, rank after rank from the head: the whole of every body `out` past the edge. */
  places: Vec[];
}

/**
 * Where a flock of `size` bodies of radius `r` forms (l.114, "The group forms outside one screen edge";
 * l.117, "straight from entry edge to the opposite camera boundary"): ranks abreast over the lane's width
 * behind the entry edge, the lane's middle line through the rider (l.120, the rider's answer is to cross its
 * side edge), held inside the view so that the whole lane crosses the screen.
 */
export function planSweep(view: { x: number; y: number; w: number; h: number }, rider: Vec, dir: Vec, size: number, r: number, out: number, width: number): SweepPlan {
  // Along the heading the view's half is the one on the heading's axis; across it, the other.
  const halfAlong = Math.abs(dir.x) * view.w / 2 + Math.abs(dir.y) * view.h / 2;
  const halfAcross = Math.abs(dir.y) * view.w / 2 + Math.abs(dir.x) * view.h / 2;
  // The rider's place across the lane, from the view's centre, to the left of the heading.
  const want = (rider.y - view.y) * dir.x - (rider.x - view.x) * dir.y;
  const room = Math.max(halfAcross - width / 2, 0);
  const side = Math.min(Math.max(want, 0 - room), room);
  const columns = Math.max(1, Math.floor(width / (2 * r)));
  const places: Vec[] = [];
  for (let i = 0; i < size; i++) {
    const across = side + (i % columns + 1 / 2) * (width / columns) - width / 2;
    const along = 0 - halfAlong - out - r - Math.floor(i / columns) * 2 * r;
    places.push({ x: view.x + dir.x * along - dir.y * across, y: view.y + dir.y * along + dir.x * across });
  }
  return { dir: { x: dir.x, y: dir.y }, places };
}

/**
 * The edge a flock forms outside (l.114, "not in the middle of a crowd"): the edges are tried from a drawn
 * one, in order, and the first whose places hold no body is taken; null when every edge is crowded, and the
 * sweep waits for the next tick (l.648, "If the start is obstructed, wait for the next safe tick in that
 * event window").
 * PICK (ENEMIES-behaviours.md l.114 gives "the middle of a crowd" no measure): a place is crowded when a
 * body's circle overlaps a place of the flock.
 */
export function pickSweep(
  view: { x: number; y: number; w: number; h: number }, rider: Vec, first: number, size: number, r: number, out: number, width: number,
  crowd: readonly { pos: Vec; radius: number }[],
): SweepPlan | null {
  for (let i = 0; i < SWEEP_EDGES.length; i++) {
    const plan = planSweep(view, rider, SWEEP_EDGES[(first + i) % SWEEP_EDGES.length]!, size, r, out, width);
    const crowded = plan.places.some((p) => crowd.some((b) => {
      const dx = b.pos.x - p.x;
      const dy = b.pos.y - p.y;
      const reach = b.radius + r;
      return dx * dx + dy * dy < reach * reach;
    }));
    if (!crowded) return plan;
  }
  return null;
}
