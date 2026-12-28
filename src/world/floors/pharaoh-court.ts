import type { WorldItem, WorldSink } from '../../contracts/world';
import { proseNumber } from '../../data/views';
import { frameInfo, lay } from '../sheets/pack';

// Missing stretches of each course leave a diagonal drift through the
// middle. The flags have sand in their chipped joints, no standing faces.
const courses = [
  [-1, -2, 2], [0, -2, 3], [1, -2, 1],
  [-1, -1, 4], [0, -1, 0],
  [-1,  0, 3], [1,  0, 2],
  [0,  1, 4], [1,  1, 3],
  [-1,  2, 0], [0,  2, 1], [1,  2, 2],
] as const;

export function pharaohCourt(item: WorldItem, sink: WorldSink, ring: NonNullable<WorldItem['lordRing']>): void {
  const { x, y, r } = ring;
  const visible = (u: number, v: number, pad: number) =>
    Math.abs(u - item.x) <= item.x2 / 2 + pad && Math.abs(v - item.y) <= item.y2 / 2 + pad;
  const scale = Math.min(.92, r / 5.7);
  for (const [i, j, cut] of courses) {
    const u = x + (3.24*i - .28*(j%2))*scale, v = y + 1.84*j*scale;
    if (visible(u, v, 2)) lay(sink, 'floor-la4/flags_' + cut, u, v, scale, i < 0, 0, 0xffefd7, .82);
  }
  for (const [i, j, cut] of [[-.48, .24, 1], [.06, .02, 0], [.47, -.19, 2]] as const) {
    const u = x + i*r, v = y + j*r;
    if (visible(u, v, 3)) lay(sink, 'floor-la4/wind_' + cut, u, v, scale, false, -.38, 0xffffff, .8);
  }

  const key = 'props-la4/long';
  const block = frameInfo(key);
  if (!block) return;
  const band = proseNumber('boss_arena_band_L');
  // PR4's foot pivot is below centre. Use the image centre instead, and
  // reserve its entire inward projection, including the tilted broken end.
  for (const [angle, tilt, size] of [
    [-.42, .08, 1.12], [.08, -.13, 1], [.92, .22, 1.14],
    [1.48, -.06, 1], [2.59, -.17, 1.08], [3.13, .06, 1.16],
    [3.68, .14, 1], [4.45, -.11, 1.12], [4.99, .09, 1],
  ] as const) {
    const w = block.wL * size, h = block.hL * size;
    const depth = (h*Math.cos(tilt) + w*Math.abs(Math.sin(tilt))) / 2;
    const distance = r + band + depth + .08;
    const u = x + distance*Math.cos(angle), v = y + distance*Math.sin(angle);
    if (visible(u, v, Math.hypot(w, h)/2))
      sink.picture(key, u, v, tilt < 0 ? -w : w, h, angle + Math.PI/2 + tilt, 0xf0cba3, .85, .5, .5);
  }
}
