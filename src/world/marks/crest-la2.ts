import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// A torn Blackwood root: joined black forks first, then the bark and
// exposed heartwood. Only the lateral splinters splay as the band travels.
export function crestLA2(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  const c = Math.cos(angle) * span, s = Math.sin(angle) * span;
  const spread = .65 + .28 * t;
  const ink = 0x140f0b;
  const leftX = x - .16 * s, leftY = y + .16 * c;
  const rightX = x - .08 * c + .15 * s, rightY = y - .08 * s - .15 * c;
  sink.add('tri', leftX, leftY, .53 * span, .225 * span, angle + spread, ink, 1);
  sink.add('tri', rightX, rightY, .44 * span, .205 * span, angle - spread, ink, 1);
  // The broken end of the fallen Blackwood trunk faces left in the pack.
  // Center it on the wave rather than using its standing prop anchor.
  const key = 'props-la2/long';
  const trunk = frameInfo(key);
  const painted = trunk && !cutting(sink, x, y, span / 2);
  if (!painted) sink.add('tri', x, y, .84 * span, .37 * span, angle - .09, ink, 1);
  sink.add('tri', leftX, leftY, .36 * span, .119 * span, angle + spread, 0x95703b, 1);
  sink.add('tri', rightX, rightY, .28 * span, .103 * span, angle - spread, 0xc39255, 1);
  if (painted) {
    const scale = .9 * span / Math.hypot(trunk.wL, trunk.hL);
    sink.picture(key, x, y, -trunk.wL * scale, trunk.hL * scale, angle - .09, 0xffffff, 1, .5, .5);
    return;
  }
  sink.add('tri', x, y, .667 * span, .252 * span, angle - .09, 0x966039, 1);
  sink.add('tri', x + .042 * s, y - .042 * c, .60 * span, .092 * span, angle + .036, 0xffdb92, 1);
}
