// The gold cue of an elite that comes on at a CORNER of the view (kinds.ts, RING_COMING; model.ts, the
// item's second place): the lead's ruling of Dec 9, 2026, 2:52 AM MT, on the still of the built page where
// the cue of an elite who came up through the lower edge beside the left one stood half out through the
// left edge: "A cue that says an elite is coming must stand whole in the view ... the place of the cue
// across the line he comes on is held to the view as its place along that line is, so that the whole cue
// stands inside the side edge."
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
import { coming as marksComing } from '../../../src/world/marks/paint';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';
import type { Part } from './run';

/** The slack of a sum of floats, no number of the game. */
const SLACK = 1e-9;
/** How far inside the corner he stands across his way, in his own radii: on the side edge, and within his body's reach of it. */
const NEAR = [0, 0.25, 0.5, 0.75] as const;
/** And clear of it by his body's reach and more: there nothing is moved. */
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

/**
 * Put a body outside one edge, as far as the rules bring one on (src/sim/director/index.ts: the spawn margin
 * and his radius), `share` of his radius inside the end `end` of that edge across his way; not yet on screen.
 */
function putAtCorner(state: State, e: Enemy, edge: Edge, end: number, share: number): void {
  const v = state.view;
  const b = boxOf(state);
  const out = settingNumber('spawn_ring_margin_L') + e.radius;
  const level = edge === 'up' || edge === 'down';
  const x = level ? (end < 0 ? b.left + e.radius * share : b.right - e.radius * share) : edge === 'left' ? v.x - v.w / 2 - out : v.x + v.w / 2 + out;
  const y = level ? (edge === 'up' ? v.y - v.h / 2 - out : v.y + v.h / 2 + out) : end < 0 ? b.top + e.radius * share : b.bottom - e.radius * share;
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
function cueOf(state: State): DrawItem {
  const model = new SceneModel();
  model.tick(state, []);
  const got = copy(model.list(state, 0).filter((o) => o.kind === 'ring' && o.look === RING_COMING));
  expect(got.length).toBe(1);
  return got[0]!;
}
const standIn = (it: DrawItem): Part[] => { const rec = recorder(); rowOf(it.kind).parts(it, rec.sink); return rec.parts; };
const painted = (it: DrawItem): Part[] => { const rec = recorder(); marksComing(asWorldItem(it), rec.sink); return rec.parts; };
/** How far a laid part reaches to each side of its middle along the axis across the way `into`: a box turned by `rot`. */
const across = (p: Part, into: { dx: number; dy: number }): number => {
  const c = Math.abs(Math.cos(p.rot));
  const s = Math.abs(Math.sin(p.rot));
  return into.dx === 0 ? (c * p.sx + s * p.sy) / 2 : (s * p.sx + c * p.sy) / 2;
};
/**
 * How far the marks' painter's heads of a cue reach across his way toward the end `end` of the edge, from
 * the place the painter lays them from today (the item's own place). Less than 0: the whole of them lies to
 * the other side of that place.
 */
function paintedReach(cue: DrawItem, into: { dx: number; dy: number }, end: number): number {
  const parts = painted(cue);
  expect(parts.length).toBeGreaterThan(0);
  return Math.max(...parts.map((p) => (into.dx === 0 ? p.x - cue.x : p.y - cue.y) * end + across(p, into)));
}

/** Every case of the test: a window, a strip or none, a form, an edge and one of its ends. */
function eachCorner(run: (said: string, state: () => State, form: string, edge: Edge, end: number) => void): void {
  for (const n of PHASE_1_WINDOWS) {
    for (const zoom of [0, ...ZOOMS]) {
      for (const form of ELITE_FORMS) {
        for (const edge of EDGES) {
          for (const end of ENDS) {
            const fresh = (): State => {
              const state = demoScene(aspectOf(n)).state;
              if (zoom > 0) withStrip(state, zoom);
              return state;
            };
            run(`window ${n}, ${zoom > 0 ? `a strip at x${zoom}` : 'no strip'}, ${form}, through ${edge}, end ${end}`, fresh, form, edge, end);
          }
        }
      }
    }
  }
}

describe('the gold cue of an elite coming on at a corner of the view', () => {
  it('RED CONTROL: clear of the corner by his body\'s reach or more, the second place across his way is his own, and along it the edge he comes through', () => {
    eachCorner((said, fresh, form, edge, end) => {
      for (const share of CLEAR) {
        const state = fresh();
        const e = eliteOf(state, form);
        putAtCorner(state, e, edge, end, share);
        const cue = cueOf(state);
        const b = boxOf(state);
        expect([cue.x, cue.y], said).toEqual([e.pos.x, e.pos.y]);
        const want = edge === 'left' ? [b.left, e.pos.y] : edge === 'right' ? [b.right, e.pos.y] : edge === 'up' ? [e.pos.x, b.top] : [e.pos.x, b.bottom];
        expect([cue.x2, cue.y2], `${said}, ${share} radii in`).toEqual(want);
      }
    });
  });

  it('nearer the corner than his body reaches, his own place and his way stand, the second place stays on the edge he comes through, and across his way it lies inside the side edge', () => {
    eachCorner((said, fresh, form, edge, end) => {
      for (const share of NEAR) {
        const state = fresh();
        const e = eliteOf(state, form);
        putAtCorner(state, e, edge, end, share);
        const cue = cueOf(state);
        const b = boxOf(state);
        const into = INTO[edge];
        const at = `${said}, ${share} radii in`;
        expect([cue.x, cue.y], at).toEqual([e.pos.x, e.pos.y]);
        expect(Math.cos(cue.angle), at).toBeCloseTo(into.dx, 12);
        expect(Math.sin(cue.angle), at).toBeCloseTo(into.dy, 12);
        // Along his way: on the edge he comes through, as before.
        if (into.dx !== 0) expect(cue.x2, at).toBe(edge === 'left' ? b.left : b.right);
        else expect(cue.y2, at).toBe(edge === 'up' ? b.top : b.bottom);
        // Across it: moved off his own place, toward the middle of the view, and no farther than his body reaches.
        const own = into.dx !== 0 ? e.pos.y : e.pos.x;
        const held = into.dx !== 0 ? cue.y2 : cue.x2;
        expect((held - own) * -end, at).toBeGreaterThan(0);
        expect(Math.abs(held - own), at).toBeLessThanOrEqual(e.radius + SLACK);
      }
    });
  });

  it('the stand-in\'s points of such a cue lie whole inside the view and under the strip: each by its own size at the least', () => {
    eachCorner((said, fresh, form, edge, end) => {
      for (const share of [...NEAR, ...CLEAR]) {
        const state = fresh();
        const e = eliteOf(state, form);
        putAtCorner(state, e, edge, end, share);
        const cue = cueOf(state);
        const b = boxOf(state);
        const laid = standIn(cue);
        expect(laid.length, said).toBeGreaterThan(1);
        for (const p of laid) expect(inside(b, p.x, p.y), `${said}, ${share} radii in: a point at ${p.x}, ${p.y} of size ${p.sx}`).toBeGreaterThanOrEqual(p.sx - SLACK);
      }
    });
  });

  // The marks' painter lays his heads over the middle of the body he paints, which stands on the elite's
  // point: above the item's place by half that body where the way is level (src/world/marks/paint.ts,
  // heads). So at the UPPER end of a side edge his heads reach farther up than any length the scene knows,
  // and the lead's order of Dec 9, 2026, 2:52 AM MT leaves that corner as it is ("If a coming at an upper
  // corner would lay the cue under the top interface, say so in your mail and do not cure that part
  // without my word"): it is not asked here. The other six corners are.
  it('the second place lies inside the side edge by as much as the marks\' painter\'s heads reach toward it, so heads laid from it stand whole in the view', () => {
    let asked = 0;
    eachCorner((said, fresh, form, edge, end) => {
      const into = INTO[edge];
      if (into.dx !== 0 && end < 0) return;
      for (const share of NEAR) {
        const state = fresh();
        const e = eliteOf(state, form);
        putAtCorner(state, e, edge, end, share);
        const cue = cueOf(state);
        const b = boxOf(state);
        const room = into.dx !== 0 ? (end < 0 ? cue.y2 - b.top : b.bottom - cue.y2) : end < 0 ? cue.x2 - b.left : b.right - cue.x2;
        const reach = paintedReach(cue, into, end);
        expect(Number.isFinite(reach), said).toBe(true);
        expect(room, `${said}, ${share} radii in: the heads reach ${reach} toward the side edge`).toBeGreaterThanOrEqual(reach - SLACK);
        asked++;
      }
    });
    expect(asked).toBeGreaterThan(0);
  });
});
