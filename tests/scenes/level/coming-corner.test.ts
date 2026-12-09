// The gold cue of an elite that comes on at a CORNER of the view (kinds.ts, RING_COMING; model.ts, the
// item's second place): the lead's ruling of Dec 9, 2026, 2:52 AM MT, on the still of the built page where
// the cue of an elite who came up through the lower edge beside the left one stood half out through the
// left edge: "A cue that says an elite is coming must stand whole in the view ... the place of the cue
// across the line he comes on is held to the view as its place along that line is, so that the whole cue
// stands inside the side edge."
// And his ruling of 3:31 AM MT for the two upper corners (one who comes through a side edge beside the top):
// "the whole cue stands under the strip's edge ... the place is held under the top by the whole of what the
// painter's cue reaches up from it (his lift and his heads' reach), not by his radius; at the foot his radius
// stands. THAT REACH IS THE PAINTER'S NUMBER ... you take it from him ... and copy no figure of his": the
// marks' painter's read `comingTopL` (src/world/marks/paint.ts), asked here as the model asks it.
// And his ruling of 4:55 AM MT (game-plan/BALANCE-feel.md l.405, the HUD-safe edge-marker boundary): "the
// second place is held inside the plan's rectangle at every edge AND inside what my rulings of 2:52 and 3:31
// AM hold; at each edge the inner of the two ... ALONG his way the place lies on the plan's border ... ACROSS
// his way nothing is loosened ... where the plan's inset is the greater, it holds." The border asked here is
// the other markers' own read (src/ui/edge-marker.ts, hudSafe): no inset is typed.
// The state is the scene's demo state with an elite put outside an edge by hand, as far out as the rules
// bring one on. Every length is his own radius times a share of the test's, and no number of the game is
// typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, asWorldItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { rowOf } from '../../../src/scenes/level/table';
import { hudSafe } from '../../../src/ui/edge-marker';
import { comingTopL, coming as marksComing } from '../../../src/world/marks/paint';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';
import type { Part } from './run';

/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
/** How far inside the corner he stands across his way, in shares of the hold of that corner (holdOf): on the side edge, and within the hold of it. */
const NEAR = [0, 0.25, 0.5, 0.75] as const;
/** And clear of it by the hold and more: there nothing is moved. */
const CLEAR = [1, 2] as const;
/** A strip and a zoom to try, as coming.test.ts tries them: shares of the test's own. */
const STRIP_SHARE = 0.125;
const ZOOMS = [1, 1.5] as const;

const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
/** The way into the view through each edge. */
const INTO: Record<Edge, { dx: number; dy: number }> = { left: { dx: 1, dy: 0 }, right: { dx: -1, dy: 0 }, up: { dx: 0, dy: 1 }, down: { dx: 0, dy: -1 } };
/** The two ends of an edge: toward the lesser and the greater of the place across his way. */
const ENDS = [-1, 1] as const;

/** The rectangle a cue is held to: the view, less the top strip the rules hold. */
interface Box { left: number; right: number; top: number; bottom: number }
function boxOf(state: State): Box {
  const v = state.view;
  return { left: v.x - v.w / 2, right: v.x + v.w / 2, top: v.y - v.h / 2 + v.base.hudTop * v.zoom, bottom: v.y + v.h / 2 };
}
/** How far inside the nearest edge of the box a place lies (less than 0: outside). */
const inside = (b: Box, x: number, y: number): number => Math.min(x - b.left, b.right - x, y - b.top, b.bottom - y);

/** One point of the screen in L as the view sums it (src/scenes/level/view.ts, lay: the larger scale holds); 0 for no screen. */
function pointLOf(state: State, screen: Screen): number {
  return screen === null ? 0 : 1 / Math.max(screen.width / state.view.w, screen.height / state.view.h);
}
/** The window the pictures are drawn into, in points; null: a list drawn for no screen. */
type Screen = { width: number; height: number } | null;

/**
 * The hold of a corner: how far inside the end `end` of the edge he comes through the second place is held
 * across his way. Beside the top, for one who comes through a side edge: the whole of what the marks'
 * painter's cue reaches up from the place it is laid from (his read, asked with the picture's point), and
 * his radius at the least. At every other corner: his radius. And at every corner the plan's border where it
 * lies farther in (the inner of the two).
 */
function holdOf(state: State, e: Enemy, edge: Edge, end: number, screen: Screen): number {
  const b = boxOf(state);
  const s = hudSafe(state.view);
  const sideways = INTO[edge].dx !== 0;
  const plan = sideways ? (end < 0 ? s.top - b.top : b.bottom - s.bottom) : end < 0 ? s.left - b.left : b.right - s.right;
  const upper = sideways && end < 0;
  return Math.max(plan, e.radius, upper ? comingTopL(e.radius, pointLOf(state, screen)) : 0);
}

/**
 * Put a body outside one edge, as far as the rules bring one on (src/sim/director/index.ts: the spawn margin
 * and his radius), `inL` inside the end `end` of that edge across his way; not yet on screen.
 */
function putAtCorner(state: State, e: Enemy, edge: Edge, end: number, inL: number): void {
  const v = state.view;
  const b = boxOf(state);
  const out = settingNumber('spawn_ring_margin_L') + e.radius;
  const level = edge === 'up' || edge === 'down';
  const x = level ? (end < 0 ? b.left + inL : b.right - inL) : edge === 'left' ? v.x - v.w / 2 - out : v.x + v.w / 2 + out;
  const y = level ? (edge === 'up' ? v.y - v.h / 2 - out : v.y + v.h / 2 + out) : end < 0 ? b.top + inL : b.bottom - inL;
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
}

/** The window at 1.00x with a strip, and a zoom that stands (coming.test.ts, the strip's case). */
function withStrip(state: State, zoom: number): void {
  const base = state.view.base;
  base.hudTop = base.h * STRIP_SHARE;
  state.view.zoom = zoom;
  state.view.w = base.w * zoom;
  state.view.h = base.h * zoom;
}

const eliteOf = (state: State, form: string): Enemy => state.enemies.find((o) => o.form === form)!;
function cueOf(state: State, screen: Screen): DrawItem {
  const model = new SceneModel();
  if (screen !== null) model.setScreen(screen.width, screen.height);
  model.tick(state, []);
  const got = copy(model.list(state, 0).filter((o) => o.kind === 'ring' && o.look === RING_COMING));
  expect(got.length).toBe(1);
  return got[0]!;
}
const standIn = (it: DrawItem): Part[] => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };
const painted = (it: DrawItem, pointL: number): Part[] => { const rec = recorder(); marksComing(asWorldItem(it), { ...rec.sink, pointL }); return rec.parts; };
/** How far a laid box turned by `rot` reaches to each side of its middle, level and upright. */
const reachX = (p: Part): number => (Math.abs(Math.cos(p.rot)) * p.sx + Math.abs(Math.sin(p.rot)) * p.sy) / 2;
const reachY = (p: Part): number => (Math.abs(Math.sin(p.rot)) * p.sx + Math.abs(Math.cos(p.rot)) * p.sy) / 2;

/** Every case of the test: a window, its screen or none, a strip or none, a form, an edge and one of its ends. */
function eachCorner(run: (said: string, state: () => State, form: string, edge: Edge, end: number, screen: Screen) => void): void {
  for (const n of PHASE_1_WINDOWS) {
    for (const screen of [null, windowPx(n)]) {
      for (const zoom of [0, ...ZOOMS]) {
        for (const form of ELITE_FORMS) {
          for (const edge of EDGES) {
            for (const end of ENDS) {
              const fresh = (): State => {
                const state = demoScene(aspectOf(n)).state;
                if (zoom > 0) withStrip(state, zoom);
                return state;
              };
              run(`window ${n}, ${screen === null ? 'no screen' : 'its screen'}, ${zoom > 0 ? `a strip at x${zoom}` : 'no strip'}, ${form}, through ${edge}, end ${end}`, fresh, form, edge, end, screen);
            }
          }
        }
      }
    }
  }
}

describe('the gold cue of an elite coming on at a corner of the view', () => {
  it('RED CONTROL: clear of the corner by its hold or more, the second place across his way is his own, and along it the plan\'s border', () => {
    eachCorner((said, fresh, form, edge, end, screen) => {
      for (const share of CLEAR) {
        const state = fresh();
        const e = eliteOf(state, form);
        putAtCorner(state, e, edge, end, holdOf(state, e, edge, end, screen) * share);
        const cue = cueOf(state, screen);
        const s = hudSafe(state.view);
        expect([cue.x, cue.y], said).toEqual([e.pos.x, e.pos.y]);
        const want = edge === 'left' ? [s.left, e.pos.y] : edge === 'right' ? [s.right, e.pos.y] : edge === 'up' ? [e.pos.x, s.top] : [e.pos.x, s.bottom];
        expect([cue.x2, cue.y2], `${said}, ${share} holds in`).toEqual(want);
      }
    });
  });

  it('nearer the corner than its hold, his own place and his way stand, the second place stays on the plan\'s border along his way, and across his way it lies inside the side edge', () => {
    eachCorner((said, fresh, form, edge, end, screen) => {
      for (const share of NEAR) {
        const state = fresh();
        const e = eliteOf(state, form);
        const hold = holdOf(state, e, edge, end, screen);
        putAtCorner(state, e, edge, end, hold * share);
        const cue = cueOf(state, screen);
        const s = hudSafe(state.view);
        const into = INTO[edge];
        const at = `${said}, ${share} holds in`;
        expect([cue.x, cue.y], at).toEqual([e.pos.x, e.pos.y]);
        expect(Math.cos(cue.angle), at).toBeCloseTo(into.dx, 12);
        expect(Math.sin(cue.angle), at).toBeCloseTo(into.dy, 12);
        // Along his way: on the plan's border inside the edge he comes through.
        if (into.dx !== 0) expect(cue.x2, at).toBe(edge === 'left' ? s.left : s.right);
        else expect(cue.y2, at).toBe(edge === 'up' ? s.top : s.bottom);
        // Across it: moved off his own place, toward the middle of the view, and no farther than the hold.
        const own = into.dx !== 0 ? e.pos.y : e.pos.x;
        const held = into.dx !== 0 ? cue.y2 : cue.x2;
        expect((held - own) * -end, at).toBeGreaterThan(0);
        expect(Math.abs(held - own), at).toBeLessThanOrEqual(hold + SLACK);
      }
    });
  });

  it('the stand-in\'s points of such a cue lie whole inside the view and under the strip: each by its own size at the least', () => {
    eachCorner((said, fresh, form, edge, end, screen) => {
      for (const share of [...NEAR, ...CLEAR]) {
        const state = fresh();
        const e = eliteOf(state, form);
        putAtCorner(state, e, edge, end, holdOf(state, e, edge, end, screen) * share);
        const cue = cueOf(state, screen);
        const b = boxOf(state);
        const laid = standIn(cue);
        expect(laid.length, said).toBeGreaterThan(1);
        for (const p of laid) expect(inside(b, p.x, p.y), `${said}, ${share} holds in: a point at ${p.x}, ${p.y} of size ${p.sx}`).toBeGreaterThanOrEqual(p.sx - SLACK);
      }
    });
  });

  // The marks' painter lays his heads from the second place, over it by his lift where the way is level
  // (src/world/marks/paint.ts, heads; his e2d2ee5f). All eight corners are asked: at the two upper ones the
  // scene holds the second place under the strip's edge by his own read (holdOf).
  it('the marks\' painter\'s heads of such a cue stand whole inside the view and under the strip, at all eight corners', () => {
    let asked = 0;
    let upper = 0;
    eachCorner((said, fresh, form, edge, end, screen) => {
      for (const share of [...NEAR, ...CLEAR]) {
        const state = fresh();
        const e = eliteOf(state, form);
        putAtCorner(state, e, edge, end, holdOf(state, e, edge, end, screen) * share);
        const cue = cueOf(state, screen);
        const b = boxOf(state);
        const laid = painted(cue, pointLOf(state, screen));
        expect(laid.length, said).toBeGreaterThan(0);
        for (const p of laid) {
          const at = `${said}, ${share} holds in: a ${p.shape} at ${p.x}, ${p.y}, ${p.sx} by ${p.sy} turned ${p.rot}`;
          expect(p.shape, at).toBe('box');
          expect(Math.min(p.x - reachX(p) - b.left, b.right - p.x - reachX(p)), at).toBeGreaterThanOrEqual(-SLACK);
          expect(Math.min(p.y - reachY(p) - b.top, b.bottom - p.y - reachY(p)), at).toBeGreaterThanOrEqual(-SLACK);
        }
        asked++;
        if (INTO[edge].dx !== 0 && end < 0) upper++;
      }
    });
    expect(upper).toBeGreaterThan(0);
    expect(asked).toBeGreaterThan(upper);
  });
});
