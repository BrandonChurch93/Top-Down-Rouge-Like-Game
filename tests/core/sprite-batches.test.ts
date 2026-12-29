import { afterEach, expect, it, vi } from 'vitest';
import { createStage } from '../../src/core/renderer';

const driver = vi.hoisted(() => ({ limit: 32, atReset: 0 }));
vi.mock('../../src/core/text-canvas', () => ({ freshTextCanvases() {} }));
vi.mock('pixi.js', () => ({
  WebGLRenderer: class {
    gl = new WebGL2RenderingContext();
    limits = { maxBatchableTextures: driver.limit };
    init() {}
    resetState() { driver.atReset = this.limits.maxBatchableTextures; }
  },
}));

afterEach(() => vi.unstubAllGlobals());

it.each([
  ['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))', 32, 2],
  ['llvmpipe (LLVM 18.1)', 1, 1],
  ['ANGLE (Apple, Apple M3)', 32, 32],
  [null, 16, 16],
] as const)('keeps the sprite limit for %s across a graphics reset', async (name, limit, expected) => {
  driver.limit = limit;
  driver.atReset = 0;
  vi.stubGlobal('WebGL2RenderingContext', class {
    getExtension() { return name === null ? null : { UNMASKED_RENDERER_WEBGL: 0x9246 }; }
    getParameter() { return name; }
  });
  const canvas = new EventTarget() as HTMLCanvasElement;
  const { renderer, context } = await createStage(canvas, 1600, 900);
  expect(renderer.limits.maxBatchableTextures).toBe(expected);
  canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
  // Pixi re-reads the native limit before the game's restore listener runs.
  renderer.limits.maxBatchableTextures = limit;
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  expect(driver.atReset).toBe(expected);
  context.stop();
});
