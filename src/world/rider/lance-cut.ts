// KN1-1, rider/knight (173 x 126). Coordinates are in the original right-facing
// painting. The fist stays with the sleeve; only the two exposed lengths turn.
export const fist = { x: 60, y: 62 };
export const paintedSlope = Math.atan2(50 - fist.y, 172 - fist.x);

/** The edge and rim have their own atlas trims relative to the body. */
export function splitLance(ctx: CanvasRenderingContext2D, key: string, weapon: boolean): void {
  const edge = key === 'rider/edge-knight';
  const rim = key === 'rider/rim-knight';
  const dx = rim ? -1 : 0, dy = edge ? 2 : 0;
  if (!weapon) {
    ctx.clearRect(64 + dx, 57 + dy, 110, 14);
    ctx.clearRect(68 + dx, 56 + dy, 106, 1);
    ctx.clearRect(72 + dx, 43 + dy, 102, 13);
    ctx.clearRect(12 + dx, 62 + dy, 20, 10);
    return;
  }
  // Tuck the pommel against the opposite side of the glove. Leave the
  // middle open so the fingers overlap the wood on both facings.
  ctx.clearRect(35, 60 + dy, 20, 10);
  ctx.drawImage(ctx.canvas, 12, 62 + dy, 20, 10, 35, 60 + dy, 20, 10);
  ctx.clearRect(0, 0, 35, 126);
  ctx.clearRect(35, 0, 20, 60 + dy);
  ctx.clearRect(35, 70 + dy, 20, 56);
  ctx.clearRect(55, 0, 9, 126);
  ctx.clearRect(64, 0, 4, 57 + dy);
  ctx.clearRect(68, 0, 4, 56 + dy);
  ctx.clearRect(64, 70 + dy, 8, 56);
}
