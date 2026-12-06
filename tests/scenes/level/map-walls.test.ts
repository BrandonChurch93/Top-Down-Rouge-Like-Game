// The walls of a walled map, drawn from the legal ground the state holds (the lead's order of Dec 3, 2026,
// 10:42 PM MT, point 4: "the walls drawn from state.field.bounds as a stand-in (a Long solid along each
// bound, drawn outside the inner face), red first, no camera change, registered as a stand-in. When the
// field lays walls as solids your WALL_SOLID row takes over"). The plan: game-plan/BALANCE-feel.md l.175
// ("the camera clamps so the outer wall stops at camera_wall_overscan_L inside the screen edge. The player
// always sees the stone parapet clearly and never sees empty void beyond the wall"), l.304 and l.306 (the
// two walled shapes). Every expected number is read from the data or from the state; none is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, solidCapsule } from '../../../src/sim/contract/index';
import type { Bounds, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MAP_GATE, MAP_WALL, MAP_WALL_IDS, mapWallDepthL, shakeNumbers } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { isWallFoot } from '../../../src/scenes/level/wall-foot';
import { SceneModel } from '../../../src/scenes/level/model';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { rowOf } from '../../../src/scenes/level/table';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { lookFor } from '../../../src/world/index';
import showcase from '../../../config/showcase.json';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder, windowPx } from './run';

/** How far past a wall's inner face the camera shows at the most (BALANCE-feel.md l.175). */
const PAST = settingNumber('camera_wall_overscan_L');
/** The two walled shapes' legal ground about the start, as the field writes it (src/sim/field/maps.ts, boundsOf; l.304, l.306). */
const COURT = settingNumber('courtyard_size_L') / 2;
const BRIDGE = settingNumber('bridge_width_L') / 2;
const courtyard = (): Bounds => ({ x0: -COURT, y0: -COURT, x1: COURT, y1: COURT });
const bridge = (): Bounds => ({ x0: null, y0: -BRIDGE, x1: null, y1: BRIDGE });

/** A share as the per cent the Text size is asked in (a unit, no number of the game). */
const PER_CENT = 100;
/** The judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e) => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1])
  .map((e) => e[0]);
/** A judged window's top strip as the app sends it to the rules (src/ui/hud-top.ts: the row with the boss's block), a share of its height. */
function composedShare(key: string): number {
  return hudTopShareOf(referenceWindow(key, windowPx(key)), textScales()[0]! * PER_CENT);
}

/** What a window is laid with: its key, its top strip as a share of its height, the zoom that stands. */
interface Laid { window?: string; share?: number; zoom?: number }

/** The demo state with the legal ground given and the view put by its middle. */
function scene(bounds: Bounds | null, at: (v: State['view']) => { x: number; y: number }, laid: Laid = {}): { state: State; walls: DrawItem[]; list: DrawItem[] } {
  // The bed is laid at the window itself, by name; a test of a zoom lays its own over it (`laid.zoom`).
  const dev = demoScene(aspectOf(laid.window ?? PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const state = dev.state;
  if (bounds) state.field.bounds = bounds;
  else delete state.field.bounds;
  const v = state.view;
  if (laid.share !== undefined) v.base.hudTop = v.base.h * laid.share;
  if (laid.zoom !== undefined) {
    v.zoom = laid.zoom;
    v.w = v.base.w * laid.zoom;
    v.h = v.base.h * laid.zoom;
  }
  const to = at(v);
  v.x = to.x;
  v.y = to.y;
  const view = structuredClone(v);
  const model = new SceneModel();
  model.tick(state, dev.events);
  const list = copy(model.list(state, 0));
  // No camera change: the view is the rules' as it was.
  expect(state.view).toEqual(view);
  // The walls themselves: a wall's foot (wall-foot.ts, R116) is the same item listed once more, under the marks.
  return { state, list, walls: list.filter((it) => it.kind === 'solid' && it.look === MAP_WALL && !isWallFoot(it)) };
}
/** The top strip of a view in L, at the zoom that stands (src/sim/rider/index.ts: base.hudTop times the zoom). */
const stripOf = (v: State['view']): number => v.base.hudTop * v.zoom;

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
        // The map's edge (kit/REQUESTS.md R99; edge-order.test.ts): after the ground and every mark of a
        // danger, which lie on the floor at its foot, and under every body.
        // (A wall's foot is not the edge: wall-foot.ts, R116; its place is wall-foot.test.ts's.)
        const firstWall = list.findIndex((it) => it.kind === 'solid' && !isWallFoot(it));
        const lastWall = list.length - 1 - [...list].reverse().findIndex((it) => it.kind === 'solid' && !isWallFoot(it));
        for (const kind of ['warning', 'hazard'] as const) {
          for (const it of list.filter((i) => i.kind === kind && i.line !== true)) expect(list.indexOf(it), kind).toBeLessThan(firstWall);
        }
        for (const kind of ['enemy', 'rider'] as const) {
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

  // BUILD-39, point 1 (the lead's mail of Dec 3, 2026, 11:30 PM MT; kit/addenda/016-the-hold-under-the-strip.md,
  // rule 6: "A wall is drawn as deep as a window can show past its inner face"; rule 1: on the strip's side
  // "the camera stops when the wall's inner face stands camera_wall_overscan_L under the strip's lower side").
  it('at the hold under the strip, every judged window under its own strip as composed, at no zoom and at the most: the top wall fills the strip\'s depth and the stretch under it, and every corner; nothing void', () => {
    const zooms = [undefined, settingNumber('boss_camera_max_zoom_out')];
    let asked = 0;
    for (const key of JUDGED) {
      const share = composedShare(key);
      expect(share).toBeGreaterThan(0);
      for (const zoom of zooms) {
        for (const sx of [-1, 0, 1]) {
          const got = scene(courtyard(), (v) => ({
            x: sx * Math.max(0, COURT + PAST - v.w / 2),
            // The strip's lower side the overscan over the top wall's face.
            y: -COURT - PAST - stripOf(v) + v.h / 2,
          }), { window: key, share, zoom });
          const v = got.state.view;
          const strip = stripOf(v);
          expect(strip).toBeGreaterThan(0);
          const top = got.walls.find((w) => w.id === MAP_WALL_IDS.y0)!;
          expect(top, `${key}: the top wall`).toBeDefined();
          // Its inner side on the face; as deep as the window shows past it, and more.
          expect(top.y + top.size).toBeCloseTo(-COURT, 12);
          expect(top.size + top.size).toBeGreaterThanOrEqual(PAST + strip);
          // Under the strip, from the picture's top to the strip's lower side, and on to the face: all wall.
          for (const x of [v.x - v.w / 2, v.x, v.x + v.w / 2]) {
            for (const y of [v.y - v.h / 2, v.y - v.h / 2 + strip / 2, v.y - v.h / 2 + strip, v.y - v.h / 2 + strip + PAST / 2]) {
              expect(got.walls.some((w) => inBox(w, x, y)), `${key} zoom ${zoom}: (${x}, ${y}) in the strip's depth is in no wall`).toBe(true);
            }
          }
          const places = everyPlaceShown(got.state, got.walls);
          expect(places.off).toBeGreaterThan(0);
          asked++;
        }
      }
    }
    expect(asked).toBe(JUDGED.length * zooms.length * [-1, 0, 1].length);
  });

  it('a window larger than the map across it (addendum 016, rule 3): both walls, each as deep as the half of the surplus it shows, with the window on the map\'s middle line and with the HUD-clear rectangle on it', () => {
    let larger = 0;
    for (const key of JUDGED) {
      const share = composedShare(key);
      for (const b of [bridge(), courtyard()]) {
        for (const by of ['window', 'clear'] as const) {
          const got = scene(b, (v) => ({ x: Math.max(0, b.x1 === null ? 0 : b.x1 + PAST - v.w / 2), y: by === 'window' ? 0 : -stripOf(v) / 2 }), { window: key, share });
          const v = got.state.view;
          const span = b.y1! - b.y0!;
          // The window, and the HUD-clear rectangle under its strip, against the map and the overscan on both sides.
          if ((by === 'window' ? v.h : v.h - stripOf(v)) <= span + PAST + PAST) continue;
          larger++;
          expect(got.walls.map((w) => w.id)).toEqual(expect.arrayContaining([MAP_WALL_IDS.y0, MAP_WALL_IDS.y1]));
          for (const id of [MAP_WALL_IDS.y0, MAP_WALL_IDS.y1]) {
            const w = got.walls.find((it) => it.id === id)!;
            const shown = id === MAP_WALL_IDS.y0 ? b.y0! - (v.y - v.h / 2) : v.y + v.h / 2 - b.y1!;
            expect(shown).toBeGreaterThan(PAST);
            expect(w.size + w.size, `${key}, ${by}: the wall ${id} is not as deep as the window shows`).toBeGreaterThanOrEqual(shown);
          }
          const places = everyPlaceShown(got.state, got.walls);
          expect(places.on).toBeGreaterThan(0);
          expect(places.off).toBeGreaterThan(0);
        }
      }
    }
    // The upright phone on the Bridge is one (addendum 016, The fact); it is counted, not named.
    expect(larger).toBeGreaterThan(0);
  });

  // BUILD-39, point 1 (the lead's mail of Dec 3, 2026, 11:30 PM MT): "The solid's depth is
  // camera_wall_overscan_L; the drawing is another matter." The field's wall as the walls' seam lays it
  // (origin/agent/rider-field-walls, src/sim/field/solids.ts wallOf: a capsule past the bound's line with its
  // flat face on it, as deep as the stretch) is no picture of the wall: under the strip it ends short.
  it('with the field\'s own wall among the solids: the wall is drawn from the bounds all the same, as deep as a window can show, and the field\'s wall is not drawn a second time; a gate of the field\'s is drawn, over the wall', () => {
    for (const key of JUDGED) {
      const share = composedShare(key);
      const dev = demoScene(aspectOf(key));
      const state = dev.state;
      const v = state.view;
      v.base.hudTop = v.base.h * share;
      state.field.bounds = courtyard();
      v.x = Math.max(0, COURT + PAST - v.w / 2);
      v.y = -COURT - PAST - stripOf(v) + v.h / 2;
      // The top wall and the right wall as the field lays them: half the stretch their radius, past each corner by their depth.
      const r = PAST / 2;
      const wallTop = { id: JUDGED.length, class: MAP_WALL, shape: { kind: 'capsule' as const, x: 0, y: -COURT - r, hx: COURT + PAST, hy: 0, r } };
      const wallRight = { id: JUDGED.length + 1, class: MAP_WALL, shape: { kind: 'capsule' as const, x: COURT + r, y: 0, hx: 0, hy: COURT + PAST, r } };
      const gate = { id: JUDGED.length + 2, class: MAP_GATE, shape: solidCapsule(v.x, -COURT - r, PAST + PAST, PAST, 0) };
      for (const withGate of [false, true]) {
        state.field.solids = withGate ? [wallTop, wallRight, gate] : [wallTop, wallRight];
        const model = new SceneModel();
        model.tick(state, dev.events);
        const solids = copy(model.list(state, 0)).filter((it) => it.kind === 'solid');
        const walls = solids.filter((it) => it.look === MAP_WALL);
        // From the bounds: the scene's own ids, none the field's.
        const own: number[] = Object.values(MAP_WALL_IDS);
        expect(walls.length).toBeGreaterThan(0);
        for (const w of walls) expect(own).toContain(w.id);
        expect(solids.map((it) => it.id)).not.toContain(wallTop.id);
        expect(solids.map((it) => it.id)).not.toContain(wallRight.id);
        // As deep as the window shows: nothing void, in the strip's depth neither.
        const top = walls.find((w) => w.id === MAP_WALL_IDS.y0)!;
        expect(top.size + top.size).toBeGreaterThanOrEqual(PAST + stripOf(v));
        expect(top.size + top.size).toBeGreaterThan(wallTop.shape.r + wallTop.shape.r);
        const places = everyPlaceShown(state, walls);
        expect(places.off).toBeGreaterThan(0);
        // A gate: listed, after every wall (it stands in the wall's line), and drawn.
        const gates = solids.filter((it) => it.look === MAP_GATE);
        expect(gates.map((it) => it.id)).toEqual(withGate ? [gate.id] : []);
        if (withGate) {
          expect(solids.findIndex((it) => it.id === gate.id)).toBeGreaterThan(Math.max(...walls.map((w) => solids.indexOf(w))));
          const rec = recorder();
          rowOf('solid').parts(gates[0]!, rec.sink);
          expect(rec.parts.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('with no legal ground in the state, a wall or a gate among the solids is drawn as it lies, by the wall\'s row', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const state = dev.state;
    const v = state.view;
    delete state.field.bounds;
    for (const cls of [MAP_WALL, MAP_GATE]) {
      const own = { id: PHASE_1_WINDOWS.length, class: cls, shape: solidCapsule(v.x + v.w / 2 - PAST / 2, v.y, v.h, PAST, Math.PI / 2) };
      state.field.solids = [own];
      const model = new SceneModel();
      model.tick(state, dev.events);
      const solids = copy(model.list(state, 0)).filter((it) => it.kind === 'solid');
      expect(solids.map((w) => [w.id, w.look])).toEqual([[own.id, cls]]);
      // A gate is drawn too (before the walls' rev a solid of the class stopped the draw with an error).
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
