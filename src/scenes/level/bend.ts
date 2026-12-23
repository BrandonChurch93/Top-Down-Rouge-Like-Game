import type { PictureBend } from '../../contracts/world';

/** The same signed anchor-relative distance in the view and in the preflight sinks. */
export function bendWeight(bend: PictureBend, v: number): number {
  return bend.from === bend.to ? 0 : Math.max(0, Math.min(1, (v - bend.from) / (bend.to - bend.from)));
}

/** Exact world bounds of a bent rectangle. The scene's preflight sinks may count the full
 * untrimmed frame, as for cutFoot; at draw time the view measures the clipped strips directly.
 * Inside each strip the map is affine, so only ends of rows at the edges and hinges can win. */
export function bendBounds(bend: PictureBend, x: number, y: number, sx: number, sy: number, rot: number,
  ax = 0.5, ay = 0.5, cut = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const left = -ax * sx, right = (1 - ax) * sx;
  const top = -ay * sy, bottom = (1 - cut - ay) * sy;
  const lo = Math.min(top, bottom), hi = Math.max(top, bottom);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < 4; i++) {
    const v = i === 0 ? top : i === 1 ? bottom : i === 2 ? bend.from : bend.to;
    if (v < lo || v > hi) continue;
    const t = bendWeight(bend, v);
    const dx = x - v * s + t * bend.dx;
    const dy = y + v * c + t * bend.dy;
    x0 = Math.min(x0, dx + left * c, dx + right * c);
    y0 = Math.min(y0, dy + left * s, dy + right * s);
    x1 = Math.max(x1, dx + left * c, dx + right * c);
    y1 = Math.max(y1, dy + left * s, dy + right * s);
  }
  return { x0, y0, x1, y1 };
}
