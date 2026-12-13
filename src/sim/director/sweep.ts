// The Crow Sweep's side of the director (game-plan/ENEMIES-behaviours.md l.112 to l.121; BALANCE.md l.325,
// l.332; GAME-PLAN-systems.md l.443): which level's stampede lane is a Crow Sweep, when one may start, and
// where its flock forms. Pure parts, with no state of their own: the director's events call them from the
// stampede's turn once this file is wired in (after T21). The flock's lane, tell, band and flight are the
// enemies' (src/sim/enemies/crow.ts); the director gives the bodies their places and their heading.
import type { Bounds, DataId, SimData, Vec } from '../contract/index';
import type { LevelData } from '../contract/index';

/** The role of the body of the event in the rosters. */
export const SWEEP_ROLE = 'Swarmer (event)';
/** The card of the event. */
export const SWEEP_CARD = 'Crow Sweep, Carrion Crow-Swarm event only';
/**
 * O3475: the word in the bag of a body of a flock that a take-up from the store found before its launch,
 * true from the enemies' door to the body's first thought after it (src/sim/enemies/crow.ts, KEPT_FLOCK:
 * the same word, written there; this folder does not import that one). The director's door reads it.
 */
export const SWEEP_KEPT = 'flockKept';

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

/** The setting of the sweep's limit a wave block, by its name in the data (src/data/settings.json). */
const SWEEP_LIMIT = 'crow_sweep_limit_per_block';

/**
 * `crow_sweep_limit_per_block` (ENEMIES-behaviours.md l.114, "One sweep per wave block"): the setting of the
 * ride's data, and nothing else. The data holds it now, so the count word of the card's own sentence is read
 * no more (the map's row O2542; tests/sim/director/reads-by-name.test.ts): with no setting the hand stops and
 * names it.
 */
export function sweepLimitPerBlock(data: SimData): number {
  const setting = (data.tables.settings as Record<string, { value: unknown } | undefined>)[SWEEP_LIMIT];
  if (!setting || typeof setting.value !== 'number') throw new Error(`The data holds no number for the setting "${SWEEP_LIMIT}"`);
  return setting.value;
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
  /**
   * Where the crossing leaves each body, in the places' order: the flock as it formed, moved along its
   * heading until its hindmost rank stands as far past the far edge as its head row stood before the near
   * one (l.118, "0.40 s after crossing, harmless and outside the screen"; the manager's reading BUILD-41A 4
   * (a) of Dec 4, 2026: "the whole group past the far view edge as locked and inside the walls at the
   * crossing's end"). The enemies' hand flies it so from the lane it locks (crow.ts, Lane.fly);
   * tests/sim/director/crossing.test.ts holds the two equal.
   */
  ends: Vec[];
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
  const ends: Vec[] = [];
  // The crossing's length: over the view, the head row's start and the hindmost rank's end each `out` and a
  // radius past an edge, and the flock's own depth.
  const fly = 2 * halfAlong + 2 * (out + r) + Math.floor(Math.max(size - 1, 0) / columns) * 2 * r;
  for (let i = 0; i < size; i++) {
    const across = side + (i % columns + 1 / 2) * (width / columns) - width / 2;
    const along = 0 - halfAlong - out - r - Math.floor(i / columns) * 2 * r;
    places.push({ x: view.x + dir.x * along - dir.y * across, y: view.y + dir.y * along + dir.x * across });
    ends.push({ x: view.x + dir.x * (along + fly) - dir.y * across, y: view.y + dir.y * (along + fly) + dir.x * across });
  }
  return { dir: { x: dir.x, y: dir.y }, places, ends };
}

/**
 * How far a crossing is slid across itself to lie inside a level's walls, or null when no slide does it
 * (the manager's reading BUILD-41A 4 (a) of Dec 4, 2026: "On a Bridge a lane along its length has both ends
 * inside at every place, so the featured event of levels 5 and 8 is not lost"; a lane through a rider who
 * rides along a parapet has a part of its width past the wall). `points` are the middles of its bodies of
 * radius `r` at both ends of the crossing; `across` is the unit vector across its heading. The answer is in
 * L along `across`, nought when every point is strictly inside already.
 * PICK (the reading names no measure of it): the least slide that brings every body inside, and a body's
 * radius more, so that the body nearest the wall stands a radius clear of its face, as an ambush's moved
 * place does (index.ts, ambushAtWalls). To undo: `return null` below, and such an edge is passed over.
 */
export function slideInside(points: readonly Vec[], across: Vec, r: number, walls: Bounds | null | undefined): number | null {
  if (walls === null || walls === undefined) return 0;
  // The slides that leave every body touching no wall: from `least` to `most`.
  let least = -Infinity;
  let most = Infinity;
  let touches = false;
  const hold = (at: number, rate: number, lo: number | null, hi: number | null): void => {
    for (const [face, sign] of [[lo, 1], [hi, -1]] as const) {
      if (face === null) continue;
      // Inside when sign * (at + slide * rate - face) > r.
      const need = r - sign * (at - face);
      if (need >= 0) touches = true;
      const way = sign * rate;
      if (way === 0) {
        if (need >= 0) least = Infinity;
      } else if (way > 0) least = Math.max(least, need / way);
      else most = Math.min(most, need / way);
    }
  };
  for (const p of points) {
    hold(p.x, across.x, walls.x0, walls.x1);
    hold(p.y, across.y, walls.y0, walls.y1);
  }
  if (!touches) return 0;
  if (!(least <= most)) return null;
  // The side the slide goes to is the one the walls ask; a radius clear where there is the room.
  if (least >= 0) return Math.min(least + r, (least + most) / 2);
  if (most <= 0) return Math.max(most - r, (least + most) / 2);
  return null;
}

/** A plan slid across its heading by `slide` L (slideInside). */
function slid(plan: SweepPlan, slide: number): SweepPlan {
  const move = (p: Vec): Vec => ({ x: p.x - plan.dir.y * slide, y: p.y + plan.dir.x * slide });
  return slide === 0 ? plan : { dir: plan.dir, places: plan.places.map(move), ends: plan.ends.map(move) };
}

/**
 * The edge a flock forms outside (l.114, "not in the middle of a crowd"): the edges are tried from a drawn
 * one, in order, and the first whose places hold no body is taken; null when every edge is crowded, and the
 * sweep waits for the next tick (l.648, "If the start is obstructed, wait for the next safe tick in that
 * event window").
 * PICK (ENEMIES-behaviours.md l.114 gives "the middle of a crowd" no measure): a place is crowded when a
 * body's circle overlaps a place of the flock.
 * An edge with a place that is not `legal` is passed over as a crowded one is (the walls' seam: on a level
 * with walls the caller says which place lies strictly inside them, BALANCE-feel.md l.398 and l.332: a
 * flock formed past a wall would never come in), and so is an edge with an end that is not: a crossing is
 * told only where both its ends lie inside the walls (the lead's word (e) of Dec 4, 2026, 12:18 AM MT; the
 * manager's BUILD-41A 4 (a)), else the next edge in order. With no word of it every place is legal.
 * Where the caller names the `walls`, a plan with a place or an end past one is first slid across its
 * heading to lie inside them (slideInside): the rider at a parapet is still crossed along it.
 */
export function pickSweep(
  view: { x: number; y: number; w: number; h: number }, rider: Vec, first: number, size: number, r: number, out: number, width: number,
  crowd: readonly { pos: Vec; radius: number }[],
  legal: (place: Vec) => boolean = () => true,
  walls?: Bounds | null,
): SweepPlan | null {
  for (let i = 0; i < SWEEP_EDGES.length; i++) {
    const drawn = planSweep(view, rider, SWEEP_EDGES[(first + i) % SWEEP_EDGES.length]!, size, r, out, width);
    const slide = slideInside([...drawn.places, ...drawn.ends], { x: 0 - drawn.dir.y, y: drawn.dir.x }, r, walls);
    if (slide === null) continue;
    const plan = slid(drawn, slide);
    if (!plan.places.every(legal) || !plan.ends.every(legal)) continue;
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
