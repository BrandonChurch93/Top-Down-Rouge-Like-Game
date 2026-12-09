// THE GROUND LOOKS' CAP, DRAWN INTO ONE TEXTURE OF THE SCENE'S OWN (the lead's order of Dec 5, 2026, 8:18 PM MT).
//
// The ground looks are laid in one layer and that layer is shown once, at the most opacity of a ground effect
// (view.ts, GROUND_LAYER; kit/REQUESTS.md R70; game-plan/BALANCE-weapons.md l.1211). Until this file the
// layer stood under the engine's AlphaFilter. The engine draws a filtered box into a texture of its pool whose
// sides are each the next power of two over the box's rectangle on the screen, and its pool gives none back
// within a ride (the sheets' builder's probe of 8:17 PM MT, hunt.mjs: on the iPad at the closer view four
// textures stood, 1024x1024, 1024x512, 512x1024 and 512x512, with their stencil buffers).
//
// Here the layer is drawn into ONE texture the scene owns:
//  - `begin`, a turn right before the layer's box, binds the texture, cleared, and moves the picture by the
//    rectangle's corner, as the engine's filter does for its own texture (FilterSystem, _setupFilterTextures);
//  - `end`, a turn right after the box, ends that pass and binds what was bound before;
//  - `shown`, a flat picture right after `end`, shows the texture on the rectangle's own pixels at the cap's
//    strength (kinds.ts, groundShownAt): a pixel of the texture on a pixel of the screen, so the look is the
//    filter's.
// The texture's sides are the rectangle's, each rounded up to a whole step (CAP_STEP_PX): it grows and it
// shrinks with the rectangle, it is destroyed when no ground look stands and at reset, and it is made again
// at the next ground look. No pool of the engine holds it.
//
// The rectangle is read as the picture is LAID (aim), not as it is drawn: the flat picture that shows it is a
// part of the picture as every other and must stand in its place before the engine reads the picture. It is
// the box's own bounds on the screen (Container.getBounds), cut to the canvas, on whole pixels.
import { Bounds, Matrix, Rectangle, RenderContainer, RenderTexture, Texture } from 'pixi.js';
import type { BindOptions, Container, Renderer } from 'pixi.js';
import { FlatPicture } from './flat-picture';
import { CAP_SHOWN, CAP_TURN, capSide } from './ground-step';

export { CAP_SHOWN, CAP_STEP_PX, CAP_TURN, SMOKE_SHOWN, SMOKE_TURN, capSide } from './ground-step';

export interface CapRect { x: number; y: number; w: number; h: number; widePx: number; highPx: number }

export class GroundCap {
  /** The turn right before the layer's box. */
  readonly begin: RenderContainer;
  /** The turn right after it. */
  readonly end: RenderContainer;
  /** The picture that shows the texture, right after `end`. */
  readonly shown = new FlatPicture(Texture.EMPTY);
  /** The one texture, where a ground look stands; null where none does. */
  private texture: RenderTexture | null = null;
  /** The rectangle of the last picture laid; null where the layer is not shown. */
  private rect: CapRect | null = null;
  private readonly corner = { x: 0, y: 0 };
  /** What `begin` hands the engine: the picture moved by the rectangle's corner. One object, made once. */
  private readonly moved = { offset: this.corner };
  /**
   * The part of the texture the layer is drawn into: the rectangle's own size from the texture's first
   * corner. The engine's filter binds its pool texture by such a frame (TexturePool.getOptimalTexture sets
   * the texture's frame to the rectangle asked for), and the engine makes the picture's projection from the
   * frame bound, not from the texture's sides: bound by the same frame the layer is drawn by the projection
   * the filter drew it by, whatever the texture's sides are.
   */
  private readonly frame = new Rectangle();
  /** What was bound before `begin` (the engine's own capture, getBindState), and whether `end` owes it back. */
  private readonly back: BindOptions = { target: Texture.EMPTY };
  private bound = false;
  /**
   * How many pixels of the screen one length of the engine is, and whether the screen is drawn with more than
   * one sample a pixel: as the engine's filter reads them, from what is bound when the layer is drawn. Read
   * at every `begin` and used by the next picture laid; 1 and no before the first (the game's own renderer
   * is made so: src/core/renderer.ts).
   */
  private resolution = 1;
  private antialias = false;
  private readonly bounds = new Bounds();
  private readonly canvas = new Bounds();
  private readonly matrix = new Matrix();
  /** How many textures were made and how many destroyed since the scene was made: for a test and a dev page. */
  made = 0;
  gone = 0;

  /** `turn`, `shown`: the names of its two turns and of its picture (the ground looks' own; the smoke's cap says its own: ground-step.ts). */
  constructor(turn: string = CAP_TURN, shown: string = CAP_SHOWN) {
    this.begin = new RenderContainer((renderer) => this.beginNow(renderer));
    this.end = new RenderContainer((renderer) => this.endNow(renderer));
    this.begin.label = turn;
    this.end.label = turn;
    this.shown.label = shown;
    // Laid plainly over what stands under it, as the engine's filter laid its picture, whatever its parents say.
    this.shown.blendMode = 'normal';
    this.hide();
  }

  /** The rectangle of the last picture laid and the texture's sides, or null: for a test and a dev page. */
  facts(): (CapRect & { textureWide: number; textureHigh: number }) | null {
    const t = this.texture;
    return this.rect && t ? { ...this.rect, textureWide: t.source.pixelWidth, textureHigh: t.source.pixelHeight } : null;
  }

  /** Whether a texture stands. */
  get stands(): boolean { return this.texture !== null; }

  /** The rectangle of the last picture laid, on the screen, or null where the layer is not shown: the cap's own object, read and not kept. */
  get at(): CapRect | null { return this.rect; }

  private hide(): void {
    this.begin.visible = false;
    this.end.visible = false;
    this.shown.visible = false;
    this.rect = null;
  }

  /** The texture is destroyed and nothing of the cap is drawn: no ground look stands, or the scene is reset. */
  drop(): void {
    this.hide();
    const t = this.texture;
    if (!t) return;
    this.shown.texture = Texture.EMPTY;
    t.destroy(true);
    this.texture = null;
    this.gone++;
  }

  /**
   * A picture is laid whose ground looks stand in `box` (the layer's box, among the children of `parent`,
   * the picture's): the rectangle is read, the texture is made or sized to it, and the flat picture is set
   * on the rectangle's own pixels at the strength `alpha`. `root` holds the canvas, `widthPx` by `heightPx`
   * from its own corner (LevelView.resize). Where the box lies on no pixel of the canvas nothing is drawn
   * and no texture stands, and the answer is false.
   * `also`: a rectangle of the screen, on whole pixels and inside the canvas (another cap's own, `at`), that
   * the texture holds too: the rectangle is then the two together (the smoke's cap, into which the picture
   * of the ground looks' texture is drawn: view.ts, SMOKE_LAYER).
   */
  aim(box: Container, parent: Container, root: Container, widthPx: number, heightPx: number, alpha: number, also: CapRect | null = null): boolean {
    const k = this.resolution;
    const b = box.getBounds(false, this.bounds);
    const c = this.canvas;
    c.clear();
    c.addFrame(0, 0, widthPx, heightPx, root.getGlobalTransform(this.matrix, false));
    // On whole pixels of the screen, as the engine's filter sets its own rectangle (FilterSystem, _calculateFilterBounds).
    let x0 = Math.floor(Math.max(b.minX, c.minX) * k) / k;
    let y0 = Math.floor(Math.max(b.minY, c.minY) * k) / k;
    let x1 = Math.ceil(Math.min(b.maxX, c.maxX) * k) / k;
    let y1 = Math.ceil(Math.min(b.maxY, c.maxY) * k) / k;
    if (!(x1 > x0) || !(y1 > y0)) { this.drop(); return false; }
    if (also) {
      if (also.x < x0) x0 = also.x;
      if (also.y < y0) y0 = also.y;
      if (also.x + also.w > x1) x1 = also.x + also.w;
      if (also.y + also.h > y1) y1 = also.y + also.h;
    }
    const widePx = capSide(Math.round((x1 - x0) * k));
    const highPx = capSide(Math.round((y1 - y0) * k));
    let t = this.texture;
    if (t && (t.source.resolution !== k || t.source.antialias !== this.antialias)) { this.drop(); t = null; }
    if (!t) {
      // A pixel of it is shown on a pixel of the screen: no neighbour is ever mixed in.
      t = RenderTexture.create({ width: widePx / k, height: highPx / k, resolution: k, antialias: this.antialias, scaleMode: 'nearest' });
      this.texture = t;
      this.shown.texture = t;
      this.made++;
    } else if (t.source.pixelWidth !== widePx || t.source.pixelHeight !== highPx) {
      t.resize(widePx / k, highPx / k, k);
    }
    this.rect = { x: x0, y: y0, w: x1 - x0, h: y1 - y0, widePx, highPx };
    this.frame.width = x1 - x0;
    this.frame.height = y1 - y0;
    this.corner.x = x0;
    this.corner.y = y0;
    // The picture's box is moved, sized and turned (the camera, the shake); the texture is laid on the
    // screen's own pixels, so the flat picture undoes what its parent does and stands at the corner.
    // The texture says its own resolution, so its picture at its own size is a pixel on a pixel.
    const m = parent.getGlobalTransform(this.matrix, false).invert();
    m.append(TO_CORNER.set(1, 0, 0, 1, x0, y0));
    this.shown.setFromMatrix(m);
    this.shown.alpha = alpha;
    this.begin.visible = true;
    this.end.visible = true;
    this.shown.visible = true;
    return true;
  }

  private beginNow(renderer: Renderer): void {
    const targets = renderer.renderTarget;
    const source = targets.renderTarget.colorTexture.source;
    this.resolution = source.resolution;
    this.antialias = source.antialias;
    this.bound = false;
    const t = this.texture;
    if (!t || !this.rect) return;
    targets.getBindState(this.back);
    this.bound = true;
    targets.bind({ target: t, clear: true, frame: this.frame });
    renderer.globalUniforms.push(this.moved);
  }

  private endNow(renderer: Renderer): void {
    if (!this.bound) return;
    this.bound = false;
    const targets = renderer.renderTarget;
    renderer.globalUniforms.pop();
    targets.finishRenderPass();
    // The capture clears nothing when it is bound again.
    targets.bind(this.back);
  }
}

const TO_CORNER = new Matrix();
