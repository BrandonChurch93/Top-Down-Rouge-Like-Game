import type { WorldSink } from '../../contracts/world';
import { statueFace } from '../seraph-head';

/** Highdawn S2. The caller supplies the height, contact shadow and passing fade. */
export function dropLA8(sink: WorldSink, x: number, y: number, r: number,
  phase: 'fall' | 'rest' | 'spent' | 'shattered', t: number, alpha: number, cracked: boolean): void {
  if (!(r > 0 && alpha > 0)) return;
  if (phase === 'fall' || phase === 'rest') {
    statueFace(sink, x, y, r, phase === 'fall' ? t : 1, alpha, cracked);
    return;
  }
  if (t >= 1) return;
  // A timed-out or lifted head settles into grit. Only a collision sends
  // the curls and broken gold seam flying out of the heap.
  const out = phase === 'shattered' ? t * (2 - t) : 0;
  const size = r * (1 - .76 * t);
  for (const [u, v, scale, curl] of [
    [-.42, -.23, .25, true], [.12, -.36, .2, true], [.39, .1, .31, false],
    [-.17, .17, .42, false], [-.52, .32, .16, false], [.21, .43, .13, false],
  ] as const) {
    const cx = x + r * u * (1 + .77 * out);
    const cy = y + r * (v * (.73 + .55 * out) - 3 * scale * out * (1 - out));
    const a = u * (1 + 3 * out), w = size * scale;
    const shape = curl ? 'disc' : 'box';
    sink.add(shape, cx, cy, w, w * .77, a, 0xa59994, alpha);
    sink.add(shape, cx + w * .06, cy - w * .13, w * .76, w * .54, a, 0xfff2d8, alpha);
    if (!curl) sink.add('box', cx, cy, w * .69, w * .15, a + .45, 0xe9b655, alpha);
  }
}
