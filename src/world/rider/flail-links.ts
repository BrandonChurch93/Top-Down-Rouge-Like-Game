import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import type { FrameBook } from './index';

export const FLAIL_SOCKET = 0.8;

/** Split one continuous chain at a link boundary. The last piece stays
 * under the iron; only the near pass crosses the mount beneath the glove. */
export function drawLinks(sink: WorldSink & Pick<PictureSink, 'part'>, chain: NonNullable<ReturnType<FrameBook>>,
  x: number, y: number, dx: number, dy: number, length: number, tilt: number,
  scale: number, from: number, socketDepth: number, pass: 'whole' | 'outer' | 'inner', socketAngle?: number) {
  // The Comet's painted stub turns around the mount, not the raised glove.
  // Split both passes along the line to that stub rather than the ball centre.
  if (socketAngle !== undefined) {
    dx -= socketDepth * Math.cos(socketAngle);
    dy -= socketDepth * Math.sin(socketAngle);
    length = Math.hypot(dx, dy);
    tilt = Math.atan2(dy, dx);
    socketDepth = 0;
  }
  const span = length - socketDepth - from;
  if (!(span > 0) || !(chain.wL * scale > 0)) return;
  // As the glove turns towards the ball, rounding two strips down to
  // one doubled every link in a frame. Feed the surplus under the iron.
  const clip = socketAngle === undefined && from === 0 && sink.part;
  const strip = chain.wL * scale;
  const n = clip ? Math.ceil(span / strip) : Math.max(1, Math.round(span / strip));
  const each = clip ? strip : span / n;
  const end = pass === 'inner' ? n - 1 : n;
  for (let i = pass === 'outer' ? n - 1 : 0; i < end; i++) {
    if (clip && i === n - 1) {
      const at = i * each / length, px = x + dx * at, py = y + dy * at;
      const h = chain.hL * scale;
      clip('fx-flail/chain', px, py, each, h, tilt, 0xffffff, 1, 0, chain.ay, false,
        px, py - h * chain.ay, px + span - i * each, py + h * (1 - chain.ay));
      continue;
    }
    const at = (from + each * (i + .5)) / length;
    sink.picture('fx-flail/chain', x + dx * at, y + dy * at, each, chain.hL * scale,
      tilt, 0xffffff, 1, chain.ax, chain.ay, false);
  }
}
