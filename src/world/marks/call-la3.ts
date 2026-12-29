import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Drowned Toll W4: peat folds into two eddies under the rising Bog Drowned.
// Keep the outer strip free for the neutral spot's own closing segments.
export function callLA3(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  if (!(r > 0 && t >= 0 && t <= 1)) return;
  const pull = t * t;
  const turn = .65 * t + 1.55 * pull;
  const ink = 0x15130e;
  for (const side of [-1, 1]) {
    const a = turn + (side < 0 ? Math.PI : 0);
    const size = r * ((side < 0 ? .51 : .45) - .16 * pull);
    const u = Math.cos(a) * size, v = Math.sin(a) * size;
    const px = x - .12 * v, py = y + .12 * u;
    sink.add('sector', px, py, size, size, a, ink, .94, 1.12, .45);
    // Two torn patches of the Mire's own water, tangent to the curls.
    // Neither crosses the empty centre, even as the spot contracts.
    const pool = side < 0 ? 'floor-la3/pool_1' : 'floor-la3/pool_2';
    const cx = px + .64 * u, cy = py + .64 * v;
    if (frameInfo(pool) && !cutting(sink, cx, cy, .70 * size)) {
      sink.picture(pool, cx, cy, 1.25 * size, .62 * size, a + Math.PI/2, 0xffe4b9, 1, .5, .5);
    } else {
      sink.add('sector', px, py, .91 * size, .91 * size, a, 0x846640, 1, .99, .63);
    }
    sink.add('sector', px, py, .86 * size, .86 * size, a + .32, 0xb2bda0, .95, .53, .81);
    // A wet clod breaks off the inside of the curl, not a second rim.
    const bx = x + .09 * u - .39 * v, by = y + .09 * v + .39 * u;
    sink.add('disc', bx, by, .19 * size, .16 * size, a, ink, 1);
    sink.add('disc', bx, by, .11 * size, .09 * size, a, 0xb09661, 1);
  }
}
