// The boss's edge marker stood aside from the start of his own mark (row O1811).
//
// The plan: game-plan/BALANCE-feel.md l.105 ("every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron plus its lane/line danger mark for the full tell duration"), l.127 ("the boss-icon edge
// marker showing where an active Boss, Lord, or Runner lies when outside the HUD-safe rectangle"), l.405 (the
// HUD-safe rectangle: each "pins its marker cleanly along that border").
//
// THE FINDING (tests/app/lord-marker-over-mark.test.ts, the lord's level ridden in the four judged windows on
// main 57b00891, MEASURED): the marker of a lord out of view is pinned on the border toward him, which is where
// a strike of his comes in; the start of Gate Thrust's lane lay under the marker's box for 20, 20, 5 and 25
// steps of its tell on the computer, the iPad, the upright phone and the sideways phone. A lane and a fan are
// read from their start: under the plate it reads no way.
//
// PICK, the screens app builder's (his mail of Dec 10, 2026, 6:02 AM MT; the row is a question inside his
// piece; l.405 names no rule where a marker and a mark meet): "the mark lies on the ground and cannot move, so
// THE MARKER GIVES WAY: while the start of a mark of his that has a way lies under the marker's box, the marker
// stands aside along its own border, by the plan's inset (BALANCE-feel.md l.405), to the side its own place
// lies on, the roomier side where middle on middle, unmoved where neither fits; back at its place the step the
// start is clear. The place alone, no look." The ground of a mark under the plate is NOT ruled against.
//
// HOW IT STANDS TO THE TWO THAT STAND BESIDE THE MARKER (src/ui/border-danger.ts, besideMarker: a gate's mark,
// row O1372; src/ui/lane-entry.ts, chevronsBeside: a lane's entry chevron, row O1371). Those two keep "the
// marker holds its place" against another MARK OF THE BORDER. This one moves the marker for the GROUND alone,
// and it comes first: the marker is stood aside, and the gate's mark and the chevron are then stood beside the
// marker where it stands. The lane whose start is under the marker has no chevron of its own (its start is on
// the screen: lane-entry.ts, bossLaneEntry), so no pair gives way to each other.
//
// Pure: the marker, the state, the window in; the marker out, the same one where nothing is under it. No Pixi,
// no page, no clock; nothing handed is written on.
import { hypot } from '../core/math';
import { proseNumber } from '../data/index';
import type { Hazard, State } from '../sim/contract/index';
import { makerOf } from '../sim/contract/maker';
import { borderSpan, OPPOSITE } from './edge-marker';
import type { SafeRect, Side } from './edge-marker';
import { bossLaneLine } from './lane-entry';
import type { LayoutElement } from './layouts';
import { pinnedRect } from './window-rule';
import type { Pin, Rect, WindowLayout } from './window-rule';

type Point = { x: number; y: number };
type Box = [number, number, number, number];
const HALF = 2; // the middle of a length: half of it

/** The contract's word of a mark that draws nothing (src/sim/contract/types.ts, HAZARD_MARK_KINDS, the first). */
const NO_MARK = 'none';
/** The room kept between the marker and the start: the plan's inset, by its name (the PICK at markerAside). */
const ROOM = 'edge_marker_inset_below_top_hud_L';

/** What is painted of a hazard at a tick (types.ts, HazardMark): its printed footprint from its `from`, else its shape; nothing of a mark that says none. */
function painted(h: Hazard, tick: number): Hazard['shape'] | null {
  if (h.mark === undefined) return h.shape;
  if (h.mark.kind === NO_MARK || tick < h.mark.from) return null;
  return h.mark.shape;
}

/**
 * The start of a mark that has a way, on the ground: a fan's apex; a lane's or a beam's first end, as the
 * chevron's reader runs it (src/ui/lane-entry.ts, bossLaneLine), else the end nearer its maker. Null for a
 * mark that is not painted, and for a round one.
 * PICK (the plan names no start of a mark; the row's still read "the apex of the swept cone"): a disk and a
 * ring have no way and no start, and the marker gives way to none.
 */
function startOf(h: Hazard, tick: number, maker: Point): Point | null {
  const shape = painted(h, tick);
  if (shape === null || !('kind' in shape)) return null;
  if (shape.kind === 'sector') return { x: shape.x, y: shape.y };
  if (shape.kind !== 'box' && shape.kind !== 'capsule') return null;
  const line = bossLaneLine(h);
  if (line !== null) return line.from;
  const [a, b] = shape.kind === 'box'
    ? [{ x: shape.x - shape.hx, y: shape.y - shape.hy }, { x: shape.x + shape.hx, y: shape.y + shape.hy }]
    : [{ x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 }];
  return hypot(a.x - maker.x, a.y - maker.y) <= hypot(b.x - maker.x, b.y - maker.y) ? a : b;
}

/**
 * The starts of the marks of the boss that stands (a boss, a lord, a Runner: state.boss's own body) that have
 * a way and are painted now, in their tell or live, on the ground in L. His own alone: a mark a helper of his
 * made, or the field, is not his (src/sim/contract/maker.ts, makerOf).
 */
export function markStarts(state: State): Point[] {
  const boss = state.boss;
  if (boss === null) return [];
  const body = state.enemies.find((e) => e.id === boss.enemyId);
  if (body === undefined || body.gone) return [];
  const starts: Point[] = [];
  for (const h of state.hazards) {
    if (h.phase === 'spent' || makerOf(h) !== body.id) continue;
    const start = startOf(h, state.clock.tick, body.pos);
    if (start !== null) starts.push(start);
  }
  return starts;
}

/**
 * The boss's marker, stood aside along its own border while the start of a mark of his lies under its box; the
 * marker itself where none does, and null for no marker.
 * `safe` is the rectangle the marker was pinned on (src/ui/edge-marker.ts, bossSafe). `settle` is what the app
 * does to a marker after this (the page's clearOfHud, which moves one off a part of the HUD): the box that is
 * judged is the SETTLED one, since that is the one drawn; what is returned is not settled, the app settles it.
 * With none given the marker is judged where it is handed.
 * THE RULE, the screens app builder's PICK of the file's head: to the side of the start its own middle lies on,
 * the plan's inset between its near side and the start; to the roomier side of the border where the two stand
 * middle on middle; to the other side where the first runs past the border's end, or would lie over a start
 * again once settled; unmoved where neither fits. Several starts under it at once: it clears them all, the
 * inset from the outermost. Nothing is kept from step to step, so it is back at its place the step no start is
 * under it.
 * PICK (BALANCE-feel.md l.405 names two insets, "0.50 L from left, right, and bottom edges and 0.30 L below
 * the bottom of the top HUD strip", and none between a marker and a mark; the builder's word is "the plan's
 * inset"): the one below the top strip, `edge_marker_inset_below_top_hud_L`, read by name, as the gate's mark
 * and the chevron keep it beside the marker, so that every giving way of this border is by one room.
 * To undo: return the marker as it is handed.
 */
export function markerAside(marker: LayoutElement | null, state: State, lay: WindowLayout, safe: SafeRect, settle: (marker: LayoutElement) => LayoutElement = (m) => m): LayoutElement | null {
  if (marker === null || marker.box === undefined || marker.pin === undefined) return marker;
  const side = (Object.keys(OPPOSITE) as Side[]).find((s) => marker.name.endsWith(`, ${s}`));
  if (side === undefined) return marker;
  const v = state.view;
  const starts = markStarts(state).map((p) => ({ x: ((p.x - (v.x - v.w / HALF)) / v.w) * lay.widthPx, y: ((p.y - (v.y - v.h / HALF)) / v.h) * lay.heightPx }));
  if (starts.length === 0) return marker;
  const rectOf = (el: LayoutElement): Rect => {
    const [x, y, width, height] = el.box as Box;
    return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
  };
  const under = (r: Rect): Point[] => starts.filter((p) => p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height);
  const stood = rectOf(settle(marker));
  const hit = under(stood);
  if (hit.length === 0) return marker;
  // Along the border, in the window's pixels: a top or a bottom border lies along x.
  const lying = side === 'top' || side === 'bottom';
  const along = (p: Point): number => (lying ? p.x : p.y);
  const [size, at] = lying ? [stood.width, stood.x] : [stood.height, stood.y];
  const room = (proseNumber(ROOM) / v.h) * lay.heightPx;
  const first = Math.min(...hit.map(along));
  const last = Math.max(...hit.map(along));
  const after = last + room;
  const before = first - room - size;
  // The marker's own box is in the design's units; a pixel of the window is 1 / pxPerUnit of one.
  const [bx, by, bw, bh] = marker.box as Box;
  const bare = rectOf(marker);
  const [unit, bareAt] = lying ? [bx, bare.x] : [by, bare.y];
  const span = borderSpan(safe, side, v, lay);
  const low = bareAt + (span.low - unit) * lay.pxPerUnit;
  const high = bareAt + (span.high - unit) * lay.pxPerUnit;
  const moved = (spot: number): LayoutElement | null => {
    const to = unit + (spot - bareAt) / lay.pxPerUnit;
    const aside: LayoutElement = { ...marker, box: lying ? [to, by, bw, bh] : [bx, to, bw, bh] };
    // Judged as it will be drawn: between the border's ends, and over no start.
    const drawn = rectOf(settle(aside));
    const place = lying ? drawn.x : drawn.y;
    return place >= low && place + size <= high && under(drawn).length === 0 ? aside : null;
  };
  const middle = at + size / HALF;
  const theirs = (first + last) / HALF;
  const own = middle > theirs || (middle === theirs && high - last >= first - low) ? after : before;
  return moved(own) ?? moved(own === after ? before : after) ?? marker;
}
