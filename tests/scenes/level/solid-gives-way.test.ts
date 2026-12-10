// A standing solid gives way to what lies behind it (the lead's rulings of Dec 4, 2026: 12:17 PM MT, BUILD-57,
// point 9, work/manager/BUILD-57.md l.50 to l.56; and 2:18 PM MT, by outcome):
//  (a) "NO PART OF A DANGER MARK IS HIDDEN BY A PROP";
//  (b) "A LIVING BODY IS NEVER HIDDEN WHOLE BY A PROP", by its letter (2:18 PM, point 3): "only when NO part
//      of its picture shows beside the solid";
//  (c) "THE KNIGHT IS NEVER HIDDEN BY A PROP, AND HE NEVER READS AS STANDING ON ONE HE IS BEHIND";
//  (d) "It is the solid that gives way, never the mark or the body";
//  (e) "A BODY DOES NOT CHANGE ITS SIDE OF A SOLID WHEN IT DIES";
//  (1) "THE FOOT OF A SOLID IS NEVER THINNED ... the part of the picture over the solid's own ground shape";
//  (2) "A LONG SOLID GIVES WAY ONLY WHERE THE THING BEHIND IT LIES ... a step or two of ramp at the ends";
//  (4) "A FADE, in and out, by ticks so that every picture rate and a replay draw the same";
//  (5) the knight "is laid under the thinned part ...; the foot covers nothing of him".
// The scene's means: the solid's item carries what the solid keeps for that (DrawItem.gives; give-way.ts) and
// the scene cuts the picture by it (table.ts, layItem; view.ts, piece). What a solid's picture covers is
// measured from what its painter lays (measure.ts, boxOf). Every expected number is read from the data or
// from the state, or is a length of the test's own (named below).
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, solidCapsule, solidCircle, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, Solid, SolidShape, State } from '../../../src/sim/contract/index';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { drawnHeightL } from '../../../src/scenes/level/bodies';
import { END_RAMP_STEPS, FOOT_RAMP_STEPS, FOOT_RAMP_STEP_OF_RADIUS, blankGive, columnsOf, footTop, footTopAcross, strengthsAt } from '../../../src/scenes/level/give-way';
import { MOUNT_HALF_LENGTH_L, blankItem, riderRadius, solidGivesS, solidOverKnightShare, solidSeenThroughShare } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { boxOf, turnedBoxOf } from '../../../src/scenes/level/measure';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** The test's own picture of a round solid: this many of its radius wide about its middle and this many high over its anchor. No number of the game. */
const WIDE = 6;
const HIGH = 8;
/** The test's long solid: this many of its radius long, its picture as long (WIDE_LONG) and as high as a round one's. No number of the game. */
const LONG = 24;
const WIDE_LONG = LONG;
/** Ticks far enough off that a test's mark neither lands nor ends in it. No number of the game. */
const FAR_TICKS = 100_000;
/** The decimals two sums of the same steps are held equal to. No number of the game. */
const CLOSE = 9;
/** The steps a rim is walked in, along and round. No number of the game. */
const WALK = 24;
/** A hair's breadth of the test's own, in L. No number of the game. */
const HAIR_L = 1 / 1024;
/** The strength the test's painter lays its picture at, and its shadow: named so that the thinning is read against them. */
const LAID = { picture: 0.75, shadow: 0.5 } as const;
const WHITE = 0xffffff;
/** The test's turned wall: its spine and its picture stand this far off the level, in radians. No number of the game. */
const TURN = Math.PI / 16;

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** The test's painter of a solid: a shadow on the foot (a shape), then a tall picture with its foot on the anchor; a long solid's as long as the solid. */
const tallSolid: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  sink.add('disc', item.x, item.y, item.size, item.size, 0, 0, LAID.shadow);
  const wide = item.x2 !== 0 ? 2 * (Math.abs(item.x2) + item.size) : WIDE * item.size;
  sink.picture('a test', item.x, item.y, wide, HIGH * item.size, 0, WHITE, LAID.picture, 0.5, 1);
};

/** The test's painter of a wall whose picture is turned as its spine runs (as the floors' walls are: src/world/floors/solids.ts): as long as the wall along its spine, its foot on the spine. */
const turnedSolid: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const wide = 2 * (Math.hypot(item.x2, item.y2) + item.size);
  sink.picture('a test', item.x, item.y, wide, HIGH * item.size, Math.atan2(item.y2, item.x2), WHITE, LAID.picture, 0.5, 1);
};

/** The test's own painted shadow: this many of the solid's radius wide, turned by SHADOW_TURN (the picture over it is not). No number of the game. */
const SHADOW_WIDE = 12;
const SHADOW_TURN = Math.PI / 5;
/** The test's painter of a solid whose shadow is a PICTURE, laid first (as the floors' solids are: src/world/floors/solids.ts, painterOf), then the tall picture. */
const shadowedSolid: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  sink.picture('a test shadow', item.x, item.y, SHADOW_WIDE * item.size, item.size, SHADOW_TURN, 0, LAID.shadow);
  sink.picture('a test', item.x, item.y, WIDE * item.size, HIGH * item.size, 0, WHITE, LAID.picture, 0.5, 1);
};

/** The test's painter of a solid that is all foot (as the floors' Medium stone is): its picture stands half its radius high, under the top of its ground shape. */
const lowSolid: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  sink.picture('a test', item.x, item.y, WIDE * item.size, item.size / 2, 0, WHITE, LAID.picture, 0.5, 1);
};

interface Bed { state: State; model: SceneModel; solid: Solid; top: number }

/** The demo state of a window, emptied of bodies, marks and solids, with one solid south-east of the knight, well inside the view; a Small round one unless `solid` is handed. */
function bed(window: string, painted = true, long = false): Bed {
  if (painted) paint('solid', tallSolid);
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const r = settingNumber('prop_small_radius_L');
  const solid: Solid = long
    ? { id: 1, class: 'long', shape: solidCapsule(v.x, v.y + v.h / 4, LONG * r, 2 * r, 0) }
    : { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  state.field.solids = [solid];
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, solid, top: solid.shape.y - HIGH * r };
}

/** One tick of the rules' clock, shown to the model. */
function tick(b: Bed, events: SimEvent[] = []): void {
  b.state.clock.tick++;
  b.model.tick(b.state, events);
}
/** As many ticks as a solid takes to give way whole, and one more: what is wanted of it, it then has. */
function settle(b: Bed): void {
  for (let i = 0; i <= ticksOf(solidGivesS()); i++) tick(b);
}
const listOf = (b: Bed, alpha = 1): DrawItem[] => copy(b.model.list(b.state, alpha));
const solidsOf = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid');
const solidOf = (list: DrawItem[]): DrawItem => solidsOf(list)[0]!;
/** The strengths of the solid in its own place at a picture, a copy (the record is the model's own and moves on). */
const underOf = (list: DrawItem[]): number[] | undefined => { const g = solidOf(list).gives; return g ? [...g.under] : undefined; };

/** A danger mark of an enemy, a round tell of the radius `r` about (x, y). */
function mark(state: State, x: number, y: number, r: number): void {
  const t = state.clock.tick;
  addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x, y, r }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
}

const SHARE = solidSeenThroughShare();
const OUTSET = settingNumber('mark_paint_outset_L');

describe('BUILD-57, point 9, and the ruling of 2:18 PM: the solid gives way', () => {
  it('reads its shares and its fade from the plan\'s own settings', () => {
    expect(SHARE).toBe(settingNumber('effect_in_mark_alpha'));
    expect(SHARE).toBeGreaterThan(0);
    expect(SHARE).toBeLessThan(1);
    expect(solidOverKnightShare()).toBe(SHARE);
    expect(solidGivesS()).toBe(settingNumber('mark_preview_close_s'));
    expect(ticksOf(solidGivesS())).toBeGreaterThan(1);
  }, TEST_MS);

  it('measures what a solid\'s painter lays as a picture: its box about the item\'s place, the shadow not counted', () => {
    const it0 = blankItem();
    it0.kind = 'solid'; it0.x = 3; it0.y = -2; it0.size = 0.5;
    const box = boxOf(tallSolid, it0)!;
    expect(box).toEqual({ x0: 3 - WIDE * 0.5 / 2, y0: -2 - HIGH * 0.5, x1: 3 + WIDE * 0.5 / 2, y1: -2 });
    // A painter that lays no picture has no box.
    expect(boxOf((item, sink) => sink.add('disc', item.x, item.y, 1, 1, 0, 0, 1), it0)).toBeNull();
  }, TEST_MS);

  it('(1) takes the top of the foot from the solid\'s ground shape: a round one\'s upper rim; a long one\'s upper rim, its straight side and the round of each end', () => {
    const round = solidCircle(3, -2, 0.5);
    expect(footTop(round, 3)).toBe(-2 - 0.5);
    expect(footTop(round, 30)).toBe(-2 - 0.5);
    // A wall that runs level: its spine less its radius along the spine, the round of its ends past it, its tip beyond.
    const level = solidCapsule(1, 2, 6, 1, 0);
    const half = (6 - 1) / 2;
    expect(footTop(level, 1)).toBe(2 - 0.5);
    expect(footTop(level, 1 + half)).toBe(2 - 0.5);
    expect(footTop(level, 1 + half + 0.5)).toBe(2);
    expect(footTop(level, -40)).toBe(2);
    expect(footTop(level, 1 + half + 0.25)).toBeCloseTo(2 - Math.sqrt(0.5 * 0.5 - 0.25 * 0.25), CLOSE);
    // A spine that runs askew: the rim over it stands the radius ACROSS the spine over it, so higher than the radius straight up.
    const askew: SolidShape = { kind: 'capsule', x: 0, y: 0, hx: 2, hy: 1, r: 0.5 };
    const lean = Math.hypot(2, 1) / 2;
    expect(footTop(askew, 0)).toBeCloseTo(-0.5 * lean, CLOSE);
    expect(footTop(askew, 1)).toBeCloseTo(0.5 - 0.5 * lean, CLOSE);
    // Over its higher end (the left one here) the round of the end: the end's own height less the radius.
    expect(footTop(askew, -2)).toBe(-1 - 0.5);
    // The same wall named from its other end is the same wall.
    const other: SolidShape = { kind: 'capsule', x: 0, y: 0, hx: -2, hy: -1, r: 0.5 };
    for (const x of [-3, -2, -1, 0, 1, 2, 3]) expect(footTop(other, x)).toBe(footTop(askew, x));
    // No place of the foot stands over its top: every place of the rim, walked round, lies at or under it.
    for (const shape of [level, askew, { kind: 'capsule', x: 0, y: 0, hx: 0, hy: 2, r: 0.5 } as SolidShape]) {
      if (shape.kind !== 'capsule') continue;
      for (let i = 0; i <= WALK; i++) {
        const t = -1 + 2 * i / WALK;
        for (let j = 0; j < WALK; j++) {
          const turn = 2 * Math.PI * j / WALK;
          const x = shape.x + shape.hx * t + shape.r * Math.cos(turn);
          const y = shape.y + shape.hy * t + shape.r * Math.sin(turn);
          expect(y).toBeGreaterThanOrEqual(footTop(shape, x) - 1 / 10 ** CLOSE);
          expect(y).toBeGreaterThanOrEqual(footTopAcross(shape, x - shape.r, x + shape.r) - 1 / 10 ** CLOSE);
        }
      }
    }
    const upright: SolidShape = { kind: 'capsule', x: 0, y: 0, hx: 0, hy: 2, r: 0.5 };
    expect(footTop(upright, 0)).toBe(-2 - 0.5);
    // Across a stretch: the highest the top stands in it.
    expect(footTopAcross(askew, -3, 3)).toBe(-1 - 0.5);
    expect(footTopAcross(askew, 0, 1)).toBeCloseTo(-0.5 * lean, CLOSE);
  }, TEST_MS);

  it('(a) a solid with a danger mark under the part over its foot gives way, and one whose picture a mark stays clear of does not, in each window of Phase 1', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const s = b.solid.shape;
      expect(solidOf(listOf(b)).gives).toBeUndefined();
      // A mark behind the picture's upper half.
      mark(b.state, s.x, (b.top + s.y) / 2, s.r);
      settle(b);
      const behind = listOf(b);
      expect(solidOf(behind).givePart).toBe('under');
      expect(underOf(behind)).toEqual([SHARE]);
      expect(solidsOf(behind).length).toBe(1);
      // The mark is listed whole and as it was: the solid gives way, never the mark (9 (d)).
      const hazard = behind.find((it) => it.kind === 'hazard')!;
      expect(hazard).toMatchObject({ x: s.x, y: (b.top + s.y) / 2, size: s.r });
      expect(behind.indexOf(hazard)).toBeLessThan(behind.indexOf(solidOf(behind)));
      // A mark as large, beside the picture and clear of it by more than its paint reaches: whole again.
      b.state.hazards = [];
      mark(b.state, s.x + WIDE * s.r + s.r + OUTSET * 2 + s.r, s.y, s.r);
      settle(b);
      expect(solidOf(listOf(b)).gives).toBeUndefined();
      // (1) A mark on the ground before the foot, its paint ending a radius south of the foot's top: the
      // part over the foot hides nothing of it, and the foot is never thinned.
      b.state.hazards = [];
      mark(b.state, s.x, s.y + s.r + OUTSET + s.r, s.r);
      settle(b);
      expect(solidOf(listOf(b)).gives).toBeUndefined();
    }
  }, TEST_MS);

  it('(1) without a painter the scene lays a solid\'s foot alone, which never gives way: neither to a mark on it nor to the knight behind it', () => {
    const b = bed(PHASE_1_WINDOWS[0], false);
    const s = b.solid.shape;
    mark(b.state, s.x, s.y, s.r / 2);
    b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
    b.state.rider.prev = { ...b.state.rider.pos };
    settle(b);
    const list = listOf(b);
    expect(solidsOf(list).length).toBe(1);
    expect(solidOf(list).gives).toBeUndefined();
  }, TEST_MS);

  it('(b) by its letter: a solid gives way to a living body no part of whose picture shows beside it; one half behind it, one beside it and one before it leave it whole', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const s = b.solid.shape;
      const spec = PHASE_1_BODIES[0]!;
      const x1 = s.x + WIDE * s.r / 2;
      // Before it: south of the anchor, as near as a hair. Beside it: north of the anchor, outside the picture.
      const before = placeBody(b.state, spec, s.x, s.y + HAIR_L);
      const beside = placeBody(b.state, spec, x1 + s.r, s.y - s.r * 2);
      // Half behind it: north of the anchor, its feet a hair inside the picture's side, so half its picture shows.
      const half = placeBody(b.state, spec, x1 - HAIR_L, s.y - s.r * 2);
      // The test's picture holds a body's picture whole with room to spare, or it proves nothing.
      expect(drawnHeightL(half.radius)).toBeLessThan(WIDE * s.r);
      expect(drawnHeightL(half.radius)).toBeLessThan((HIGH - 2) * s.r);
      // In the clear corner of its picture: its whole picture inside the picture's box, and beside what stands (the ground shape's width), so all of it shows.
      const high = drawnHeightL(half.radius);
      const corner = placeBody(b.state, spec, s.x + s.r + high / 2 + HAIR_L, s.y - s.r * 2);
      expect(corner.pos.x + high / 2).toBeLessThan(x1);
      // A mark in that corner, clear of what stands: nothing lies behind the solid.
      mark(b.state, x1 - s.r / 2, s.y - HIGH * s.r / 2, s.r / 2 - OUTSET - HAIR_L);
      expect(x1 - s.r / 2 - (s.r / 2 - HAIR_L)).toBeGreaterThan(s.x + s.r);
      settle(b);
      let list = listOf(b);
      expect(solidOf(list).gives).toBeUndefined();
      b.state.hazards = [];
      // Behind it: north of the anchor, its whole picture inside the solid's.
      const behind: Enemy = placeBody(b.state, spec, s.x, s.y - s.r * 2);
      settle(b);
      list = listOf(b);
      const at = list.indexOf(solidOf(list));
      expect(underOf(list)).toEqual([SHARE]);
      // R93's order stands: the bodies behind under the solid, the body before it over it.
      for (const e of [behind, half, beside, corner]) expect(list.findIndex((it) => it.kind === 'enemy' && it.id === e.id)).toBeLessThan(at);
      expect(list.findIndex((it) => it.kind === 'enemy' && it.id === before.id)).toBeGreaterThan(at);
    }
  }, TEST_MS);

  it('(c) and (5): behind a solid the knight lies over its foot and under the part over it, which is laid right after him at its share; before it or beside it the solid is one item, under him and whole', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const s = b.solid.shape;
      const stand = (x: number, y: number): DrawItem[] => {
        b.state.rider.pos = { x, y };
        b.state.rider.prev = { x, y };
        settle(b);
        return listOf(b);
      };
      // The knight's own item is the last of the kind `rider` (the ring of his safety, where it is listed, lies on the floor).
      const riderAt = (list: DrawItem[]): number => list.map((it) => it.kind).lastIndexOf('rider');
      // Behind: north of the anchor, as near as the rules let him stand.
      let list = stand(s.x, s.y - s.r - riderRadius());
      const two = solidsOf(list);
      expect(two.map((it) => it.givePart)).toEqual(['under', 'over']);
      expect(list.indexOf(two[0]!)).toBeLessThan(riderAt(list));
      expect(list.indexOf(two[1]!)).toBe(riderAt(list) + 1);
      // In its own place nothing of the part over the foot is left; after him it stands at the knight's share.
      expect([...two[0]!.gives!.under]).toEqual([0]);
      expect([...two[1]!.gives!.over]).toEqual([solidOverKnightShare()]);
      // Before: south of the anchor, as near.
      list = stand(s.x, s.y + s.r + riderRadius());
      expect(solidsOf(list).length).toBe(1);
      expect(solidOf(list).gives).toBeUndefined();
      expect(list.indexOf(solidOf(list))).toBeLessThan(riderAt(list));
      // Beside: north of the anchor, his mount's length clear of the picture by a hair.
      list = stand(s.x + WIDE * s.r / 2 + MOUNT_HALF_LENGTH_L + HAIR_L, s.y - s.r * 2);
      expect(solidsOf(list).length).toBe(1);
      expect(solidOf(list).gives).toBeUndefined();
      expect(list.indexOf(solidOf(list))).toBeLessThan(riderAt(list));
    }
  }, TEST_MS);

  it('(2) a long solid gives way only where the thing behind it lies: the columns before a body at the share, a ramp of END_RAMP_STEPS columns at each end, the rest of its length whole', () => {
    paint('solid', tallSolid);
    const b = bed(PHASE_1_WINDOWS[0], false, true);
    const s = b.solid.shape;
    const spec = PHASE_1_BODIES[0]!;
    const x0 = s.x - WIDE_LONG * s.r / 2;
    // The knight before the wall, clear of it.
    b.state.rider.pos = { x: s.x, y: s.y + s.r + riderRadius() + s.r };
    b.state.rider.prev = { ...b.state.rider.pos };
    // A body behind the wall, a quarter of its length from its left end.
    const e = placeBody(b.state, spec, x0 + WIDE_LONG * s.r / 4, s.y - s.r * 2);
    settle(b);
    const list = listOf(b);
    const g = solidOf(list).gives!;
    expect(g.n).toBe(Math.ceil(WIDE_LONG));
    expect(g.width).toBe(s.r);
    const half = drawnHeightL(e.radius) / 2;
    const from = Math.floor((e.pos.x - half - x0) / s.r);
    const to = Math.ceil((e.pos.x + half - x0) / s.r) - 1;
    expect(from).toBeGreaterThan(END_RAMP_STEPS);
    expect(to).toBeLessThan(g.n - 1 - END_RAMP_STEPS);
    const loss = 1 - SHARE;
    for (let c = 0; c < g.n; c++) {
      const away = c < from ? from - c : c > to ? c - to : 0;
      const want = away === 0 ? SHARE : away <= END_RAMP_STEPS ? 1 - loss * (1 - away / (END_RAMP_STEPS + 1)) : 1;
      expect(g.under[c]).toBeCloseTo(want, CLOSE);
    }
    // Most of its length stands whole.
    expect(g.under.filter((k) => k === 1).length).toBeGreaterThan(g.n / 2);
    // A mark whose corner alone reaches under the wall's right end: that end gives way, the far end does not.
    b.state.enemies = [];
    mark(b.state, x0 + WIDE_LONG * s.r + s.r, s.y - s.r * 3, s.r);
    settle(b);
    const marked = solidOf(listOf(b)).gives!;
    expect(marked.under[marked.n - 1]).toBe(SHARE);
    expect(marked.under[0]).toBe(1);
    expect(marked.under.filter((k) => k === 1).length).toBeGreaterThan(marked.n / 2);
    // The knight behind the wall's middle: the part goes over him at his columns alone (and the ramp beside them); the ends stand in their own place, whole.
    b.state.hazards = [];
    b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
    b.state.rider.prev = { ...b.state.rider.pos };
    settle(b);
    const two = solidsOf(listOf(b));
    expect(two.map((it) => it.givePart)).toEqual(['under', 'over']);
    const k = two[1]!.gives!;
    const mid = Math.floor((s.x - x0) / s.r);
    expect(k.over[mid]).toBe(solidOverKnightShare());
    expect(k.under[mid]).toBe(0);
    for (const end of [0, k.n - 1]) {
      expect(k.over[end]).toBe(0);
      expect(k.under[end]).toBe(1);
    }
    expect(k.over.filter((v) => v === 0).length).toBeGreaterThan(k.n / 2);
  }, TEST_MS);

  it('(2) a wall whose picture is turned is cut along its picture: the columns run along its spine, a body hidden behind one stretch thins that stretch alone, and a mark at one end that end alone', () => {
    paint('solid', turnedSolid);
    const b = bed(PHASE_1_WINDOWS[0], false, true);
    const level = b.solid.shape;
    if (level.kind !== 'capsule') throw new Error('the test\'s wall is long');
    const r = level.r;
    const half = Math.hypot(level.hx, level.hy);
    const cos = Math.cos(TURN);
    const sin = Math.sin(TURN);
    const s: SolidShape = { kind: 'capsule', x: level.x, y: level.y, hx: half * cos, hy: half * sin, r };
    b.solid.shape = s;
    b.state.field.solids = [b.solid];
    /** A place of the wall's own frame (along its spine from its middle, across it) on the ground. */
    const at = (along: number, across: number): { x: number; y: number } => ({ x: s.x + along * cos - across * sin, y: s.y + along * sin + across * cos });
    // The knight before the wall, clear of it.
    b.state.rider.pos = at(0, r + riderRadius() + r);
    b.state.rider.prev = { ...b.state.rider.pos };
    // A body behind the wall, a quarter of its length from its left end, close over the foot.
    const spec = PHASE_1_BODIES[0]!;
    const feet = at(-(half + r) / 2, -r * 2);
    const e = placeBody(b.state, spec, feet.x, feet.y);
    settle(b);
    const g = solidOf(listOf(b)).gives!;
    // The turn its painter lays the picture at, as the painter reads it from the spine.
    const turn = Math.atan2(s.hy, s.hx);
    expect(g.rot).toBe(turn);
    expect(turn).toBeCloseTo(TURN, CLOSE);
    expect(g.n).toBe(Math.ceil(2 * (half + r) / r - 1 / 10 ** CLOSE));
    expect(g.width).toBe(r);
    // The foot's top in the wall's own frame: its spine less its radius, from end to end.
    for (let c = 1; c < g.n - 1; c++) expect(g.line[c]).toBeCloseTo(s.y - r, CLOSE);
    // The body's picture, as the scene takes it (as wide as high about the feet), in the wall's frame: the columns under its corners.
    const high = drawnHeightL(e.radius);
    let lo = Infinity;
    let hi = -Infinity;
    for (const [dx, dy] of [[-high / 2, 0], [high / 2, 0], [-high / 2, -high], [high / 2, -high]] as const) {
      const along = (e.pos.x + dx - s.x) * cos + (e.pos.y + dy - s.y) * sin;
      lo = Math.min(lo, along);
      hi = Math.max(hi, along);
    }
    const left = -(half + r);
    const from = Math.floor((lo - left) / r);
    const to = Math.ceil((hi - left) / r) - 1;
    expect(from).toBeGreaterThan(END_RAMP_STEPS);
    expect(to).toBeLessThan(g.n - 1 - END_RAMP_STEPS);
    const loss = 1 - SHARE;
    for (let c = 0; c < g.n; c++) {
      const away = c < from ? from - c : c > to ? c - to : 0;
      const want = away === 0 ? SHARE : away <= END_RAMP_STEPS ? 1 - loss * (1 - away / (END_RAMP_STEPS + 1)) : 1;
      expect(g.under[c]).toBeCloseTo(want, CLOSE);
    }
    expect(g.under.filter((k) => k === 1).length).toBeGreaterThan(g.n / 2);
    // A mark whose corner alone reaches under the picture's right end: that end gives way, the far end does not.
    b.state.enemies = [];
    const corner = at(half + r + r, -r * 3);
    mark(b.state, corner.x, corner.y, r);
    settle(b);
    const marked = solidOf(listOf(b)).gives!;
    expect(marked.under[marked.n - 1]).toBe(SHARE);
    expect(marked.under[0]).toBe(1);
    expect(marked.under.filter((k) => k === 1).length).toBeGreaterThan(marked.n / 2);
    // Laid: every piece is cut in the picture's own frame, turned as the picture; no piece is laid whole and thin.
    const laid: { rot: number; alpha: number; x0: number; x1: number }[] = [];
    const sink = {
      add: () => undefined, wash: () => undefined, text: () => undefined,
      picture: () => { throw new Error('a turned picture that gives way is laid in pieces'); },
      part: (_f: string, _x: number, _y: number, _sx: number, _sy: number, rot: number, _t: number, alpha: number, _ax: number | undefined, _ay: number | undefined, _add: boolean, x0: number, _y0: number, x1: number) => { laid.push({ rot, alpha, x0, x1 }); },
    } as unknown as PictureSink;
    layItem(solidOf(listOf(b)), sink);
    expect(laid.length).toBeGreaterThan(1);
    for (const p of laid) expect(p.rot).toBe(turn);
    // The piece that runs to the left end without end is whole.
    const first = laid.find((p) => p.x0 === -Infinity)!;
    expect(first.alpha).toBe(LAID.picture);
    expect(laid.some((p) => p.x1 === Infinity && p.alpha < LAID.picture)).toBe(true);
  }, TEST_MS);

  it('(4) fades in and out by ticks: a step a tick, whole after ticksOf(solidGivesS()) ticks, between two ticks in between; and twice the same tick is as once', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const s = b.solid.shape;
    const n = ticksOf(solidGivesS());
    const loss = 1 - SHARE;
    placeBody(b.state, PHASE_1_BODIES[0]!, s.x, s.y - s.r * 2);
    for (let i = 1; i <= n; i++) {
      tick(b);
      expect(underOf(listOf(b, 1))![0]).toBeCloseTo(1 - loss * i / n, CLOSE);
      // Between this tick and the one before: between the two.
      expect(underOf(listOf(b, 0.5))![0]).toBeCloseTo(1 - loss * (i - 0.5) / n, CLOSE);
      // The same tick shown again moves nothing.
      b.model.tick(b.state, []);
      expect(underOf(listOf(b, 1))![0]).toBeCloseTo(1 - loss * i / n, CLOSE);
    }
    tick(b);
    expect(underOf(listOf(b, 1))).toEqual([SHARE]);
    // And back, as long.
    b.state.enemies = [];
    for (let i = 1; i < n; i++) {
      tick(b);
      expect(underOf(listOf(b, 1))![0]).toBeCloseTo(SHARE + loss * i / n, CLOSE);
    }
    tick(b);
    expect(solidOf(listOf(b, 1)).gives).toBeUndefined();
  }, TEST_MS);

  it('(4) every picture rate draws the same: a model shown three pictures a tick, one shown a picture every other tick and one shown none say the same at a tick', () => {
    const beds = [bed(PHASE_1_WINDOWS[0]), bed(PHASE_1_WINDOWS[0]), bed(PHASE_1_WINDOWS[0])];
    const s = beds[0]!.solid.shape;
    const said: string[][] = [[], [], []];
    for (let t = 0; t < 4 * ticksOf(solidGivesS()); t++) {
      beds.forEach((b, k) => {
        // The knight rides in behind the solid from the north-west, a body stands behind it for a while, then both are gone.
        const at = t / (2 * ticksOf(solidGivesS()));
        b.state.rider.prev = { ...b.state.rider.pos };
        b.state.rider.pos = { x: s.x - (1 - Math.min(1, at)) * WIDE * s.r, y: s.y - s.r - riderRadius() - (at > 1 ? (at - 1) * HIGH * s.r * 2 : 0) };
        if (t === 2) placeBody(b.state, PHASE_1_BODIES[0]!, s.x, s.y - s.r * 2);
        if (t === ticksOf(solidGivesS())) b.state.enemies = [];
        tick(b);
        if (k === 0) for (const alpha of [1 / 3, 2 / 3]) b.model.list(b.state, alpha);
        if (k === 1 && t % 2 === 1) return;
        if (k === 2 && t % ticksOf(solidGivesS()) !== 0) return;
        const g = solidOf(listOf(b, 1)).gives;
        said[k]!.push(`${t}: ${g ? `${g.under.join(',')} / ${g.over.join(',')}` : 'whole'}`);
      });
    }
    // Each says something that moves, and where two models both drew a tick they drew the same.
    expect(new Set(said[0]!).size).toBeGreaterThan(ticksOf(solidGivesS()));
    for (const k of [1, 2]) {
      expect(said[k]!.length).toBeGreaterThan(1);
      for (const line of said[k]!) expect(said[0]!).toContain(line);
    }
  }, TEST_MS);

  it('(c) nothing jumps as the knight comes behind a solid: at the first tick the picture is R93\'s (the solid whole in its own place, nothing of it over him), and the part goes over him a step a tick', () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const s = b.solid.shape;
    const n = ticksOf(solidGivesS());
    b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
    b.state.rider.prev = { ...b.state.rider.pos };
    tick(b);
    // The share between the tick before and this one, at its start: as before he came.
    expect(solidsOf(listOf(b, 0)).length).toBe(1);
    expect(solidOf(listOf(b, 0)).gives).toBeUndefined();
    for (let i = 1; i <= n; i++) {
      if (i > 1) tick(b);
      const two = solidsOf(listOf(b, 1));
      expect(two.map((it) => it.givePart)).toEqual(['under', 'over']);
      expect(two[0]!.gives!.under[0]).toBeCloseTo(1 - i / n, CLOSE);
      expect(two[1]!.gives!.over[0]).toBeCloseTo(solidOverKnightShare() * i / n, CLOSE);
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
    // (5) While the knight is behind the solid the dead before it keep their place: right after the solid in its own place.
    b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
    b.state.rider.prev = { ...b.state.rider.pos };
    tick(b);
    const ridden = listOf(b);
    const under = ridden.indexOf(solidsOf(ridden)[0]!);
    expect(ridden.findIndex((it) => it.kind === 'enemy' && it.id === before.id && it.deadAt !== undefined)).toBe(under + 1);
  }, TEST_MS);

  it('(e) a flier aloft is laid over every standing solid, which does not give way for it; dead, it stays over the solid it died behind', () => {
    // The dead are listed for a painter alone (bodies.ts).
    paint('enemy', () => {});
    const b = bed(PHASE_1_WINDOWS[0]);
    const s = b.solid.shape;
    const spec = PHASE_1_BODIES[0]!;
    // Behind the solid as (b) places a body: on the ground the solid gives way for it, and it lies under it.
    const flier = placeBody(b.state, spec, s.x, s.y - s.r * 2);
    settle(b);
    let list = listOf(b);
    expect(underOf(list)).toEqual([SHARE]);
    expect(list.findIndex((it) => it.kind === 'enemy' && it.id === flier.id)).toBeLessThan(list.indexOf(solidOf(list)));
    // Aloft (src/sim/contract/types.ts, EnemyPose: its owner writes it).
    flier.pose = 'air';
    settle(b);
    list = listOf(b);
    expect(solidOf(list).gives).toBeUndefined();
    expect(list.findIndex((it) => it.kind === 'enemy' && it.id === flier.id)).toBeGreaterThan(list.indexOf(solidOf(list)));
    // It dies aloft: its dead body stays over the solid.
    b.state.clock.tick++;
    const killed: SimEvent = { type: 'enemyKilled', tick: b.state.clock.tick, id: flier.id, body: flier.body, form: flier.form, weapon: b.state.meta.start.loadout.starter, credit: true, pos: { ...flier.pos } };
    b.state.enemies = b.state.enemies.filter((e) => e.id !== flier.id);
    b.model.tick(b.state, [killed]);
    list = listOf(b);
    const dead = list.findIndex((it) => it.kind === 'enemy' && it.id === flier.id && it.deadAt !== undefined);
    expect(dead).toBeGreaterThan(list.indexOf(solidOf(list)));
    expect(solidOf(list).gives).toBeUndefined();
  }, TEST_MS);

  it('(1) a solid whose picture stands no higher than its foot gives way to nothing: a mark under its picture and the knight behind it leave it one whole item', () => {
    for (const window of PHASE_1_WINDOWS) {
      paint('solid', lowSolid);
      const b = bed(window, false);
      const s = b.solid.shape;
      mark(b.state, s.x, s.y - s.r / 4, s.r / 2);
      // The knight right behind its picture, nearer than the rules let him stand: his picture reaches over it.
      b.state.rider.pos = { x: s.x, y: s.y - s.r / 2 };
      b.state.rider.prev = { ...b.state.rider.pos };
      settle(b);
      const list = listOf(b);
      expect(solidsOf(list).length).toBe(1);
      expect(solidOf(list).gives).toBeUndefined();
      expect(solidOf(list).givePart).toBeUndefined();
    }
  }, TEST_MS);

  it('(d) a painted shadow lies on the ground: the solid is the LAST picture its painter lays, its box is that picture\'s alone, and the pictures before it are laid as they were, in the solid\'s own place alone', () => {
    const it0 = blankItem();
    it0.kind = 'solid'; it0.x = 3; it0.y = -2; it0.size = 0.5;
    const box = turnedBoxOf(shadowedSolid, it0)!;
    expect(box.pictures).toBe(2);
    expect(box.rot).toBe(0);
    expect({ x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 }).toEqual({ x0: 3 - WIDE * 0.5 / 2, y0: -2 - HIGH * 0.5, x1: 3 + WIDE * 0.5 / 2, y1: -2 });
    paint('solid', shadowedSolid);
    const b = bed(PHASE_1_WINDOWS[0], false);
    const s = b.solid.shape;
    // A mark far to the side of the solid, under its shadow's picture and clear of the solid's own: nothing gives way.
    mark(b.state, s.x + SHADOW_WIDE * s.r / 2 * Math.cos(SHADOW_TURN), s.y + SHADOW_WIDE * s.r / 2 * Math.sin(SHADOW_TURN), s.r / 2);
    settle(b);
    expect(solidOf(listOf(b)).gives?.gives ?? false).toBe(false);
    // A mark behind the solid's own picture: it gives way, and its shadow is laid as it was.
    b.state.hazards = [];
    mark(b.state, s.x, s.y - HIGH * s.r / 2, s.r);
    settle(b);
    const item = solidOf(listOf(b));
    expect(item.gives!.gives).toBe(true);
    expect(item.gives!.pictures).toBe(2);
    const laid: { frame: string; part: 'picture' | 'piece'; alpha: number; rot: number }[] = [];
    const sink = {
      add: () => undefined,
      picture: (frame: string, _x: number, _y: number, _sx: number, _sy: number, rot: number, _t: number, alpha: number) => { laid.push({ frame, part: 'picture', alpha, rot }); },
      part: (frame: string, _x: number, _y: number, _sx: number, _sy: number, rot: number, _t: number, alpha: number) => { laid.push({ frame, part: 'piece', alpha, rot }); },
    } as unknown as PictureSink;
    layItem(item, sink);
    expect(laid[0]).toEqual({ frame: 'a test shadow', part: 'picture', alpha: LAID.shadow, rot: SHADOW_TURN });
    expect(laid.filter((p) => p.frame === 'a test shadow').length).toBe(1);
    const pieces = laid.filter((p) => p.frame === 'a test');
    expect(pieces.length).toBe(2 + FOOT_RAMP_STEPS);
    expect(pieces.every((p) => p.part === 'piece')).toBe(true);
    expect(Math.min(...pieces.map((p) => p.alpha))).toBeCloseTo(LAID.picture * SHARE, CLOSE);
    // The knight behind it: the part laid after him is the solid's alone, no shadow a second time.
    b.state.hazards = [];
    b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
    b.state.rider.prev = { ...b.state.rider.pos };
    settle(b);
    const two = solidsOf(listOf(b));
    expect(two.map((it) => it.givePart)).toEqual(['under', 'over']);
    laid.length = 0;
    layItem(two[1]!, sink);
    expect(laid.length).toBeGreaterThan(0);
    expect(laid.every((p) => p.frame === 'a test' && p.part === 'piece')).toBe(true);
    laid.length = 0;
    layItem(two[0]!, sink);
    expect(laid.filter((p) => p.frame === 'a test shadow')).toEqual([{ frame: 'a test shadow', part: 'picture', alpha: LAID.shadow, rot: SHADOW_TURN }]);
  }, TEST_MS);

  it('(1) and (d) lays a solid that gives way in pieces: its shadow as it was, its foot whole, a ramp of FOOT_RAMP_STEPS steps over the foot, the rest at its strength; and after the knight the part over the foot alone', () => {
    paint('solid', tallSolid);
    interface Laid { part: 'add' | 'picture' | 'piece'; alpha: number; y0?: number; y1?: number; x0?: number; x1?: number }
    const laid: Laid[] = [];
    const sink = {
      add: (_s: unknown, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _c: number, alpha: number) => { laid.push({ part: 'add', alpha }); },
      picture: (_f: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _t: number, alpha: number) => { laid.push({ part: 'picture', alpha }); },
      part: (_f: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _t: number, alpha: number, _ax: number, _ay: number, _add: boolean, x0: number, y0: number, x1: number, y1: number) => { laid.push({ part: 'piece', alpha, x0, y0, x1, y1 }); },
    } as unknown as PictureSink;
    const r = settingNumber('prop_small_radius_L');
    const it0 = blankItem();
    it0.kind = 'solid'; it0.look = 'small'; it0.size = r;
    // Whole: as its painter lays it.
    layItem(it0, sink);
    expect(laid).toEqual([{ part: 'add', alpha: LAID.shadow }, { part: 'picture', alpha: LAID.picture }]);
    // Giving way, in its own place.
    const g = blankGive(1);
    g.painted = true; g.x0 = -WIDE * r / 2; g.x1 = WIDE * r / 2; g.y0 = -HIGH * r; g.y1 = 0;
    columnsOf(g, solidCircle(0, 0, r));
    g.lossNow[0] = g.lossBefore[0] = 1 - SHARE;
    strengthsAt(g, 1, solidOverKnightShare());
    expect(g.gives).toBe(true);
    expect(g.covers).toBe(false);
    it0.gives = g; it0.givePart = 'under';
    laid.length = 0;
    layItem(it0, sink);
    const step = r * FOOT_RAMP_STEP_OF_RADIUS;
    const line = -r;
    const ramp = (k: number, i: number): number => k + (1 - k) * (1 - i / (FOOT_RAMP_STEPS + 1));
    const want: Laid[] = [{ part: 'add', alpha: LAID.shadow }, { part: 'piece', alpha: LAID.picture, x0: -Infinity, x1: Infinity, y0: line, y1: Infinity }];
    for (let i = 1; i <= FOOT_RAMP_STEPS; i++) want.push({ part: 'piece', alpha: LAID.picture * ramp(SHARE, i), x0: -Infinity, x1: Infinity, y0: line - i * step, y1: line - (i - 1) * step });
    want.push({ part: 'piece', alpha: LAID.picture * SHARE, x0: -Infinity, x1: Infinity, y0: -Infinity, y1: line - FOOT_RAMP_STEPS * step });
    expect(laid).toEqual(want);
    // The pieces lie edge to edge from top to bottom, and each step of the ramp is stronger than the one over it.
    const pieces = laid.filter((p) => p.part === 'piece').sort((p, q) => p.y0! - q.y0!);
    for (let i = 1; i < pieces.length; i++) {
      expect(pieces[i]!.y0).toBe(pieces[i - 1]!.y1);
      expect(pieces[i]!.alpha).toBeGreaterThan(pieces[i - 1]!.alpha);
    }
    // The knight behind it: in its own place the foot and the ramp down to nothing; after him the part over the foot, no shadow, no foot.
    g.lossNow[0] = g.lossBefore[0] = 0;
    g.overNow[0] = g.overBefore[0] = 1;
    strengthsAt(g, 1, solidOverKnightShare());
    expect(g.covers).toBe(true);
    laid.length = 0;
    layItem(it0, sink);
    expect(laid.filter((p) => p.part === 'add').length).toBe(1);
    expect(laid.filter((p) => p.part === 'piece' && p.y1 === Infinity)).toEqual([{ part: 'piece', alpha: LAID.picture, x0: -Infinity, x1: Infinity, y0: line, y1: Infinity }]);
    expect(laid.filter((p) => p.part === 'piece' && p.y0 === -Infinity)).toEqual([]);
    it0.givePart = 'over';
    laid.length = 0;
    layItem(it0, sink);
    expect(laid.every((p) => p.part === 'piece' && p.y1! <= line)).toBe(true);
    expect(laid.find((p) => p.y0 === -Infinity)).toMatchObject({ alpha: LAID.picture * solidOverKnightShare() });
    expect(laid.length).toBe(1 + FOOT_RAMP_STEPS);
    // A sink that cannot cut a picture: the whole picture at the least strength in its own place (none here), the greatest after him.
    const plain = { add: sink.add, picture: sink.picture } as unknown as PictureSink;
    laid.length = 0;
    layItem(it0, plain);
    expect(laid).toEqual([{ part: 'picture', alpha: LAID.picture * solidOverKnightShare() }]);
    it0.givePart = 'under';
    laid.length = 0;
    layItem(it0, plain);
    expect(laid).toEqual([{ part: 'add', alpha: LAID.shadow }]);
    // The sink is as it was after: the next thing laid into it is whole.
    laid.length = 0;
    it0.gives = undefined; it0.givePart = undefined;
    layItem(it0, sink);
    expect(laid.map((p) => p.alpha)).toEqual([LAID.shadow, LAID.picture]);
    // The stand-in (no painter) is its foot alone: laid as it was whatever the item says, and not a second time after the knight.
    for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    laid.length = 0;
    layItem(it0, sink);
    const whole = laid.map((p) => p.alpha);
    expect(whole.length).toBeGreaterThan(0);
    it0.gives = g; it0.givePart = 'under';
    laid.length = 0;
    layItem(it0, sink);
    expect(laid.map((p) => p.alpha)).toEqual(whole);
    it0.givePart = 'over';
    laid.length = 0;
    layItem(it0, sink);
    expect(laid).toEqual([]);
  }, TEST_MS);
});
