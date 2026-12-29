import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const rider = 'field-la6/enemy_la6_ashen_tithe_rider_strike';

// One uneven pour, with a lip on the left and a short tongue on the right.
const pool = [[-.04, .025, .42, .245, -.15], [-.30, -.11, .22, .135, .38],
  [.28, .085, .25, .145, -.31]] as const;

/** R1 live Graze only. Leave the striped perimeter and the eventual coin or slag to their owners. */
export function spillLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0)) return;
  const age = still ? .5 : Math.min(1, Math.max(0, t));
  const heat = 1 - age * age;
  // The ink follows the whole spill, not each lobe separately.
  for (const [dx, dy, w, h, turn] of pool) {
    sink.add('disc', x + dx * r, y + dy * r, w * r, h * r, turn, 0x2a1916, .89);
  }
  for (const [dx, dy, w, h, turn] of pool) {
    sink.add('disc', x + dx * r, y + dy * r, (w - .045) * r, (h - .045) * r, turn, 0xad6426, .94);
  }
  // Brass crust advances inward; the last liquid streak narrows without pulsing.
  const cx = x - .04 * r, w = (.19 + .18 * heat) * r, h = (.055 + .11 * heat) * r;
  const art = sink.part && frameInfo(rider);
  if (sink.part && art?.w === 320 && art.h === 273 && !cutting(sink, cx, y, .41 * r)) {
    // Add only the light of the gold spilling across the saddle rim
    // (80,90)..(118,112). The dark surround melts into the brass below.
    sink.add('disc', cx, y, w, h, -.15, 0xffac24, .38);
    sink.part(rider, cx, y, art.w * w / 19, art.h * h / 11, -.43, 0xffffff, .9 * heat,
      99 / art.w, 101 / art.h, true, cx - w, y - h, cx + w, y + h);
    return;
  }
  sink.add('disc', cx, y, w, h, -.15, 0xffac24, .38 + .59 * heat);
  sink.add('disc', x - .11 * r, y - .045 * r, (.08 + .13 * heat) * r, .048 * r,
    -.19, 0xffed9c, .9 * heat);
}
