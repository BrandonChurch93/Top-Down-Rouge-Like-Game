// The walls of a walled map, drawn from the legal ground the state holds (the lead's order of Dec 3, 2026,
// 10:42 PM MT, point 4: "the walls drawn from state.field.bounds as a stand-in (a Long solid along each
// bound, drawn outside the inner face), red first, no camera change, registered as a stand-in. When the
// field lays walls as solids your WALL_SOLID row takes over"). The plan: game-plan/BALANCE-feel.md l.175
// ("the camera clamps so the outer wall stops at camera_wall_overscan_L inside the screen edge. The player
// always sees the stone parapet clearly and never sees empty void beyond the wall"), l.304 and l.306 (the
// two walled shapes). Every expected number is read from the data or from the state; none is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { solidCapsule } from '../../../src/sim/contract/index';
import type { Bounds, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MAP_GATE, MAP_WALL, mapWallDepthL, shakeNumbers } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { rowOf } from '../../../src/scenes/level/table';
import { lookFor } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** How far past a wall's inner face the camera shows at the most (BALANCE-feel.md l.175). */
const PAST = settingNumber('camera_wall_overscan_L');
/** The two walled shapes' legal ground about the start, as the field writes it (src/sim/field/maps.ts, boundsOf; l.304, l.306). */
const COURT = settingNumber('courtyard_size_L') / 2;
const BRIDGE = settingNumber('bridge_width_L') / 2;
const courtyard = (): Bounds => ({ x0: -COURT, y0: -COURT, x1: COURT, y1: COURT });
const bridge = (): Bounds => ({ x0: null, y0: -BRIDGE, x1: null, y1: BRIDGE });

/** The demo state with the legal ground given and the view put by its middle. */
function scene(bounds: Bounds | null, at: (v: State['view']) => { x: number; y: number }): { state: State; walls: DrawItem[]; list: DrawItem[] } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  if (bounds) state.field.bounds = bounds;
  else delete state.field.bounds;
  const to = at(state.view);
  state.view.x = to.x;
  state.view.y = to.y;
  const view = structuredClone(state.view);
  const model = new SceneModel();
  model.tick(state, dev.events);
  const list = copy(model.list(state, 0));
  // No camera change: the view is the rules' as it was.
  expect(state.view).toEqual(view);
  return { state, list, walls: list.filter((it) => it.kind === 'solid' && it.look === MAP_WALL) };
}

/** True where a place lies in the straight part of a wall's item (its box: the round ends are no part of it). */
function inBox(it: DrawItem, x: number, y: number): boolean {
  const len = Math.hypot(it.x2, it.y2);
  const ux = it.x2 / len;
  const uy = it.y2 / len;
  const along = (x - it.x) * ux + (y - it.y) * uy;
  const across = (x - it.x) * -uy + (y - it.y) * ux;
  return Math.abs(along) <= len && Math.abs(across) <= it.size;
}
/** How far a place is from a wall's item, its round ends counted: under zero inside it. */
function gap(it: DrawItem, x: number, y: number): number {
  const len = Math.hypot(it.x2, it.y2);
  const ux = it.x2 / len;
  const uy = it.y2 / len;
  const along = Math.max(-len, Math.min(len, (x - it.x) * ux + (y - it.y) * uy));
  return Math.hypot(x - (it.x + ux * along), y - (it.y + uy * along)) - it.size;
}
const inside = (b: Bounds, x: number, y: number): boolean =>
  (b.x0 === null || x >= b.x0) && (b.x1 === null || x <= b.x1) && (b.y0 === null || y >= b.y0) && (b.y1 === null || y <= b.y1);

/**
 * Every place the view shows, on a grid: one on the legal ground lies in no wall; one off it lies in the
 * straight part of a wall. Gives how many places of each sort were asked.
 */
function everyPlaceShown(state: State, walls: readonly DrawItem[]): { on: number; off: number } {
  const b = state.field.bounds!;
  const v = state.view;
  const steps = PHASE_1_WINDOWS.length * PHASE_1_WINDOWS.length * PHASE_1_WINDOWS.length;
  let on = 0;
  let off = 0;
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j <= steps; j++) {
      const x = v.x - v.w / 2 + (v.w * i) / steps;
      const y = v.y - v.h / 2 + (v.h * j) / steps;
      if (inside(b, x, y)) {
        on++;
        for (const w of walls) expect(gap(w, x, y), `(${x}, ${y}) on the legal ground lies in the wall ${w.id}`).toBeGreaterThanOrEqual(-1e-9);
      } else {
        off++;
        expect(walls.some((w) => inBox(w, x, y)), `(${x}, ${y}) past a wall's face is in no wall`).toBe(true);
      }
    }
  }
  return { on, off };
}

describe('the walls of a walled map, from the legal ground of the state (a stand-in)', () => {
  it('names the wall\'s look as the contract\'s class and its depth as what the camera shows past the face', () => {
    expect(MAP_WALL).toBe('wall');
    expect(PAST).toBeGreaterThan(0);
    // As deep as a shake at the camera's hold can show, in every window of Phase 1: the stretch the camera
    // shows at rest, and the most a shake moves the picture (its move, and its roll about the middle, which
    // sweeps no more than its angle times the way to a corner).
    const shake = shakeNumbers();
    for (const n of PHASE_1_WINDOWS) {
      const v = demoScene(aspectOf(n)).state.view;
      const most = shake.traumaMax * (shake.maxL + shake.maxRad * (v.w / 2 + v.h / 2));
      expect(most).toBeGreaterThan(0);
      expect(mapWallDepthL()).toBeGreaterThanOrEqual(PAST + most);
    }
  });

  it('lists none on an open field, and none on a walled one where the view meets no wall', () => {
    expect(scene(null, (v) => ({ x: v.x, y: v.y })).walls).toEqual([]);
    const mid = scene(courtyard(), () => ({ x: 0, y: 0 }));
    expect(mid.state.view.w / 2).toBeLessThan(COURT);
    expect(mid.state.view.h / 2).toBeLessThan(COURT);
    expect(mid.walls).toEqual([]);
  });

  it('a Walled Courtyard, the view held in each corner as the camera\'s hold leaves it: the two walls it meets, outside their faces, with no void and no legal ground under them', () => {
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        // The camera's hold at a wall: the view's edge the overscan past the face (l.175).
        const { state, walls, list } = scene(courtyard(), (v) => ({ x: sx * (COURT + PAST - v.w / 2), y: sy * (COURT + PAST - v.h / 2) }));
        expect(state.view.w).toBeLessThan(COURT + COURT);
        expect(state.view.h).toBeLessThan(COURT + COURT);
        expect(walls.length).toBe(2);
        for (const w of walls) {
          // As deep as the scene's own word; a Long solid's item: a middle, a half spine, a radius.
          expect(w.size + w.size).toBeCloseTo(mapWallDepthL(), 12);
          expect(Math.hypot(w.x2, w.y2)).toBeGreaterThan(0);
          // Along its bound, its inner side on the face.
          if (w.x2 === 0) expect(Math.abs(w.x) - w.size).toBeCloseTo(COURT, 12);
          else {
            expect(w.y2).toBe(0);
            expect(Math.abs(w.y) - w.size).toBeCloseTo(COURT, 12);
          }
          expect(w.clearedAt).toBeUndefined();
        }
        expect(walls.filter((w) => w.x2 === 0).map((w) => Math.sign(w.x))).toEqual([sx]);
        expect(walls.filter((w) => w.y2 === 0).map((w) => Math.sign(w.y))).toEqual([sy]);
        const asked = everyPlaceShown(state, walls);
        expect(asked.on).toBeGreaterThan(0);
        expect(asked.off).toBeGreaterThan(0);
        // Ids of their own: no two alike, none a solid's of the field.
        const ids = walls.map((w) => w.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const so of state.field.solids ?? []) expect(ids).not.toContain(so.id);
        // With the solids: after the ground, under every mark of a danger and every body.
        const lastWall = list.length - 1 - [...list].reverse().findIndex((it) => it.kind === 'solid');
        for (const kind of ['warning', 'hazard', 'enemy', 'rider'] as const) {
          const first = list.findIndex((it) => it.kind === kind);
          if (first >= 0) expect(first).toBeGreaterThan(lastWall);
        }
        expect(list[0]!.kind).toBe('ground');
      }
    }
  });

  it('a Bridge, endless along x: the one rail the view meets, across the whole view wherever along it the view stands', () => {
    for (const sy of [-1, 1]) {
      for (const far of [0, COURT * COURT, -COURT * COURT * COURT]) {
        const { state, walls } = scene(bridge(), (v) => ({ x: far, y: sy * (BRIDGE + PAST - v.h / 2) }));
        expect(state.view.h).toBeLessThan(BRIDGE + BRIDGE);
        expect(walls.length).toBe(1);
        const w = walls[0]!;
        expect(w.y2).toBe(0);
        expect(Math.sign(w.y)).toBe(sy);
        expect(Math.abs(w.y) - w.size).toBeCloseTo(BRIDGE, 12);
        expect(w.size + w.size).toBeCloseTo(mapWallDepthL(), 12);
        const asked = everyPlaceShown(state, walls);
        expect(asked.on).toBeGreaterThan(0);
        expect(asked.off).toBeGreaterThan(0);
      }
    }
  });

  it('stands down in a picture whose solids hold a wall or a gate of the field\'s own: that one alone is drawn, by the same row', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const v = state.view;
    state.field.bounds = courtyard();
    v.x = COURT + PAST - v.w / 2;
    v.y = COURT + PAST - v.h / 2;
    for (const cls of [MAP_WALL, MAP_GATE]) {
      const own = { id: PHASE_1_WINDOWS.length, class: cls, shape: solidCapsule(COURT + PAST / 2, v.y, v.h, PAST, Math.PI / 2) };
      state.field.solids = [own];
      const model = new SceneModel();
      model.tick(state, dev.events);
      const solids = copy(model.list(state, 0)).filter((it) => it.kind === 'solid');
      expect(solids.map((w) => [w.id, w.look])).toEqual([[own.id, cls]]);
      // A gate is drawn too (before this rev a solid of the class stopped the draw with an error).
      const rec = recorder();
      rowOf('solid').parts(solids[0]!, rec.sink);
      expect(rec.parts.length).toBeGreaterThan(0);
    }
  });

  it('is drawn by the stand-in of a Long solid, which the list of stand-ins says; no painter is asked for it', () => {
    const { walls } = scene(courtyard(), (v) => ({ x: COURT + PAST - v.w / 2, y: COURT + PAST - v.h / 2 }));
    expect(lookFor('solid', MAP_WALL, '')).toBeFalsy();
    for (const w of walls) {
      const rec = recorder();
      rowOf('solid').parts(w, rec.sink);
      expect(rec.parts.length).toBeGreaterThan(0);
      expect(rec.pictures).toEqual([]);
    }
    expect(rowOf('solid').standIns).toContain('level.solid.long');
    const long = STAND_INS.find((s) => s.id === 'level.solid.long')!;
    expect(long.what).toContain('state.field.bounds');
  });
});
