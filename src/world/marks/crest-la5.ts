import type { WorldSink } from '../../contracts/world';

// A broken lip of blue ice, with snow on the outward-facing tips.
export function crestLA5(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  const ink = 0x0b121f, snow = 0xeff9ff;
  const shoulder = -.09 + .1 * p;
  const sx = x + shoulder * u - .19 * v, sy = y + shoulder * v + .19 * u;
  sink.add('tri', sx, sy, .45 * span, .32 * span, angle + .29, ink, 1);
  sink.add('tri', sx, sy, .285 * span, .175 * span, angle + .29, 0x5993bc, 1);
  sink.add('tri', sx + .058 * u, sy + .058 * v, .155 * span, .09 * span, angle + .29, snow, 1);

  const bx = x + .076 * v, by = y - .076 * u;
  sink.add('tri', bx, by, .68 * span, .46 * span, angle, ink, 1);
  sink.add('tri', bx, by, .493 * span, .30 * span, angle, 0x78bddc, 1);
  sink.add('tri', bx - .06 * u - .053 * v, by - .06 * v + .053 * u,
    .354 * span, .13 * span, angle - .23, 0x37628b, 1);
  sink.add('tri', bx + .113 * u, by + .113 * v, .272 * span, .164 * span, angle, snow, 1);
}
