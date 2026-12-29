// MU9-3: keep the Gryphon's grey tuft and feather barbs. The storm cuts
// include the Destrier's brown hair beneath the lightning, not just the arcs.
export function gryphonStorm(ctx: CanvasRenderingContext2D, layer: HTMLCanvasElement): void {
  const light = layer.getContext('2d');
  if (!light) return;
  const { e, f } = ctx.getTransform();
  for (const [u, v, w, h] of [[0, 206, 86, 122], [301, 118, 112, 100]] as const) {
    const x = e + u, y = f + v;
    const base = ctx.getImageData(x, y, w, h);
    const arcs = light.getImageData(x, y, w, h).data;
    for (let i = 0; i < arcs.length; i += 4) {
      if (!base.data[i + 3] || !arcs[i + 3]) continue;
      const blue = arcs[i + 2]!, green = arcs[i + 1]!;
      // Keep blue fringes even on pale feathers; reject the dark brown hair.
      const glow = Math.min(1, Math.max(0, (Math.max(blue, green) - 105) / 135, (blue - green) / 42));
      const mix = glow * arcs[i + 3]! / 255 * (.68 + .32 * base.data[i + 1]! / 255);
      for (let c = i; c < i + 3; c++) base.data[c] = base.data[c]! + (arcs[c]! - base.data[c]!) * mix;
    }
    ctx.putImageData(base, x, y);
  }
}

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
