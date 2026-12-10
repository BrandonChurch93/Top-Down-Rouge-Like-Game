// The flash of a struck body MADE AT THE DRAW (the lead's order of Dec 4, 2026, 1:21 PM MT, moved to the front
// at 4:17 PM MT; its terms said again at 4:19 PM MT: "the body's layer alone; no texture memory of its own; no
// pixel further than 1 of 255 from today's stored flash frame on the kinds drawn today; the worst tick's
// frame time and its draw calls before and after, on the built page; red first").
// The scene's side: one word of its sink, `shapeOf`, lays a frame's SHAPE in one colour: the frame's own
// alpha, the colour asked. It is the frame's own texture, drawn by the engine's own batch with one word more
// a corner (flat-picture.ts): no picture is made, none is kept, and no batch ends for it.
// What is held here, with no canvas: the view's own bookkeeping, the element the scene's pipe hands the
// engine's batcher, and the engine's own batcher fed by it (its batches counted, its corners read). What
// the PIXELS are is measured on the built page (work/reports/scene_builder.md).
// No number of the game is typed: the sheet, the frame, the places and the colours are the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Sprite, Texture } from 'pixi.js';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius, solidGivesS } from '../../../src/scenes/level/kinds';
import type { PictureSink } from '../../../src/scenes/level/table';
import { solidCircle, ticksOf } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type FlatModule = typeof import('../../../src/scenes/level/flat-picture');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let flat: FlatModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
  flat = await import('../../../src/scenes/level/flat-picture');
});

/** The machine's time for a test that draws the view (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;
const FRAME = 'test/body';
const LOOK = 'small';
const WHITE = 0xffffff;
/** The test's own colour and strength of a shape, told from white and from whole. No number of the game. */
const TINT = 0x80c0ff;
const STRENGTH = 0.5;
/** The test's own sheet and the frame in it, in pixels. No number of the game. */
const SHEET = { w: 256, h: 256 };
const IN_SHEET = { x: 32, y: 48, w: 120, h: 160 };
/** The test's own picture: this many of the thing's radius wide and high over its anchor. No number of the game. */
const WIDE = 6;
const HIGH = 8;
/** The most pictures one batch of the test's batcher may hold: the engine's own word, any number over one. No number of the game. */
const MAX_TEXTURES = 8;

type ShapeSink = WorldSink & { shapeOf?: PictureSink['shapeOf'] };
/** What the test's painter lays: the key alone; or the key and its shape over it. */
let lays: 'key' | 'both' = 'both';
/** As a painter of src/world/ is to do: the sink's word where the sink has it, else its stored frame by `picture` (here the same frame, laid as a picture). */
const painter: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  sink.picture(FRAME, item.x, item.y, WIDE * item.size, HIGH * item.size, 0, WHITE, 1, 0.5, 1);
  if (lays !== 'both') return;
  const s = sink as ShapeSink;
  if (s.shapeOf) s.shapeOf(FRAME, item.x, item.y, WIDE * item.size, HIGH * item.size, 0, TINT, STRENGTH, 0.5, 1);
  else sink.picture(FRAME, item.x, item.y, WIDE * item.size, HIGH * item.size, 0, TINT, STRENGTH, 0.5, 1);
};

let frameTexture: Texture;
afterEach(() => {
  unregister('solid', LOOK, ANY);
  viewModule.setFrameSource(null);
  lays = 'both';
});

interface Bed { state: State; scene: InstanceType<ViewModule['LevelView']> }

function bed(): Bed {
  register('solid', LOOK, ANY, painter);
  const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
  frameTexture = new pixi.Texture({ source, frame: new pixi.Rectangle(IN_SHEET.x, IN_SHEET.y, IN_SHEET.w, IN_SHEET.h) });
  viewModule.setFrameSource((name) => (name === FRAME ? frameTexture : null));
  const window = PHASE_1_WINDOWS[0];
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const r = settingNumber('prop_small_radius_L');
  const solid: Solid = { id: 1, class: LOOK, shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  state.field.solids = [solid];
  // The knight far from the solid: it gives way to nothing and is laid whole.
  state.rider.pos = { x: v.x + v.w / 4, y: v.y + v.h - riderRadius() };
  state.rider.prev = { ...state.rider.pos };
  const px = windowPx(window);
  const scene = new viewModule.LevelView();
  scene.resize(px.width, px.height);
  scene.tick(state, []);
  return { state, scene };
}

const world = (scene: { root: Container }): Container => scene.root.children[0] as Container;
type Flat = Sprite & { flat: boolean };
/** The sprites shown that wear the test's sheet, in the order drawn. */
function shown(b: Bed): Flat[] {
  return (world(b.scene).children as Container[]).filter((c): c is Flat => c.visible && c.label !== WASH_TURN && c instanceof pixi.Sprite && (c as Sprite).texture.source === frameTexture.source);
}

describe('the scene\'s word for a frame\'s shape in one colour', () => {
  it('is on the view\'s sink, and lays the frame\'s own texture once more with the word, where and as large as the picture', () => {
    const b = bed();
    b.scene.draw(b.state, 1);
    const [key, shape, ...rest] = shown(b);
    expect(rest.length).toBe(0);
    expect(key).toBeInstanceOf(flat.FlatPicture);
    expect(shape).toBeInstanceOf(flat.FlatPicture);
    // No texture of its own: the very object the frame's register hands out, for both.
    expect(key!.texture).toBe(frameTexture);
    expect(shape!.texture).toBe(frameTexture);
    expect(key!.flat).toBe(false);
    expect(shape!.flat).toBe(true);
    expect(shape!.position.x).toBe(key!.position.x);
    expect(shape!.position.y).toBe(key!.position.y);
    expect(shape!.scale.x).toBe(key!.scale.x);
    expect(shape!.scale.y).toBe(key!.scale.y);
    expect(shape!.anchor.x).toBe(key!.anchor.x);
    expect(shape!.anchor.y).toBe(key!.anchor.y);
    expect(shape!.rotation).toBe(key!.rotation);
    expect(shape!.tint).toBe(TINT);
    expect(shape!.alpha).toBe(STRENGTH);
    expect(shape!.blendMode).toBe('normal');
    // The order drawn: the shape over its key, the next thing after both.
    const kids = world(b.scene).children;
    expect(kids.indexOf(shape!)).toBeGreaterThan(kids.indexOf(key!));
  }, TEST_MS);

  it('a place of the order that wore the word wears it no more when a plain picture is laid there', () => {
    const b = bed();
    b.scene.draw(b.state, 1);
    const before = shown(b);
    expect(before.map((s) => s.flat)).toEqual([false, true]);
    const shapePlace = before[1]!;
    // The next picture: the key alone, so the knight's or another's picture may take the place the shape had.
    lays = 'key';
    b.scene.draw(b.state, 1);
    expect(shown(b).map((s) => s.flat)).toEqual([false]);
    expect(shapePlace.visible && shapePlace.flat).toBe(false);
    lays = 'both';
    b.scene.draw(b.state, 1);
    expect(shown(b).map((s) => s.flat)).toEqual([false, true]);
  }, TEST_MS);

  it('a solid that gives way is handed a sink with no such word: its painter\'s stored frame is cut as a picture, and nothing of it wears the word', () => {
    const b = bed();
    const s = b.state.field.solids![0]!.shape;
    placeBody(b.state, PHASE_1_BODIES[0]!, s.x, s.y - s.r * 2);
    for (let i = 0; i <= ticksOf(solidGivesS()); i++) {
      b.state.clock.tick++;
      b.scene.tick(b.state, []);
    }
    b.scene.draw(b.state, 1);
    const pieces = shown(b);
    // Cut: more sprites than the two a whole solid is, some a window on the frame and not the frame itself.
    expect(pieces.length).toBeGreaterThan(2);
    expect(pieces.some((p) => p.texture !== frameTexture)).toBe(true);
    for (const p of pieces) expect(p.flat).toBe(false);
  }, TEST_MS);
});

/** A renderer as far as the scene's pipe reads one: the engine's own batch pipe with no graphics card behind it. */
function fakeRenderer(): { renderer: never; batch: InstanceType<Pixi['BatcherPipe']> } {
  const renderer = { uid: 1, limits: { maxBatchableTextures: MAX_TEXTURES }, renderPipes: {} as Record<string, unknown>, _roundPixels: 0 };
  const batch = new pixi.BatcherPipe(renderer as never, {} as never);
  renderer.renderPipes.batch = batch;
  return { renderer: renderer as never, batch };
}

/** One picture of the test's frame, at a place of its own. */
function pictureAt(x: number, isFlat: boolean): InstanceType<FlatModule['FlatPicture']> {
  const p = new flat.FlatPicture(frameTexture);
  p.position.set(x, 0);
  p.flat = isFlat;
  return p;
}

describe('the scene\'s pipe hands the engine\'s own batch a picture with one word more', () => {
  it('a shape among pictures ends no batch: three of one sheet are one batch, and the shape\'s four corners alone carry the word', () => {
    const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
    frameTexture = new pixi.Texture({ source, frame: new pixi.Rectangle(IN_SHEET.x, IN_SHEET.y, IN_SHEET.w, IN_SHEET.h) });
    const { renderer, batch } = fakeRenderer();
    const pipe = new flat.FlatPicturePipe(renderer);
    const set = new pixi.InstructionSet();
    const box = new pixi.Container();
    const pics = [pictureAt(0, false), pictureAt(SHEET.w, true), pictureAt(2 * SHEET.w, false)];
    for (const p of pics) box.addChild(p);
    batch.buildStart(set);
    for (const p of pics) pipe.addRenderable(p, set);
    batch.buildEnd(set);
    const batcher = flat.elementOf(pics[0]!)._batcher as unknown as { batchIndex: number; name: string; shader: { glProgram: { fragment: string; vertex: string } }; attributeBuffer: { uint32View: Uint32Array }; vertexSize: number };
    // The engine's own batcher, by its own name; one batch for the three.
    expect(batcher.name).toBe('default');
    expect(pics.map((p) => flat.elementOf(p).batcherName)).toEqual(['default', 'default', 'default']);
    expect(pics.map((p) => flat.elementOf(p)._batcher)).toEqual([batcher, batcher, batcher]);
    expect(batcher.batchIndex).toBe(1);
    expect(set.instructionSize).toBe(1);
    // The word of each corner as the batcher packed it: the lower half of the last number of a corner.
    const words: number[] = [];
    const CORNERS = 4;
    for (let i = 0; i < pics.length * CORNERS; i++) words.push(batcher.attributeBuffer.uint32View[i * batcher.vertexSize + batcher.vertexSize - 1]! & 0xffff);
    const W = flat.FLAT_WORD;
    expect(words).toEqual([0, 0, 0, 0, W, W, W, W, 0, 0, 0, 0]);
    // The batcher that holds a shape draws with the engine's batch program and the word's one line more.
    expect(batcher.shader.glProgram.fragment).toContain(flat.FLAT_LINE);
    expect(batcher.shader.glProgram.vertex).toContain('aTextureIdAndRound');
  }, TEST_MS);

  it('a batch with no shape in it keeps the engine\'s own program', () => {
    const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
    frameTexture = new pixi.Texture({ source, frame: new pixi.Rectangle(IN_SHEET.x, IN_SHEET.y, IN_SHEET.w, IN_SHEET.h) });
    const { renderer, batch } = fakeRenderer();
    const pipe = new flat.FlatPicturePipe(renderer);
    const set = new pixi.InstructionSet();
    const box = new pixi.Container();
    const pics = [pictureAt(0, false), pictureAt(SHEET.w, false)];
    for (const p of pics) box.addChild(p);
    batch.buildStart(set);
    for (const p of pics) pipe.addRenderable(p, set);
    batch.buildEnd(set);
    const batcher = flat.elementOf(pics[0]!)._batcher as unknown as { shader: { glProgram: { fragment: string } } };
    const engines = new pixi.DefaultBatcher({ maxTextures: MAX_TEXTURES }).shader;
    expect(batcher.shader).toBe(engines);
    expect(batcher.shader.glProgram.fragment).not.toContain(flat.FLAT_LINE);
  }, TEST_MS);

  it('a picture that takes the word after it was laid is packed again with it, and its batcher then draws with the word\'s program', () => {
    const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
    frameTexture = new pixi.Texture({ source, frame: new pixi.Rectangle(IN_SHEET.x, IN_SHEET.y, IN_SHEET.w, IN_SHEET.h) });
    const { renderer, batch } = fakeRenderer();
    const pipe = new flat.FlatPicturePipe(renderer);
    const set = new pixi.InstructionSet();
    const box = new pixi.Container();
    const pic = pictureAt(0, false);
    box.addChild(pic);
    batch.buildStart(set);
    pipe.addRenderable(pic, set);
    batch.buildEnd(set);
    const batcher = flat.elementOf(pic)._batcher as unknown as { shader: { glProgram: { fragment: string } }; attributeBuffer: { uint32View: Uint32Array }; vertexSize: number };
    const word = (): number => batcher.attributeBuffer.uint32View[batcher.vertexSize - 1]! & 0xffff;
    expect(word()).toBe(0);
    pic.flat = true;
    pipe.updateRenderable(pic);
    expect(word()).toBe(flat.FLAT_WORD);
    expect(batcher.shader.glProgram.fragment).toContain(flat.FLAT_LINE);
    pic.flat = false;
    pipe.updateRenderable(pic);
    expect(word()).toBe(0);
  }, TEST_MS);

  it('the pipe is one of the engine\'s by the picture\'s own name, and a renderer made before the scene was loaded is given it at the first picture', () => {
    expect(flat.FlatPicturePipe.extension.name).toBe(flat.FLAT_PIPE);
    expect(new flat.FlatPicture(pixi.Texture.EMPTY).renderPipeId).toBe(flat.FLAT_PIPE);
    const { renderer } = fakeRenderer();
    const pipes = (renderer as unknown as { renderPipes: Record<string, unknown> }).renderPipes;
    expect(pipes[flat.FLAT_PIPE]).toBeUndefined();
    flat.pipeOn(renderer);
    expect(pipes[flat.FLAT_PIPE]).toBeInstanceOf(flat.FlatPicturePipe);
    const first = pipes[flat.FLAT_PIPE];
    flat.pipeOn(renderer);
    expect(pipes[flat.FLAT_PIPE]).toBe(first);
  }, TEST_MS);
});
