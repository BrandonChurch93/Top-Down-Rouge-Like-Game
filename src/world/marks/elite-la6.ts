import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

const champion = 'field-la6/enemy_la6_dread_champion';

/** Twin-Blade Rush only. The Champion throws both magma edges forward
 * mid-stride and draws them back to the hips without crossing the lane. */
export function eliteLA6(sink: WorldSink & Pick<PictureSink, 'part'>, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const slash = 4 * t * (1 - t);
  const along = depth * (-.22 + .12 * slash);
  const reach = depth * (.39 + .25 * slash);
  const spread = width * (.16 - .05 * slash);
  const tilt = Math.atan2(spread, reach);
  const art = sink.part && frameInfo(champion);
  if (sink.part && art?.w === 320 && art.h === 198 && !cutting(sink, x, y, Math.hypot(depth, width) / 2)) {
    // The strike crosses the swords. Take the exposed blade of the rest
    // pose (224,95)..(320,135), undo its slope and mirror the burning edge.
    const turn = tilt - .24;
    const u = Math.abs(Math.cos(turn)), v = Math.abs(Math.sin(turn));
    // Fit the rotated crop, not just the tip, behind the bright front quarter.
    const scale = Math.min(Math.hypot(reach, spread) / 96,
      Math.min(.5 * depth + along, .25 * depth - along) / (48 * u + 20 * v),
      .18 * width / (48 * v + 20 * u));
    for (const side of [-1, 1]) {
      const across = side * width * .32;
      const cx = x + c * along - s * across, cy = y + s * along + c * across;
      sink.part(champion, cx, cy, art.w * scale, side * art.h * scale, angle + side * turn,
        0xffffff, 1, 272 / art.w, 115 / art.h, false,
        cx - 48 * scale, cy - 20 * scale, cx + 48 * scale, cy + 20 * scale);
    }
    return;
  }
  // A diamond's tips reach .36 of its length. Limit its transverse
  // vertices by depth too: the front quarter belongs to liveBoxFront.
  const length = Math.hypot(reach, spread) / .72;
  const breadth = Math.min(width * .22, depth * .32);
  for (const side of [-1, 1]) {
    const across = side * width * .32;
    const cx = x + c * along - s * across, cy = y + s * along + c * across;
    const a = angle + side * tilt;
    sink.add('diamond', cx, cy, length, breadth, a, 0x000000, 1);
    sink.add('diamond', cx, cy, length * .82, breadth * .67, a, 0xe3451f, 1);
    const lip = side * breadth * .084;
    sink.add('diamond', cx - Math.sin(a) * lip, cy + Math.cos(a) * lip,
      length * .56, breadth * .19, a, 0xffd479, 1);
  }
}
