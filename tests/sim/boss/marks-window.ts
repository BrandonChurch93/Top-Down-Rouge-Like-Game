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
 */
import { NEUTRAL_MARK_KINDS } from '../../../src/sim/index';
import type { AnyShape, Hazard, State } from '../../../src/sim/index';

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

/** The warning mark a hazard shows on this tick of its tell; null where it shows none. */
export function warningMark(h: Hazard, tick: number): AnyShape | null {
  if (h.phase !== 'tell') return null;
  const m = h.mark;
  if (m === undefined) return h.shape;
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

/** A whole turn, for a test of the sector. */
export const WHOLE_TURN = TURN;
