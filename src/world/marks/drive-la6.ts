import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la6/enemy_la6_basalt_behemoth_strike';
const dread = 'field-la6-dread/enemy_la6_basalt_behemoth_strike';

/** Magma Rush and Twin Magma Rush: the two fluted ends of the Behemoth's
 * crosswise battering column. Keep the middle of the live wash uncovered. */
export function driveLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  // The front can be clipped very short. Measure even the stone collars
  // in the local box axes so neither shoulder projects beyond contact.
  const thick = Math.min(depth * .52, width * .22);
  const end = depth * .46 - thick * (.5 + .28 * (1 - t*t));
  if (sink.part && thick >= width * .14) {
    // Both strike poses carry the same column. Turn its shaft across the
    // moving front, keeping the broken edges outboard and the fists off it.
    const key = frameInfo(strike) ? strike : dread;
    const art = frameInfo(key);
    if (art && art.w === 297 && art.h === 320 && !cutting(sink, x, y, Math.hypot(depth, width) / 2)) {
      const across = width * .18;
      for (const side of [-1, 1]) {
        const cx = x + c * end - s * side * .394 * width;
        const cy = y + s * end + c * side * .394 * width;
        const left = side < 0;
        sink.part(key, cx, cy, art.w * across / 32, art.h * thick / (left ? 76 : 58),
          angle + Math.PI / 2, 0xffffff, 1, (left ? 36 : 278) / art.w, (left ? 115 : 149) / art.h,
          false, cx - across / 2, cy - thick / 2, cx + across / 2, cy + thick / 2);
      }
      return;
    }
  }
  for (const side of [-1, 1]) {
    const bar = (u: number, v: number, d: number, w: number, colour: number): void => {
      const along = end + u * thick, across = side * v * width;
      sink.add('box', x + c*along - s*across, y + s*along + c*across, thick*d, width*w, angle, colour, 1);
    };
    bar(0, .394, .82, .18, 0x000000);
    bar(0, .394, .61, .15, 0x936653);
    bar(.17, .394, .15, .15, 0xffe0b7);
    bar(-.11, .394, .09, .15, 0xdba57b);
    bar(0, .435, 1, .058, 0x000000);
    bar(0, .435, .79, .029, 0xff982e);
  }
}
