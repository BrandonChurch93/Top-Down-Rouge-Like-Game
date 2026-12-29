import type { WorldSink } from '../../contracts/world';
import { frameInfo, lay } from '../sheets/pack';
import { cutting } from './hole';

/** Treasury Chariot R4: the open lid's ivory slit fans out behind the car. */
export function swingLA8(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t < 1)) return;
  const fade = Math.min(1, (1 - t) * 3);
  const spread = t * (2 - t);
  const ox = x - Math.cos(angle) * span * .38, oy = y - Math.sin(angle) * span * .38;
  for (const side of [-1, 1, 0]) {
    const a = angle + side * (.36 + .24 * spread);
    const length = span * (side ? .54 + .16 * spread : .72 + .12 * spread);
    const width = span * (side ? .15 : .23);
    const cx = ox + Math.cos(a) * length / 2, cy = oy + Math.sin(a) * length / 2;
    // A diamond spans .72 of its supplied length, with the ends on its axis.
    sink.add('diamond', cx, cy, length / .72, width, a, 0x000000, fade);
    sink.add('diamond', cx, cy, length * 1.15, width * .72, a, 0xf3b62e, fade);
    if (side === 0) {
      // The chest's painted flare is not additive. Pictures bypass mark
      // clipping, so keep the cuttable ivory ray wherever a wall meets it.
      const key = 'fx-rings/star';
      const star = frameInfo(key);
      const diameter = span * .52;
      if (star && !cutting(sink, cx, cy, diameter / 2)) {
        lay(sink, key, cx, cy, diameter / Math.max(star.wL, star.hL), false, 0, 0xffffff, fade);
        continue;
      }
    }
    sink.add('diamond', cx, cy, length * .89, width * .36, a, 0xfff9d5, fade);
  }
}
