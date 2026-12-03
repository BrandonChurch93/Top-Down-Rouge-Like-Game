// The one render path of every mode and every machine: WebGL 2 through PixiJS
// (kit/05-ARCHITECTURE.md, Stack). The WebGL renderer is made by name, so WebGPU is never tried.
import { WebGLRenderer } from 'pixi.js';
import { waitDrawn, watchContext, type ContextWatch } from './context';

export { watchContext, type ContextEvent, type ContextTarget, type ContextWatch } from './context';

export interface Stage {
  renderer: WebGLRenderer;
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  /** The watch of this stage's graphics context (game-plan/STORES.md l.174). */
  context: ContextWatch;
}

export async function createStage(canvas: HTMLCanvasElement, width: number, height: number): Promise<Stage> {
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
  // After pixi.js took its own place on the canvas: on a return it has given the pictures back to the
  // graphics card before a listener of this watch is told.
  return { renderer, gl, canvas, context: watchContext(canvas) };
}

/** Blocks until what was asked of the graphics card is drawn: the frame is on the canvas when this returns. */
export function finish(stage: Pick<Stage, 'gl' | 'context'>): void {
  waitDrawn(stage.gl, stage.context);
}
