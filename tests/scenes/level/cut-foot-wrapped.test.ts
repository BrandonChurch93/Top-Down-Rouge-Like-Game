// `cutFoot` THROUGH THE SCENE'S TWO WRAPPERS (the lead's word of Dec 5, 2026, 10:27 AM MT: "The two wrappers
// ... pass the number in T49, after the type is on main"; the type is on main c2535c66, src/contracts/world.ts,
// WorldSink.picture: "the share of the whole frame's height that is NOT drawn, taken from the frame's own
// lower edge ... What is left is drawn exactly where it lies when the frame is drawn whole").
// The scene hands a painter one of two sinks of its own in the view's place (table.ts): the sink of a thing
// that thins (thinBy: a body that left through a gate) and the sink of a standing solid that gives way
// (cutBy, layCut: the picture laid in pieces). Both dropped the twelfth number, so a painter that sinks its
// picture by it (the floors' pike row, src/world/floors/raised.ts) stood whole wherever the row gave way.
// Held here: the thinner hands the number on; the cutter hands it on with every piece, and with the whole
// picture where the sink cannot cut; and the view lays of each piece only what lies over the cut.
// No number of the game is typed: the shares are the test's own, every length is the solid's radius.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Sprite, Texture } from 'pixi.js';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { FOOT_RAMP_STEPS, FOOT_RAMP_STEP_OF_RADIUS } from '../../../src/scenes/level/give-way';
import { riderRadius, solidGivesS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { solidCircle, ticksOf } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

/** The machine's time for a test that draws the view (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;
const FRAME = 'test/cut-foot-wrapped';
const WHITE = 0xffffff;
/** The test's own sheet and the frame in it, in pixels. No number of the game. */
const SHEET = { w: 256, h: 256 };
const IN_SHEET = { x: 32, y: 48, w: 120, h: 160 };
/** The test's own picture of a round solid: this many of its radius wide and high over its anchor. No number of the game. */
const WIDE = 6;
const HIGH = 8;
/**
 * The share of the frame's height that is not drawn: the solid's whole foot (one radius of the picture's HIGH)
 * and half of the ramp's lowest step over it (give-way.ts), so that the foot is gone, the lowest step is cut
 * through and the rest of the ramp stands. The share a thing has thinned by. No number of the game.
 */
const CUT = (1 + FOOT_RAMP_STEP_OF_RADIUS / 2) / HIGH;
const THINNED = 1 / 2;
/** Pixels of the sheet two sums are held equal to (decimals). No number of the game. */
const CLOSE = 6;

const painter: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  sink.picture(FRAME, item.x, item.y, WIDE * item.size, HIGH * item.size, 0, WHITE, 1, 0.5, 1, false, CUT);
};

let frameTexture: Texture;
afterEach(() => {
  unregister('solid', 'small', ANY);
  if (viewModule) viewModule.setFrameSource(null);
});

/** The demo state with one round solid and a body hidden behind it; the knight before the solid and clear of it. */
function field(): { state: State; solid: Solid } {
  register('solid', 'small', ANY, painter);
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const r = settingNumber('prop_small_radius_L');
  const solid: Solid = { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  state.field.solids = [solid];
  state.rider.pos = { x: solid.shape.x, y: solid.shape.y + solid.shape.r + riderRadius() * 2 };
  state.rider.prev = { ...state.rider.pos };
  placeBody(state, PHASE_1_BODIES[0]!, solid.shape.x, solid.shape.y - solid.shape.r * 2);
  return { state, solid };
}

/** What a recording sink heard: each picture's strength and twelfth number, each piece's strength and sixteenth. */
interface Heard { pictures: { alpha: number; cutFoot: number | undefined }[]; pieces: { alpha: number; cutFoot: number | undefined }[] }
function recorder(cuts: boolean): { sink: PictureSink; heard: Heard } {
  const heard: Heard = { pictures: [], pieces: [] };
  const sink: PictureSink = {
    add: () => {},
    picture: (_frame, _x, _y, _sx, _sy, _rot, _tint, alpha, _ax, _ay, _add, cutFoot) => { heard.pictures.push({ alpha, cutFoot }); },
  };
  if (cuts) {
    const part = (...numbers: unknown[]): void => { heard.pieces.push({ alpha: numbers[7] as number, cutFoot: numbers[15] as number | undefined }); };
    (sink as { part: PictureSink['part'] }).part = part as PictureSink['part'];
  }
  return { sink, heard };
}

/** The solid's own item of the list once it has given way to the body behind it. */
function givingItem(): DrawItem {
  const { state, solid } = field();
  const model = new SceneModel();
  for (let i = 0; i <= ticksOf(solidGivesS()); i++) {
    state.clock.tick++;
    model.tick(state, []);
  }
  const item = model.list(state, 1).find((o) => o.kind === 'solid' && o.id === solid.id && o.gives !== undefined);
  expect(item).toBeDefined();
  return item!;
}

describe('cutFoot through the scene\'s wrappers of a painter\'s sink', () => {
  it('RED CONTROL: a thing that neither thins nor gives way: the painter\'s twelfth number reaches the sink as said', () => {
    const { state, solid } = field();
    state.enemies = [];
    const model = new SceneModel();
    model.tick(state, []);
    const item = model.list(state, 1).find((o) => o.kind === 'solid' && o.id === solid.id)!;
    expect(item.gives).toBeUndefined();
    const { sink, heard } = recorder(true);
    expect(layItem(item, sink)).toBe(true);
    expect(heard).toEqual({ pictures: [{ alpha: 1, cutFoot: CUT }], pieces: [] });
  }, TEST_MS);

  it('THE THINNER hands the number on with the picture it thins', () => {
    const { state, solid } = field();
    state.enemies = [];
    const model = new SceneModel();
    model.tick(state, []);
    const item = model.list(state, 1).find((o) => o.kind === 'solid' && o.id === solid.id)!;
    item.thins = THINNED;
    const { sink, heard } = recorder(true);
    expect(layItem(item, sink)).toBe(true);
    expect(heard).toEqual({ pictures: [{ alpha: 1 - THINNED, cutFoot: CUT }], pieces: [] });
  }, TEST_MS);

  it('THE CUTTER hands the number on with every piece, and with the whole picture where the sink cannot cut', () => {
    const item = givingItem();
    const cutting = recorder(true);
    expect(layItem(item, cutting.sink)).toBe(true);
    expect(cutting.heard.pictures).toEqual([]);
    expect(cutting.heard.pieces.length).toBeGreaterThan(1);
    for (const p of cutting.heard.pieces) expect(p.cutFoot).toBe(CUT);
    const whole = recorder(false);
    expect(layItem(item, whole.sink)).toBe(true);
    expect(whole.heard.pictures.length).toBe(1);
    expect(whole.heard.pictures[0]!.cutFoot).toBe(CUT);
  }, TEST_MS);

  it('THE VIEW lays of a solid that gives way only what lies over the cut: the pieces are the frame less its lowest share, each pixel once, each where the whole frame has it', () => {
    const { state, solid } = field();
    const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
    frameTexture = new pixi.Texture({ source, frame: new pixi.Rectangle(IN_SHEET.x, IN_SHEET.y, IN_SHEET.w, IN_SHEET.h) });
    viewModule.setFrameSource((name) => (name === FRAME ? frameTexture : null));
    const px = windowPx(PHASE_1_WINDOWS[0]);
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    for (let i = 0; i <= ticksOf(solidGivesS()); i++) {
      state.clock.tick++;
      scene.tick(state, []);
    }
    scene.draw(state, 1);
    const world = scene.root.children[0] as Container;
    const shown = (world.children as Container[]).filter((c): c is Sprite => c.visible && c.label !== WASH_TURN && c instanceof pixi.Sprite && (c as Sprite).texture.source === frameTexture.source);
    // Still cut where it gives way, and the foot gone: the ramp's steps and the rest over them, none the frame itself.
    expect(shown.length).toBe(FOOT_RAMP_STEPS + 1);
    const s = solid.shape;
    const kx = (WIDE * s.r) / IN_SHEET.w;
    const ky = (HIGH * s.r) / IN_SHEET.h;
    const rows = IN_SHEET.h * (1 - CUT);
    let area = 0;
    let overlap = 0;
    const cuts = shown.map((p) => {
      expect(p.texture).not.toBe(frameTexture);
      const f = p.texture.frame;
      return { u0: f.x - IN_SHEET.x, v0: f.y - IN_SHEET.y, u1: f.x - IN_SHEET.x + f.width, v1: f.y - IN_SHEET.y + f.height, x: p.position.x, y: p.position.y };
    });
    cuts.forEach((c, i) => {
      // Nothing under the cut, nothing over the frame's top.
      expect(c.v0).toBeGreaterThanOrEqual(0);
      expect(c.v1).toBeLessThanOrEqual(rows + 10 ** -CLOSE);
      // Where the whole frame has those pixels: its anchor (0.5, 1) on the solid's place.
      expect(c.x).toBeCloseTo(s.x - (WIDE * s.r) / 2 + c.u0 * kx, CLOSE);
      expect(c.y).toBeCloseTo(s.y - HIGH * s.r + c.v0 * ky, CLOSE);
      area += (c.u1 - c.u0) * (c.v1 - c.v0);
      for (const d of cuts.slice(i + 1)) {
        const w = Math.min(c.u1, d.u1) - Math.max(c.u0, d.u0);
        const h = Math.min(c.v1, d.v1) - Math.max(c.v0, d.v0);
        if (w > 0 && h > 0) overlap += w * h;
      }
    });
    expect(overlap).toBe(0);
    expect(area).toBeCloseTo(IN_SHEET.w * rows, CLOSE);
    scene.destroy();
  }, TEST_MS);
});
