// MU9: the Stable Gryphon has its own folded wing. Follow the visible
// feathers between the tail, saddle and haunch on picture.mount_gryphon.
export function stallGryphon(ctx: CanvasRenderingContext2D, rank: number): void {
  if (rank !== 2 && rank !== 3) return;
  const wing = new Path2D(
    'M63 212 Q81 196 103 191 Q118 190 139 179 Q169 163 199 161 ' +
    'L196 182 Q221 180 226 194 Q233 214 215 224 Q205 241 176 244 ' +
    'L151 247 L119 241 Q88 239 69 229 L56 218 Z',
  );
  // getImageData ignores the canvas translation; isPointInPath takes
  // canvas pixels and applies that same translation to the path itself.
  const { e, f } = ctx.getTransform();
  const left = Math.round(e) + 55, top = Math.round(f) + 160;
  const image = ctx.getImageData(left, top, 176, 88);
  const { data, width } = image;
  const strength = rank === 3 ? .94 : .62;
  for (let i = 0; i < data.length; i += 4) {
    const value = data[i + 1]!;
    if (!data[i + 3] || value <= 38) continue;
    const x = left + (i / 4) % width, y = top + Math.floor(i / 4 / width);
    if (!ctx.isPointInPath(wing, x + .5, y + .5)) continue;
    // Keep the ink, vane shading and transparent edge of the original.
    const red = data[i]!, blue = data[i + 2]!;
    data[i] = red + (Math.min(255, value * 1.65 + 64) - red) * strength;
    data[i + 1] = value + (Math.min(255, value * 1.24 + 20) - value) * strength;
    data[i + 2] = blue + (Math.max(0, value - 105) * 1.75 - blue) * strength;
  }
  ctx.putImageData(image, left, top);
}
