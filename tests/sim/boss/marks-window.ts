/**
 * A measure's own geometry, no rule of the game: where a hazard's warning mark lies against the window a
 * player sees under the top strip. Read by marks-in-window.measure.test.ts; held by marks-window.test.ts.
 *
 * THE WINDOW UNDER THE TOP STRIP (the contract's words at State.view and ViewSize.hudTop, types.ts): the
 * rectangle really shown is centred on (view.x, view.y) with the sides view.w, view.h; the top strip "as it
 * stands in a ring fight" is base.hudTop, in L at 1.00x, laid under the view's top times the zoom that
 * stands (hudOverGround of state.ts reads it so). y grows down the screen.
 * THE WARNING MARK of a hazard in its tell (types.ts, Hazard.mark: "the printed footprint; absent = as
 * before, the shape itself, from the tell"; HazardMark: "`kind` 'none' says no mark at all", "`from` is the
 * tick it shows from"; NEUTRAL_MARK_KINDS: "a mark that hurts nobody"): the mark's shape where one of a
 * danger family is printed and shows by now, the hazard's shape where no mark is written, nothing else.
 * WHETHER A MARK CAN BE SEEN (the lead's ruling of Dec 6, 2026, 5:13 AM MT: "What a player is owed is not a
 * whole ring but a warning he can see"): partIn, any part of the shape itself in the window; and gapTo, how
 * far a point (the knight) lies from a shape.
 * HOW MUCH OF A MARK IS HIDDEN (addendum 041, rule 3: "the share of its paint that the player is not shown
 * on that step"): hiddenShare, the paint itself read on a grid, of the window given.
 */
import { NEUTRAL_MARK_KINDS, bodyInBox, isHoled, wholeOf } from '../../../src/sim/index';
import type { AnyShape, Hazard, HazardShape, State } from '../../../src/sim/index';

/** A rectangle with upright sides, in L; y grows down. */
export interface Rect { left: number; right: number; top: number; bottom: number }

const TURN = Math.PI + Math.PI;
const QUARTER = Math.PI / (1 + 1);

/** The least upright rectangle that holds every point given. */
function around(points: readonly (readonly [number, number])[], grow = 0): Rect {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return { left: Math.min(...xs) - grow, right: Math.max(...xs) + grow, top: Math.min(...ys) - grow, bottom: Math.max(...ys) + grow };
}

/** The least upright rectangle that holds the whole of a shape. */
export function extentOf(s: AnyShape): Rect {
  switch (s.kind) {
    case 'circle':
      return around([[s.x, s.y]], s.r);
    case 'ring':
      return around([[s.x, s.y]], s.rOuter);
    case 'capsule':
      return around([[s.x0, s.y0], [s.x1, s.y1]], s.r);
    case 'box': {
      const len = Math.hypot(s.hx, s.hy);
      // The unit normal of the half vector, times the half width (types.ts, BoxShape); a box of no length has none.
      const nx = len > 0 ? (-s.hy / len) * s.w : 0;
      const ny = len > 0 ? (s.hx / len) * s.w : 0;
      return around([
        [s.x + s.hx + nx, s.y + s.hy + ny], [s.x + s.hx - nx, s.y + s.hy - ny],
        [s.x - s.hx + nx, s.y - s.hy + ny], [s.x - s.hx - nx, s.y - s.hy - ny],
      ]);
    }
    case 'sector': {
      if (s.halfAngle >= Math.PI) return around([[s.x, s.y]], s.rOuter);
      const at = (r: number, a: number): [number, number] => [s.x + r * Math.cos(a), s.y + r * Math.sin(a)];
      const from = s.dir - s.halfAngle;
      const to = s.dir + s.halfAngle;
      const points: [number, number][] = [at(s.rInner, from), at(s.rInner, to), at(s.rOuter, from), at(s.rOuter, to)];
      // The outer arc reaches furthest where it crosses an axis: every quarter turn that lies in the arc.
      for (let k = Math.ceil(from / QUARTER); k * QUARTER <= to; k++) points.push(at(s.rOuter, k * QUARTER));
      return around(points);
    }
  }
}

/** The window a player sees under the top strip, on the state's ground now. */
export function windowUnderStrip(state: State): Rect {
  const v = state.view;
  const top = v.y - v.h / (1 + 1);
  return { left: v.x - v.w / (1 + 1), right: v.x + v.w / (1 + 1), top: top + v.base.hudTop * v.zoom, bottom: v.y + v.h / (1 + 1) };
}

/** How far a rectangle lies out of a window at its worst side, in L: 0 when the whole of it lies inside. */
export function outBy(e: Rect, win: Rect): number {
  return Math.max(0, win.left - e.left, e.right - win.right, win.top - e.top, e.bottom - win.bottom);
}

/**
 * The warning mark a hazard shows on this tick of its tell; null where it shows none.
 * A shape with a hole is read WHOLE, by name (the contract's 3C, wholeOf; row O1849): what is asked of the
 * answer is where the mark lies against the window (partIn, hiddenShare, the marker's reach), its reach
 * and not whether a place of it hurts. The hole is a straight strip of the band, narrower than the band is
 * round, with the band on both its sides: no window holds the strip and none of the band beside it.
 */
export function warningMark(h: Hazard, tick: number): AnyShape | null {
  if (h.phase !== 'tell') return null;
  const m = h.mark;
  if (m === undefined) return wholeOf(h.shape);
  if (m.kind === 'none' || (NEUTRAL_MARK_KINDS as readonly string[]).includes(m.kind) || tick < m.from) return null;
  return m.shape;
}

/**
 * The zoom at which a rectangle would lie whole in the window under the strip, the camera where it stands:
 * the view's sides are the base's times the zoom about (view.x, view.y), and the strip under its top grows
 * with the zoom as it does in windowUnderStrip. The least zoom of the four sides' needs.
 */
export function zoomToHold(e: Rect, state: State): number {
  const v = state.view;
  const halfW = v.base.w / (1 + 1);
  const halfH = v.base.h / (1 + 1);
  return Math.max((v.x - e.left) / halfW, (e.right - v.x) / halfW, (v.y - e.top) / (halfH - v.base.hudTop), (e.bottom - v.y) / halfH);
}

/** What of a rectangle shows in a window: the share of its area inside (1 for a rectangle of no area whose place is inside), and whether its middle is inside. */
export function shown(e: Rect, win: Rect): { share: number; middle: boolean } {
  const w = Math.max(0, Math.min(e.right, win.right) - Math.max(e.left, win.left));
  const h = Math.max(0, Math.min(e.bottom, win.bottom) - Math.max(e.top, win.top));
  const area = (e.right - e.left) * (e.bottom - e.top);
  const mx = (e.left + e.right) / (1 + 1);
  const my = (e.top + e.bottom) / (1 + 1);
  const middle = within(win, mx, my);
  return { share: area > 0 ? (w * h) / area : middle ? 1 : 0, middle };
}

/** Whether a point lies in a rectangle, its sides included. */
export function within(win: Rect, x: number, y: number): boolean {
  return x >= win.left && x <= win.right && y >= win.top && y <= win.bottom;
}

/** Whether a point lies in a shape, its rim included. */
export function holds(s: AnyShape, x: number, y: number): boolean {
  switch (s.kind) {
    case 'circle':
      return Math.hypot(x - s.x, y - s.y) <= s.r;
    case 'ring': {
      const d = Math.hypot(x - s.x, y - s.y);
      return d >= s.rInner && d <= s.rOuter;
    }
    case 'capsule': {
      const ax = s.x1 - s.x0;
      const ay = s.y1 - s.y0;
      const len2 = ax * ax + ay * ay;
      // The nearest point of the segment: the foot of the point on it, held between its ends.
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - s.x0) * ax + (y - s.y0) * ay) / len2)) : 0;
      return Math.hypot(x - (s.x0 + t * ax), y - (s.y0 + t * ay)) <= s.r;
    }
    case 'box': {
      const len = Math.hypot(s.hx, s.hy);
      if (len <= 0) return x === s.x && y === s.y;
      const along = ((x - s.x) * s.hx + (y - s.y) * s.hy) / len;
      const across = ((x - s.x) * -s.hy + (y - s.y) * s.hx) / len;
      return Math.abs(along) <= len && Math.abs(across) <= s.w;
    }
    case 'sector': {
      const d = Math.hypot(x - s.x, y - s.y);
      if (d < s.rInner || d > s.rOuter) return false;
      if (s.halfAngle >= Math.PI || d <= 0) return true;
      // The turn from the sector's middle to the point, brought into half a turn each way.
      let turn = (Math.atan2(y - s.y, x - s.x) - s.dir) % TURN;
      if (turn > Math.PI) turn -= TURN;
      if (turn < -Math.PI) turn += TURN;
      return Math.abs(turn) <= s.halfAngle;
    }
  }
}

/**
 * The measure's own walk, no number of the game: from a point, along each of COMPASS headings, in strides
 * of STRIDE_L, to the first stride that stands out of the shape.
 */
const COMPASS = 32;
const STRIDE_L = 0.05;

/**
 * The nearest clear ground from a point that stands in a shape: the nearest of the first clear strides of
 * the compass's headings, with how far it is; null where the point does not stand in the shape. A walk
 * goes no further than the shape's own rectangle is long corner to corner, which leaves every shape.
 */
export function wayOut(s: AnyShape, x: number, y: number): { x: number; y: number; d: number } | null {
  if (!holds(s, x, y)) return null;
  const e = extentOf(s);
  const far = Math.hypot(e.right - e.left, e.bottom - e.top) + STRIDE_L;
  let best: { x: number; y: number; d: number } | null = null;
  for (let k = 0; k < COMPASS; k++) {
    const a = (k * TURN) / COMPASS;
    for (let d = STRIDE_L; d <= far && (best === null || d < best.d); d += STRIDE_L) {
      const px = x + d * Math.cos(a);
      const py = y + d * Math.sin(a);
      if (holds(s, px, py)) continue;
      best = { x: px, y: py, d };
      break;
    }
  }
  return best;
}

/** How far a point lies from a rectangle, in L: 0 inside it. */
function fromRect(win: Rect, x: number, y: number): number {
  return Math.hypot(Math.max(win.left - x, 0, x - win.right), Math.max(win.top - y, 0, y - win.bottom));
}

/** How far a point lies from a stretch between two points. */
function fromStretch(x: number, y: number, x0: number, y0: number, x1: number, y1: number): number {
  const ax = x1 - x0;
  const ay = y1 - y0;
  const len2 = ax * ax + ay * ay;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - x0) * ax + (y - y0) * ay) / len2)) : 0;
  return Math.hypot(x - (x0 + t * ax), y - (y0 + t * ay));
}

/** Whether a stretch between two points has a part in a rectangle: the stretch cut by each side in turn. */
function stretchIn(win: Rect, x0: number, y0: number, x1: number, y1: number): boolean {
  const dx = x1 - x0;
  const dy = y1 - y0;
  let from = 0;
  let to = 1;
  // Each side: `speed` is how fast the stretch runs toward the inside of it, `gap` how far outside it begins.
  for (const [speed, gap] of [[dx, win.left - x0], [-dx, x0 - win.right], [dy, win.top - y0], [-dy, y0 - win.bottom]] as const) {
    if (speed === 0) {
      if (gap > 0) return false;
      continue;
    }
    const at = gap / speed;
    if (speed > 0) from = Math.max(from, at);
    else to = Math.min(to, at);
  }
  return from <= to;
}

/** How far a stretch lies from a rectangle: 0 where they meet, else the least of an end from the rectangle and a corner from the stretch. */
function stretchFromRect(win: Rect, x0: number, y0: number, x1: number, y1: number): number {
  if (stretchIn(win, x0, y0, x1, y1)) return 0;
  return Math.min(
    fromRect(win, x0, y0), fromRect(win, x1, y1),
    fromStretch(win.left, win.top, x0, y0, x1, y1), fromStretch(win.right, win.top, x0, y0, x1, y1),
    fromStretch(win.left, win.bottom, x0, y0, x1, y1), fromStretch(win.right, win.bottom, x0, y0, x1, y1),
  );
}

/** The turn from a sector's middle to a bearing, brought into half a turn each way. */
function turnFrom(dir: number, bearing: number): number {
  let turn = (bearing - dir) % TURN;
  if (turn > Math.PI) turn -= TURN;
  if (turn < -Math.PI) turn += TURN;
  return turn;
}

/** Whether an arc (a middle, a radius, a middle bearing and half its turn) crosses a side of a rectangle. */
function arcCrosses(win: Rect, x: number, y: number, r: number, dir: number, halfAngle: number): boolean {
  const onArc = (px: number, py: number): boolean => Math.abs(turnFrom(dir, Math.atan2(py - y, px - x))) <= halfAngle;
  // A level side at `at` from `low` to `high`, and an upright one: where the circle meets its line.
  for (const at of [win.top, win.bottom]) {
    const off = r * r - (at - y) * (at - y);
    if (off < 0) continue;
    for (const px of [x - Math.sqrt(off), x + Math.sqrt(off)]) if (px >= win.left && px <= win.right && onArc(px, at)) return true;
  }
  for (const at of [win.left, win.right]) {
    const off = r * r - (at - x) * (at - x);
    if (off < 0) continue;
    for (const py of [y - Math.sqrt(off), y + Math.sqrt(off)]) if (py >= win.top && py <= win.bottom && onArc(at, py)) return true;
  }
  return false;
}

/**
 * Whether any part of a shape lies in a rectangle, their rims included: the shape itself, not its upright
 * rectangle (a lane that runs askew past a window's corner has no part in it, though its rectangle has).
 */
export function partIn(s: AnyShape, win: Rect): boolean {
  const corners: (readonly [number, number])[] = [[win.left, win.top], [win.right, win.top], [win.left, win.bottom], [win.right, win.bottom]];
  switch (s.kind) {
    case 'circle':
      return fromRect(win, s.x, s.y) <= s.r;
    case 'ring':
      // The outer disc reaches the rectangle, and the rectangle is not wholly in the hole.
      return fromRect(win, s.x, s.y) <= s.rOuter && corners.some(([cx, cy]) => Math.hypot(cx - s.x, cy - s.y) >= s.rInner);
    case 'capsule':
      return stretchFromRect(win, s.x0, s.y0, s.x1, s.y1) <= s.r;
    case 'box': {
      const len = Math.hypot(s.hx, s.hy);
      if (len <= 0) return within(win, s.x, s.y);
      const e = extentOf(s);
      if (e.left > win.right || e.right < win.left || e.top > win.bottom || e.bottom < win.top) return false;
      // The box's own two ways: the rectangle's corners along and across them, against the box's half sides.
      const along = corners.map(([cx, cy]) => ((cx - s.x) * s.hx + (cy - s.y) * s.hy) / len);
      const across = corners.map(([cx, cy]) => ((cx - s.x) * -s.hy + (cy - s.y) * s.hx) / len);
      return Math.min(...along) <= len && Math.max(...along) >= -len && Math.min(...across) <= s.w && Math.max(...across) >= -s.w;
    }
    case 'sector': {
      if (s.halfAngle >= Math.PI) return partIn({ kind: 'ring', x: s.x, y: s.y, rInner: s.rInner, rOuter: s.rOuter }, win);
      // A corner of the rectangle in the sector; or a side of the sector in the rectangle: its two straight
      // sides, its outer arc, its inner arc.
      if (corners.some(([cx, cy]) => holds(s, cx, cy))) return true;
      for (const a of [s.dir - s.halfAngle, s.dir + s.halfAngle]) {
        if (stretchIn(win, s.x + s.rInner * Math.cos(a), s.y + s.rInner * Math.sin(a), s.x + s.rOuter * Math.cos(a), s.y + s.rOuter * Math.sin(a))) return true;
      }
      return arcCrosses(win, s.x, s.y, s.rOuter, s.dir, s.halfAngle) || (s.rInner > 0 && arcCrosses(win, s.x, s.y, s.rInner, s.dir, s.halfAngle));
    }
  }
}

/** The measure's own fineness, no number of the game: a mark's paint is read at the middles of SHARE_GRID by SHARE_GRID cells of its upright rectangle. */
export const SHARE_GRID = 48;

/**
 * The share of a shape's paint that lies out of a window: of the grid's points the shape holds, those the
 * window does not. Nothing for a shape whose rectangle lies whole in the window, the whole for one with no
 * part in it; a shape too thin to hold a point of the grid is hidden whole or not at all, by partIn.
 */
export function hiddenShare(s: AnyShape, win: Rect): number {
  const e = extentOf(s);
  if (outBy(e, win) <= 0) return 0;
  if (!partIn(s, win)) return 1;
  const dx = (e.right - e.left) / SHARE_GRID;
  const dy = (e.bottom - e.top) / SHARE_GRID;
  const half = 1 / (1 + 1);
  let paint = 0;
  let out = 0;
  for (let i = 0; i < SHARE_GRID; i += 1) {
    const x = e.left + (i + half) * dx;
    for (let j = 0; j < SHARE_GRID; j += 1) {
      const y = e.top + (j + half) * dy;
      if (!holds(s, x, y)) continue;
      paint += 1;
      if (!within(win, x, y)) out += 1;
    }
  }
  return paint > 0 ? out / paint : 0;
}

/**
 * How far a round body lies from the floor a hazard's shape hurts, from its rim, in L: 0 or less where the
 * shape reaches it. THE HOLE IS TESTED (the contract's 3C; row O1849: "does this hurt the knight" is asked):
 * a body that lies wholly inside the hole is not reached (shapes.ts, bodyInBox, as touchesHoled reads it),
 * and its gap is its rim's way to the hole's nearest edge, or the whole's own gap where that is more. That
 * is never more than the truth (the band may not lie on that edge), so a strike is never counted farther
 * from him than it passed. A rim on the hole's very edge reads 0: reached by this count, a place of no width.
 */
export function bodyGap(shape: HazardShape, x: number, y: number, r: number): number {
  const whole = gapTo(wholeOf(shape), x, y) - r;
  if (!isHoled(shape) || !bodyInBox(shape.hole, x, y, r)) return whole;
  const box = shape.hole;
  const len = Math.hypot(box.hx, box.hy);
  const along = ((x - box.x) * box.hx + (y - box.y) * box.hy) / len;
  const across = ((y - box.y) * box.hx - (x - box.x) * box.hy) / len;
  return Math.max(whole, Math.min(len - Math.abs(along), box.w - Math.abs(across)) - r);
}

/** How far a point lies from a shape, in L: 0 where the shape holds it. */
export function gapTo(s: AnyShape, x: number, y: number): number {
  switch (s.kind) {
    case 'circle':
      return Math.max(0, Math.hypot(x - s.x, y - s.y) - s.r);
    case 'ring': {
      const d = Math.hypot(x - s.x, y - s.y);
      return Math.max(0, d - s.rOuter, s.rInner - d);
    }
    case 'capsule':
      return Math.max(0, fromStretch(x, y, s.x0, s.y0, s.x1, s.y1) - s.r);
    case 'box': {
      const len = Math.hypot(s.hx, s.hy);
      if (len <= 0) return Math.hypot(x - s.x, y - s.y);
      const along = ((x - s.x) * s.hx + (y - s.y) * s.hy) / len;
      const across = ((x - s.x) * -s.hy + (y - s.y) * s.hx) / len;
      return Math.hypot(Math.max(0, Math.abs(along) - len), Math.max(0, Math.abs(across) - s.w));
    }
    case 'sector': {
      const d = Math.hypot(x - s.x, y - s.y);
      if (s.halfAngle >= Math.PI) return Math.max(0, d - s.rOuter, s.rInner - d);
      if (holds(s, x, y)) return 0;
      // Between its two straight sides the nearest of it is on an arc; else on a straight side.
      if (d > 0 && Math.abs(turnFrom(s.dir, Math.atan2(y - s.y, x - s.x))) <= s.halfAngle) return Math.max(d - s.rOuter, s.rInner - d);
      return Math.min(...[s.dir - s.halfAngle, s.dir + s.halfAngle].map((a) => fromStretch(x, y, s.x + s.rInner * Math.cos(a), s.y + s.rInner * Math.sin(a), s.x + s.rOuter * Math.cos(a), s.y + s.rOuter * Math.sin(a))));
    }
  }
}

/** A whole turn, for a test of the sector. */
export const WHOLE_TURN = TURN;
