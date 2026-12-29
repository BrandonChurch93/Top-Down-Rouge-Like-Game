import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { DangerPalette } from './numbers';

const palm = 'field-la5/enemy_la5_blizzard_caller_tell';

// EN25-2: a needle of the palm's fan rides behind each Bolt front.
// Leave the converging roots bare and never dust a gap between rays.
export function hailTell(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number,
  head: number, room: number, palette: DangerPalette): void {
  const r = Math.min(.16, room * .32, (head - .65) / 7);
  if (!(r > .035)) return;
  const u = r * Math.cos(angle), v = r * Math.sin(angle);
  const cx = x + (head / r - 1.6) * u, cy = y + (head / r - 1.6) * v;
  const ink = 0x111626;
  // Wind shears off two unequal banks of powder behind the facets.
  for (const side of [-1, 1]) {
    const back = side < 0 ? 2.6 : 1.9;
    const px = cx - back * u - side * .77 * v, py = cy - back * v + side * .77 * u;
    const tilt = angle - side * .22;
    sink.add('disc', px, py, back * .83 * r, .26 * r, tilt, ink, .74);
    sink.add('disc', px, py, back * .74 * r, .14 * r, tilt, 0xe1f5ff, 1);
    sink.add('diamond', px - u - side * .68 * v, py - v + side * .68 * u, .62 * r, .45 * r, tilt, 0xf5fcff, 1);
  }
  sink.add('diamond', cx, cy, 3.14 * r, 1.86 * r, angle, ink, 1);
  sink.add('diamond', cx, cy, 2.68 * r, 1.43 * r, angle, palette.bright, 1);
  sink.add('diamond', cx, cy, 2.18 * r, 1.04 * r, angle, palette.core, 1);
  // Match the released shard (192,16)..(208,49). Even its rectangular
  // corners fit the ink diamond: .8415/1.57 + .408/.93 < 1.
  const art = sink.part && frameInfo(palm);
  if (sink.part && art?.w === 268 && art.h === 320 && !cutting(sink, cx, cy, .94*r)) {
    const px = .051*r;
    sink.part(palm, cx, cy, art.w*px, art.h*px, angle + Math.PI/2, 0xffffff, 1,
      200/art.w, 32.5/art.h, false, cx-8*px, cy-16.5*px, cx+8*px, cy+16.5*px);
    return;
  }
  sink.add('tri', cx + .16 * u, cy + .16 * v, 1.84 * r, .32 * r, angle, 0xfff7fa, 1);
}
