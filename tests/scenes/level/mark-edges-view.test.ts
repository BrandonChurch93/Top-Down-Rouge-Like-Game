// THE FLIP OF THE EDGES OVER THE WEAPONS' SHAPES, ON THE VIEW'S OWN SINK (the lead's order of Dec 6, 2026,
// 11:22 PM MT: "flip the switch red first (a test that a hurting marks two lines are drawn once and only
// once, with the makers and the knights box left out)"; game-plan/ENEMIES-lords.md l.31: "draw marks above
// weapon effects, never over the rider"; src/contracts/world.ts, WorldItem.edges, WorldItem.maker,
// WorldSink.riderBox and WorldSink.laidBox). The two lines are the marks' painter's, who lays them less the
// two boxes and lays NOTHING where the sink has no `riderBox` (src/world/marks/paint.ts, edgesOf); what the
// scene owes him is held here, AS THE SWITCH STANDS, in every window of Phase 1:
//  - ONCE AND ONLY ONCE: a painter of the row hazard is handed each mark that hurts once with `edges` in a
//    picture, after it was handed its first listing, and a mark that does not hurt never;
//  - THE KNIGHT'S BOX: `riderBox` stands on the sink of every such item, the sink a line is cut by the
//    standing solids with included, and answers the box about the pictures laid for the knight's own item in
//    THIS picture: not the ring of his safety, a picture of an item of his kind that is not he; null where no
//    picture of him was laid (a stand-in's shapes), and the word stands all the same;
//  - THE MAKER'S BOX: the item of a mark a body made carries `maker`, on an enemy's mark and on a boss's
//    alike (the rules' makerOf), and `laidBox(maker)` answers the box of that body's pictures; a mark of the
//    field carries none;
//  - the view's own door, LevelView.riderBox(), says the same box after the picture, for the one who must
//    know it of a still.
// Not a test of the view's zoom: the bed is laid at a view of 1 by name. No number of the game is typed: every
// length is a setting, a body's own size or a count of the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, makerOf, ticksOf } from '../../../src/sim/contract/index';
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
/** The test's own pictures, in the item's own size across and high over its feet: a body's, the knight's, the ring of his safety's. */
const BODY = { w: 6, h: 8 };
const KNIGHT = { w: 5, h: 7 };
const RING = { w: 40, h: 40 };

/** The box of the test's frame laid with its feet at (x, y), `sx` across and `sy` high: what the frame holds of it. */
function boxAt(x: number, y: number, sx: number, sy: number): LaidBox {
  const xa = x + ((TRIM.x - WHOLE.w / 2) * sx) / WHOLE.w;
  const xb = x + ((TRIM.x + TRIM.w - WHOLE.w / 2) * sx) / WHOLE.w;
  const ya = y + ((TRIM.y - WHOLE.h) * sy) / WHOLE.h;
  const yb = y + ((TRIM.y + TRIM.h - WHOLE.h) * sy) / WHOLE.h;
  return { x0: Math.min(xa, xb), y0: Math.min(ya, yb), x1: Math.max(xa, xb), y1: Math.max(ya, yb) };
}

/** What a painter of the row hazard was handed with `edges` and what the sink answered it there. */
interface Asked { id: number; maker: number | undefined; line: true | undefined; hasRiderBox: boolean; rider: LaidBox | null; made: LaidBox | null; sink: WorldSink; afterFirst: boolean }

describe('the flip: a hurting mark\'s edges on the view\'s sink, once, with the knight\'s box and the maker\'s to leave out', () => {
  it('holds in every window of Phase 1, as the switch stands', () => {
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
      const lord = state.enemies.find((e) => e.form === 'boss' && !e.gone)!;
      expect(lord, `${name}: the bed holds a boss's body`).toBeDefined();
      const mark = (shape: HazardShape, phase: Hazard['phase'], more: Partial<Hazard>): Hazard => addHazard(state, {
        ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Heavy', phase,
        shape: shape as unknown as Hazard['shape'],
        liveAt: phase === 'tell' ? tick + STANDS : tick, endAt: tick + STANDS * 2, once: false, raw: state.rider.maxHp, own: {}, ...more,
      });
      const ofBody = mark({ kind: 'circle', x: x + R * 4, y, r: R * 3 }, 'tell', { ownerId: body.id });
      const ofField = mark({ kind: 'circle', x: x - R * 4, y, r: R * 3 }, 'live', {});
      const ofLord = mark({ kind: 'ring', x, y, rInner: R * 4, rOuter: R * 6 }, 'live', { owner: 'boss', ownerId: lord.id });
      const hurting = [ofBody, ofField, ofLord];
      // Listed, and never with the edges: an event's warning (it does not hurt).
      const warning = mark({ kind: 'circle', x, y: y - R * 4, r: R * 2 }, 'tell', { raw: 0 });
      // The cut's arc over them all: the last of the knight's weapons' shapes.
      const arc: AnyShape = { kind: 'sector', x, y, dir: 0, halfAngle: Math.PI, rInner: 0, rOuter: R * 8 };
      const shape: WeaponShape = { id: 1, slot: 0, weapon: greatsword.id, form: 'base', from: tick, until: tick + STANDS, phase: 'live', shape: arc };
      state.shapes.push(shape);
      // The ring of his safety is listed too (model.ts, riderWord): an item of his kind that is not he.
      state.rider.reviveSafetyUntil = tick + STANDS;

      // The pictures: every body's, the knight's own, and a far wider one for the ring of his safety.
      const laid = new Map<number, LaidBox>();
      let knight: LaidBox | null = null;
      let rings = 0;
      paint('enemy', (item, sink) => {
        sink.picture(FRAME, item.x, item.y, BODY.w * item.size, BODY.h * item.size, 0, WHITE, 1, 1 / 2, 1);
        laid.set(item.id, boxAt(item.x, item.y, BODY.w * item.size, BODY.h * item.size));
      });
      const riders: WorldPainter = (item, sink) => {
        if (item.form === RIDER_FORM.safetyRing) {
          rings++;
          sink.picture(FRAME, item.x, item.y, RING.w * item.size, RING.h * item.size, 0, WHITE, 1, 1 / 2, 1);
          return;
        }
        sink.picture(FRAME, item.x, item.y, KNIGHT.w * item.size, KNIGHT.h * item.size, 0, WHITE, 1, 1 / 2, 1);
        knight = boxAt(item.x, item.y, KNIGHT.w * item.size, KNIGHT.h * item.size);
      };
      paint('rider', riders);
      // A standing solid lays a picture too, so that a line's sink is the one cut by what stood (stood-cut.ts).
      let solids = 0;
      paint('solid', (item, sink) => { solids++; sink.picture(FRAME, item.x, item.y, BODY.w * item.size, BODY.h * item.size, 0, WHITE, 1, 1 / 2, 1); });
      let asked: Asked[] = [];
      const firsts = new Set<number>();
      paint('hazard', (item, sink) => {
        if (item.edges !== true) { if (item.line !== true) firsts.add(item.id); return; }
        const rider = sink.riderBox ? sink.riderBox() : null;
        const own = rider ? { ...rider } : null;
        const made = item.maker !== undefined && sink.laidBox ? sink.laidBox(item.maker) : null;
        asked.push({ id: item.id, maker: item.maker, line: item.line, hasRiderBox: typeof sink.riderBox === 'function', rider: own, made: made ? { ...made } : null, sink, afterFirst: firsts.has(item.id) });
      });

      const scene = new viewModule.LevelView();
      scene.resize(px.width, px.height);
      scene.tick(state, dev.events);
      const draw = (): Asked[] => { asked = []; firsts.clear(); laid.clear(); knight = null; rings = 0; solids = 0; scene.draw(state, 1); return asked; };
      const close = (got: LaidBox | null, to: LaidBox | null, what: string): void => {
        expect(to, `${name}: ${what}: the test's own box`).not.toBeNull();
        expect(got, `${name}: ${what}`).not.toBeNull();
        expect(got!.x0, `${name}: ${what}, x0`).toBeCloseTo(to!.x0, 9);
        expect(got!.y0, `${name}: ${what}, y0`).toBeCloseTo(to!.y0, 9);
        expect(got!.x1, `${name}: ${what}, x1`).toBeCloseTo(to!.x1, 9);
        expect(got!.y1, `${name}: ${what}, y1`).toBeCloseTo(to!.y1, 9);
      };

      // 1. AS THE SWITCH STANDS: every mark that hurts once, after its first listing; the warning never.
      let got = draw();
      expect(got.map((a) => a.id).sort(), `${name}: the marks handed with edges`).toEqual(hurting.map((h) => h.id).sort());
      expect(got.some((a) => a.id === warning.id), name).toBe(false);
      for (const a of got) {
        expect(a.line, `${name}: mark ${a.id} says line too`).toBe(true);
        expect(a.afterFirst, `${name}: mark ${a.id} after its first listing`).toBe(true);
        expect(a.hasRiderBox, `${name}: mark ${a.id}: riderBox stands on its sink`).toBe(true);
      }
      // 2. THE KNIGHT'S BOX: the pictures of his own item alone, not the far wider ring of his safety.
      expect(rings, `${name}: the ring of his safety laid a picture`).toBeGreaterThan(0);
      for (const a of got) close(a.rider, knight, `mark ${a.id}: the knight's box`);
      close(scene.riderBox(), knight, 'the view\'s own door');
      // 3. THE MAKER: on a body's mark and on a boss's alike, the rules' makerOf; none on the field's.
      const of = (h: Hazard): Asked => got.find((a) => a.id === h.id)!;
      for (const h of hurting) expect(of(h).maker, `${name}: the maker of mark ${h.id}`).toBe(makerOf(h) ?? undefined);
      expect(of(ofBody).maker, name).toBe(body.id);
      expect(of(ofLord).maker, name).toBe(lord.id);
      expect(of(ofField).maker, name).toBeUndefined();
      close(of(ofBody).made, laid.get(body.id) ?? null, 'the box of the body that made a mark');
      close(of(ofLord).made, laid.get(lord.id) ?? null, 'the box of the boss that made a mark');
      // 4. ON THE SINK A LINE IS CUT BY THE STANDING SOLIDS WITH: another sink than the view's own, the word on it.
      expect(solids, `${name}: a standing solid laid a picture`).toBeGreaterThan(0);
      const cut = got.map((a) => a.sink);
      scene.lineCut = false;
      got = draw();
      expect(got.length, name).toBe(hurting.length);
      expect(cut.some((s) => got.every((a) => a.sink !== s)), `${name}: with the cut on, an edges item went through a sink of the cut`).toBe(true);
      for (const a of got) { expect(a.hasRiderBox, name).toBe(true); close(a.rider, knight, `mark ${a.id}: the knight's box, the cut off`); }
      scene.lineCut = true;
      // 5. NO PICTURE OF THE KNIGHT (a stand-in's shapes): the word stands and answers null; the door too.
      unregister('rider', ANY, ANY);
      got = draw();
      expect(got.length, name).toBe(hurting.length);
      for (const a of got) {
        expect(a.hasRiderBox, `${name}: mark ${a.id}: riderBox stands with a stand-in knight`).toBe(true);
        expect(a.rider, `${name}: mark ${a.id}: no picture of him, null`).toBeNull();
      }
      expect(scene.riderBox(), name).toBeNull();
      // And his box again in the picture after, this picture's alone.
      paint('rider', riders);
      got = draw();
      for (const a of got) close(a.rider, knight, `mark ${a.id}: the knight's box again`);
      // 6. THE SWITCH OFF (a dev page's measure): no item says the word.
      scene.markEdges = false;
      expect(draw(), `${name}: the switch off`).toEqual([]);
    }
  }, TEST_MS);
});
