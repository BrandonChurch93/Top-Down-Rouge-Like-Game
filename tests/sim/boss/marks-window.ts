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

/** A whole turn, for a test of the sector. */
export const WHOLE_TURN = TURN;
