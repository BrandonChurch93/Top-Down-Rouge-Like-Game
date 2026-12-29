import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const point = 'field-la8/enemy_la8_dawn_lancer_strike';

/** Treasury Chariot R1. A pair of gilt spikes settles once, leaving the
 * striped ground and its lifetime rim to the patch painter. */
export function spillLA8(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0)) return;
  const fall = still ? 0 : Math.max(0, 1 - 24 * Math.max(0, t));
  const ink = 0x221821;
  // Only the central cluster needs clearance, not the patch's striped rim.
  const art = sink.part && !cutting(sink, x, y, .60 * r) && frameInfo(point);
  for (const side of [-1, 1]) {
    const angle = (side < 0 ? -.94 : 1.94) + side * .48 * fall;
    const cx = x + side * r * (.225 - .07 * fall);
    const cy = y + r * (side * .04 - .055 * fall);
    const u = r * Math.cos(angle), v = r * Math.sin(angle);
    const hx = cx - .24 * u, hy = cy - .24 * v;
    if (sink.part && art && art.w === 192 && art.h === 127) {
      // Gilt point only, (136,64)..(192,80). Level its bevel with the
      // nail shaft and cap the cut end with the flat head below.
      const scale = .67 * r / 56;
      sink.part(point, cx, cy, art.w * scale, art.h * scale, angle - .12, 0xffffff, 1,
        164 / art.w, 72 / art.h, false, cx - 28 * scale, cy - 8 * scale, cx + 28 * scale, cy + 8 * scale);
    } else {
      sink.add('tri', cx, cy, .67 * r, .206 * r, angle, ink, 1);
      sink.add('tri', cx - .045 * u, cy - .045 * v, .49 * r, .112 * r, angle, 0xe4a13b, 1);
    }
    sink.add('box', hx, hy, .155 * r, .31 * r, angle, ink, 1);
    sink.add('box', hx, hy, .079 * r, .23 * r, angle, 0xffdd87, 1);
  }
}
