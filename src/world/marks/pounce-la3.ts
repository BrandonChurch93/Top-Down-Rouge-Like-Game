import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const bite = 'body-la3-giant-marsh-leech/pounce-strike-1';

// Giant Marsh Leech: just the end of the amber stripe and the wet jaw.
// Start open on contact, draw the teeth apart, then tuck for the next coil.
export function pounceLA3(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const open = Math.min(1, .75 + t * 2, 1.45 - t);
  const art = sink.part && frameInfo(bite);
  if (sink.part && art && art.w === 182 && art.h === 96 && !cutting(sink, x, y, span / 2)) {
    // The lip and teeth alone, (144,0)..(182,45). Even fully open the
    // diagonal stays inside the contact diameter. Only shapes clip at walls.
    const scale = (.59 + .16 * open) * span / 45;
    const w = 19 * scale, h = 22.5 * scale;
    sink.part(bite, x, y, art.w * scale, art.h * scale, angle, 0xffffff, 1,
      163 / art.w, 22.5 / art.h, false, x - w, y - h, x + w, y + h);
    return;
  }
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const ink = 0x100b09;
  sink.add('disc', x, y, .416 * span, .455 * span, angle, ink, 1);
  sink.add('disc', x - .025 * u, y - .025 * v, .347 * span, .403 * span, angle, 0xb17a29, 1);
  const cx = x + .051 * u, cy = y + .051 * v;
  sink.add('disc', cx, cy, .315 * span, .385 * span, angle, 0x702d20, 1);
  const rx = .226 + .057 * open, ry = .258 + .069 * open;
  sink.add('disc', cx, cy, rx * span, ry * span, angle, ink, 1);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const dx = rx * Math.cos(a) * .84, dy = ry * Math.sin(a) * .84;
    sink.add('tri', cx + u * dx - v * dy, cy + v * dx + u * dy,
      (i % 2 ? .138 : .18) * span, .115 * span, angle + a + Math.PI, i % 2 ? 0xd5af83 : 0xffe6b8, 1);
  }
  sink.add('disc', cx - .16 * u + .282 * v, cy - .16 * v - .282 * u,
    .081 * span, .022 * span, angle - .64, 0xf0d6ac, .93);
}
