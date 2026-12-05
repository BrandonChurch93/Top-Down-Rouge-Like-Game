// R116 (kit/REQUESTS.md l.132; the lead's order of Dec 4, 2026, 8:22 PM MT): "each wall of a map listed ONCE
// MORE, the same item with the form foot, AFTER the ground and BEFORE the danger marks; the walls above stay
// where they are; no turning of the order for a strip." The floors' painter of the foot (src/world/floors/
// walls.ts, wallFootPainter; solids.ts) is named for the kind `solid`, the class of a map's wall and the form
// MAP_WALL_FOOT: it lays the wall's cast shade and the small things at its foot, which a danger mark at the
// foot must lie over.
// Every place is read from the state's view and the data; the form's word is read from the floors' file.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, solidCapsule } from '../../../src/sim/contract/index';
import type { Bounds, Solid, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { MAP_WALL_FOOT } from '../../../src/world/floors/walls';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { MAP_GATE, MAP_WALL, MAP_WALL_IDS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { casesOf, layItem } from '../../../src/scenes/level/table';
import { WALL_FOOT_FORM, isWallFoot } from '../../../src/scenes/level/wall-foot';
import showcase from '../../../config/showcase.json';
import { aspectOf, copy, recorder } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The four judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e) => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1])
  .map((e) => e[0]);
/** How deep a wall and a gate are as the field lays them (src/sim/field/solids.ts, WALL_DEPTH). */
const DEPTH = settingNumber('camera_wall_overscan_L');
const ALPHAS = [0, 0.5, 1];
/** The test's own id of a mark's owner: no body of the state. */
const NOBODY = -1;
/** The kinds that are a danger mark or the ground's own paint of a danger. */
const MARKS: readonly string[] = ['hazard', 'warning'];

const isWall = (it: DrawItem): boolean => it.kind === 'solid' && it.look === MAP_WALL;

/** A round danger mark of an enemy about (x, y): `live` or still in its tell. */
function mark(state: State, x: number, y: number, r: number, live: boolean): void {
  const tick = state.clock.tick;
  addHazard(state, {
    ownerId: NOBODY, owner: 'enemies', attack: 'a test', class: 'Hit', phase: live ? 'live' : 'tell', shape: { kind: 'circle', x, y, r },
    liveAt: live ? tick : tick + 2, endAt: tick + 4, once: true, own: {},
  });
}

/**
 * The demo state of a window with a legal ground that is the middle half of the view each way (the view shows
 * every wall the ground has; `open`: the Bridge's way, no bound along x), a gate in the upper wall, and a
 * round mark, one live and one in its tell, with its middle on each wall's line: at the wall's foot.
 */
function laid(window: string, open: boolean): { state: State; events: ReturnType<typeof demoScene>['events']; bounds: Bounds } {
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  state.hazards = [];
  const b: Bounds = { x0: open ? null : v.x - v.w / 4, y0: v.y - v.h / 4, x1: open ? null : v.x + v.w / 4, y1: v.y + v.h / 4 };
  state.field.bounds = b;
  const gate: Solid = { id: JUDGED.length, class: MAP_GATE, shape: solidCapsule(v.x, b.y0! - DEPTH / 2, DEPTH * 2, DEPTH, 0) };
  state.field.solids = [gate];
  for (const y of [b.y0!, b.y1!]) { mark(state, v.x - DEPTH, y, DEPTH, true); mark(state, v.x + DEPTH, y, DEPTH, false); }
  if (!open) for (const x of [b.x0!, b.x1!]) mark(state, x, v.y, DEPTH, true);
  return { state, events: dev.events, bounds: b };
}

const spied: [string, string][] = [];
function spy(look: string, form: string, painter: WorldPainter): void {
  register('solid', look, form, painter);
  spied.push([look, form]);
}
afterEach(() => {
  for (const [look, form] of spied) unregister('solid', look, form);
  spied.length = 0;
});

describe('the feet of a map\'s walls in the list (R116)', () => {
  it('says the floors\' own word for the form, and a foot is a map wall\'s item of that form alone', () => {
    expect(WALL_FOOT_FORM).toBe(MAP_WALL_FOOT);
    const it0 = { kind: 'solid', look: MAP_WALL, form: MAP_WALL_FOOT } as DrawItem;
    expect(isWallFoot(it0)).toBe(true);
    expect(isWallFoot({ ...it0, form: '' })).toBe(false);
    expect(isWallFoot({ ...it0, look: MAP_GATE })).toBe(false);
    expect(isWallFoot({ ...it0, kind: 'prop' })).toBe(false);
  }, TEST_MS);

  for (const open of [false, true]) {
    it(`${open ? 'a way open along x (the Bridge)' : 'a ground closed on four sides (the Courtyard)'}: each wall is listed once more as its foot, the same item, after the ground and before every danger mark, in the four windows; the walls above stay where they are`, () => {
      expect(JUDGED.length).toBeGreaterThan(0);
      for (const window of JUDGED) {
        const { state, events, bounds } = laid(window, open);
        const model = new SceneModel();
        model.tick(state, events);
        for (const alpha of ALPHAS) {
          const list = copy(model.list(state, alpha));
          const feet = list.filter(isWallFoot);
          const walls = list.filter((x) => isWall(x) && !isWallFoot(x));
          const sides = (['x0', 'x1', 'y0', 'y1'] as const).filter((s) => bounds[s] !== null);
          expect(walls.map((w) => w.id).sort(), window).toEqual(sides.map((s) => MAP_WALL_IDS[s]).sort());
          // One foot a wall: the same item but for the form.
          expect(feet.length, window).toBe(walls.length);
          for (const w of walls) {
            const foot = feet.filter((f) => f.id === w.id);
            expect(foot.length, `${window} ${w.id}`).toBe(1);
            expect({ ...foot[0]!, form: w.form }, `${window} ${w.id}`).toEqual(w);
            expect(foot[0]!.bounds, window).toBe(state.field.bounds);
            expect(w.form, window).toBe('');
          }
          // After the ground, before every danger mark: one run of the list.
          const ground = list.findIndex((x) => x.kind === 'ground');
          const first = Math.min(...feet.map((f) => list.indexOf(f)));
          const last = Math.max(...feet.map((f) => list.indexOf(f)));
          expect(ground, window).toBeGreaterThanOrEqual(0);
          expect(first, window).toBeGreaterThan(ground);
          expect(last - first + 1, window).toBe(feet.length);
          const marks = list.filter((x) => MARKS.includes(x.kind) && x.line !== true);
          expect(marks.filter((m) => m.kind === 'hazard').length, window).toBe(state.hazards.length);
          for (const m of marks) expect(list.indexOf(m), `${window} ${m.kind} ${m.id}`).toBeGreaterThan(last);
          // The walls above: after every mark, as before (R99), and in the feet's own order.
          for (const w of walls) for (const m of marks) expect(list.indexOf(w), `${window} ${w.id}`).toBeGreaterThan(list.indexOf(m));
          expect(feet.map((f) => f.id), window).toEqual(walls.map((w) => w.id));
          // A gate has no foot, and stands once.
          expect(list.filter((x) => x.kind === 'solid' && x.look === MAP_GATE).length, window).toBe(1);
          expect(list.filter((x) => x.kind === 'solid' && x.form === MAP_WALL_FOOT && x.look !== MAP_WALL).length, window).toBe(0);
        }
      }
    }, TEST_MS);
  }

  it('a wall of the field on a map with no legal ground has no foot, and a wall the picture does not reach has none', () => {
    for (const window of JUDGED) {
      const dev = demoScene(aspectOf(window));
      const state = dev.state;
      const v = state.view;
      delete state.field.bounds;
      state.field.solids = [{ id: JUDGED.length, class: MAP_WALL, shape: solidCapsule(v.x, v.y + v.h / 4 + DEPTH / 2, v.w, DEPTH, 0) }];
      const model = new SceneModel();
      model.tick(state, dev.events);
      const list = copy(model.list(state, 0));
      expect(list.filter(isWall).length, window).toBe(1);
      expect(list.filter(isWallFoot).length, window).toBe(0);
      // A legal ground far wider than the picture: no wall, no foot.
      const far = Math.max(v.w, v.h) * 2;
      state.field.bounds = { x0: v.x - far, y0: v.y - far, x1: v.x + far, y1: v.y + far };
      state.field.solids = [];
      const wide = copy(new SceneModel().list(state, 0));
      expect(wide.filter(isWall).length, window).toBe(0);
    }
  }, TEST_MS);

  it('is laid by the painter named for the foot alone: never by the wall\'s painter of every form, and by no stand-in', () => {
    const { state, events } = laid(JUDGED[0]!, false);
    const model = new SceneModel();
    model.tick(state, events);
    const list = copy(model.list(state, 0));
    const feet = list.filter(isWallFoot);
    const walls = list.filter((x) => isWall(x) && !isWallFoot(x));
    expect(feet.length).toBeGreaterThan(0);
    // No painter: the wall's stand-in is laid once, by the wall's own item; the foot lays nothing.
    expect(lookFor('solid', MAP_WALL, '')).toBeFalsy();
    for (const f of feet) {
      const { sink, parts, pictures } = recorder();
      expect(layItem(f, sink)).toBe(false);
      expect(parts.length + pictures.length).toBe(0);
    }
    for (const w of walls) {
      const { sink, parts } = recorder();
      layItem(w, sink);
      expect(parts.length).toBeGreaterThan(0);
    }
    // A wall's painter of every form and none of the foot (a pack that predates the cut): the foot is not handed to it.
    const seen: string[] = [];
    spy(MAP_WALL, ANY, (item) => { seen.push(`wall ${item.form}`); });
    for (const f of feet) {
      const { sink, parts, pictures } = recorder();
      expect(layItem(f, sink)).toBe(false);
      expect(parts.length + pictures.length).toBe(0);
    }
    expect(seen).toEqual([]);
    for (const w of walls) expect(layItem(w, recorder().sink)).toBe(true);
    expect(seen).toEqual(walls.map(() => 'wall '));
    // The foot's own painter: handed the foot, with the legal ground, once each.
    seen.length = 0;
    const grounds: unknown[] = [];
    spy(MAP_WALL, MAP_WALL_FOOT, (item) => { seen.push(`foot ${item.form}`); grounds.push(item.bounds); });
    for (const f of feet) expect(layItem(f, recorder().sink)).toBe(true);
    expect(seen).toEqual(feet.map(() => `foot ${MAP_WALL_FOOT}`));
    for (const g of grounds) expect(g).toBe(state.field.bounds);
  }, TEST_MS);

  it('is no case of the table: a foot holds no stand-in, so no painter is owed for it by the scene\'s count', () => {
    for (const [look, form] of casesOf('solid')) expect(`${look} ${form}`).not.toBe(`${MAP_WALL} ${MAP_WALL_FOOT}`);
    for (const [, form] of casesOf('solid')) expect(form).toBe('');
  }, TEST_MS);

  it('never gives way and is never cleared: it lies on the floor', () => {
    for (const window of JUDGED) {
      const { state, events } = laid(window, false);
      const model = new SceneModel();
      model.tick(state, events);
      const feet = copy(model.list(state, 0)).filter(isWallFoot);
      expect(feet.length, window).toBeGreaterThan(0);
      for (const f of feet) {
        expect(f.gives, window).toBeUndefined();
        expect(f.givePart, window).toBeUndefined();
        expect(f.clearedAt, window).toBeUndefined();
      }
    }
  }, TEST_MS);
});
