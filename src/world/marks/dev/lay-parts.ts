// What a list of the painter's parts adds to any floor, for the tools that lay a mark on a floor picture the
// game has no painted level of (solid-on-floor.ts, bracket-forms.ts). The parts are read as true shapes
// (tests/world/marks/raster.ts), nine places a pixel, in the order laid. Written as on-floor.ts writes:
// `<out>.bin` (float32, four a pixel: the share of the floor let through and the colour added) and
// `<out>.json`, which on-floor.py lays on a floor picture.
import { writeFileSync } from 'node:fs';
import { inPart, type Part } from '../../../../tests/world/marks/raster';

const SAMPLES = 3;

export function writeAdds(parts: readonly Part[], w: number, h: number, px: number, out: string, meta: Record<string, unknown>): void {
  const data = new Float32Array(w * h * 4);
  const rgb = parts.map((p) => [((p.colour >> 16) & 255) / 255, ((p.colour >> 8) & 255) / 255, (p.colour & 255) / 255] as const);
  // The parts that can lie on a pixel: those whose own reach holds it.
  const reachOf = (p: Part): number => Math.hypot(p.sx, p.sy);
  const each = SAMPLES * SAMPLES;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const cx = (i + 0.5) / px;
      const cy = (j + 0.5) / px;
      const near: number[] = [];
      for (let k = 0; k < parts.length; k++) if (Math.hypot(parts[k]!.x - cx, parts[k]!.y - cy) <= reachOf(parts[k]!) + 1 / px) near.push(k);
      const at = (j * w + i) * 4;
      if (near.length === 0) {
        data[at] = 1;
        continue;
      }
      let through = 0;
      let red = 0;
      let green = 0;
      let blue = 0;
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const px0 = (i + (sx + 0.5) / SAMPLES) / px;
          const py0 = (j + (sy + 0.5) / SAMPLES) / px;
          let T = 1;
          let R = 0;
          let G = 0;
          let B = 0;
          for (const k of near) {
            const p = parts[k]!;
            if (!inPart(p, px0, py0)) continue;
            const c = rgb[k]!;
            T *= 1 - p.alpha;
            R = R * (1 - p.alpha) + c[0] * p.alpha;
            G = G * (1 - p.alpha) + c[1] * p.alpha;
            B = B * (1 - p.alpha) + c[2] * p.alpha;
          }
          through += T;
          red += R;
          green += G;
          blue += B;
        }
      }
      data[at] = through / each;
      data[at + 1] = red / each;
      data[at + 2] = green / each;
      data[at + 3] = blue / each;
    }
  }
  writeFileSync(`${out}.bin`, Buffer.from(data.buffer));
  writeFileSync(`${out}.json`, JSON.stringify({ w, h, px, ...meta, parts: parts.length }));
}
