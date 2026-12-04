// The ring event on a level with walls (BALANCE.md l.326: "closes around the knight ... with a 2 L gap always
// open"; GAME-PLAN-systems.md l.451, "No attack's only gap is ever behind a pillar"; l.452, "every event kind
// can still run on any level"). The manager's ruling BUILD-40, point 1 (Dec 4, 2026, 12:10 AM MT, by the
// lead's mail of 12:13 AM MT):
//   "A ring keeps its whole count on the arc of it that lies inside the walls, in ranks at the bodies' own
//    spacing, no body born on another and none nearer the knight than the ring stands; its mark is the arc
//    that is born, as deep as its ranks, and nothing past a wall."
//   The gap "lies on the born arc, opens on free floor, never faces a wall and never lies behind a pillar".
// Geometry alone: what is floor is asked of the caller (./index.ts), who reads the walls and the solids. An
// Open Field never comes here: its ring is laid as it was (./index.ts, ringPlace).
import { cos, sin } from '../../core/math';
import type { Vec } from '../contract/index';

/** What a ring is asked with. */
export interface RingAsk {
  /** The rider's place: the ring's middle. */
  centre: Vec;
  /** The radius the ring stands at: its first rank, the one nearest the knight. */
  reach: number;
  /** The count the ring was given. */
  size: number;
  /** A body's radius. */
  r: number;
  /** The gap's width along the ring, L. */
  gapL: number;
  /** The gap's bearing as drawn. */
  drawn: number;
  /** True where a body may be born: its whole circle strictly inside the walls and clear of every solid. */
  free: (place: Vec) => boolean;
  /** True where a lane of this half width lies whole on the floor inside the walls, from end to end. */
  floor: (from: Vec, to: Vec, half: number) => boolean;
  /** True where nothing that stands on the floor (a pillar, a prop, a barrier) is met on a lane of this half width. */
  clear: (from: Vec, to: Vec, half: number) => boolean;
}

/** An arc of the ring that is born: where it begins and ends, as turns from the gap's bearing, between none and a whole turn. */
export interface RingArc { from: number; to: number }

/** Where a ring lands. */
export interface RingPlan {
  /** The gap's bearing: the drawn one where it is legal there, else the nearest legal one. */
  gap: number;
  /** The places of the bodies, rank by rank from the knight outward; fewer than the count only when `whole` is false. */
  places: Vec[];
  /** How many ranks hold a body. */
  ranks: number;
  /** The arcs that are born: every bearing a body of any rank is born at, a slot wide each, joined where they meet; in order from the gap. */
  arcs: RingArc[];
  /** True when the ring is the one of an Open Field: every place of the first rank born, and no rank behind it. */
  uncut: boolean;
  /** True when the whole count has a place and the gap is legal. */
  whole: boolean;
}

/** One rank: its radius, where its first slot begins as a turn from the gap's bearing, a slot's angle, and how many slots. */
interface Rank { radius: number; base: number; step: number; slots: number }

/**
 * The slots of rank `k` for a gap at `gap`. The first rank is the ring as an Open Field lays it: the count
 * spread evenly over the circle less the gap. A rank behind it stands a body's width farther out and holds as
 * many slots as fit at that same spacing ("at the bodies' own spacing"), evenly spread, so that no body is
 * born on another and none nearer the knight than the ring stands.
 * PICK (the ruling names "the bodies' own spacing" and gives no number): along the arc it is the spacing the
 * count has on the whole ring, never less than a body's width; between two ranks, a body's width. To undo:
 * `spacing` and the rank's radius below.
 */
function rankOf(ask: RingAsk, k: number): Rank {
  const turn = 2 * Math.PI;
  const open = (turn * ask.reach - ask.gapL) / ask.size;
  const spacing = Math.max(open, 2 * ask.r);
  const radius = ask.reach + k * 2 * ask.r;
  // The first rank, where the open spacing stands, holds the count itself (no rounding of a quotient that is
  // the count); every other holds what fits.
  const slots = k === 0 && spacing === open ? ask.size : Math.max(0, Math.floor((turn * radius - ask.gapL) / spacing));
  const gapAngle = ask.gapL / radius;
  return { radius, base: gapAngle / 2, step: slots > 0 ? (turn - gapAngle) / slots : 0, slots };
}

function at(ask: RingAsk, radius: number, bearing: number): Vec {
  return { x: ask.centre.x + cos(bearing) * radius, y: ask.centre.y + sin(bearing) * radius };
}

/** The place of slot `j` of a rank, for a gap at `gap`: the slot's middle. */
function slotAt(ask: RingAsk, gap: number, rank: Rank, j: number): Vec {
  return at(ask, rank.radius, gap + rank.base + rank.step * (j + 1 / 2));
}

/** The ring filled for a gap at `gap`: rank by rank until the count has its places, or no rank is left to try. */
function fill(ask: RingAsk, gap: number): { places: Vec[]; ranks: number; arcs: RingArc[]; uncut: boolean } {
  const places: Vec[] = [];
  const spans: RingArc[] = [];
  let ranks = 0;
  let uncut = true;
  // A rank a body's width behind the last, as long as the count wants places: at most as many ranks as bodies
  // (a ring that found no place in that many has none).
  for (let k = 0; k < ask.size && places.length < ask.size; k++) {
    const rank = rankOf(ask, k);
    const legal: number[] = [];
    for (let j = 0; j < rank.slots; j++) if (ask.free(slotAt(ask, gap, rank, j))) legal.push(j);
    if (k === 0) uncut = legal.length === rank.slots;
    const want = Math.min(ask.size - places.length, legal.length);
    if (want === 0) continue;
    for (let i = 0; i < want; i++) {
      // A rank that holds fewer than its born slots holds them evenly spread over the slots.
      const j = legal[want === legal.length ? i : Math.floor(((i + 1 / 2) * legal.length) / want)]!;
      places.push(slotAt(ask, gap, rank, j));
      spans.push({ from: rank.base + rank.step * j, to: rank.base + rank.step * (j + 1) });
    }
    ranks = k + 1;
  }
  // The born arcs: the slots of every body, joined where one begins no later than the last ends.
  spans.sort((a, b) => a.from - b.from);
  const arcs: RingArc[] = [];
  for (const span of spans) {
    const last = arcs[arcs.length - 1];
    if (last !== undefined && span.from <= last.to) last.to = Math.max(last.to, span.to);
    else arcs.push({ from: span.from, to: span.to });
  }
  return { places, ranks, arcs, uncut: uncut && ranks <= 1 };
}

/**
 * Whether the gap may lie at `gap` on a ring `ranks` deep. Its three nevers (BUILD-40, point 1):
 *  - on the born arc: the slot of the first rank on each side of it is born, so it is a gap between bodies
 *    and no end of an arc at a wall;
 *  - it opens on free floor and never faces a wall: its lane, the gap's width wide, lies whole on the floor
 *    inside the walls from the knight's side of the first rank to a gap's width past the last;
 *  - never behind a pillar: nothing that stands on the floor is met on that lane from the knight to its end.
 * PICK (the ruling gives "never faces a wall" no length): the floor is asked a gap's width past the last
 * rank, so that the knight who rides out through the gap has the gap's own width of floor before him. To
 * undo: `far` below.
 */
function gapLegal(ask: RingAsk, gap: number, ranks: number): boolean {
  const first = rankOf(ask, 0);
  if (first.slots === 0) return false;
  if (!ask.free(slotAt(ask, gap, first, 0)) || !ask.free(slotAt(ask, gap, first, first.slots - 1))) return false;
  const deep = Math.max(1, ranks) - 1;
  const far = ask.reach + deep * 2 * ask.r + ask.r + ask.gapL;
  const end = at(ask, far, gap);
  if (!ask.floor(at(ask, ask.reach - ask.r, gap), end, ask.gapL / 2)) return false;
  return ask.clear(ask.centre, end, ask.gapL / 2);
}

/**
 * Where a ring lands on a level with walls: its gap, its places, its ranks and its born arcs.
 * The gap is the drawn one where that is legal (gapLegal).
 * PICK (BUILD-40 names what the gap never does, and not where it goes when the drawn bearing does it): the
 * nearest legal bearing to the drawn one, tried a slot of the first rank at a time, clockwise as the player
 * sees it before the other way, half a turn each way at most. No draw. To undo: the order of `turns` below.
 * With no legal bearing, or with fewer places than the count, the plan is not whole: the caller does not tell
 * such a ring (./index.ts, eventFits); one that was told and finds itself so on the tick it lands lands what
 * has a place, its gap at the drawn bearing.
 */
export function planRing(ask: RingAsk): RingPlan {
  const drawn = fill(ask, ask.drawn);
  if (ask.size <= 0) return { gap: ask.drawn, ...drawn, whole: false };
  const step = rankOf(ask, 0).step;
  const turns = step > 0 ? Math.floor(Math.PI / step) : 0;
  for (let n = 0; n <= 2 * turns; n++) {
    // 0, one slot clockwise, one the other way, two clockwise, ...
    const by = n === 0 ? 0 : n % 2 === 1 ? (n + 1) / 2 : 0 - n / 2;
    const gap = ask.drawn + by * step;
    if (!gapLegal(ask, gap, drawn.ranks)) continue;
    const got = by === 0 ? drawn : fill(ask, gap);
    // A gap whose ring came out deeper than the drawn one's is asked again with its own depth.
    if (got.ranks > drawn.ranks && !gapLegal(ask, gap, got.ranks)) continue;
    return { gap, ...got, whole: got.places.length === ask.size };
  }
  return { gap: ask.drawn, ...drawn, whole: false };
}
