// PixiJS v8 as an ES module from the CDN, with a vendored copy of the same version as fallback.
export const PIXI_VERSION = '8.23.0';
let mod;
try {
  mod = await import(`https://cdn.jsdelivr.net/npm/pixi.js@${PIXI_VERSION}/dist/pixi.min.mjs`);
} catch (e) {
  console.info('CDN PixiJS unavailable, using vendored copy');
  mod = await import('../vendor/pixi.min.mjs');
}
export const PIXI = mod;
