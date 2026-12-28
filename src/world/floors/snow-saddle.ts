import type { WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/views';
import { lay } from '../sheets/pack';
import { FLAG } from '../sheets/words';

// F3 moves the ice, not the scenery. Keep the entire original saddle open.
const outer = lordNumber('Fight, space and warnings', 'ring_L');
export const saddleRadius = (r: number): number => Math.max(outer, r);

// LA5 and SC5: tattered standards on opposite slopes. The banner is on
// the pillar cut; floor-la5/flags is a patch of broken flagstones.
export function snowSaddle(item: WorldItem, sink: WorldSink, ring: NonNullable<WorldItem['lordRing']>, radius: number): void {
  const since = item.stateSince ?? 0;
  const span = (item.until ?? since) - since;
  const phase = item.picture ?? 1;
  const cooling = phase === 2 && item.state === 'break' && span > 0 && !(item.flags & FLAG.reduceMotion);
  const cool = phase < 2 ? 0 : cooling ? Math.min(1, Math.max(0, ((sink.now ?? since) - since) / span)) : 1;
  const tint = ((255 - Math.round(70 * cool)) << 16) | ((245 - Math.round(36 * cool)) << 8) | 255;

  for (const side of [-1, 1]) {
    // Two low, wind-packed shoulders; no line or sheen across the route.
    lay(sink, 'floor-la5/drift', ring.x + side * 3.8, ring.y + side * 2.1, 1.7, side < 0, -.25, 0xdce4ec, .52);
    lay(sink, 'floor-la5/drift', ring.x + side * 2.5, ring.y + side * 2.6, .95, side > 0, -.18, 0xdce4ec, .38);

    // Fixed banks beyond the ice wall. Leave the cardinal approaches bare.
    for (const slope of [-1, 1]) {
      const x = ring.x + side * .8 * (radius + 1.85);
      const y = ring.y + slope * .6 * (radius + 1.85);
      lay(sink, 'floor-la5/causeway', x, y, 1.12, side < 0, -.17, 0xdce4ec);
      lay(sink, 'floor-la5/remnant', x - side * .95, y + slope * 1.15, .86, false, -.08, 0xdce4ec);
      lay(sink, 'props-la5/small', x + side * .74, y + .22, .88, side < 0, 0, 0xdce4ec);
      if (side !== slope) lay(sink, 'props-la5/pillar', x, y + .48, 1.3, side < 0, 0, tint);
    }
  }
}
