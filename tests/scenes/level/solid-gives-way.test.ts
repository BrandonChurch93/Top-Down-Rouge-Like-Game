// BUILD-57, point 9 (the lead's mail of Dec 4, 2026, 12:17 PM MT; work/manager/BUILD-57.md l.50 to l.56), of
// R93's standing solid among the bodies:
//  (a) "NO PART OF A DANGER MARK IS HIDDEN BY A PROP";
//  (b) "A LIVING BODY IS NEVER HIDDEN WHOLE BY A PROP";
//  (c) "THE KNIGHT IS NEVER HIDDEN BY A PROP, AND HE NEVER READS AS STANDING ON ONE HE IS BEHIND";
//  (d) "It is the solid that gives way, never the mark or the body";
//  (e) "A BODY DOES NOT CHANGE ITS SIDE OF A SOLID WHEN IT DIES".
// The scene's means: a standing solid whose picture has one of the three behind it is SEEN THROUGH: its item
// says the share it is drawn at (DrawItem.seenThrough), and the scene lays its picture at that share. What a
// solid's picture covers is measured from what its painter lays (measure.ts, boxOf). Every expected number is
// read from the data or from the state, or is a length of the test's own (named below).
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, solidCircle } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, Solid, State } from '../../../src/sim/contract/index';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { MOUNT_HALF_LENGTH_L, blankItem, riderRadius, solidSeenThroughShare } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { boxOf } from '../../../src/scenes/level/measure';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** The test's own picture of a solid: as wide as its foot, and this many of its radius high over its anchor. No number of the game. */
const HIGH = 6;
/** A hair's breadth of the test's own, in L. No number of the game. */
const HAIR_L = 1 / 1024;
/** The strength the test's painter lays its picture at, and its shadow: named so that the thinning is read against them. */
const LAID = { picture: 0.75, shadow: 0.5 } as const;
const WHITE = 0xffffff;

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** The test's painter of a solid: a shadow on the foot (a shape), then a tall picture with its foot on the anchor. */
const tallSolid: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  sink.add('disc', item.x, item.y, item.size, item.size, 0, 0, LAID.shadow);
  sink.picture('a test', item.x, item.y, 2 * item.size, HIGH * item.size, 0, WHITE, LAID.picture, 0.5, 1);
};

interface Bed { state: State; model: SceneModel; solid: Solid; top: number }

/** The demo state of a window, emptied of bodies, marks and solids, with one Small solid south of the knight, well inside the view. */
function bed(window: string, painted = true): Bed {
  if (painted) paint('solid', tallSolid);
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const r = settingNumber('prop_small_radius_L');
  const solid: Solid = { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  state.field.solids = [solid];
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, solid, top: solid.shape.y - HIGH * r };
}

const listOf = (b: Bed): DrawItem[] => copy(b.model.list(b.state, 0));
const solidOf = (list: DrawItem[]): DrawItem => list.find((it) => it.kind === 'solid')!;

/** A danger mark of an enemy, a round tell of the radius `r` about (x, y). */
function mark(state: State, x: number, y: number, r: number): void {
  const tick = state.clock.tick;
  addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x, y, r }, liveAt: tick + 2, endAt: tick + 4, once: true, own: {} });
}

describe('BUILD-57, point 9: the solid gives way', () => {
  it('reads the share a solid is seen through at from the plan\'s own share for a thing drawn over a danger mark', () => {
    expect(solidSeenThroughShare()).toBe(settingNumber('effect_in_mark_alpha'));
    expect(solidSeenThroughShare()).toBeGreaterThan(0);
    expect(solidSeenThroughShare()).toBeLessThan(1);
  }, TEST_MS);

  it('measures what a solid\'s painter lays as a picture: its box about the item\'s place, the shadow not counted', () => {
    const it0 = blankItem();
    it0.kind = 'solid'; it0.x = 3; it0.y = -2; it0.size = 0.5;
    const box = boxOf(tallSolid, it0)!;
    expect(box).toEqual({ x0: 3 - 0.5, y0: -2 - HIGH * 0.5, x1: 3 + 0.5, y1: -2 });
    // A painter that lays no picture has no box.
    expect(boxOf((item, sink) => sink.add('disc', item.x, item.y, 1, 1, 0, 0, 1), it0)).toBeNull();
  }, TEST_MS);

  it('(a) a solid with a danger mark under its picture is seen through, and one whose picture a mark stays clear of is not, in each window of Phase 1', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const s = b.solid.shape;
      expect(solidOf(listOf(b)).seenThrough).toBeUndefined();
      // A mark behind the picture's upper half, clear of the foot: its rim a radius over the foot's top.
      mark(b.state, s.x, (b.top + s.y) / 2, s.r);
      const behind = listOf(b);
      expect(solidOf(behind).seenThrough).toBe(solidSeenThroughShare());
      // The mark is listed whole and as it was: the solid gives way, never the mark (9 (d)).
      const hazard = behind.find((it) => it.kind === 'hazard')!;
      expect(hazard).toMatchObject({ x: s.x, y: (b.top + s.y) / 2, size: s.r });
      expect(behind.indexOf(hazard)).toBeLessThan(behind.indexOf(solidOf(behind)));
      // A mark as large, beside the picture and clear of it by more than its paint reaches.
      b.state.hazards = [];
      mark(b.state, s.x + s.r * 2 + s.r + settingNumber('mark_paint_outset_L') * 2 + s.r, s.y, s.r);
      expect(solidOf(listOf(b)).seenThrough).toBeUndefined();
    }
  }, TEST_MS);

  it('(a) without a painter the scene knows a solid\'s foot alone: a mark on the foot thins the stand-in, a mark north of it does not', () => {
    const b = bed(PHASE_1_WINDOWS[0], false);
    const s = b.solid.shape;
    // North of the foot, under where the test's painter would lay its picture's top.
    mark(b.state, s.x, b.top + s.r, s.r);
    expect(solidOf(listOf(b)).seenThrough).toBeUndefined();
    b.state.hazards = [];
    mark(b.state, s.x, s.y, s.r / 2);
    expect(solidOf(listOf(b)).seenThrough).toBe(solidSeenThroughShare());
  }, TEST_MS);

  it('(b) a solid with a living body behind its picture is seen through; one beside it or before it leaves it whole', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const s = b.solid.shape;
      const spec = PHASE_1_BODIES[0]!;
      // Before it: south of the anchor, as near as a hair. Beside it: north of the anchor, outside the picture.
      const before = placeBody(b.state, spec, s.x, s.y + HAIR_L);
      const beside = placeBody(b.state, spec, s.x + s.r * 2 + HAIR_L, s.y - s.r);
      let list = listOf(b);
      expect(solidOf(list).seenThrough).toBeUndefined();
      // Behind it: north of the anchor, the middle of its picture in the solid's.
      const behind: Enemy = placeBody(b.state, spec, s.x, s.y - s.r * 2);
      list = listOf(b);
      const at = list.indexOf(solidOf(list));
      expect(solidOf(list).seenThrough).toBe(solidSeenThroughShare());
      // R93's order stands: the body behind under the solid, the body before it over it.
      expect(list.findIndex((it) => it.kind === 'enemy' && it.id === behind.id)).toBeLessThan(at);
      expect(list.findIndex((it) => it.kind === 'enemy' && it.id === before.id)).toBeGreaterThan(at);
      expect(list.findIndex((it) => it.kind === 'enemy' && it.id === beside.id)).toBeLessThan(at);
    }
  }, TEST_MS);

  it('(c) a solid the knight is behind is listed after him and seen through; one he is before or beside is under him and whole', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const s = b.solid.shape;
      const stand = (x: number, y: number): DrawItem[] => {
        b.state.rider.pos = { x, y };
        b.state.rider.prev = { x, y };
        return listOf(b);
      };
      // The knight's own item is the last of the kind `rider` (the ring of his safety, where it is listed, lies on the floor).
      const riderAt = (list: DrawItem[]): number => list.map((it) => it.kind).lastIndexOf('rider');
      // Behind: north of the anchor, as near as the rules let him stand.
      let list = stand(s.x, s.y - s.r - riderRadius());
      expect(solidOf(list).seenThrough).toBe(solidSeenThroughShare());
      expect(list.indexOf(solidOf(list))).toBe(riderAt(list) + 1);
      // Before: south of the anchor, as near.
      list = stand(s.x, s.y + s.r + riderRadius());
      expect(solidOf(list).seenThrough).toBeUndefined();
      expect(list.indexOf(solidOf(list))).toBeLessThan(riderAt(list));
      // Beside: north of the anchor, his mount's length clear of the picture by a hair.
      list = stand(s.x + s.r + MOUNT_HALF_LENGTH_L + HAIR_L, s.y - s.r * 2);
      expect(solidOf(list).seenThrough).toBeUndefined();
      expect(list.indexOf(solidOf(list))).toBeLessThan(riderAt(list));
    }
  }, TEST_MS);

  it('(e) a body keeps its side of a solid when it dies: dead before it over it, dead behind it under it, and the living over the dead where no solid stands between', () => {
    paint('enemy', () => {});
    const b = bed(PHASE_1_WINDOWS[0]);
    const s = b.solid.shape;
    const spec = PHASE_1_BODIES[0]!;
    const before = placeBody(b.state, spec, s.x, s.y + HAIR_L);
    const behind = placeBody(b.state, spec, s.x, s.y - s.r * 2);
    // A living body north of the solid and one far from it, to read the dead against.
    const north = placeBody(b.state, spec, s.x - s.r / 2, s.y - s.r * 3);
    const far = placeBody(b.state, spec, s.x - b.state.view.w / 4, s.y + s.r);
    b.model.tick(b.state, []);
    const alive = listOf(b);
    const sAlive = alive.indexOf(solidOf(alive));
    expect(alive.findIndex((it) => it.id === before.id && it.kind === 'enemy')).toBeGreaterThan(sAlive);
    expect(alive.findIndex((it) => it.id === behind.id && it.kind === 'enemy')).toBeLessThan(sAlive);
    b.state.clock.tick++;
    const killed = (e: Enemy): SimEvent => ({ type: 'enemyKilled', tick: b.state.clock.tick, id: e.id, body: e.body, form: e.form, weapon: b.state.meta.start.loadout.starter, credit: true, pos: { ...e.pos } });
    const far2 = placeBody(b.state, spec, far.pos.x, far.pos.y - s.r);
    b.state.enemies = b.state.enemies.filter((e) => e.id !== before.id && e.id !== behind.id && e.id !== far.id);
    b.model.tick(b.state, [killed(before), killed(behind), killed(far)]);
    const list = listOf(b);
    const at = list.indexOf(solidOf(list));
    const dead = (id: number): number => list.findIndex((it) => it.kind === 'enemy' && it.id === id && it.deadAt !== undefined);
    const live = (id: number): number => list.findIndex((it) => it.kind === 'enemy' && it.id === id && it.deadAt === undefined);
    expect(dead(before.id)).toBeGreaterThan(at);
    expect(dead(behind.id)).toBeGreaterThanOrEqual(0);
    expect(dead(behind.id)).toBeLessThan(at);
    // The living body north of the solid stays under it, and so under the dead body before it.
    expect(live(north.id)).toBeLessThan(at);
    // Far from every solid the dead lie under every living body, as they did.
    expect(dead(far.id)).toBeGreaterThanOrEqual(0);
    expect(dead(far.id)).toBeLessThan(live(far2.id));
    expect(dead(far.id)).toBeLessThan(live(north.id));
  }, TEST_MS);

  it('(e) a flier aloft is laid over every standing solid, which does not give way for it; dead, it stays over the solid it died behind', () => {
    // The dead are listed for a painter alone (bodies.ts).
    paint('enemy', () => {});
    const b = bed(PHASE_1_WINDOWS[0]);
    const s = b.solid.shape;
    const spec = PHASE_1_BODIES[0]!;
    // Behind the solid as (b) places a body: on the ground the solid gives way for it, and it lies under it.
    const flier = placeBody(b.state, spec, s.x, s.y - s.r * 2);
    let list = listOf(b);
    expect(solidOf(list).seenThrough).toBe(solidSeenThroughShare());
    expect(list.findIndex((it) => it.kind === 'enemy' && it.id === flier.id)).toBeLessThan(list.indexOf(solidOf(list)));
    // Aloft (src/sim/contract/types.ts, EnemyPose: its owner writes it).
    flier.pose = 'air';
    b.model.tick(b.state, []);
    list = listOf(b);
    expect(solidOf(list).seenThrough).toBeUndefined();
    expect(list.findIndex((it) => it.kind === 'enemy' && it.id === flier.id)).toBeGreaterThan(list.indexOf(solidOf(list)));
    // It dies aloft: its dead body stays over the solid.
    b.state.clock.tick++;
    const killed: SimEvent = { type: 'enemyKilled', tick: b.state.clock.tick, id: flier.id, body: flier.body, form: flier.form, weapon: b.state.meta.start.loadout.starter, credit: true, pos: { ...flier.pos } };
    b.state.enemies = b.state.enemies.filter((e) => e.id !== flier.id);
    b.model.tick(b.state, [killed]);
    list = listOf(b);
    const dead = list.findIndex((it) => it.kind === 'enemy' && it.id === flier.id && it.deadAt !== undefined);
    expect(dead).toBeGreaterThan(list.indexOf(solidOf(list)));
    expect(solidOf(list).seenThrough).toBeUndefined();
  }, TEST_MS);

  it('(d) lays a seen-through solid\'s picture at its share and its shadow as it was; a whole solid as its painter lays it; a stand-in thinned in its shapes', () => {
    paint('solid', tallSolid);
    const laid: { part: 'add' | 'picture'; alpha: number }[] = [];
    const sink = {
      add: (_s: unknown, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _c: number, alpha: number) => { laid.push({ part: 'add', alpha }); },
      picture: (_f: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _t: number, alpha: number) => { laid.push({ part: 'picture', alpha }); },
    } as unknown as PictureSink;
    const it0 = blankItem();
    it0.kind = 'solid'; it0.look = 'small'; it0.size = 0.5;
    layItem(it0, sink);
    expect(laid).toEqual([{ part: 'add', alpha: LAID.shadow }, { part: 'picture', alpha: LAID.picture }]);
    laid.length = 0;
    it0.seenThrough = solidSeenThroughShare();
    layItem(it0, sink);
    expect(laid).toEqual([{ part: 'add', alpha: LAID.shadow }, { part: 'picture', alpha: LAID.picture * solidSeenThroughShare() }]);
    // The sink is as it was after: the next thing laid into it is whole.
    laid.length = 0;
    it0.seenThrough = undefined;
    layItem(it0, sink);
    expect(laid.map((p) => p.alpha)).toEqual([LAID.shadow, LAID.picture]);
    // The stand-in (no painter): every shape of it at the share.
    for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    laid.length = 0;
    layItem(it0, sink);
    const whole = laid.map((p) => p.alpha);
    expect(whole.length).toBeGreaterThan(0);
    laid.length = 0;
    it0.seenThrough = solidSeenThroughShare();
    layItem(it0, sink);
    expect(laid.map((p) => p.alpha)).toEqual(whole.map((alpha) => alpha * solidSeenThroughShare()));
  }, TEST_MS);
});
