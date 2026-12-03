// The scene of a level as pictures: the model's list laid on the canvas through PixiJS on WebGL 2.
// One pass over the list a picture; every part is a pooled Graphics that wears one of the unit shapes
// (shapes.ts), so no object is made for a body in a picture once the pool has grown to the crowd.
//
// STAND-IN: every part here wears stand-in art (table.ts, standins.ts).
import { Container, Graphics } from 'pixi.js';
import type { GraphicsContext } from 'pixi.js';
import type { LevelScene, SceneDiagnostic, SceneStandIn } from '../../contracts/level-scene';
import type { SimEvent, State } from '../../sim/contract/index';
import { SceneModel } from './model';
import { makeDynamicShape, makeStaticShapes } from './shapes';
import { STAND_INS } from './standins';
import { STAND_IN_FLAG_COLOUR } from './standin-style';
import { rowOf } from './table';
import type { DynamicShape, PartSink, ShapeName, StaticShape } from './table';

/** The most shapes made for their numbers kept at once; past it all are made anew. A size of the pool, no number of the game. */
const DYNAMIC_SHAPES_KEPT = 96;
const WHITE = 0xffffff;

/**
 * A part's colour with the flag colour laid over it: the two multiplied, channel by channel, as a tint lies
 * over a picture. Every part turns to the flag's hue and the shapes stay apart. PICK
 * (src/contracts/level-scene.ts l.11, "shown in the `standins` view", and the task's "one flag colour over
 * it" do not say laid over how): multiplied, as the test scene tints, so a body can still be told from
 * another; a flat fill is the other reading and is this one function.
 */
export function flagged(colour: number): number {
  const f = STAND_IN_FLAG_COLOUR;
  const r = Math.round((((colour >>> 16) & 255) * ((f >>> 16) & 255)) / 255);
  const g = Math.round((((colour >>> 8) & 255) * ((f >>> 8) & 255)) / 255);
  const b = Math.round(((colour & 255) * (f & 255)) / 255);
  return (r << 16) | (g << 8) | b;
}

export class LevelView implements LevelScene {
  readonly root = new Container();
  private readonly world = new Container();
  private readonly frame = new Graphics();
  private readonly model = new SceneModel();
  private readonly shapes: Record<StaticShape, GraphicsContext> = makeStaticShapes();
  private readonly dynamic = new Map<string, GraphicsContext>();
  private readonly parts: Graphics[] = [];
  private used = 0;
  private shown = 0;
  private width = 0;
  private height = 0;
  private diagnostic: SceneDiagnostic = 'none';
  private destroyed = false;
  private pxPerPt = 1;
  private readonly sink: { add: PartSink['add']; pointL: number } = {
    add: (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => this.part(shape, x, y, sx, sy, rot, colour, alpha, p0, p1),
    pointL: 0,
  };

  constructor() {
    this.root.addChild(this.world);
    this.root.addChild(this.frame);
  }

  /**
   * The canvas, in device pixels, and the device pixels of one point of the screen (absent: 1), in which the
   * floors of a mark's line and of a digit are held (game-plan/BALANCE-feel.md l.153).
   */
  resize(widthPx: number, heightPx: number, pxPerPt = 1): void {
    if (!(widthPx > 0) || !(heightPx > 0)) throw new Error(`The scene's canvas has a size above 0, got ${widthPx} by ${heightPx}`);
    if (!(pxPerPt > 0)) throw new Error(`A point of the screen is more than 0 pixels, got ${pxPerPt}`);
    this.pxPerPt = pxPerPt;
    this.width = widthPx;
    this.height = heightPx;
    this.drawFrame();
  }

  /** Reduce motion on or off: the zoom's ease to a ring and back is a cut (model.ts, setReduceMotion). */
  setReduceMotion(on: boolean): void {
    this.model.setReduceMotion(on);
  }

  /** The shake of the last picture: its most move in L, and what it moved and rolled the picture by. */
  shake(): { x: number; y: number; roll: number; amplitudeL: number } {
    return { ...this.model.shake };
  }

  /** One point of the screen in L at the last picture (0 before the first). */
  pointL(): number {
    return this.sink.pointL;
  }

  tick(state: State, events: readonly SimEvent[]): void {
    this.model.tick(state, events);
  }

  draw(state: State, alpha: number): void {
    if (this.width === 0) throw new Error('The scene was asked for a picture before resize() gave it the canvas');
    const list = this.model.list(state, alpha);
    const cam = this.model.camera;
    // The logical view fills the canvas with no bar: where the two shapes differ the larger scale holds.
    const k = Math.max(this.width / cam.w, this.height / cam.h);
    this.world.scale.set(k);
    // One point of the screen in L at this picture: the floors of a mark's line and of a digit hold in it.
    this.sink.pointL = this.pxPerPt / k;
    // The shake is the drawing's own (work/CAMERA.md rule 8): the picture moved and rolled about its centre.
    const shake = this.model.shake;
    if (shake.amplitudeL === 0) {
      this.world.pivot.set(0, 0);
      this.world.rotation = 0;
      this.world.position.set(this.width / 2 - cam.x * k, this.height / 2 - cam.y * k);
    } else {
      this.world.pivot.set(cam.x + shake.x, cam.y + shake.y);
      this.world.rotation = shake.roll;
      this.world.position.set(this.width / 2, this.height / 2);
    }

    if (this.dynamic.size > DYNAMIC_SHAPES_KEPT) this.dropDynamicShapes();
    this.used = 0;
    for (let i = 0; i < list.length; i++) {
      const it = list[i]!;
      rowOf(it.kind).parts(it, this.sink);
    }
    for (let i = this.used; i < this.shown; i++) this.parts[i]!.visible = false;
    this.shown = this.used;
  }

  private part(shape: ShapeName, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0: number, p1: number): void {
    if (sx === 0 || sy === 0 || alpha <= 0) return;
    const ctx = shape === 'annulus' || shape === 'sector' ? this.dynamicShape(shape, p0, p1) : this.shapes[shape];
    if (!ctx) throw new Error(`The scene has no shape "${shape}"`);
    let g = this.parts[this.used];
    if (!g) {
      g = new Graphics(ctx);
      this.parts.push(g);
      this.world.addChild(g);
    } else if (g.context !== ctx) {
      g.context = ctx;
    }
    this.used++;
    g.position.set(x, y);
    g.scale.set(sx, sy);
    g.rotation = rot;
    g.tint = this.diagnostic === 'standins' ? flagged(colour) : colour;
    g.alpha = alpha;
    g.visible = true;
  }

  private dynamicShape(shape: DynamicShape, p0: number, p1: number): GraphicsContext {
    const key = `${shape}:${p0}:${p1}`;
    let ctx = this.dynamic.get(key);
    if (!ctx) {
      ctx = makeDynamicShape(shape, p0, p1);
      this.dynamic.set(key, ctx);
    }
    return ctx;
  }

  /** Every part lets go of a shape made for its numbers, and those shapes are destroyed. */
  private dropDynamicShapes(): void {
    for (const g of this.parts) if (g.context !== this.shapes.disc) g.context = this.shapes.disc;
    for (const ctx of this.dynamic.values()) ctx.destroy();
    this.dynamic.clear();
  }

  setDiagnostic(name: SceneDiagnostic): void {
    if (name !== 'none' && name !== 'standins') throw new Error(`The scene has no diagnostic view "${String(name)}": its views are none, standins`);
    this.diagnostic = name;
    this.drawFrame();
  }

  /** In the `standins` view the whole picture is stand-in art: a frame in the flag colour says so at the canvas's edge. */
  private drawFrame(): void {
    this.frame.clear();
    if (this.diagnostic !== 'standins' || this.width === 0) return;
    const t = Math.max(6, Math.round(Math.min(this.width, this.height) / 90));
    this.frame
      .rect(0, 0, this.width, t).rect(0, this.height - t, this.width, t)
      .rect(0, 0, t, this.height).rect(this.width - t, 0, t, this.height)
      .fill(WHITE);
    this.frame.tint = STAND_IN_FLAG_COLOUR;
  }

  standIns(): readonly SceneStandIn[] {
    return STAND_INS;
  }

  reset(): void {
    this.model.reset();
    for (let i = 0; i < this.shown; i++) this.parts[i]!.visible = false;
    this.shown = 0;
  }

  /** How many parts the last picture laid, and how many the pool holds: for the measure of the dev page. */
  counts(): { parts: number; pool: number; dynamicShapes: number } {
    return { parts: this.shown, pool: this.parts.length, dynamicShapes: this.dynamic.size };
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.root.destroy({ children: true });
    for (const ctx of Object.values(this.shapes)) ctx.destroy();
    for (const ctx of this.dynamic.values()) ctx.destroy();
    this.dynamic.clear();
  }
}
