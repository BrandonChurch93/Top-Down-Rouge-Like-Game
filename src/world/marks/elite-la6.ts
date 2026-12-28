import type { WorldSink } from '../../contracts/world';

/** Twin-Blade Rush only. The Champion throws both magma edges forward
 * mid-stride and draws them back to the hips without crossing the lane. */
export function eliteLA6(sink: WorldSink, x: number, y: number, angle: number,
  depth: number, width: number, t: number): void {
  if (!(depth > 0 && width > 0)) return;
  const c = Math.cos(angle), s = Math.sin(angle);
  const slash = 4 * t * (1 - t);
  const along = depth * (-.22 + .12 * slash);
  const reach = depth * (.39 + .25 * slash);
  const spread = width * (.16 - .05 * slash);
  // A diamond's tips reach .36 of its length. Limit its transverse
  // vertices by depth too: the front quarter belongs to liveBoxFront.
  const length = Math.hypot(reach, spread) / .72;
  const breadth = Math.min(width * .22, depth * .32);
  for (const side of [-1, 1]) {
    const across = side * width * .32;
    const cx = x + c * along - s * across, cy = y + s * along + c * across;
    const a = angle + side * Math.atan2(spread, reach);
    sink.add('diamond', cx, cy, length, breadth, a, 0x000000, 1);
    sink.add('diamond', cx, cy, length * .82, breadth * .67, a, 0xe3451f, 1);
    const lip = side * breadth * .084;
    sink.add('diamond', cx - Math.sin(a) * lip, cy + Math.cos(a) * lip,
      length * .56, breadth * .19, a, 0xffd479, 1);
  }
}
