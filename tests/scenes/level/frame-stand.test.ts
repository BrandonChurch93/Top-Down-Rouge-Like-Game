// WHAT A PACK SAYS OF A FRAME, READ BY THE SCENE (the mapper's row O1261: the lead's order of Dec 4, 2026,
// 3:53 PM MT, "(a) the top of what stands by column and a word telling a flat picture from a standing one:
// asked by the scene, baked by the floors' builder, named by the contract's builder"; src/contracts/world.ts,
// FrameStand: `lies` and `top`). The scene asked for the two words to end two picks of its own, and read
// neither:
//  - THE WORD (`lies`): "of the pictures a painter lays for a solid the LAST is the solid" (measure.ts,
//    turnedBoxOf). A frame that says 'stands' is the solid wherever it is laid in the painter's order; one
//    that says 'flat' lies on the ground and is neither the solid nor cut; one that says nothing is read as
//    before (FrameStand: "read as nothing, never as flat, and the scene's own marked pick stays").
//  - THE TOPS (`top`): "the scene knows a picture's box and not its outline" (give-way.ts, GiveWay.high;
//    model.ts, bodyHidden). Where the one picture that stands says its tops, a body of which a part shows
//    over the painted top is not hidden (the lead's ruling of Dec 4, 2026, 2:18 PM MT, point 3: "a living
//    body gives the solid way only when NO part of its picture shows beside the solid"), and neither a danger
//    mark nor the knight over the painted top lies behind anything.
// The pack here is the test's own, held by name (src/world/sheets/pack.ts, hold: "a test may, with no picture
// at all"). Every expected number is read from the data or is a measure of the test's own (named below).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, solidCapsule, solidCircle, ticksOf } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { drawnHeightL } from '../../../src/scenes/level/bodies';
import { blankItem, riderRadius, solidGivesS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { turnedBoxOf } from '../../../src/scenes/level/measure';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PACKER, drop, hold } from '../../../src/world/sheets/pack';
import type { FrameInfo, PackJson } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it holds a pack of its own, with no picture, and rides no loop. */
const TEST_MS = 60_000;
/** The test's own picture of a solid: this many of its radius wide about its middle and this many high over its anchor. No number of the game. */
const WIDE = 6;
const HIGH = 8;
/** The test's long solid: this many of its radius long, its picture as long. No number of the game. */
const LONG = 24;
/** The share of the picture's height, from its top, at which the paint of a LOW strip begins. The test's own. */
const LOW = 3 / 4;
/** The strips of the test's notched frame: this many a radius of the solid. The test's own. */
const STRIPS_A_RADIUS = 4;
/** How far north of the solid's middle the feet of the test's body stand, in the solid's radius. The test's own. */
const FEET = 3 / 2;
/** The test's flat picture laid over a solid: this many of its radius wide, turned by FLAT_TURN. No number of the game. */
const FLAT_WIDE = 12;
const FLAT_TURN = Math.PI / 5;
/** Ticks far enough off that a test's mark neither lands nor ends in it. No number of the game. */
const FAR_TICKS = 100_000;
/** A hair's breadth of the test's own, in L. No number of the game. */
const HAIR_L = 1 / 1024;
/** The strength the test's painters lay a picture at. */
const LAID = 0.75;
const WHITE = 0xffffff;
const OUTSET = settingNumber('mark_paint_outset_L');

/** The frames of the test's pack. */
const STANDS = 'stand-test/stands';
const FLAT = 'stand-test/flat';
const LOW_TOP = 'stand-test/low-top';
const NOTCHED = 'stand-test/notched';
const HALF_LOW = 'stand-test/half-low';
/** A frame no pack holds: it says nothing. */
const SILENT = 'a test';

/** The notched frame's strips: all whole to the picture's top but one, which holds no paint; the one that begins at the left rim of a round solid's foot. */
const NOTCH_STRIPS = WIDE * STRIPS_A_RADIUS;
const NOTCH_AT = (WIDE / 2 - 1) * STRIPS_A_RADIUS;
const notched = Array.from({ length: NOTCH_STRIPS }, (_, i) => (i === NOTCH_AT ? 1 : 0));

const frame = (more: Partial<FrameInfo>): FrameInfo => ({ sheet: 0, x: 0, y: 0, w: 1, h: 1, wL: 1, hL: 1, ax: 0.5, ay: 1, ...more });
const PACK = {
  pack: 'stand-test', packer: PACKER, format: 'png', pxPerL: 1,
  sheets: [{ file: 'none.png', width: 1, height: 1, bytes: 0, sha256: '' }],
  parts: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0,
  frames: {
    [STANDS]: frame({ lies: 'stands' }),
    [FLAT]: frame({ lies: 'flat' }),
    [LOW_TOP]: frame({ lies: 'stands', top: [LOW, LOW, LOW, LOW] }),
    [NOTCHED]: frame({ lies: 'stands', top: notched }),
    [HALF_LOW]: frame({ lies: 'stands', top: [0, LOW] }),
  },
} as unknown as PackJson;

/** A tall picture of the frame `name`, its foot on the anchor; a long solid's as long as the solid. `mirror`: laid left to right. */
function tall(sink: WorldSink, item: WorldItem, name: string, mirror = false, dx = 0): void {
  const wide = item.x2 !== 0 ? 2 * (Math.abs(item.x2) + item.size) : WIDE * item.size;
  sink.picture(name, item.x + dx, item.y, mirror ? -wide : wide, HIGH * item.size, 0, WHITE, LAID, 0.5, 1);
}
/** A flat picture over the solid's place, wide, low and turned. */
function flat(sink: WorldSink, item: WorldItem, name: string): void {
  sink.picture(name, item.x, item.y, FLAT_WIDE * item.size, item.size, FLAT_TURN, WHITE, LAID);
}
const painterOf = (name: string, mirror = false): WorldPainter => (item, sink) => tall(sink, item, name, mirror);
/** The solid first, then a flat picture laid over its foot: the word says which is which. */
const flatLast: WorldPainter = (item, sink) => { tall(sink, item, STANDS); flat(sink, item, FLAT); };
/** The same two by frames that say nothing: the scene's pick reads the last as the solid. */
const silentFlatFirst: WorldPainter = (item, sink) => { flat(sink, item, 'a test shadow'); tall(sink, item, SILENT); };
/** Two pictures that stand, the second half a picture's width to the right of the first. */
const twoStand: WorldPainter = (item, sink) => { tall(sink, item, STANDS); tall(sink, item, STANDS, false, WIDE * item.size / 2); };

let painted = false;
function paint(painter: WorldPainter): void {
  if (painted) unregister('solid', ANY, ANY);
  register('solid', ANY, ANY, painter);
  painted = true;
}
beforeEach(() => hold(PACK));
afterEach(() => {
  if (painted) unregister('solid', ANY, ANY);
  painted = false;
  drop(PACK);
});

/** How high the test's body is drawn, in L: the round solid of a bed is as wide in its radius, so the body's picture fits between its two sides with as much to spare. */
const BODY_HIGH = drawnHeightL(placeBody(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state, PHASE_1_BODIES[0]!, 0, 0).radius);

interface Bed { state: State; model: SceneModel; solid: Solid; r: number }
/** The demo state of a window, emptied of bodies, marks and solids, with one solid well inside the view: a round one, or a long level one. */
function bed(window: string, painter: WorldPainter, long = false): Bed {
  paint(painter);
  const state = demoScene(aspectOf(window)).state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const r = long ? settingNumber('prop_small_radius_L') : BODY_HIGH;
  const solid: Solid = long
    ? { id: 1, class: 'long', shape: solidCapsule(v.x, v.y + v.h / 4, LONG * r, 2 * r, 0) }
    : { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  state.field.solids = [solid];
  // The knight south of a long solid, in front of it: the demo stands him north of its middle, behind it.
  if (long) {
    state.rider.pos = { x: solid.shape.x, y: solid.shape.y + HIGH * r };
    state.rider.prev = { ...state.rider.pos };
  }
  const model = new SceneModel();
  // The reading of the tops is proved by the letter: a body of which ANY part shows is not hidden (the share
  // nothing; the sliver's own share is proved in sliver-hidden.test.ts).
  model.bodySliverShare = 0;
  model.tick(state, []);
  return { state, model, solid, r };
}
/** As many ticks as a solid takes to give way whole, and one more; then the list of a picture. */
function settle(b: Bed): DrawItem[] {
  for (let i = 0; i <= ticksOf(solidGivesS()); i++) {
    b.state.clock.tick++;
    b.model.tick(b.state, []);
  }
  return copy(b.model.list(b.state, 1));
}
const solidsOf = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid');
/** Whether the solid in its own place is thinned in some column. */
const givesWay = (list: DrawItem[]): boolean => solidsOf(list)[0]!.gives?.gives ?? false;
/** Whether a part of the solid is laid after the knight. */
const goesOver = (list: DrawItem[]): boolean => solidsOf(list).some((it) => it.givePart === 'over');
/** A danger mark of an enemy, a round tell of the radius `r` about (x, y). */
function mark(state: State, x: number, y: number, r: number): void {
  const t = state.clock.tick;
  addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x, y, r }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
}
/** The test's body, its feet FEET radii north of the round solid's middle, its picture's middle `dx` from the solid's. */
function body(b: Bed, dx: number): void {
  const s = b.solid.shape;
  placeBody(b.state, PHASE_1_BODIES[0]!, s.x + dx, s.y - FEET * b.r);
}

describe('FrameStand.lies, read by the scene: the word tells the solid from what lies under or over it', () => {
  it('a picture that says it lies flat, laid LAST, is not the solid: the box is the standing picture\'s', () => {
    const it0 = blankItem();
    it0.kind = 'solid'; it0.x = 3; it0.y = -2; it0.size = 0.5;
    const box = turnedBoxOf(flatLast, it0)!;
    expect(box.pictures).toBe(2);
    expect(box.rot).toBe(0);
    expect({ x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 }).toEqual({ x0: 3 - WIDE * 0.5 / 2, y0: -2 - HIGH * 0.5, x1: 3 + WIDE * 0.5 / 2, y1: -2 });
  }, TEST_MS);

  it('two pictures that say they stand are the solid together: the box holds both', () => {
    const it0 = blankItem();
    it0.kind = 'solid'; it0.x = 3; it0.y = -2; it0.size = 0.5;
    const box = turnedBoxOf(twoStand, it0)!;
    expect(box.pictures).toBe(2);
    expect({ x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 }).toEqual({ x0: 3 - WIDE * 0.5 / 2, y0: -2 - HIGH * 0.5, x1: 3 + WIDE * 0.5, y1: -2 });
  }, TEST_MS);

  it('CONTROL: frames that say nothing are read by the scene\'s pick, the last picture laid is the solid', () => {
    const it0 = blankItem();
    it0.kind = 'solid'; it0.x = 3; it0.y = -2; it0.size = 0.5;
    const box = turnedBoxOf(silentFlatFirst, it0)!;
    expect(box.pictures).toBe(2);
    expect(box.rot).toBe(0);
    expect({ x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 }).toEqual({ x0: 3 - WIDE * 0.5 / 2, y0: -2 - HIGH * 0.5, x1: 3 + WIDE * 0.5 / 2, y1: -2 });
  }, TEST_MS);

  it('the picture that stands is the one cut where the solid gives way, and the flat one is laid whole, once, in the solid\'s own place', () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window, flatLast);
      const s = b.solid.shape;
      // A mark behind the standing picture's upper half, clear of the flat picture's box.
      mark(b.state, s.x, s.y - HIGH * b.r / 2, b.r / 2);
      const item = solidsOf(settle(b))[0]!;
      expect(item.gives?.gives ?? false, `${window}: gives way to the mark`).toBe(true);
      const laid: { frame: string; part: 'picture' | 'piece' }[] = [];
      const sink = {
        add: () => undefined,
        picture: (name: string) => { laid.push({ frame: name, part: 'picture' }); },
        part: (name: string) => { laid.push({ frame: name, part: 'piece' }); },
      } as unknown as PictureSink;
      layItem(item, sink);
      expect(laid.filter((p) => p.frame === FLAT), `${window}: the flat picture`).toEqual([{ frame: FLAT, part: 'picture' }]);
      const stone = laid.filter((p) => p.frame === STANDS);
      expect(stone.length, `${window}: the standing picture in pieces`).toBeGreaterThan(1);
      expect(stone.every((p) => p.part === 'piece')).toBe(true);
    }
  }, TEST_MS);
});

describe('FrameStand.top, read by the scene: a solid hides no more than is painted of it', () => {
  it('the test\'s measures hold: the body fits between the round solid\'s sides, and the low top lies between its feet and its head', () => {
    // The solid's radius is the body's drawn height: twice as wide a foot as the body's picture.
    const painted = HIGH * (1 - LOW);
    expect(painted).toBeGreaterThan(FEET);
    expect(painted).toBeLessThan(FEET + 1);
    expect(FEET).toBeGreaterThan(1);
    expect(FEET + 1).toBeLessThan(HIGH);
    expect(NOTCH_AT).toBeLessThan(NOTCH_STRIPS / 2 - 1);
    // The test's mark, its paint's outset with it, lies wholly over the low half's painted top.
    const r = settingNumber('prop_small_radius_L');
    expect(r / 2 + OUTSET).toBeLessThan(HIGH * LOW * r / 2);
  }, TEST_MS);

  it('a body whose head shows over the painted top is not hidden: the solid stays whole; under a top as high as the picture it gives way (CONTROL)', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const name of [STANDS, LOW_TOP]) {
        const b = bed(window, painterOf(name));
        body(b, 0);
        expect(givesWay(settle(b)), `${window}: ${name}`).toBe(name === STANDS);
      }
    }
  }, TEST_MS);

  it('the tops are read strip by strip across the body, and turned with a picture laid left to right', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const mirror of [false, true]) {
        for (const side of [-1, 1]) {
          const b = bed(window, painterOf(NOTCHED, mirror));
          // The body against one rim of the foot, a hair inside it: its picture reaches from the rim to the solid's middle.
          body(b, side * (b.r - BODY_HIGH / 2 - HAIR_L));
          // The strip that holds no paint stands at the left rim, or at the right one of a picture laid left to right.
          const overNotch = (side === -1) !== mirror;
          expect(givesWay(settle(b)), `${window}: mirror ${mirror}, side ${side}`).toBe(!overNotch);
        }
      }
    }
  }, TEST_MS);

  it('a danger mark over the painted top of a long solid\'s low half thins nothing; behind the half that stands to the picture\'s top it thins it (CONTROL)', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const side of [-1, 1]) {
        const b = bed(window, painterOf(HALF_LOW), true);
        const s = b.solid.shape;
        const half = (s.kind === 'capsule' ? Math.abs(s.hx) : 0) + s.r;
        // In the middle of the half, halfway between the picture's top and the low half's painted top.
        mark(b.state, s.x + side * half / 2, s.y - HIGH * b.r + HIGH * LOW * b.r / 2, b.r / 2);
        expect(givesWay(settle(b)), `${window}: side ${side}`).toBe(side === -1);
      }
    }
  }, TEST_MS);

  it('the knight north of the painted top of a long solid\'s low half has nothing laid over him; behind the half that stands to the picture\'s top a part goes over him (CONTROL)', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const side of [-1, 1]) {
        const b = bed(window, painterOf(HALF_LOW), true);
        const s = b.solid.shape;
        const half = (s.kind === 'capsule' ? Math.abs(s.hx) : 0) + s.r;
        // His whole box north of the low half's painted top, under the picture's top.
        const top = s.y - HIGH * b.r + HIGH * LOW * b.r;
        b.state.rider.pos = { x: s.x + side * half / 2, y: top - riderRadius() - b.r };
        b.state.rider.prev = { ...b.state.rider.pos };
        expect(goesOver(settle(b)), `${window}: side ${side}`).toBe(side === -1);
      }
    }
  }, TEST_MS);
});
