import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la8/enemy_la8_gold_seam_titan_strike';
const dread = 'field-la8-dread/enemy_la8_gold_seam_titan_strike';

/** Gold-Seam Titan B1/B4. Only the outer scrolls of the leading capital(s);
 * the figure supplies the column drums and the number of weapons. */
export function driveLA8(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0 && t >= 0 && t < 1)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const w = Math.min(width * 0.19, 0.43), d = Math.min(depth, w * 1.25);
  const lead = depth * 0.5 - d * (0.48 + 0.06 * (1 - t) ** 2);
  const ink = 0x000000, gold = 0xe3a344, fade = Math.min(1, (1 - t) * 8);
  // The two strikes share the same upper capital. Leave clipped stops
  // to the compressible geometry: a picture bypasses the wall cutter.
  const key = frameInfo(strike) ? strike : dread;
  const art = sink.part && w >= .08 && d >= 1.08 * w &&
    !cutting(sink, x, y, Math.hypot(depth, width) / 2) && frameInfo(key);
  for (let side = -1; side <= 1; side += 2) {
    const across = side * (width * 0.5 - w * 0.62);
    const cx = x + c * lead - s * across, cy = y + s * lead + c * across;
    if (sink.part && art && art.w === 253 && art.h === 320) {
      // (192,171)..(244,225), from the gilt neck to the marble face.
      const scale = w / 54;
      sink.part(key, cx, cy, art.w * scale, side * art.h * scale, angle, 0xffffff, fade,
        218 / art.w, 198 / art.h, false, cx - 26 * scale, cy - w / 2, cx + 26 * scale, cy + w / 2);
      continue;
    }
    // Dark marble neck, a stepped gilt lip and the pale strike face.
    sink.add('box', cx, cy, d * 0.86, w * 0.63, angle, ink, fade);
    sink.add('box', cx, cy, d * 0.72, w * 0.48, angle, 0x60637b, fade);
    const fx = cx + c * d * 0.23, fy = cy + s * d * 0.23;
    sink.add('box', fx, fy, d * 0.42, w, angle, ink, fade);
    sink.add('box', fx, fy, d * 0.29, w * 0.85, angle, gold, fade);
    sink.add('box', fx + c * d * 0.08, fy + s * d * 0.08, d * 0.12, w * 0.76, angle, 0xffedc3, fade);
    // Volute tucked under the outer corner. Compress along travel only.
    const u = cx - c * d * 0.08 - s * side * w * 0.23;
    const v = cy - s * d * 0.08 + c * side * w * 0.23;
    sink.add('disc', u, v, d * 0.24, w * 0.29, angle, ink, fade);
    sink.add('disc', u, v, d * 0.18, w * 0.22, angle, gold, fade);
    sink.add('disc', u, v, d * 0.08, w * 0.1, angle, 0x623418, fade);
  }
}
