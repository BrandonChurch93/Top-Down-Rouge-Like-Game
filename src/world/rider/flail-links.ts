import type { WorldSink } from '../../contracts/world';
import type { FrameBook } from './index';

export const FLAIL_SOCKET = 0.8;

/** Split one continuous chain at a link boundary. The last piece stays
 * under the iron; only the near pass crosses the mount beneath the glove. */
export function drawLinks(sink: WorldSink, chain: NonNullable<ReturnType<FrameBook>>,
  x: number, y: number, dx: number, dy: number, length: number, tilt: number,
  scale: number, from: number, socketDepth: number, pass: 'whole' | 'outer' | 'inner') {
  const span = length - socketDepth - from;
  if (!(span > 0) || !(chain.wL * scale > 0)) return;
  const n = Math.max(1, Math.round(span / (chain.wL * scale)));
  const each = span / n;
  const end = pass === 'inner' ? n - 1 : n;
  for (let i = pass === 'outer' ? n - 1 : 0; i < end; i++) {
    const at = (from + each * (i + .5)) / length;
    sink.picture('fx-flail/chain', x + dx * at, y + dy * at, each, chain.hL * scale,
      tilt, 0xffffff, 1, chain.ax, chain.ay, false);
  }
}
