import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const spear = 'field-la7/enemy_la7_huntsman_of_the_glade_tell';
const veteran = 'field-la7-veteran/enemy_la7_huntsman_of_the_glade_tell';

// The body carries the shaft. Only its low bronze point enters the live lane.
export function eliteLA7(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0) || !Number.isFinite(x + y + angle + depth + width + t)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const ink = 0x0b0913;
  const d = Math.min(depth, 1.2 * width), w = Math.min(width, 2 * d);
  // Withdraw into the skid without painting over the leading stripe.
  const brake = Math.max(0, Math.min(1, (t - .68) / .32));
  const tip = depth * .38 - .14 * d * brake;
  // The raised blade clears the chains and cloak. Turn (9,8)..(48,144)
  // down the lane, keeping the point at the original braking position.
  const key = frameInfo(spear) ? spear : veteran;
  const art = sink.part && frameInfo(key);
  if (sink.part && art && art.w === 297 && art.h === 320 && depth >= .2 * width) {
    const scale = .7 * d / 136;
    const mid = tip - 68 * scale;
    const px = x + mid * c, py = y + mid * s;
    // Pictures bypass cover, so retain the cuttable point at walls.
    if (!cutting(sink, px, py, Math.hypot(19.5, 68) * scale)) {
      sink.part(key, px, py, art.w * scale, art.h * scale, angle + Math.PI / 2, 0xffffff, 1,
        28.5 / art.w, 76 / art.h, false, px - 19.5 * scale, py - 68 * scale, px + 19.5 * scale, py + 68 * scale);
      return;
    }
  }
  function piece(shape: 'box' | 'tri', back: number, side: number, length: number, breadth: number, color: number) {
    const a = tip - back * d, b = side * w;
    sink.add(shape, x + a * c - b * s, y + a * s + b * c, length * d, breadth * w, angle, color, 1);
  }
  piece('box', .52, .025, .36, .116, ink);
  piece('box', .52, .025, .29, .052, 0xb27b3a);
  piece('tri', .24, 0, .48, .31, ink);
  piece('tri', .252, 0, .352, .206, 0xe6b15d);
  piece('tri', .29, .037, .274, .104, 0x95582f);
}
