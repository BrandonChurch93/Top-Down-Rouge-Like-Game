import type { WorldPainter } from '../contracts/world';
import { frameInfo } from './sheets/pack';

const grit = ['floor-la4/grit_0', 'floor-la4/grit_1', 'floor-la4/grit_2'];

/** Sand-Plunge Collapse: loose sand to ride into, not the later breach ring.
 * The neutral circle is already the reach of the rider's centre, not its hull. */
export const burrow: WorldPainter = (item, sink) => {
  const r = item.size;
  if (r <= 0) return;
  const quiet = item.flags & 4096; // WorldFlags.reduceMotion
  const folded = item.sandPlunge === 'collapse';
  const t = quiet ? 0 : item.t;
  const pull = folded ? (quiet ? .42 : .18 + .82 * t) : 0;
  const alpha = folded ? 1 - item.t * item.t : 1;
  const turn = Math.PI * 2;
  const painted = grit.every(frameInfo);
  for (let arm = 0; arm < 3; arm++) {
    const start = turn * (arm / 3 + (folded ? .1 : .58 * t));
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const angle = start + (folded ? .64 : 2.65) * u;
      const c = Math.cos(angle), s = Math.sin(angle);
      const reach = r * (0.17 + 0.72 * u) * (1 - pull);
      const x = item.x + reach * c, y = item.y + reach * s;
      // Tangential brush strokes get further apart as the claws throw sand.
      const long = r * (0.09 + 0.05 * u);
      const short = r * (0.065 - 0.026 * u);
      const tilt = angle + (folded ? .27 : 1.16);
      if (painted) {
        // One scatter per pair of strokes. Keep its entire diagonal away
        // from both the open centre and the ride-in boundary.
        if (i % 2) continue;
        const width = Math.min(4 * long, 1.6 * reach, 1.6 * (r - reach));
        if (width > 0) sink.picture(grit[(arm + i) % 3]!, x, y, width, width * .64, tilt,
          0xffffff, alpha, .5, .5);
      } else {
        sink.add('disc', x, y, long, short, tilt, 0x965e35, .94 * alpha);
        sink.add('disc', x - short * c * 0.46, y - short * s * 0.46,
          long * 0.93, short * 0.64, tilt, i % 3 ? 0xffdf9f : 0xffefc8, .97 * alpha);
      }
      if (i % 2 === 0) {
        const grain = r * (i === 10 ? 0.025 : 0.018);
        const d = i === 10 ? (r - grain) * (1 - pull) : reach + short * 1.6;
        sink.add('disc', item.x + d * c, item.y + d * s, grain, grain, 0, 0xffe5aa, alpha);
      }
    }
  }
};
