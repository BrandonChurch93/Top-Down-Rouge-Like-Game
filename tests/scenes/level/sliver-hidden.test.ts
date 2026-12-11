// A BODY OF WHICH ONLY A SLIVER SHOWS COUNTS AS HIDDEN (the mapper's row O1264; the lead's sc167 of Dec 10,
// 2026, 4:45 AM MT, point 5: "a body of which only a sliver shows counts as hidden and the solid gives way.
// The measure is yours: ONE named number on the draw side, a share of the bodys drawn pixels; no number of
// the rules moves"). Found by the floors' builder on the built page (his sheet of 4:41 AM MT): a Fodder body
// straight behind a standing stone showed a few rows of its mane over the stone's top, and by the letter of
// the ruling of Dec 4, 2026, 2:18 PM MT, point 3 ("only when NO part of its picture shows") the stone stood
// whole over him.
// The scene reckons what shows of a body by the body's picture as it takes it (model.ts, bodyBox) against
// what stands of the solid (give-way.ts): the part of that box beside the solid's two sides and over its
// tops, strip by strip where the picture says its tops, as a share of the whole box. A body counts as hidden
// where that share is no more than the model's number (SceneModel.bodySliverShare, which starts from the
// named one, give-way.ts BODY_SLIVER_SHARE) and some of it lies behind the solid.
// THE NUMBER IS NOT HELD HERE: each test sets the share it proves with, a measure of the test's own picture,
// so that the lead's fixing of the number moves no test of this file.
// The pack here is the test's own, held by name (src/world/sheets/pack.ts, hold). Every expected number is
// read from the data or is a measure of the test's own (named below).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { solidCircle, ticksOf } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { drawnHeightL } from '../../../src/scenes/level/bodies';
import * as giveWay from '../../../src/scenes/level/give-way';
import { solidGivesS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PACKER, drop, hold } from '../../../src/world/sheets/pack';
import type { FrameInfo, PackJson } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it holds a pack of its own, with no picture, and rides no loop. */
const TEST_MS = 60_000;
/** The test's own picture of a solid: this many of its radius wide about its middle and this many high over its anchor. No number of the game. */
const WIDE = 6;
const HIGH = 8;
/** The share of the picture's height, from its top, at which the paint of a LOW strip begins. The test's own. */
const LOW = 3 / 4;
/** How far north of the solid's middle the feet of the test's body stand, in the solid's radius. The test's own. */
const FEET = 3 / 2;
/** The share of the body's width that the test lays past the solid's side. The test's own. */
const BESIDE = 1 / 8;
/** How far the test's body is moved off the solid's middle to lie across two strips unevenly, as a share of its width. The test's own. */
const OFF = 1 / 4;
/** A hair's breadth of the test's own: in L, and as a share. No number of the game. */
const HAIR_L = 1 / 1024;
const HAIR = 1 / 1024;
/** The strength the test's painters lay a picture at. */
const LAID = 0.75;
const WHITE = 0xffffff;

/** The frames of the test's pack: one whose paint stands to the picture's top, one low all across, one low in its right half. */
const STANDS = 'sliver-test/stands';
const LOW_TOP = 'sliver-test/low-top';
const HALF_LOW = 'sliver-test/half-low';
/** A frame no pack holds: it says nothing. */
const SILENT = 'a test';

const frame = (more: Partial<FrameInfo>): FrameInfo => ({ sheet: 0, x: 0, y: 0, w: 1, h: 1, wL: 1, hL: 1, ax: 0.5, ay: 1, ...more });
const PACK = {
  pack: 'sliver-test', packer: PACKER, format: 'png', pxPerL: 1,
  sheets: [{ file: 'none.png', width: 1, height: 1, bytes: 0, sha256: '' }],
  parts: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0,
  frames: {
    [STANDS]: frame({ lies: 'stands' }),
    [LOW_TOP]: frame({ lies: 'stands', top: [LOW, LOW, LOW, LOW] }),
    [HALF_LOW]: frame({ lies: 'stands', top: [0, LOW] }),
  },
} as unknown as PackJson;

/** A tall picture of the frame `name`, its foot on the anchor. `mirror`: laid left to right. */
function tall(sink: WorldSink, item: WorldItem, name: string, mirror = false): void {
  const wide = WIDE * item.size;
  sink.picture(name, item.x, item.y, mirror ? -wide : wide, HIGH * item.size, 0, WHITE, LAID, 0.5, 1);
}
const painterOf = (name: string, mirror = false): WorldPainter => (item, sink) => tall(sink, item, name, mirror);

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
/** The share of the body's height that shows over a LOW top: its head stands FEET + 1 radii over the solid's middle, the paint HIGH * (1 - LOW). */
const OVER = FEET + 1 - HIGH * (1 - LOW);

interface Bed { state: State; model: SceneModel; solid: Solid; r: number }
/** The demo state of a window, emptied of bodies, marks and solids, with one round solid well inside the view, and a model that counts a body as hidden by `share`. */
function bed(window: string, painter: WorldPainter, share: number): Bed {
  paint(painter);
  const state = demoScene(aspectOf(window)).state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const r = BODY_HIGH;
  const solid: Solid = { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  state.field.solids = [solid];
  const model = new SceneModel();
  (model as unknown as { bodySliverShare: number }).bodySliverShare = share;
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
/** Whether the solid in its own place is thinned in some column. */
const givesWay = (list: DrawItem[]): boolean => list.filter((it) => it.kind === 'solid')[0]!.gives?.gives ?? false;
/** The test's body, its feet FEET radii north of the round solid's middle, its picture's middle `dx` from the solid's. */
function body(b: Bed, dx: number): void {
  const s = b.solid.shape;
  placeBody(b.state, PHASE_1_BODIES[0]!, s.x + dx, s.y - FEET * b.r);
}
/** Whether the solid gives way to the test's body at `dx`, by a model that counts with `share`. */
function gives(window: string, painter: WorldPainter, share: number, dx: number): boolean {
  const b = bed(window, painter, share);
  body(b, dx);
  return givesWay(settle(b));
}

describe('O1264, the lead\'s sc167 point 5: a body of which only a sliver shows counts as hidden, and the solid gives way', () => {
  it('the test\'s measures hold: the shares it proves with lie between nothing and the whole, with a hair to spare', () => {
    expect(OVER).toBeGreaterThan(HAIR);
    expect(OVER).toBeLessThan(1 - HAIR);
    expect(BESIDE).toBeGreaterThan(HAIR);
    expect(BESIDE + (1 - BESIDE) * OVER).toBeLessThan(1 - HAIR);
    expect(OFF).toBeGreaterThan(0);
    expect(OFF).toBeLessThan(1 / 2);
  }, TEST_MS);

  // The lead's word on the number (sc168 of Dec 10, 2026, 5:43 AM MT, point 1, from the sheet of 5:29 AM MT):
  // the stone gives way for a foe of whose box about a third shows (the sheet's row 2) and stands whole
  // where more than a half shows (its row 3). The number itself is named in give-way.ts alone.
  it('the model starts from the one named number of the draw side: a share over a third, so that a sliver counts as hidden, and under a half', () => {
    const named = (giveWay as Record<string, unknown>)['BODY_SLIVER_SHARE'];
    expect(typeof named).toBe('number');
    expect(named as number).toBeGreaterThan(1 / 3);
    expect(named as number).toBeLessThan(1 / 2);
    expect((new SceneModel() as unknown as { bodySliverShare: number }).bodySliverShare).toBe(named);
  }, TEST_MS);

  it('over the painted top: a body whose head shows over a low top by a share of its height is hidden by a number just over that share and not by one just under it; by nothing it is not hidden (the letter of Dec 4)', () => {
    for (const window of PHASE_1_WINDOWS) {
      expect(gives(window, painterOf(LOW_TOP), OVER + HAIR, 0), `${window}: just over`).toBe(true);
      expect(gives(window, painterOf(LOW_TOP), OVER - HAIR, 0), `${window}: just under`).toBe(false);
      expect(gives(window, painterOf(LOW_TOP), 0, 0), `${window}: nothing`).toBe(false);
      // CONTROL: under a top as high as the picture nothing of him shows, and the solid gives way by any number.
      expect(gives(window, painterOf(STANDS), 0, 0), `${window}: the control`).toBe(true);
    }
  }, TEST_MS);

  it('strip by strip: what shows is counted by the width of each strip the body lies under, and turned with a picture laid left to right', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const mirror of [false, true]) {
        // The body OFF of its width right of the solid's middle: the larger part of it under the right half.
        // The low half is the right one, or the left one of a picture laid left to right.
        const underLow = mirror ? 1 / 2 - OFF : 1 / 2 + OFF;
        const shows = underLow * OVER;
        expect(gives(window, painterOf(HALF_LOW, mirror), shows + HAIR, OFF * BODY_HIGH), `${window}: mirror ${mirror}, just over`).toBe(true);
        expect(gives(window, painterOf(HALF_LOW, mirror), shows - HAIR, OFF * BODY_HIGH), `${window}: mirror ${mirror}, just under`).toBe(false);
      }
    }
  }, TEST_MS);

  it('beside the solid: a body that reaches past the side of what stands by a share of its width is hidden by a number just over that share and not by one just under it; so by a picture that says no tops', () => {
    for (const window of PHASE_1_WINDOWS) {
      for (const name of [STANDS, SILENT]) {
        for (const side of [-1, 1]) {
          // The solid's radius is the body's drawn height: from the rim, half its width inside, and BESIDE of it out.
          const dx = side * BODY_HIGH * (1 / 2 + BESIDE);
          expect(gives(window, painterOf(name), BESIDE + HAIR, dx), `${window}: ${name}, side ${side}, just over`).toBe(true);
          expect(gives(window, painterOf(name), BESIDE - HAIR, dx), `${window}: ${name}, side ${side}, just under`).toBe(false);
        }
      }
    }
  }, TEST_MS);

  it('beside it and over its top at once: the two parts are counted once, as one share of the body\'s picture', () => {
    for (const window of PHASE_1_WINDOWS) {
      const dx = BODY_HIGH * (1 / 2 + BESIDE);
      const shows = BESIDE + (1 - BESIDE) * OVER;
      expect(gives(window, painterOf(LOW_TOP), shows + HAIR, dx), `${window}: just over`).toBe(true);
      expect(gives(window, painterOf(LOW_TOP), shows - HAIR, dx), `${window}: just under`).toBe(false);
    }
  }, TEST_MS);

  it('a body no part of which lies behind the solid leaves it whole by any number, and one a hair of which does is hidden by a number a hair under the whole', () => {
    for (const window of PHASE_1_WINDOWS) {
      const whole = 1 - HAIR;
      // Wholly beside what stands: its picture begins a hair past the rim.
      expect(gives(window, painterOf(STANDS), whole, BODY_HIGH * (3 / 2) + HAIR_L), `${window}: wholly beside`).toBe(false);
      // The half of it behind what stands: hidden by that number.
      expect(gives(window, painterOf(STANDS), whole, BODY_HIGH), `${window}: half behind`).toBe(true);
    }
  }, TEST_MS);
});
