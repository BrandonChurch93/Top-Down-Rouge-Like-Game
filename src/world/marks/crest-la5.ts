import type { WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';

// Snowslide Stomp: the two shoulders of the moving front frame the
// escape wedge. Size against the inner chord so even the rear corners
// stay clear of the gap; the half diagonal stays inside the live band.
export function snowslide(sink: WorldSink, x: number, y: number, inner: number, outer: number,
  dir: number, half: number): void {
  const mid = (outer + inner) / 2;
  const depth = Math.min(.78, .88 * (outer - inner));
  const count = 32, slice = half / count;
  const width = Math.min(.88, 1.94 * (mid - depth / 2) * Math.tan(slice),
    2 * Math.sqrt(outer ** 2 - (mid + depth / 2) ** 2));
  for (let i = 0; i < count; i++) {
    const a = dir + (2 * i + 1 - count) * slice;
    const shoulder = i === 0 || i === count - 1;
    const h = shoulder ? depth : Math.min(depth * .82, width * 1.34);
    sink.picture('arena-la5/rim_' + ((i * 5) % 8), x + mid * Math.cos(a), y + mid * Math.sin(a),
      width, h, a + Math.PI / 2, 0xffffff, 1, .5, .5);
  }
}

// A broken lip of blue ice, with snow on the outward-facing tips.
export function crestLA5(sink: WorldSink, x: number, y: number, angle: number, span: number, t: number): void {
  if (!(span > 0) || !Number.isFinite(x + y + angle + span + t)) return;
  const p = Math.min(1, Math.max(0, t));
  const u = span * Math.cos(angle), v = span * Math.sin(angle);
  const ink = 0x0b121f, snow = 0xeff9ff;
  const shoulder = -.09 + .1 * p;
  const sx = x + shoulder * u - .19 * v, sy = y + shoulder * v + .19 * u;
  const bx = x + .076 * v, by = y - .076 * u;
  const small = 'fx-frost/fall-45', large = 'fx-frost/fall-55';
  if (frameInfo(small) && frameInfo(large) && !cutting(sink, x, y, span / 2)) {
    // Both points face left in the sheet. Keep each offset plus half
    // its diagonal under half a span, even at the start of the split.
    sink.picture(small, sx, sy, .43 * span, .32 * span, angle + Math.PI - .04, 0xffffff, 1, .5, .5);
    sink.picture(large, bx, by, .66 * span, .46 * span, angle + Math.PI + .08, 0xffffff, 1, .5, .5);
    return;
  }
  sink.add('tri', sx, sy, .45 * span, .32 * span, angle + .29, ink, 1);
  sink.add('tri', sx, sy, .285 * span, .175 * span, angle + .29, 0x5993bc, 1);
  sink.add('tri', sx + .058 * u, sy + .058 * v, .155 * span, .09 * span, angle + .29, snow, 1);

  sink.add('tri', bx, by, .68 * span, .46 * span, angle, ink, 1);
  sink.add('tri', bx, by, .493 * span, .30 * span, angle, 0x78bddc, 1);
  sink.add('tri', bx - .06 * u - .053 * v, by - .06 * v + .053 * u,
    .354 * span, .13 * span, angle - .23, 0x37628b, 1);
  sink.add('tri', bx + .113 * u, by + .113 * v, .272 * span, .164 * span, angle, snow, 1);
}
