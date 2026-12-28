import type { WorldSink } from '../../contracts/world';

// Giant Marsh Leech: just the end of the amber stripe and the wet jaw.
// Start open on contact, draw the teeth apart, then tuck for the next coil.
export function pounceLA3(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const open = Math.min(1, .75 + t * 2, 1.45 - t);
  const ink = 0x100b09;
  sink.add('disc', x, y, .416 * span, .455 * span, angle, ink, 1);
  sink.add('disc', x - .025 * u, y - .025 * v, .347 * span, .403 * span, angle, 0xb17a29, 1);
  const cx = x + .051 * u, cy = y + .051 * v;
  sink.add('disc', cx, cy, .315 * span, .385 * span, angle, 0x702d20, 1);
  const rx = .226 + .057 * open, ry = .258 + .069 * open;
  sink.add('disc', cx, cy, rx * span, ry * span, angle, ink, 1);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const dx = rx * Math.cos(a) * .84, dy = ry * Math.sin(a) * .84;
    sink.add('tri', cx + u * dx - v * dy, cy + v * dx + u * dy,
      (i % 2 ? .138 : .18) * span, .115 * span, angle + a + Math.PI, i % 2 ? 0xd5af83 : 0xffe6b8, 1);
  }
  sink.add('disc', cx - .16 * u + .282 * v, cy - .16 * v - .282 * u,
    .081 * span, .022 * span, angle - .64, 0xf0d6ac, .93);
}
