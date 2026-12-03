// The one render path of every mode and every machine: WebGL 2 through PixiJS
// (kit/05-ARCHITECTURE.md, Stack). The WebGL renderer is made by name, so WebGPU is never tried.
import { WebGLRenderer } from 'pixi.js';

export interface Stage {
  renderer: WebGLRenderer;
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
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
  return { renderer, gl, canvas };
}

/** Blocks until what was asked of the graphics card is drawn: the frame is on the canvas when this returns. */
export function finish(stage: Stage): void {
  const { gl } = stage;
  gl.finish();
  // A read of one pixel cannot return before the drawing is done, whatever the driver makes of finish().
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
}
