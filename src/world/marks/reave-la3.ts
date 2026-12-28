import type { WorldSink } from '../../contracts/world';

// Rust Hook Sweep: the weapon stays on the Captain. Only the sheared water
// travels with the contact, across the radial bearing rather than along it.
export function reaveLA3(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0 && t >= 0 && t <= 1)) return;
  const u = Math.cos(angle) * span, v = Math.sin(angle) * span;
  const cx = x - .11 * u, cy = y - .11 * v;
  const wet = 1 - .65 * t * t;
  // A dark wet underside against the cone wash; the shorter lip catches
  // the lamp at the leading end. Even the outer cut fits (.11 + .38 < .5).
  sink.add('sector', cx, cy, .38 * span, .38 * span, angle, 0x273b38, .76 * wet, 1.04, .74);
  sink.add('sector', cx, cy, .36 * span, .36 * span, angle + .13, 0xaccac0, .94 * wet, .87, .84);
  sink.add('sector', cx, cy, .36 * span, .36 * span, angle + .54, 0xffefd0, wet, .41, .9);
  const trail = .33 + .09 * t;
  sink.add('disc', x + .11 * u + trail * v, y + .11 * v - trail * u,
    .048 * span, .029 * span, angle + .56, 0xd4e7db, .93 * wet);
  sink.add('disc', x - .09 * u + (trail - .06) * v, y - .09 * v - (trail - .06) * u,
    .036 * span, .022 * span, angle + .9, 0xb6d6cf, .83 * wet);
}
