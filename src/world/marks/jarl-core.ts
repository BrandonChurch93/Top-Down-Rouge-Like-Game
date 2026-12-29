import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Uneven fractures on either side of the axe bite, not the later frost-ray pattern.
const plates = [[-.46, -.32, .21], [-.11, -.56, .17], [.5, -.39, .24],
  [.38, .33, .18], [-.27, .47, .27]] as const;

/** Glacial Cleave's first beat only. Nothing follows the expanding band. */
export function jarlCore(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const ink = 0x0f1825, snow = 0xe3f6ff;
  const spread = .53 + .47 * t * (2 - t);
  const lift = .48 * t * (1 - t);
  const chunk = frameInfo('body-ice/chunk');
  for (const [dx, dy, scale] of plates) {
    const u = dx * spread * r, v = dy * spread * r;
    const a = Math.atan2(v, u);
    sink.add('box', x + u / 2, y + v / 2, Math.hypot(u, v), .047 * r, a, ink, 1);
    const px = x + u, py = y + v - lift * r, size = scale * r;
    const turn = a + dx * t;
    // The broad broken plate, not the long upright Frost-Wake panes.
    // Keep each turning corner inside its old triangle's half-diagonal.
    if (chunk) {
      const h = size * chunk.h / chunk.w;
      if (!cutting(sink, px, py, Math.hypot(size, h)/2)) {
        sink.picture('body-ice/chunk', px, py, size, h, turn, 0xffffff, 1, .5, .5);
        continue;
      }
    }
    sink.add('tri', px, py, size, .85 * size, turn, ink, 1);
    sink.add('tri', px, py, .71 * size, .54 * size, turn, 0x63b3d5, 1);
    sink.add('tri', px, py - .08 * size, .52 * size, .23 * size, turn, snow, 1);
  }
  // A single long split where the iron edge buries itself, with an exposed ice lip.
  sink.add('disc', x, y, .53 * r, .135 * r, -.22, ink, 1);
  sink.add('disc', x, y + .048 * r, .41 * r, .052 * r, -.22, 0x4886ad, 1);
  sink.add('disc', x - .09 * r, y + .098 * r, .24 * r, .024 * r, -.22, snow, 1);
}
