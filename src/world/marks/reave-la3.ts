import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const strike = 'field-la3/enemy_la3_drowned_bell_captain_strike';

// Rust Hook Sweep: the hook turns back into the sector at its leading
// end. The pole, lantern and hands stay on the Captain.
export function reaveLA3(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const wet = 1 - .65 * t * t;
  const art = sink.part && frameInfo(strike);
  if (sink.part && art && art.w === 281 && art.h === 320 && !cutting(sink, x, y, span / 2)) {
    // (231,126)..(279,184). Even the diagonal fits the contact disc.
    const scale = .98 * span / Math.hypot(48, 58);
    sink.part(strike, x, y, art.w * scale, art.h * scale, angle, 0xffffff, wet,
      255 / art.w, 155 / art.h, false, x - 24*scale, y - 29*scale, x + 24*scale, y + 29*scale);
  } else {
    // Pictures bypass wall cuts. Keep the trimmable wet edge at cover.
    const cx = x - .11 * u, cy = y - .11 * v;
    sink.add('sector', cx, cy, .38 * span, .38 * span, angle, 0x273b38, .76 * wet, 1.04, .74);
    sink.add('sector', cx, cy, .36 * span, .36 * span, angle + .13, 0xaccac0, .94 * wet, .87, .84);
    sink.add('sector', cx, cy, .36 * span, .36 * span, angle + .54, 0xffefd0, wet, .41, .9);
  }
  const trail = .33 + .09 * t;
  sink.add('disc', x + .11 * u + trail * v, y + .11 * v - trail * u,
    .048 * span, .029 * span, angle + .56, 0xd4e7db, .93 * wet);
  sink.add('disc', x - .09 * u + (trail - .06) * v, y - .09 * v - (trail - .06) * u,
    .036 * span, .022 * span, angle + .9, 0xb6d6cf, .83 * wet);
}
