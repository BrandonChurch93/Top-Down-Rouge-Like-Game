// The gold cue of an elite that comes on (kinds.ts, RING_COMING; model.ts, the item's second place) stands on
// THE PLAN'S BORDER: the lead's ruling of Dec 9, 2026, 4:55 AM MT, on the marks' painter's sheet of the built
// page, where the outer head of the cue met the edge he came through with no pixel to spare:
// "the second place is held inside the plan's rectangle at every edge AND inside what my rulings of 2:52 and
// 3:31 AM hold; at each edge the inner of the two. So ALONG his way the place lies on the plan's border and no
// more on the view's own edge ... ACROSS his way nothing is loosened ... The rectangle is the one the other
// markers stand on: src/ui/edge-marker.ts hudSafe ... copy no figure; the chest's marker and the gold cue must
// stand on one border."
// The plan: game-plan/BALANCE-feel.md l.405, the HUD-safe edge-marker boundary.
// So the border asked here is `hudSafe` of the view itself, the other markers' own read: no inset is typed.
// The state is the scene's demo state with an elite put by hand at the middle of an edge. Every length is a
// share of the border's own inset or of his radius, and no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, RING_COMING, asWorldItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { rowOf } from '../../../src/scenes/level/table';
import { hudSafe } from '../../../src/ui/edge-marker';
import { coming as marksComing } from '../../../src/world/marks/paint';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';
import type { Part } from './run';

/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
/** The four windows the ruling names: the three of Phase 1 and the phone held sideways (config/showcase.json). */
const WINDOWS = [...PHASE_1_WINDOWS, 'phoneSideways'] as const;
/** A strip and a zoom to try, as coming.test.ts tries them: shares of the test's own; 0: no strip. */
const STRIP_SHARE = 0.125;
const ZOOMS = [0, 1, 1.5] as const;
/** How far inside the edge he comes through he stands, in shares of the border's inset there: short of the border. */
const SHORT = [0, 0.5] as const;
/** And past it. */
const PAST = [1.5, 2] as const;

const EDGES = ['left', 'right', 'up', 'down'] as const;
type Edge = (typeof EDGES)[number];
/** The way into the view through each edge. */
const INTO: Record<Edge, { dx: number; dy: number }> = { left: { dx: 1, dy: 0 }, right: { dx: -1, dy: 0 }, up: { dx: 0, dy: 1 }, down: { dx: 0, dy: -1 } };

/** The field a player sees: the view, less the top strip the rules hold. */
interface Box { left: number; right: number; top: number; bottom: number }
function fieldOf(state: State): Box {
  const v = state.view;
  return { left: v.x - v.w / 2, right: v.x + v.w / 2, top: v.y - v.h / 2 + v.base.hudTop * v.zoom, bottom: v.y + v.h / 2 };
}
/** How far inside the field's edge `edge` a rectangle's same edge lies. */
const insetOf = (field: Box, inner: Box, edge: Edge): number => (edge === 'left' ? inner.left - field.left : edge === 'right' ? field.right - inner.right : edge === 'up' ? inner.top - field.top : field.bottom - inner.bottom);

/** The window the pictures are drawn into, in points; null: a list drawn for no screen. */
type Screen = { width: number; height: number } | null;
/** One point of the screen in L as the view sums it (src/scenes/level/view.ts, lay: the larger scale holds); 0 for no screen. */
const pointLOf = (state: State, screen: Screen): number => (screen === null ? 0 : 1 / Math.max(screen.width / state.view.w, screen.height / state.view.h));

/** The window at 1.00x with a strip, and a zoom that stands (coming.test.ts, the strip's case). */
function withStrip(state: State, zoom: number): void {
  const base = state.view.base;
  base.hudTop = base.h * STRIP_SHARE;
  state.view.zoom = zoom;
  state.view.w = base.w * zoom;
  state.view.h = base.h * zoom;
}

/**
 * Put a body at the middle of an edge across his way and `inL` inside that edge of the field along it (under
 * 0: outside), not yet on screen by the rules.
 */
function putAt(state: State, e: Enemy, edge: Edge, inL: number): void {
  const v = state.view;
  const f = fieldOf(state);
  const x = edge === 'left' ? f.left + inL : edge === 'right' ? f.right - inL : v.x;
  const y = edge === 'up' ? f.top + inL : edge === 'down' ? f.bottom - inL : (f.top + f.bottom) / 2;
  e.pos = { x, y };
  e.prev = { x, y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
}
/** As far outside the view's own edge as the rules bring one on (src/sim/director/index.ts: the spawn margin and his radius). */
function putOut(state: State, e: Enemy, edge: Edge): void {
  const strip = edge === 'up' ? state.view.base.hudTop * state.view.zoom : 0;
  putAt(state, e, edge, -(settingNumber('spawn_ring_margin_L') + e.radius + strip));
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

/** Every case of the test: a window, its screen or none, a strip or none, a form and an edge. */
function eachEdge(run: (said: string, state: () => State, form: string, edge: Edge, screen: Screen) => void): void {
  for (const n of WINDOWS) {
    for (const screen of [null, windowPx(n)]) {
      for (const zoom of ZOOMS) {
        for (const form of ELITE_FORMS) {
          for (const edge of EDGES) {
            const fresh = (): State => {
              const state = demoScene(aspectOf(n)).state;
              if (zoom > 0) withStrip(state, zoom);
              return state;
            };
            run(`window ${n}, ${screen === null ? 'no screen' : 'its screen'}, ${zoom > 0 ? `a strip at x${zoom}` : 'no strip'}, ${form}, through ${edge}`, fresh, form, edge, screen);
          }
        }
      }
    }
  }
}

describe('the gold cue of an elite coming on stands on the plan\'s border, the one the other markers stand on', () => {
  it('RED CONTROL: the border lies inside the field at every edge, in every window, and under the strip by the same as under a top with no strip', () => {
    for (const n of WINDOWS) {
      const bare = demoScene(aspectOf(n)).state;
      const under = insetOf(fieldOf(bare), hudSafe(bare.view), 'up');
      for (const zoom of ZOOMS) {
        const state = demoScene(aspectOf(n)).state;
        if (zoom > 0) withStrip(state, zoom);
        const f = fieldOf(state);
        const s = hudSafe(state.view);
        for (const edge of EDGES) expect(insetOf(f, s, edge), `${n} x${zoom} ${edge}`).toBeGreaterThan(0);
        expect(insetOf(f, s, 'up'), `${n} x${zoom}`).toBeCloseTo(under, 12);
      }
    }
  });

  it('one who is outside an edge: the second place lies on the plan\'s border along his way, at his own place across it', () => {
    let asked = 0;
    eachEdge((said, fresh, form, edge, screen) => {
      const state = fresh();
      const e = eliteOf(state, form);
      putOut(state, e, edge);
      const cue = cueOf(state, screen);
      const s = hudSafe(state.view);
      expect([cue.x, cue.y], said).toEqual([e.pos.x, e.pos.y]);
      expect(Math.cos(cue.angle), said).toBeCloseTo(INTO[edge].dx, 12);
      expect(Math.sin(cue.angle), said).toBeCloseTo(INTO[edge].dy, 12);
      const want = edge === 'left' ? [s.left, e.pos.y] : edge === 'right' ? [s.right, e.pos.y] : edge === 'up' ? [e.pos.x, s.top] : [e.pos.x, s.bottom];
      expect([cue.x2, cue.y2], said).toEqual(want);
      asked++;
    });
    expect(asked).toBe(WINDOWS.length * 2 * ZOOMS.length * ELITE_FORMS.length * EDGES.length);
  });

  it('one who is inside the edge and short of the border is held on the border still; past it the second place is his own', () => {
    eachEdge((said, fresh, form, edge, screen) => {
      for (const share of [...SHORT, ...PAST]) {
        const state = fresh();
        const e = eliteOf(state, form);
        const s = hudSafe(state.view);
        putAt(state, e, edge, insetOf(fieldOf(state), s, edge) * share);
        const cue = cueOf(state, screen);
        const at = `${said}, ${share} of the border's inset in`;
        const onBorder = edge === 'left' ? [s.left, e.pos.y] : edge === 'right' ? [s.right, e.pos.y] : edge === 'up' ? [e.pos.x, s.top] : [e.pos.x, s.bottom];
        expect([cue.x2, cue.y2], at).toEqual(PAST.includes(share as (typeof PAST)[number]) ? [e.pos.x, e.pos.y] : onBorder);
      }
    });
  });

  it('the stand-in\'s points and the marks\' painter\'s heads of such a cue stand whole inside the view and under the strip\'s edge', () => {
    let heads = 0;
    eachEdge((said, fresh, form, edge, screen) => {
      for (const share of [null, ...SHORT, ...PAST]) {
        const state = fresh();
        const e = eliteOf(state, form);
        const f = fieldOf(state);
        if (share === null) putOut(state, e, edge);
        else putAt(state, e, edge, insetOf(f, hudSafe(state.view), edge) * share);
        const cue = cueOf(state, screen);
        const where = `${said}, ${share === null ? 'outside' : `${share} of the border's inset in`}`;
        const points = standIn(cue);
        expect(points.length, where).toBeGreaterThan(1);
        for (const p of points) expect(Math.min(p.x - f.left, f.right - p.x, p.y - f.top, f.bottom - p.y), `${where}: a point at ${p.x}, ${p.y} of size ${p.sx}`).toBeGreaterThanOrEqual(p.sx - SLACK);
        const laid = painted(cue, pointLOf(state, screen));
        expect(laid.length, where).toBeGreaterThan(0);
        for (const p of laid) {
          const at = `${where}: a ${p.shape} at ${p.x}, ${p.y}, ${p.sx} by ${p.sy} turned ${p.rot}`;
          expect(p.shape, at).toBe('box');
          expect(Math.min(p.x - reachX(p) - f.left, f.right - p.x - reachX(p)), at).toBeGreaterThanOrEqual(-SLACK);
          expect(Math.min(p.y - reachY(p) - f.top, f.bottom - p.y - reachY(p)), at).toBeGreaterThanOrEqual(-SLACK);
          heads++;
        }
      }
    });
    expect(heads).toBeGreaterThan(0);
  });
});
