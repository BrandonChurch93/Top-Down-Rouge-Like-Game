import type { WorldSink } from '../../contracts/world';

// One torn clod rolling under a hooked blackthorn. The band supplies
// all travel; the root and its pale cut edge cant together in place.
export function crestLA7(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const turn = angle + .46 * (Math.min(1, Math.max(0, t)) - .5);
  const u = span * Math.cos(turn), v = span * Math.sin(turn);
  const ink = 0x12131a;
  function cut(a: number, b: number, length: number, width: number, tilt: number, colour: number): void {
    sink.add('tri', x + a * u - b * v, y + a * v + b * u,
      span * length, span * width, turn + tilt, colour, 1);
  }
  cut(.042, -.028, .62, .39, -.34, ink);
  cut(.313, -.047, .294, .196, .69, ink);
  cut(.044, -.032, .442, .215, -.34, 0x764934);
  cut(.299, -.055, .165, .071, .69, 0xd9bb81);

  const cx = x - .185 * u - .057 * v, cy = y - .185 * v + .057 * u;
  sink.add('box', cx, cy, .283 * span, .47 * span, turn + .28, ink, 1);
  cut(-.174, .033, .357, .189, 1.85, 0x616f39);
  cut(-.132, .058, .311, .092, 1.85, 0xb4bb70);
}
