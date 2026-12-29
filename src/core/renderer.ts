// The one render path of every mode and every machine: WebGL 2 through PixiJS
// (kit/05-ARCHITECTURE.md, Stack). The WebGL renderer is made by name, so WebGPU is never tried.
import { WebGLRenderer } from 'pixi.js';
import { waitDrawn, watchContext, type ContextWatch } from './context';
import { freshTextCanvases } from './text-canvas';

export { watchContext, type ContextEvent, type ContextTarget, type ContextWatch } from './context';

export interface Stage {
  renderer: WebGLRenderer;
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  /** The watch of this stage's graphics context (game-plan/STORES.md l.174). */
  context: ContextWatch;
}

export async function createStage(canvas: HTMLCanvasElement, width: number, height: number): Promise<Stage> {
  // Before the first text is drawn: every canvas a text is drawn on is handed out in its first state, so
  // the picture of a text hangs on nothing its canvas drew before (./text-canvas).
  freshTextCanvases();
  const renderer = new WebGLRenderer();
  await renderer.init({
    canvas,
    width,
    height,
    // One canvas pixel is one device pixel: the size given is the size drawn.
    resolution: 1,
    autoDensity: false,
    antialias: false,
    backgroundColor: 0x000000,
    backgroundAlpha: 1,
    clearBeforeRender: true,
    preferWebGLVersion: 2,
    powerPreference: 'high-performance',
  });
  const gl = renderer.gl as unknown;
  if (typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) {
    throw new Error('This browser gave no WebGL 2 context. WebGL 2 is the one render path of the build.');
  }
  // Pixi generates a branch per sampler in its sprite shader. Software WebGL
  // can advertise 32, but shading the opening field that way can take longer
  // than the safety-pause threshold. Keep the pixels and split the batches
  // instead. Unknown and hardware drivers keep Pixi's own limit.
  const info = gl.getExtension?.('WEBGL_debug_renderer_info');
  const software = info && /SwiftShader|llvmpipe|softpipe|Software Rasterizer|Microsoft Basic Render Driver/i
    .test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  function tuneBatches(): void {
    if (software) renderer.limits.maxBatchableTextures = Math.min(2, renderer.limits.maxBatchableTextures);
  }
  tuneBatches();
  // After pixi.js took its own place on the canvas: on a return it has made its own state anew before a
  // listener of this watch is told.
  const context = watchContext(canvas);
  // The first listener of the watch, so that whoever draws on the return draws after it. On a return
  // pixi.js makes anew what it holds of the graphics card, but it keeps what it remembers of the texture
  // units from the sixteenth on (it empties the first sixteen only), so a picture it remembers there is
  // not bound in the new context. Its own `resetState` forgets every unit, and each picture is bound
  // again when it is next drawn.
  // MEASURED on pixi.js 8.23.0 in Chromium 159 (software WebGL 2) on the test scene, which draws 26
  // pictures in one batch: without this line the units 16 to 25 hold nothing after a return and the
  // shots are drawn as black blocks in every frame after it; with it each frame is its picture of before
  // the loss, byte for byte (tests/core/context-page-check.mjs). UNKNOWN: why, of the ten pictures on
  // those units, only the shots showed it.
  context.onChange((event) => {
    if (event !== 'restored') return;
    // Pixi has just queried the limits again. Match the original sprite shader.
    tuneBatches();
    renderer.resetState();
  });
  return { renderer, gl, canvas, context };
}

/** Blocks until what was asked of the graphics card is drawn: the frame is on the canvas when this returns. */
export function finish(stage: Pick<Stage, 'gl' | 'context'>): void {
  waitDrawn(stage.gl, stage.context);
}
