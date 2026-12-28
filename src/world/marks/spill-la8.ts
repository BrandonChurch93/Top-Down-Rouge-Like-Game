import type { WorldSink } from '../../contracts/world';

/** Treasury Chariot R1. A pair of gilt spikes settles once, leaving the
 * striped ground and its lifetime rim to the patch painter. */
export function spillLA8(sink: WorldSink, x: number, y: number, r: number, t: number, still: boolean): void {
  if (!(r > 0)) return;
  const fall = still ? 0 : Math.max(0, 1 - 24 * Math.max(0, t));
  const ink = 0x221821;
  for (const side of [-1, 1]) {
    const angle = (side < 0 ? -.94 : 1.94) + side * .48 * fall;
    const cx = x + side * r * (.225 - .07 * fall);
    const cy = y + r * (side * .04 - .055 * fall);
    const u = r * Math.cos(angle), v = r * Math.sin(angle);
    const hx = cx - .24 * u, hy = cy - .24 * v;
    sink.add('tri', cx, cy, .67 * r, .206 * r, angle, ink, 1);
    sink.add('tri', cx - .045 * u, cy - .045 * v, .49 * r, .112 * r, angle, 0xe4a13b, 1);
    sink.add('box', hx, hy, .155 * r, .31 * r, angle, ink, 1);
    sink.add('box', hx, hy, .079 * r, .23 * r, angle, 0xffdd87, 1);
  }
}
