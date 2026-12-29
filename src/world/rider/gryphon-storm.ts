// MU9-3. Crest just behind the eye, tail root and tuft on each trimmed
// MO12-3 painting. The tuft trails below the pinions, not behind them.
type Pins = readonly [number, number, number, number, number, number, number];
const pins: Record<string, Pins> = {
  'gallop-1': [119, 11, .08, 23, 26, 8, 49],
  'gallop-2': [116, 11, .10, 21, 29, 8, 52],
  'gallop-3': [116, 11, .13, 20, 31, 8, 55],
  'gallop-4': [121, 11, .12, 26, 33, 10, 56],
  'gallop-5': [111, 10, .14, 14, 31, 8, 56],
  'gallop-6': [113, 11, .10, 17, 27, 8, 51],
  'halt-1': [106, 9, .09, 16, 28, 8, 52],
  'halt-2': [107, 10, .11, 16, 30, 9, 54],
  'rear-1': [83, 9, -.54, 15, 66, 10, 100],
  'rear-2': [60, 9, -.78, 19, 84, 13, 119],
};

export function gryphonCrest(key: string) {
  const pin = pins[key];
  return pin ? { x: pin[0], y: pin[1] } : null;
}

// Bake once per pose and rank, before the rider's normal mirror and turn.
export function stormFeathers(ctx: CanvasRenderingContext2D, body: ImageData, key: string,
  mane?: HTMLCanvasElement, tail?: HTMLCanvasElement): void {
  const fit = pins[key];
  if (!fit || !mane || !tail) { body.data.fill(0); return; }
  const [cx, cy, angle, x, y, tipX, tipY] = fit;
  ctx.clearRect(0, 0, body.width, body.height);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.drawImage(mane, -26, -11, 29, 25);
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(y - tipY, x - tipX));
  const span = Math.hypot(x - tipX, y - tipY);
  ctx.drawImage(tail, -span, -10, span + 2, 20);
  ctx.restore();
  // Retain the arcs, not the horse hair under them. The original feather
  // shading and silhouette remain visible even at Living Lightning.
  const arcs = ctx.getImageData(0, 0, body.width, body.height).data;
  const data = body.data;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3] || !arcs[i + 3]) { data[i + 3] = 0; continue; }
    const blue = arcs[i + 2]!, green = arcs[i + 1]!;
    const glow = Math.min(1, Math.max(0, (Math.max(blue, green) - 105) / 135, (blue - green) / 42));
    data[i + 3] = data[i + 3]! * arcs[i + 3]! / 255 * glow * (.68 + .32 * data[i + 1]! / 255);
    data[i] = arcs[i]!;
    data[i + 1] = green;
    data[i + 2] = blue;
  }
}
