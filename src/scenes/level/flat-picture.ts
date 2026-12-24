// A FRAME'S SHAPE IN ONE COLOUR, MADE AT THE DRAW (the lead's order of Dec 4, 2026, 1:21 PM MT, moved to the
// front at 4:17 PM MT: the flash of a struck body made at the draw, so that no pack holds a white copy of
// every key; "no texture memory of its own beyond the page's pool"; "the draw calls and the time at the caps
// beside today's"; which way: "a shader of its own on the body's batch, or a filter").
//
// THE WAY: a shader on the body's own batch, no filter, no picture made or kept. A picture of the scene is a
// Sprite of the scene's own kind (FlatPicture) with one word, `flat`. The scene's own pipe (FlatPicturePipe)
// hands it to the ENGINE'S OWN batcher, as the engine's sprite pipe does, with one number more on each of
// its vertices; a batcher that is handed such a picture draws with the engine's own batch program and
// one line more: where the word stands, the picture's colour is its alpha (a white shape, premultiplied),
// and the engine's own tint and strength apply after it as to any picture. So a shape lies in the same batch
// as the pictures and the shapes round it: it ends none, and costs no draw call.
// MEASURED by the sheets' builder on a scratch page before this was built (work/reports/sheets_builder.md,
// "How the flash is made", way 2): no draw call more, and the picture within 1 of 255 of the packed flash
// frame. This file is that way by the engine's own roads, with nothing of the engine reached into by name
// but what its own types declare for one who writes a pipe.
//
// WHAT OF THE ENGINE IS USED (pixi.js 8.23.0, each a name its types declare):
//  - ExtensionType.WebGLPipes: a pipe of one's own by a name; a view says its pipe by `renderPipeId`.
//  - BatchableSprite: the element a sprite hands a batcher; its `roundPixels` is the number each corner
//    carries beside the texture's place (0 or 1 for the engine: the game rounds no picture to whole pixels,
//    src/core/renderer.ts). The word is the next number, FLAT_WORD.
//  - `renderPipes.batch.addToBatch`, as every pipe of the engine's that batches.
//  - The element's `_batcher` (declared by the engine's own interface of a batch's element, BatchableElement:
//    the batcher sets it when it takes the element) and the batcher's `shader` (Batcher, abstract, public):
//    the one place a line can be added to the engine's batch program without ending a batch. It is set on a
//    batcher only when it holds a picture with the word; a batcher with none keeps the engine's own.
//  - `collectRenderablesSimple` (ViewContainer): over-ridden to give a renderer the scene's pipe where the
//    renderer was made before this file was loaded (pipeOn). The engine skips, silently, a view whose pipe
//    it does not hold: without this a picture could be drawn by nothing and nobody told.
// WebGL 2 alone: it is the one render path of the build (src/core/renderer.ts).
// Nothing here reads the machine, and nothing here is a number of the game.
import { BatchableSprite, ExtensionType, Shader, Sprite, colorBitGl, compileHighShaderGlProgram, extensions, generateTextureBatchBitGl, getBatchSamplersUniformGroup, roundPixelsBitGl } from 'pixi.js';
import type { InstructionSet, RenderLayer, RenderPipe, Renderer, Texture } from 'pixi.js';
import type { RecoilChart } from './recoil';

/** The name of the scene's pipe among the engine's. */
export const FLAT_PIPE = 'duskPicture';

/**
 * The word a corner carries for "this picture is its shape in one colour". The engine's own corner number
 * says 0 (as it lies) or 1 (rounded to whole pixels); the word is the next. No number of the game.
 */
export const FLAT_WORD = 2;

/** The one line more of the batch program: the picture's colour is its alpha. The engine's `* vColor` (the tint, premultiplied by the strength) follows it. */
export const FLAT_LINE = 'if (vFlat > 0.5) outColor = vec4(outColor.a);';

/** Half way between the engine's 1 and the word: the corner's number is a whole number, read as a float. */
const WORD_FROM = FLAT_WORD - 0.5;
const flatBit = {
  name: 'dusk-flat-bit',
  vertex: { header: 'out float vFlat;', main: `vFlat = step(${WORD_FROM.toFixed(1)}, aTextureIdAndRound.x);` },
  fragment: { header: 'in float vFlat;', main: FLAT_LINE },
};

/** The engine's batch program with the word's line, one for each count of textures a batch may hold. */
const shaders = new Map<number, Shader>();
function flatShader(maxTextures: number): Shader {
  let s = shaders.get(maxTextures);
  if (!s) {
    s = new Shader({
      // The engine's own bits in the engine's own order (DefaultShader), and the word's after the texture's.
      glProgram: compileHighShaderGlProgram({ name: 'batch', bits: [colorBitGl, generateTextureBatchBitGl(maxTextures), flatBit, roundPixelsBitGl] }),
      resources: { batchSamplers: getBatchSamplersUniformGroup(maxTextures) },
    });
    shaders.set(maxTextures, s);
  }
  return s;
}

// DefaultBatchableMeshElement (Pixi 8.23). The view already placed the UVs in the atlas;
// BatchableMesh would apply a texture matrix again. Like BatchableSprite, own no GPU buffers.
class ChartElement {
  readonly batcherName = 'default';
  readonly topology = 'triangle-list';
  readonly packAsQuad = false;
  readonly attributeOffset = 0;
  readonly indexOffset = 0;
  readonly indices: Uint32Array;
  readonly attributeSize: number;
  readonly indexSize: number;
  positions: Float32Array;
  uvs: Float32Array;
  texture: Texture;
  roundPixels: 0 | 1 = 0;
  _attributeStart = 0;
  _indexStart = 0;
  _textureId = 0;
  _batcher!: BatchableSprite['_batcher'];
  _batch!: BatchableSprite['_batch'];

  constructor(readonly renderable: FlatPicture, chart: RecoilChart) {
    this.texture = renderable.texture;
    this.positions = chart.positions;
    this.uvs = chart.uvs;
    this.attributeSize = chart.positions.length / 2;
    // Batcher.updateElement repacks attributes ONLY. Keep the connectivity as added, even
    // if the view later reuses the very same typed array to clip another piece.
    this.indices = chart.indices.slice();
    this.indexSize = this.indices.length;
  }

  get transform() { return this.renderable.groupTransform; }
  get blendMode() { return this.renderable.groupBlendMode; }
  get color() { return this.renderable.groupColorAlpha; }

  fits(chart: RecoilChart): boolean {
    if (this.attributeSize * 2 !== chart.positions.length || this.indexSize !== chart.indices.length) return false;
    for (let i = 0; i < this.indexSize; i++) if (this.indices[i] !== chart.indices[i]) return false;
    return true;
  }
}

type PictureElement = BatchableSprite | ChartElement;

/**
 * A picture of the scene: a Sprite drawn by the scene's pipe. `flat`: it is drawn as its shape in one colour
 * (the texture's alpha, the tint's colour) and not as its picture.
 */
export class FlatPicture extends Sprite {
  override readonly renderPipeId: string = FLAT_PIPE;
  /** What the scene's pipe handed the batcher for this picture; made at its first draw. */
  element: PictureElement | null = null;
  private currentChart: RecoilChart | null = null;

  get chart(): RecoilChart | null { return this.currentChart; }

  /** Null restores the sprite; an empty chart draws nothing. The view can reuse arrays. */
  setChart(chart: RecoilChart | null): void {
    if (chart === null && this.currentChart === null) return;
    this.currentChart = chart;
    this.onViewUpdate();
  }

  private flatWord = false;

  constructor(texture: Texture) {
    super(texture);
  }

  get flat(): boolean {
    return this.flatWord;
  }

  set flat(on: boolean) {
    if (on === this.flatWord) return;
    this.flatWord = on;
    // Packed again at the next draw, as after any change of the picture.
    this.onViewUpdate();
  }

  override collectRenderablesSimple(instructionSet: InstructionSet, renderer: Renderer, currentLayer: RenderLayer): void {
    pipeOn(renderer);
    super.collectRenderablesSimple(instructionSet, renderer, currentLayer);
  }

  override destroy(options?: Parameters<Sprite['destroy']>[0]): void {
    if (this.element?.packAsQuad) this.element.destroy();
    this.currentChart = null;
    this.element = null;
    super.destroy(options);
  }
}

/** What the pipe handed the batcher for a picture (the tests read it). */
export function elementOf(pic: FlatPicture): PictureElement {
  if (!pic.element) throw new Error('The picture was never handed to a batch');
  return pic.element;
}

/**
 * How many times the engine told the scene's pipe of a drawing context made or made again (row O1452). The
 * engine tells its systems by its runner `contextChange` (GlContextSystem: once as it starts, once at every
 * context that comes back), and with a context the card forgets every program. The view reads the count as
 * it lays a picture and shows the ground cap's one pixel again where it grew (view.ts, warmCap). One count
 * for the page: the game has one card.
 */
let contexts = 0;
export function contextsTold(): number {
  return contexts;
}

/**
 * The scene's pipe: the engine's sprite pipe (SpritePipe) and the word. A picture goes to the batcher the
 * engine's own sprites and shapes go to, by its own name.
 */
export class FlatPicturePipe implements RenderPipe<FlatPicture> {
  static extension = { type: [ExtensionType.WebGLPipes], name: FLAT_PIPE } as const;
  private renderer: Renderer | null;

  constructor(renderer: Renderer) {
    this.renderer = renderer;
    // The engine's runner holds what has a function of its name (SystemRunner.add); a pipe is not put on it
    // by the engine, so this one puts itself. A test's card with no runners is told of nothing.
    (renderer.runners as Partial<Renderer['runners']> | undefined)?.contextChange?.add(this);
  }

  /** The engine's telling of a context made or made again (the runner `contextChange`). */
  contextChange(): void {
    contexts += 1;
  }

  addRenderable(pic: FlatPicture, instructionSet: InstructionSet): void {
    const el = this.elementFor(pic);
    this.fresh(pic, el);
    this.renderer!.renderPipes.batch.addToBatch(el, instructionSet);
    if (pic.flat) this.withWord(el);
  }

  updateRenderable(pic: FlatPicture): void {
    const el = this.currentElement(pic);
    if (!el) return;
    this.fresh(pic, el);
    if (pic.flat) this.withWord(el);
    el._batcher.updateElement(el);
  }

  validateRenderable(pic: FlatPicture): boolean {
    const el = this.currentElement(pic);
    return !el || !el._batcher.checkAndUpdateTexture(el, pic.texture);
  }

  private currentElement(pic: FlatPicture): PictureElement | null {
    const el = pic.element;
    if (!el?._batcher) return null;
    if (el.packAsQuad) return pic.chart === null ? el : null;
    return pic.chart !== null && el.fits(pic.chart) ? el : null;
  }

  destroy(): void {
    (this.renderer?.runners as Partial<Renderer['runners']> | undefined)?.contextChange?.remove(this);
    this.renderer = null;
  }

  private elementFor(pic: FlatPicture): PictureElement {
    let el = pic.element;
    if (pic.chart !== null) {
      if (el && !el.packAsQuad && el.fits(pic.chart)) return el;
      return pic.element = new ChartElement(pic, pic.chart);
    }
    if (!el?.packAsQuad) {
      el = new BatchableSprite();
      el.renderable = pic;
      el.transform = pic.groupTransform;
      pic.element = el;
    }
    return el;
  }

  /** What the batcher packs of the picture, as it stands now. */
  private fresh(pic: FlatPicture, el: PictureElement): void {
    if (el.packAsQuad) el.bounds = pic.visualBounds;
    else {
      el.positions = pic.chart!.positions;
      el.uvs = pic.chart!.uvs;
    }
    el.texture = pic.texture;
    // The engine types this number as 0 or 1; it is packed as a whole number of sixteen bits (DefaultBatcher).
    (el as { roundPixels: number }).roundPixels = pic.flat ? FLAT_WORD : 0;
  }

  /** The batcher that holds this element draws with the word's line from now on: a picture without the word is drawn by it as by the engine's own. */
  private withWord(el: PictureElement): void {
    const batcher = el._batcher;
    const shader = flatShader(this.renderer!.limits.maxBatchableTextures);
    if (batcher.shader !== shader) batcher.shader = shader;
  }
}

// A renderer made after this line holds the pipe by the engine's own road.
extensions.add(FlatPicturePipe);

/** A renderer made before this file was loaded is given the pipe here, once. */
export function pipeOn(renderer: Renderer): void {
  const pipes = renderer.renderPipes as unknown as Record<string, unknown>;
  if (pipes[FLAT_PIPE] === undefined) pipes[FLAT_PIPE] = new FlatPicturePipe(renderer);
}
