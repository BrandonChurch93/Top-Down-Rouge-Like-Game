// THE BOXES A MARK'S EDGES ARE LEFT OUT OF, ON THE VIEW'S OWN SINK (the lead's ruling of Dec 7, 2026, 3:12 AM
// MT, row (a): "both lines left out of the box of EVERY body laid in the picture and of every health mark, so
// over a foe stands only what addendum 029 ruled"; kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 3:
// "Never the whole rim. The dark outer edge ... are not drawn above a body", rule 5: the line "lies under
// every health mark"; src/contracts/world.ts, WorldSink.coverBox). The cut is the marks' painter's; what the
// scene owes him is held here, in every window of Phase 1:
//  - THE WORD STANDS on the sink of every item with `edges`, the sink a line is cut by the standing solids
//    with included;
//  - ONE BOX AN ITEM, IN THE ORDER LAID: walked from 0 until null it gives the box about the pictures of each
//    item of the kind `enemy` and each of the kind `health` laid in THIS picture, a body laid by two pictures
//    one box about both, and nothing else: not the knight's (riderBox is his), not the ring of his safety, not
//    a standing solid's;
//  - NULL past the last, and for a place that is no place of the list;
//  - THIS PICTURE'S BOX ALONE, of a maker too: where a maker's pictures were larger in the picture before,
//    `laidBox(maker)` answers the grown box and the body's row of `coverBox` the box of this picture;
//  - A STAND-IN'S SHAPES have no box: with no painter of `health` the health marks are in no row, with none
//    of `enemy` no body is, and the word stands all the same;
//  - the view's own door, LevelView.coverBox(i), says the same rows after the picture.
// Not a test of the view's zoom: the bed is laid at a view of 1 by name. No number of the game is typed: every
// length is a setting, a body's own size or a count of the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { greatsword } from '../../../src/sim/weapons/greatsword';
import type { LaidBox, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { RIDER_FORM, riderRadius } from '../../../src/scenes/level/kinds';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view. */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  unregister(kind, ANY, ANY);
  register(kind, ANY, ANY, painter);
  if (!lines.some((l) => l[0] === kind)) lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  viewModule.setFrameSource(null);
});

const R = riderRadius();
/** How long a laid thing stands: a named time of the data, longer than the test's pictures. */
const STANDS = ticksOf(settingNumber('arrival_grace_s'));

/** The test's own sheet and the frame in it, in pixels, a trimmed frame: no number of the game. */
const SHEET = { w: 256, h: 256 };
const WHOLE = { w: 120, h: 160 };
const TRIM = { x: 12, y: 24, w: 90, h: 130 };
const FRAME = 'test/body';
const WHITE = 0xffffff;
/** The test's own pictures, in the item's own size across and high over its feet. */
const BODY = { w: 6, h: 8 };
const CREST = { w: 2, h: 12 };
const BAR = { w: 4, h: 1 };
const KNIGHT = { w: 5, h: 7 };
const RING = { w: 40, h: 40 };
/** How much larger a body is drawn in the first picture than in those after: the test's own. */
const FIRST_LARGER = 2;

/** The box of the test's frame laid with its feet at (x, y), `sx` across and `sy` high: what the frame holds of it. */
function boxAt(x: number, y: number, sx: number, sy: number): LaidBox {
  const xa = x + ((TRIM.x - WHOLE.w / 2) * sx) / WHOLE.w;
  const xb = x + ((TRIM.x + TRIM.w - WHOLE.w / 2) * sx) / WHOLE.w;
  const ya = y + ((TRIM.y - WHOLE.h) * sy) / WHOLE.h;
  const yb = y + ((TRIM.y + TRIM.h - WHOLE.h) * sy) / WHOLE.h;
  return { x0: Math.min(xa, xb), y0: Math.min(ya, yb), x1: Math.max(xa, xb), y1: Math.max(ya, yb) };
}
/** The box about two. */
function about(a: LaidBox, b: LaidBox): LaidBox {
  return { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) };
}

/** A row the test's own painters laid, in the order laid. */
interface Row { kind: ItemKind; id: number; box: LaidBox }
/** What a painter of the row hazard found on its sink with `edges`. */
interface Asked { id: number; has: boolean; rows: LaidBox[]; made: LaidBox | null; past: (LaidBox | null)[]; sink: WorldSink }

/** The most rows one walk reads before it stops: a bound of the test's own, over any crowd of the bed. */
const MOST_ROWS = 4096;

describe('row (a): the boxes of every body and every health mark on the view\'s sink, for a mark\'s edges', () => {
  it('holds in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
      const state: State = dev.state;
      state.hazards = [];
      state.shapes = [];
      const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
      const texture = new pixi.Texture({
        source,
        frame: new pixi.Rectangle(0, 0, TRIM.w, TRIM.h),
        orig: new pixi.Rectangle(0, 0, WHOLE.w, WHOLE.h),
        trim: new pixi.Rectangle(TRIM.x, TRIM.y, TRIM.w, TRIM.h),
      });
      viewModule.setFrameSource((frame) => (frame === FRAME ? texture : null));
      const { x, y } = state.rider.pos;
      const tick = state.clock.tick;
      const body = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
      const mark = (shape: HazardShape, more: Partial<Hazard>): Hazard => addHazard(state, {
        ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Heavy', phase: 'live',
        shape: shape as unknown as Hazard['shape'],
        liveAt: tick, endAt: tick + STANDS * 2, once: false, raw: state.rider.maxHp, own: {}, ...more,
      });
      const ofBody = mark({ kind: 'circle', x: x + R * 4, y, r: R * 3 }, { ownerId: body.id });
      const ofField = mark({ kind: 'circle', x: x - R * 4, y, r: R * 3 }, {});
      const hurting = [ofBody, ofField];
      // The cut's arc over them all: the last of the knight's weapons' shapes.
      const arc: AnyShape = { kind: 'sector', x, y, dir: 0, halfAngle: Math.PI, rInner: 0, rOuter: R * 8 };
      const shape: WeaponShape = { id: 1, slot: 0, weapon: greatsword.id, form: 'base', from: tick, until: tick + STANDS, phase: 'live', shape: arc };
      state.shapes.push(shape);
      state.rider.reviveSafetyUntil = tick + STANDS;

      // The pictures, each written down in the order laid: a body's two (its body and a crest over it), a
      // health mark's, and those that are in no row: the knight's, the ring of his safety's, a solid's.
      let rows: Row[] = [];
      let larger = 1;
      let others = 0;
      // The scene measures a look's top by its painter too (src/scenes/level/measure.ts), into a sink of its
      // own that answers no box: what is laid there is no picture of the view and is in no row.
      const ofThePicture = (sink: WorldSink): boolean => typeof sink.laidBox === 'function';
      const bodies: WorldPainter = (item, sink) => {
        const k = item.size * larger;
        sink.picture(FRAME, item.x, item.y, BODY.w * k, BODY.h * k, 0, WHITE, 1, 1 / 2, 1);
        sink.picture(FRAME, item.x, item.y, CREST.w * k, CREST.h * k, 0, WHITE, 1, 1 / 2, 1);
        if (ofThePicture(sink)) rows.push({ kind: 'enemy', id: item.id, box: about(boxAt(item.x, item.y, BODY.w * k, BODY.h * k), boxAt(item.x, item.y, CREST.w * k, CREST.h * k)) });
      };
      const bars: WorldPainter = (item, sink) => {
        sink.picture(FRAME, item.x, item.y, BAR.w * item.size, BAR.h * item.size, 0, WHITE, 1, 1 / 2, 1);
        if (ofThePicture(sink)) rows.push({ kind: 'health', id: item.id, box: boxAt(item.x, item.y, BAR.w * item.size, BAR.h * item.size) });
      };
      paint('enemy', bodies);
      paint('health', bars);
      paint('rider', (item, sink) => {
        others++;
        const of = item.form === RIDER_FORM.safetyRing ? RING : KNIGHT;
        sink.picture(FRAME, item.x, item.y, of.w * item.size, of.h * item.size, 0, WHITE, 1, 1 / 2, 1);
      });
      let solids = 0;
      paint('solid', (item, sink) => { solids++; sink.picture(FRAME, item.x, item.y, BODY.w * item.size, BODY.h * item.size, 0, WHITE, 1, 1 / 2, 1); });
      let asked: Asked[] = [];
      paint('hazard', (item, sink) => {
        if (item.edges !== true) return;
        const got: LaidBox[] = [];
        const past: (LaidBox | null)[] = [];
        if (sink.coverBox) {
          for (let i = 0; i < MOST_ROWS; i++) {
            const b = sink.coverBox(i);
            if (b === null) break;
            got.push({ ...b });
          }
          // Past the last, and no place of the list at all.
          for (const i of [got.length, got.length + 1, -1, 1 / 2]) { const b = sink.coverBox(i); past.push(b ? { ...b } : null); }
        }
        const made = item.maker !== undefined && sink.laidBox ? sink.laidBox(item.maker) : null;
        asked.push({ id: item.id, has: typeof sink.coverBox === 'function', rows: got, made: made ? { ...made } : null, past, sink });
      });

      const scene = new viewModule.LevelView();
      scene.resize(px.width, px.height);
      scene.tick(state, dev.events);
      const draw = (): Asked[] => { asked = []; rows = []; others = 0; solids = 0; scene.draw(state, 1); return asked; };
      const same = (got: LaidBox | null, to: LaidBox, what: string): void => {
        expect(got, `${name}: ${what}`).not.toBeNull();
        expect(got!.x0, `${name}: ${what}, x0`).toBeCloseTo(to.x0, 9);
        expect(got!.y0, `${name}: ${what}, y0`).toBeCloseTo(to.y0, 9);
        expect(got!.x1, `${name}: ${what}, x1`).toBeCloseTo(to.x1, 9);
        expect(got!.y1, `${name}: ${what}, y1`).toBeCloseTo(to.y1, 9);
      };
      /** Every asking of the picture found the rows the test's painters laid, in their order. */
      const held = (got: Asked[], what: string): void => {
        expect(got.map((a) => a.id).sort(), `${name}: ${what}: the marks handed with edges`).toEqual(hurting.map((h) => h.id).sort());
        for (const a of got) {
          expect(a.has, `${name}: ${what}: mark ${a.id}: coverBox stands on its sink`).toBe(true);
          expect(a.rows.length, `${name}: ${what}: mark ${a.id}: one box an item of the kinds enemy and health`).toBe(rows.length);
          for (let i = 0; i < rows.length; i++) same(a.rows[i]!, rows[i]!.box, `${what}: mark ${a.id}: row ${i}, ${rows[i]!.kind} ${rows[i]!.id}`);
          expect(a.past, `${name}: ${what}: mark ${a.id}: null past the last and at no place`).toEqual([null, null, null, null]);
        }
      };

      // 1. THE FIRST PICTURE, every body drawn larger: every body's box about its two pictures and every
      //    health mark's, in the order laid; nothing of the knight, the ring of his safety or a solid.
      larger = FIRST_LARGER;
      let got = draw();
      expect(rows.some((r) => r.kind === 'enemy'), `${name}: the bed lays a body`).toBe(true);
      expect(rows.some((r) => r.kind === 'health'), `${name}: the bed lays a health mark`).toBe(true);
      expect(others, `${name}: the knight and the ring of his safety laid pictures`).toBeGreaterThan(1);
      expect(solids, `${name}: a standing solid laid a picture`).toBeGreaterThan(0);
      held(got, 'the first picture');
      const first = rows.find((r) => r.kind === 'enemy' && r.id === body.id)!.box;
      // 2. THE PICTURE AFTER, every body at its own size: this picture's box alone in the rows, of the maker
      //    too, while `laidBox` of the maker keeps the box grown since its mark first stood.
      larger = 1;
      got = draw();
      held(got, 'the picture after');
      const now = rows.find((r) => r.kind === 'enemy' && r.id === body.id)!.box;
      expect(first.x1 - first.x0, `${name}: the maker was drawn wider in the first picture`).toBeGreaterThan(now.x1 - now.x0);
      // Grown and never shrunk: about both pictures (a trimmed frame's own stretch moves with the size).
      same(got.find((a) => a.id === ofBody.id)!.made, about(first, now), 'laidBox of the maker: the grown box');
      // 3. THE VIEW'S OWN DOOR says the same rows after the picture.
      for (let i = 0; i < rows.length; i++) same(scene.coverBox(i), rows[i]!.box, `the view's own door, row ${i}`);
      expect(scene.coverBox(rows.length), `${name}: the view's own door past the last`).toBeNull();
      // 4. ON THE SINK A LINE IS CUT BY THE STANDING SOLIDS WITH, and with that cut off: the word on both.
      const cut = got.map((a) => a.sink);
      scene.lineCut = false;
      got = draw();
      expect(cut.some((s) => got.every((a) => a.sink !== s)), `${name}: with the cut on, an edges item went through a sink of the cut`).toBe(true);
      held(got, 'the cut off');
      scene.lineCut = true;
      // 5. A STAND-IN'S SHAPES HAVE NO BOX: no painter of health, then none of enemy either.
      unregister('health', ANY, ANY);
      got = draw();
      expect(rows.every((r) => r.kind === 'enemy'), name).toBe(true);
      held(got, 'no painter of health');
      unregister('enemy', ANY, ANY);
      got = draw();
      expect(rows.length, name).toBe(0);
      held(got, 'no painter of a body');
      expect(scene.coverBox(0), `${name}: the view's own door with no picture`).toBeNull();
      // And the rows again in the picture after.
      paint('enemy', bodies);
      paint('health', bars);
      got = draw();
      expect(rows.length, name).toBeGreaterThan(0);
      held(got, 'the painters back');
    }
  }, TEST_MS);
});
